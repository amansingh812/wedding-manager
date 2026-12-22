"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAuthClient, getStudio } from "@/lib/supabase/server";
import { baseUrl } from "@/lib/base-url";
import { normalizePhone, whatsappUrl } from "@/lib/guests";
import { addMonths, coupleSlug, defaultMessage, isRealDate } from "@/lib/onboarding";
import { premiumThemes } from "@/lib/premium/themes";
import { studio as business } from "@/config/studio";
import type { FormState } from "@/app/admin/actions";

const UUID = z.string().uuid();
const values = (form: FormData) => Object.fromEntries([...form.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$")).map(([k, v]) => [k, String(v)]));
const fail = (error: string, form: FormData): FormState => ({ error, values: values(form), n: Date.now() });
const NOT_STUDIO = "Please sign in as the studio again.";
const TRY_AGAIN = "Couldn't save. Please try again.";
const isTheme = (id: string) => Object.hasOwn(premiumThemes, id);

const base = z.object({
  groom: z.string().trim().min(1, "Enter the groom's name").max(40, "Groom's name is too long"),
  bride: z.string().trim().min(1, "Enter the bride's name").max(40, "Bride's name is too long"),
  date: z.string().refine(isRealDate, "Pick the wedding date"),
  theme: z.string().refine(isTheme, "Choose a theme"),
  contact_name: z.string().trim().max(80, "Contact name is too long"),
  contact_phone: z.string().trim().max(30, "Phone number is too long"),
});
const emailField = z.string().trim().toLowerCase().email("Enter a valid email address").max(200);

/** Adds a customer: their wedding, and their place on it as an admin once they sign in. */
export async function createWedding(_: FormState, form: FormData): Promise<FormState> {
  if (!(await getStudio())) return { error: NOT_STUDIO };
  const p = base.extend({ email: emailField }).safeParse(values(form));
  if (!p.success) return fail(p.error.issues[0].message, form);
  const { groom, bride, date, theme, contact_name, contact_phone, email } = p.data;
  const phone = normalizePhone(contact_phone);
  if (contact_phone && !phone) return fail("WhatsApp number not recognised. Use e.g. 98765 43210.", form);

  const sb = await createAuthClient();
  const title = `${groom} & ${bride}`;
  const slugBase = coupleSlug(groom, bride);
  let id: string | null = null;
  for (let i = 0; i < 5 && !id; i++) {
    const slug = i === 0 && slugBase.length >= 3 ? slugBase : `${slugBase}-${randomBytes(2).toString("hex")}`;
    const { data, error } = await sb.from("weddings").insert({
      slug, groom_name: groom, bride_name: bride, title, main_date: date, theme, design: "theme", currency: "INR", status: "in_progress",
      live_until: addMonths(date, business.liveMonthsAfter), invite_message: defaultMessage(title),
      contact_name: contact_name || groom, contact_phone: phone, contact_email: email,
    }).select("id").single();
    if (!error) id = data.id as string;
    else if (error.code !== "23505") { console.error("createWedding", error.message); return fail(TRY_AGAIN, form); }
  }
  if (!id) return fail(TRY_AGAIN, form);
  const { error } = await sb.from("member_invites").insert({ wedding_id: id, email, name: contact_name || groom, role: "admin" });
  if (error) {
    console.error("createWedding invite", error.message);
    await sb.from("weddings").delete().eq("id", id); // don't leave a wedding nobody can open
    return fail(TRY_AGAIN, form);
  }
  revalidatePath("/studio");
  redirect(`/studio/w/${id}?new=1`);
}

const editSchema = base.extend({
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "The address name can use small letters, numbers and dashes").min(3, "The address name is too short").max(60, "The address name is too long"),
  live_until: z.string().refine((v) => v === "" || isRealDate(v), "Check the end date"),
  design: z.enum(["classic", "theme"]),
  contact_email: z.union([z.literal(""), emailField]),
});

export async function updateWedding(id: string, _: FormState, form: FormData): Promise<FormState> {
  if (!(await getStudio())) return { error: NOT_STUDIO };
  if (!UUID.safeParse(id).success) return { error: "Unknown wedding." };
  const p = editSchema.safeParse(values(form));
  if (!p.success) return fail(p.error.issues[0].message, form);
  const { groom, bride, date, slug, live_until, theme, design, contact_name, contact_phone, contact_email } = p.data;
  const phone = normalizePhone(contact_phone);
  if (contact_phone && !phone) return fail("WhatsApp number not recognised. Use e.g. 98765 43210.", form);
  const sb = await createAuthClient();
  const { error } = await sb.from("weddings").update({
    groom_name: groom, bride_name: bride, title: `${groom} & ${bride}`, main_date: date, slug, theme, design,
    live_until: live_until || null, contact_name: contact_name || null, contact_phone: phone, contact_email: contact_email || null,
  }).eq("id", id);
  if (error) {
    if (error.code === "23505") return fail("Another couple already uses that address name.", form);
    console.error("updateWedding", error.message);
    return fail(TRY_AGAIN, form);
  }
  revalidatePath("/studio", "layout");
  return { ok: true, message: "Saved.", n: Date.now() };
}

export type LinkState = { error?: string; link?: string; whatsapp?: string | null };

/** Makes a new private setup link. Older links for the same person stop working. */
export async function createSetupLink(id: string, _: LinkState, form: FormData): Promise<LinkState> {
  if (!(await getStudio())) return { error: NOT_STUDIO };
  const email = emailField.safeParse(form.get("email"));
  if (!UUID.safeParse(id).success || !email.success) return { error: "Choose who the link is for." };
  const sb = await createAuthClient();
  const { data: w } = await sb.from("weddings").select("title, contact_name, contact_phone").eq("id", id).maybeSingle();
  if (!w) return { error: "Unknown wedding." };
  // makes sure the person is on the wedding, e.g. after the contact email was changed
  const { error: invited } = await sb.from("member_invites").upsert(
    { wedding_id: id, email: email.data, name: w.contact_name || w.title, role: "admin" }, { onConflict: "wedding_id,email", ignoreDuplicates: true });
  if (invited) { console.error("createSetupLink invite", invited.message); return { error: "Couldn't make the link. Please try again." }; }
  const token = randomBytes(24).toString("base64url");
  await sb.from("setup_links").delete().eq("wedding_id", id).eq("email", email.data);
  const { error } = await sb.from("setup_links").insert({ wedding_id: id, email: email.data, token_hash: createHash("sha256").update(token).digest("hex") });
  if (error) { console.error("createSetupLink", error.message); return { error: "Couldn't make the link. Please try again." }; }
  const link = `${await baseUrl()}/welcome/${token}`;
  const message = `Namaste ${w.contact_name ?? ""} 🙏 Your PlanMyMarriage invitation for ${w.title} is ready to set up. Open this private link and fill in the details. It works for 7 days, so please don't forward it: ${link}`.replace("  ", " ");
  revalidatePath(`/studio/w/${id}`);
  return { link, whatsapp: w.contact_phone ? whatsappUrl(w.contact_phone, message) : null };
}

/** Moves a wedding along: preview, publish, pause and archive. */
export async function setStage(id: string, _: FormState, form: FormData): Promise<FormState> {
  if (!(await getStudio())) return { error: NOT_STUDIO };
  if (!UUID.safeParse(id).success) return { error: "Unknown wedding." };
  const to = String(form.get("to"));
  const sb = await createAuthClient();
  const { data: w } = await sb.from("weddings").select("approved_at, is_published, design").eq("id", id).maybeSingle();
  if (!w) return { error: "Unknown wedding." };
  const patch = {
    preview: { status: "preview_sent", approved_at: null },
    back: { status: "in_progress", submitted_at: null, approved_at: null },
    publish: { status: "live", is_published: true },
    pause: { is_published: false },
    archive: { status: "archived", is_published: false },
    restore: { status: "in_progress" },
  }[to];
  if (!patch) return { error: "Unknown step." };
  if ((to === "preview" || to === "back") && w.is_published) return { error: "It's live. Pause it first." };
  if (to === "publish" && w.design === "theme" && !w.approved_at && form.get("anyway") !== "yes") {
    return { error: "The couple hasn't approved this version. Tick the box to publish anyway." };
  }
  const { error } = await sb.from("weddings").update(patch).eq("id", id);
  if (error) { console.error("setStage", error.message); return { error: TRY_AGAIN }; }
  revalidatePath("/studio", "layout");
  return { ok: true, n: Date.now() };
}

const paymentSchema = z.object({
  amount: z.string().transform((v) => Number(v.replace(/[,\s₹]/g, ""))).refine((n) => Number.isFinite(n) && n > 0 && n <= 10_000_000, "Enter the amount received"),
  method: z.enum(["upi", "bank", "cash", "other"]),
  reference: z.string().trim().max(80, "The reference is too long"),
  paid_on: z.string().refine(isRealDate, "Pick the payment date"),
});

/** Records money already received (UPI, bank or cash). It doesn't charge anyone. */
export async function addPayment(id: string, _: FormState, form: FormData): Promise<FormState> {
  if (!(await getStudio())) return { error: NOT_STUDIO };
  if (!UUID.safeParse(id).success) return { error: "Unknown wedding." };
  const p = paymentSchema.safeParse(values(form));
  if (!p.success) return fail(p.error.issues[0].message, form);
  const sb = await createAuthClient();
  const { data: w } = await sb.from("weddings").select("plan, currency").eq("id", id).maybeSingle();
  if (!w) return { error: "Unknown wedding." };
  const { error } = await sb.from("orders").insert({
    wedding_id: id, plan: w.plan, currency: w.currency, amount: p.data.amount, method: p.data.method,
    reference: p.data.reference || null, paid_at: `${p.data.paid_on}T12:00:00+05:30`,
  });
  if (error) { console.error("addPayment", error.message); return fail(TRY_AGAIN, form); }
  revalidatePath("/studio", "layout");
  return { ok: true, message: "Payment recorded.", n: Date.now() };
}

/** Marks a payment as refunded after the money has been sent back outside this app. */
export async function markRefunded(form: FormData) {
  if (!(await getStudio())) return;
  const id = UUID.safeParse(form.get("order"));
  if (!id.success || form.get("confirm") !== "yes") return;
  const sb = await createAuthClient();
  await sb.from("orders").update({ refunded_at: new Date().toISOString() }).eq("id", id.data).is("refunded_at", null);
  revalidatePath("/studio", "layout");
}

export async function answerRequest(_: FormState, form: FormData): Promise<FormState> {
  if (!(await getStudio())) return { error: NOT_STUDIO };
  const id = UUID.safeParse(form.get("request"));
  const status = z.enum(["done", "declined"]).safeParse(form.get("status"));
  const reply = String(form.get("reply") ?? "").trim().slice(0, 1000);
  if (!id.success || !status.success) return { error: "Unknown request." };
  if (status.data === "declined" && !reply) return fail("Tell the couple why, so they aren't left guessing.", form);
  const sb = await createAuthClient();
  const { error } = await sb.from("requests").update({ status: status.data, reply: reply || null, done_at: new Date().toISOString() }).eq("id", id.data);
  if (error) { console.error("answerRequest", error.message); return fail(TRY_AGAIN, form); }
  revalidatePath("/studio", "layout");
  return { ok: true };
}
