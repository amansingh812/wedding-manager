import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { openWedding } from "@/app/admin/actions";
import { markRefunded } from "@/app/studio/actions";
import { AnswerForm, EditWeddingForm, PaymentForm, SetupLinkForm, StageForm, type StageAction } from "@/components/studio/StudioForms";
import { formatAd, formatAdLong } from "@/lib/format";
import { money, type Currency } from "@/lib/money";
import { SETUP_COLUMNS, setupProgress, stageOf, STAGES, todayInIndia, type SetupCeremony, type SetupWedding, type Stage } from "@/lib/onboarding";
import { premiumThemes } from "@/lib/premium/themes";
import { createAuthClient, getStudio } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Wedding" };
const card = "rounded-2xl border border-sand bg-white p-5 sm:p-6";
const h2 = "font-display text-2xl text-maroon";
const METHOD: Record<string, string> = { upi: "UPI", bank: "Bank transfer", cash: "Cash", other: "Other" };

const ACTIONS: Record<Stage, StageAction[]> = {
  setup: [{ to: "preview", label: "Send the preview for approval" }, { to: "publish", label: "Publish" }, { to: "archive", label: "Archive" }],
  review: [{ to: "preview", label: "Looks good: ask for approval", primary: true }, { to: "back", label: "Send back for changes" }, { to: "publish", label: "Publish" }],
  approval: [{ to: "back", label: "Take the preview back" }, { to: "publish", label: "Publish" }],
  approved: [{ to: "publish", label: "Publish", primary: true }, { to: "back", label: "Take the preview back" }],
  live: [{ to: "pause", label: "Pause guest links" }],
  paused: [{ to: "publish", label: "Publish again", primary: true }, { to: "archive", label: "Archive" }],
  ended: [{ to: "archive", label: "Archive" }],
  archived: [{ to: "restore", label: "Restore", primary: true }],
};

export default async function StudioWeddingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  if (!(await getStudio())) return null;
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const isNew = (await searchParams).new === "1";
  const sb = await createAuthClient();
  const [{ data }, { data: es }, { data: hs }, { data: invites }, { data: members }, { data: orders }, { data: requests }] = await Promise.all([
    sb.from("weddings").select(SETUP_COLUMNS).eq("id", id).maybeSingle(),
    sb.from("events").select("kind, name, event_date, starts_at, venue_name, is_published").eq("wedding_id", id).order("event_date"),
    sb.from("households").select("sent_at, open_count").eq("wedding_id", id).limit(5000),
    sb.from("member_invites").select("email, name").eq("wedding_id", id).eq("role", "admin"),
    sb.from("members").select("name, role").eq("wedding_id", id).order("name"),
    sb.from("orders").select("id, amount, currency, method, reference, paid_at, refunded_at").eq("wedding_id", id).order("created_at"),
    sb.from("requests").select("id, body, status, reply, created_at").eq("wedding_id", id).order("created_at", { ascending: false }),
  ]);
  if (!data) notFound();
  const w = data as unknown as SetupWedding;
  const households = hs ?? [];
  const stage = stageOf(w);
  const progress = setupProgress(w, (es ?? []) as SetupCeremony[], households.length, (t) => Object.hasOwn(premiumThemes, t));
  const themes = Object.values(premiumThemes).map(({ id: t, name }) => ({ id: t, name }));
  const received = (orders ?? []).filter((o) => o.paid_at && !o.refunded_at).reduce((n, o) => n + Number(o.amount), 0);
  // who a setup link can be made for: people still to sign in, and the contact who may need a new one
  const people = [...(invites ?? [])] as { email: string; name: string }[];
  if (w.contact_email && !people.some((p) => p.email === w.contact_email)) people.push({ email: w.contact_email, name: w.contact_name ?? w.groom_name });
  const open = (requests ?? []).filter((r) => r.status === "open");
  const closed = (requests ?? []).filter((r) => r.status !== "open");

  const linkSection = people.length > 0 && stage !== "archived" && (
    <section className={isNew ? `${card} border-gold` : card}>
      <h2 className={h2}>{isNew ? "Next: send them their setup link" : "Setup link"}</h2>
      <p className="mb-4 mt-1 max-w-[62ch] text-quiet">A private way in, with no password or email needed. Making a new link stops the old one.</p>
      <SetupLinkForm id={w.id} people={people} />
    </section>
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-4xl text-maroon">{w.title}</h1>
        <p className="mt-1 text-quiet">{formatAdLong(w.main_date)} · <b>{STAGES[stage].label}</b>{w.live_until && stage === "live" && ` until ${formatAdLong(w.live_until)}`}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <form action={openWedding}><input type="hidden" name="wedding" value={w.id} /><button className="min-h-11 rounded-full bg-maroon px-5 font-semibold text-ivory">Open their dashboard</button></form>
          {w.design === "theme" && <form action={openWedding}><input type="hidden" name="wedding" value={w.id} /><input type="hidden" name="to" value="setup" /><button className="min-h-11 rounded-full border border-sand bg-white px-5 font-semibold text-ink">Open setup and preview</button></form>}
          {stage === "live" && <a href={`/i/${w.slug}`} target="_blank" className="flex min-h-11 items-center rounded-full border border-sand bg-white px-5 font-semibold text-ink no-underline">See their page</a>}
        </div>
      </header>

      {isNew && linkSection}

      {open.length > 0 && (
        <section className={`${card} border-sindoor`}>
          <h2 className={h2}>Change requests</h2>
          <ul className="mt-3 divide-y divide-sand/70">
            {open.map((r) => <li key={r.id} className="py-4"><p className="whitespace-pre-line text-ink">{r.body}</p><p className="mt-1 text-sm text-quiet">{formatAd(r.created_at.slice(0, 10))}</p><AnswerForm request={r.id} /></li>)}
          </ul>
        </section>
      )}

      <section className={card}>
        <h2 className={h2}>Publishing</h2>
        {w.design === "theme" && (progress.missing.length > 0
          ? <p className="mt-2 max-w-[70ch] text-muted">Still missing: {progress.missing.join(", ")}.</p>
          : <p className="mt-2 text-muted">All the details are filled in.</p>)}
        <p className="mb-4 mt-1 text-muted">{households.length} families added, {households.filter((x) => x.sent_at).length} sent, {households.filter((x) => x.open_count > 0).length} opened.</p>
        <StageForm key={stage} id={w.id} actions={ACTIONS[stage]} askAnyway={w.design === "theme" && !w.approved_at && ACTIONS[stage].some((a) => a.to === "publish")} />
      </section>

      <section className={card}>
        <h2 className={h2}>Payments</h2>
        <p className="mt-1 text-muted">{received > 0 ? `${money(received, w.currency)} received.` : "Nothing recorded yet."}</p>
        {(orders ?? []).length > 0 && (
          <ul className="mt-3 divide-y divide-sand/70">
            {(orders ?? []).map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className={o.refunded_at ? "text-quiet line-through" : "text-ink"}><b>{money(Number(o.amount), o.currency as Currency)}</b> · {METHOD[o.method ?? "other"]}{o.reference && ` · ${o.reference}`}{o.paid_at && ` · ${formatAd(String(o.paid_at).slice(0, 10))}`}</span>
                {o.refunded_at ? <span className="text-sm text-quiet">Refunded {formatAd(String(o.refunded_at).slice(0, 10))}</span> : (
                  <form action={markRefunded} className="flex items-center gap-3 text-sm"><input type="hidden" name="order" value={o.id} /><label className="flex items-center gap-2"><input type="checkbox" name="confirm" value="yes" required className="size-4 accent-sindoor" />Money sent back</label><button className="min-h-11 font-semibold text-sindoor">Mark refunded</button></form>
                )}
              </li>
            ))}
          </ul>
        )}
        <details className="mt-3"><summary className="min-h-11 cursor-pointer py-2 font-semibold text-sindoor">Record a payment</summary><div className="pt-3"><PaymentForm id={w.id} today={todayInIndia()} /></div></details>
      </section>

      <section className={card}>
        <h2 className={h2}>Details</h2>
        {w.is_published && <p className="mt-1 text-sm font-semibold text-sindoor">Live: guests see changes straight away.</p>}
        <div className="mt-4"><EditWeddingForm key={`${w.slug}-${w.main_date}`} id={w.id} themes={themes} initial={{ groom: w.groom_name, bride: w.bride_name, date: w.main_date, theme: w.theme, design: w.design, slug: w.slug, live_until: w.live_until ?? "", contact_name: w.contact_name ?? "", contact_phone: w.contact_phone ?? "", contact_email: w.contact_email ?? "" }} /></div>
      </section>

      {!isNew && linkSection}

      <section className={card}>
        <h2 className={h2}>Who has access</h2>
        <ul className="mt-2 space-y-1 text-muted">
          {(members ?? []).map((m, i) => <li key={i}>{m.name} ({m.role === "admin" ? "can edit everything" : "family helper"})</li>)}
          {people.filter((p) => (invites ?? []).some((x) => x.email === p.email)).map((p) => <li key={p.email}>{p.name}, {p.email} (hasn&apos;t signed in yet)</li>)}
          {(members ?? []).length + (invites ?? []).length === 0 && <li>Nobody yet.</li>}
        </ul>
      </section>

      {closed.length > 0 && <details className={card}><summary className="cursor-pointer font-semibold text-muted">{closed.length} closed {closed.length === 1 ? "request" : "requests"}</summary><ul className="mt-3 space-y-3">{closed.map((r) => <li key={r.id} className="text-sm text-muted"><p>{r.body}</p>{r.reply && <p className="text-quiet">Reply: {r.reply}</p>}</li>)}</ul></details>}
    </div>
  );
}
