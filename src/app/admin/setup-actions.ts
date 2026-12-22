"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAuthClient, getMembership, type Membership } from "@/lib/supabase/server";
import { CEREMONY_PRESETS, isRealDate, SETUP_COLUMNS, setupProgress, STEPS, todayInIndia, type SetupCeremony, type SetupWedding } from "@/lib/onboarding";
import { siteThemes } from "@/lib/site/catalog";
import { premiumThemes } from "@/lib/premium/themes";
import type { WeddingDetails } from "@/lib/types";
import type { FormState } from "./actions";

type Sb = Awaited<ReturnType<typeof createAuthClient>>;
const LIVE = "Your invitation is live, so this part is locked. Use “Ask for a change” and we'll update it.";

async function editor(): Promise<Membership | null> {
  const { member } = await getMembership();
  return member?.role === "admin" ? member : null;
}
const text = (max: number, what: string) => z.string().trim().max(max, `${what} is too long (up to ${max} letters)`);
const values = (form: FormData) => Object.fromEntries([...form.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$")).map(([k, v]) => [k, String(v)]));
const fail = (error: string, form: FormData): FormState => ({ error, values: values(form), n: Date.now() });
/** Row rules answer with 42501 when a couple edits something that is locked. */
const dbError = (e: { code?: string; message: string }, where: string) => {
  if (e.code === "42501") return LIVE;
  console.error(where, e.message);
  return "Couldn't save. Please try again.";
};
const next = (step: (typeof STEPS)[number]["id"]) => redirect(`/admin/setup?step=${step}&saved=1`);

async function mergeDetails(sb: Sb, weddingId: string, patch: WeddingDetails): Promise<WeddingDetails> {
  const { data } = await sb.from("weddings").select("details").eq("id", weddingId).single();
  const merged = { ...((data?.details as WeddingDetails | null) ?? {}), ...patch } as Record<string, unknown>;
  return Object.fromEntries(Object.entries(merged).filter(([, v]) => v !== "" && v !== undefined)) as WeddingDetails;
}

const coupleSchema = z.object({
  groom: text(40, "Groom's name").min(1, "Please enter the groom's name"),
  bride: text(40, "Bride's name").min(1, "Please enter the bride's name"),
  date: z.string().refine(isRealDate, "Please pick the wedding date"),
  city: text(60, "City"),
  groomParents: text(120, "Groom's parents"), groomPlace: text(60, "Groom's home town"),
  brideParents: text(120, "Bride's parents"), bridePlace: text(60, "Bride's home town"),
});

export async function saveCouple(_: FormState, form: FormData): Promise<FormState> {
  const member = await editor();
  if (!member) return { error: "Only the couple's admins can change this." };
  const p = coupleSchema.safeParse(values(form));
  if (!p.success) return fail(p.error.issues[0].message, form);
  const { groom, bride, date, city, ...families } = p.data;
  const sb = await createAuthClient();
  const { data: now } = await sb.from("weddings").select("main_date").eq("id", member.weddingId).single();
  if (date < todayInIndia() && date !== now?.main_date) return fail("That date has already passed.", form);
  const { error } = await sb.from("weddings").update({
    groom_name: groom, bride_name: bride, title: `${groom} & ${bride}`, main_date: date, city: city || null,
    details: await mergeDetails(sb, member.weddingId, families),
  }).eq("id", member.weddingId);
  if (error) return fail(dbError(error, "saveCouple"), form);
  revalidatePath("/admin", "layout");
  next("ceremonies");
  return {};
}

export async function addCeremonies(_: FormState, form: FormData): Promise<FormState> {
  const member = await editor();
  if (!member) return { error: "Only the couple's admins can change this." };
  const rows = [];
  for (const [i, preset] of CEREMONY_PRESETS.entries()) {
    if (form.get(`on_${preset.kind}`) !== "on") continue;
    const f = (k: string) => String(form.get(`${k}_${preset.kind}`) ?? "").trim();
    if (!isRealDate(f("date"))) return fail(`Please pick a date for ${preset.name}.`, form);
    if (f("time") && !/^([01]\d|2[0-3]):[0-5]\d$/.test(f("time"))) return fail(`Please check the time for ${preset.name}.`, form);
    if (f("venue").length > 120 || f("city").length > 60) return fail(`The venue for ${preset.name} is too long.`, form);
    rows.push({
      wedding_id: member.weddingId, kind: preset.kind, name: preset.name, subtitle: preset.subtitle, event_date: f("date"),
      starts_at: f("time") || null, venue_name: f("venue") || null, venue_city: f("city") || null,
      dress_code: preset.dress, dress_colors: [...preset.colors], sort_order: i + 1, is_published: true,
    });
  }
  if (rows.length === 0) return fail("Tick at least one ceremony to add.", form);
  const sb = await createAuthClient();
  const { data: have } = await sb.from("events").select("kind").eq("wedding_id", member.weddingId);
  const known = new Set((have ?? []).map((e) => e.kind));
  const fresh = rows.filter((r) => !known.has(r.kind)); // a double tap must not add them twice
  if (fresh.length) {
    const { error } = await sb.from("events").insert(fresh);
    if (error) return fail(dbError(error, "addCeremonies"), form);
  }
  revalidatePath("/admin", "layout");
  redirect("/admin/setup?step=ceremonies&saved=1");
}

export async function saveTheme(_: FormState, form: FormData): Promise<FormState> {
  const member = await editor();
  if (!member) return { error: "Only the couple's admins can change this." };
  const theme = String(form.get("theme") ?? "");
  if (!siteThemes.some((t) => t.id === theme)) return fail("Please choose a theme.", form);
  const sb = await createAuthClient();
  const { error } = await sb.from("weddings").update({ theme }).eq("id", member.weddingId);
  if (error) return fail(dbError(error, "saveTheme"), form);
  revalidatePath("/admin/setup");
  next("words");
  return {};
}

const wordsSchema = z.object({
  signedBy: text(120, "The signature"), blessingFrom: text(160, "The names"), blessingText: text(300, "The message"),
  firstName: z.enum(["groom", "bride"]),
  message: text(1000, "The WhatsApp message").min(5, "Please write the WhatsApp message"),
});

export async function saveWords(_: FormState, form: FormData): Promise<FormState> {
  const member = await editor();
  if (!member) return { error: "Only the couple's admins can change this." };
  const p = wordsSchema.safeParse(values(form));
  if (!p.success) return fail(p.error.issues[0].message, form);
  const { message, ...words } = p.data;
  const sb = await createAuthClient();
  const { error } = await sb.from("weddings").update({
    invite_message: message,
    details: await mergeDetails(sb, member.weddingId, { ...words, invocation: form.get("invocation") === "on" }),
  }).eq("id", member.weddingId);
  if (error) return fail(dbError(error, "saveWords"), form);
  revalidatePath("/admin/setup");
  next("guests");
  return {};
}

export async function sendForReview(): Promise<FormState> {
  const member = await editor();
  if (!member) return { error: "Only the couple's admins can do this." };
  const sb = await createAuthClient();
  const [{ data: w }, { data: es }] = await Promise.all([
    sb.from("weddings").select(SETUP_COLUMNS).eq("id", member.weddingId).single(),
    sb.from("events").select("kind, name, event_date, starts_at, venue_name, is_published").eq("wedding_id", member.weddingId),
  ]);
  if (!w) return { error: "Couldn't send. Please try again." };
  const progress = setupProgress(w as unknown as SetupWedding, (es ?? []) as SetupCeremony[], 0, (id) => Object.hasOwn(premiumThemes, id));
  if (!progress.ready) return { error: `Still needed: ${progress.missing.join(", ")}.` };
  const { error } = await sb.from("weddings").update({ submitted_at: new Date().toISOString() }).eq("id", member.weddingId);
  if (error) return { error: dbError(error, "sendForReview") };
  revalidatePath("/admin/setup");
  return { ok: true, message: "Sent. We'll check everything and let you know when your preview is ready to approve." };
}

export async function approvePreview(): Promise<FormState> {
  const member = await editor();
  if (!member) return { error: "Only the couple's admins can approve." };
  const sb = await createAuthClient();
  const { error } = await sb.from("weddings").update({ approved_at: new Date().toISOString() }).eq("id", member.weddingId);
  if (error) return { error: error.code === "42501" ? "The preview isn't ready to approve yet." : dbError(error, "approvePreview") };
  revalidatePath("/admin/setup");
  return { ok: true, message: "Approved. We'll publish it and tell you when you can start sending." };
}

export async function askForChange(_: FormState, form: FormData): Promise<FormState> {
  const member = await editor();
  if (!member) return { error: "Only the couple's admins can ask for changes." };
  const body = String(form.get("body") ?? "").trim();
  if (body.length < 3 || body.length > 1000) return fail("Please describe the change in 3 to 1,000 letters.", form);
  const sb = await createAuthClient();
  const { error } = await sb.from("requests").insert({ wedding_id: member.weddingId, body });
  if (error) return fail(dbError(error, "askForChange"), form);
  revalidatePath("/admin/requests");
  return { ok: true, message: "Sent. We'll reply here.", n: Date.now() };
}
