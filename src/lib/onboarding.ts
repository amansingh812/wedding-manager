import type { WeddingDetails } from "@/lib/types";

/** The columns the setup steps and the studio list need from a wedding. */
export const SETUP_COLUMNS =
  "id, slug, title, groom_name, bride_name, main_date, main_date_bs, theme, design, currency, city, details, status, is_published, live_until, submitted_at, approved_at, invite_message, contact_name, contact_phone, contact_email, created_at";

export interface SetupWedding {
  id: string; slug: string; title: string; groom_name: string; bride_name: string;
  main_date: string; main_date_bs: string; theme: string; design: "classic" | "theme"; currency: "INR" | "NPR";
  city: string | null; details: WeddingDetails | null;
  status: "lead" | "in_progress" | "preview_sent" | "paid" | "live" | "archived";
  is_published: boolean; live_until: string | null; submitted_at: string | null; approved_at: string | null;
  invite_message: string | null; contact_name: string | null; contact_phone: string | null; contact_email: string | null;
  created_at: string;
}
export interface SetupCeremony { kind: string | null; name: string; event_date: string; starts_at: string | null; venue_name: string | null; is_published: boolean }

export const STEPS = [
  { id: "couple", label: "The couple" },
  { id: "ceremonies", label: "Ceremonies" },
  { id: "theme", label: "Theme" },
  { id: "words", label: "Wording" },
  { id: "guests", label: "Guests" },
  { id: "review", label: "Review" },
] as const;
export type StepId = (typeof STEPS)[number]["id"];

export const CEREMONY_PRESETS = [
  { kind: "haldi", name: "Haldi", subtitle: "हल्दी", dayOffset: -1, time: "10:00", colors: ["#f4c430", "#fff1b8"], dress: "Shades of yellow" },
  { kind: "mehendi", name: "Mehendi", subtitle: "मेहंदी", dayOffset: -1, time: "16:00", colors: ["#5f8a3a", "#a8c97f"], dress: "Greens & florals" },
  { kind: "sangeet", name: "Sangeet", subtitle: "संगीत", dayOffset: -1, time: "19:00", colors: ["#b03a7a", "#2c3a72"], dress: "Festive & bright" },
  { kind: "wedding", name: "Wedding", subtitle: "विवाह", dayOffset: 0, time: "19:30", colors: ["#a3191f", "#d4af37"], dress: "Traditional" },
  { kind: "reception", name: "Reception", subtitle: "स्वागत समारोह", dayOffset: 1, time: "20:00", colors: ["#1f2a5a", "#0f5c4d"], dress: "Formal" },
] as const;
export const CEREMONY_KINDS = [...CEREMONY_PRESETS.map((p) => ({ kind: p.kind as string, name: p.name as string })), { kind: "other", name: "Other" }];

export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
/** Same day n months later, or the last day of that month: 30 Nov + 3 months → 28 Feb. */
export function addMonths(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
}
/** True for a date that exists: 2027-02-30 is not one. */
export function isRealDate(iso: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && !Number.isNaN(Date.parse(`${iso}T00:00:00Z`)) && addDays(iso, 0) === iso;
}
/** Today in India. */
export const todayInIndia = (now = new Date()) => new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10);

/** What still needs doing, step by step. "must" items block sending for review; "nice" ones don't. */
export function setupProgress(w: SetupWedding, ceremonies: SetupCeremony[], households: number, isTheme: (id: string) => boolean) {
  const d = w.details ?? {};
  const must: Record<StepId, string[]> = { couple: [], ceremonies: [], theme: [], words: [], guests: [], review: [] };
  const nice: Record<StepId, string[]> = { couple: [], ceremonies: [], theme: [], words: [], guests: [], review: [] };
  if (!w.groom_name.trim() || !w.bride_name.trim()) must.couple.push("Both names");
  if (!w.city) must.couple.push("Wedding city");
  if (!d.groomParents) must.couple.push("Groom's parents");
  if (!d.brideParents) must.couple.push("Bride's parents");

  const shown = ceremonies.filter((c) => c.is_published);
  const main = shown.find((c) => c.kind === "wedding" || c.kind === "bibah");
  if (!main) must.ceremonies.push("The wedding ceremony");
  else {
    if (main.event_date !== w.main_date) must.ceremonies.push("The wedding ceremony is on a different day from the wedding date");
    if (!main.starts_at) must.ceremonies.push("A time for the wedding");
    if (!main.venue_name) must.ceremonies.push("A venue for the wedding");
  }
  for (const c of shown) if (c !== main && (!c.starts_at || !c.venue_name)) nice.ceremonies.push(`${c.name}: ${[!c.starts_at && "time", !c.venue_name && "venue"].filter(Boolean).join(" and ")}`);

  if (!isTheme(w.theme)) must.theme.push("Choose a theme");
  if (!d.signedBy) nice.words.push("Who signs the invitation");
  if (!d.blessingFrom) nice.words.push("Whose blessings to show");
  if (households === 0) nice.guests.push("Add the first families");

  const missing = STEPS.flatMap((s) => must[s.id]);
  return { must, nice, missing, ready: missing.length === 0 };
}

export type Stage = "setup" | "review" | "approval" | "approved" | "live" | "paused" | "ended" | "archived";
export const STAGES: Record<Stage, { label: string; tone: "wait" | "act" | "good" | "off" }> = {
  setup: { label: "Filling in details", tone: "wait" },
  review: { label: "Ready for your review", tone: "act" },
  approval: { label: "Waiting for their approval", tone: "wait" },
  approved: { label: "Approved, ready to publish", tone: "act" },
  live: { label: "Live", tone: "good" },
  paused: { label: "Paused", tone: "off" },
  ended: { label: "Ended", tone: "off" },
  archived: { label: "Archived", tone: "off" },
};
export function stageOf(w: Pick<SetupWedding, "status" | "is_published" | "live_until" | "submitted_at" | "approved_at">, today = todayInIndia()): Stage {
  if (w.status === "archived") return "archived";
  if (w.is_published) return w.live_until && w.live_until < today ? "ended" : "live";
  if (w.status === "live") return "paused";
  if (w.approved_at) return "approved";
  if (w.status === "preview_sent") return "approval";
  if (w.submitted_at) return "review";
  return "setup";
}

/** "Rohan Kumar" + "Meera" → "rohan-kumar-meera": the couple's address name. */
export function coupleSlug(groom: string, bride: string): string {
  const part = (s: string) => s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24).replace(/-+$/, "");
  return [part(groom), part(bride)].filter(Boolean).join("-") || "wedding";
}
export const defaultMessage = (title: string) => `Namaste 🙏 With great joy, our families invite you to the wedding of ${title}. Your personal invitation: {link}`;
