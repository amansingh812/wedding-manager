import type { Metadata } from "next";
import Link from "next/link";
import { AddCeremoniesForm, CoupleForm, ReviewButton, ThemeForm, WordsForm } from "@/components/admin/SetupForms";
import { formatAd, formatTime } from "@/lib/format";
import { addDays, CEREMONY_PRESETS, defaultMessage, SETUP_COLUMNS, setupProgress, stageOf, STEPS, type SetupCeremony, type SetupWedding, type StepId } from "@/lib/onboarding";
import { premiumThemes } from "@/lib/premium/themes";
import { siteThemes } from "@/lib/site/catalog";
import { createAuthClient, getMembership } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Set up your invitation" };

const INTRO: Record<StepId, { title: string; lead: string }> = {
  couple: { title: "Tell us about the couple", lead: "This is what guests see first. Everything saves as you go, so you can stop and come back." },
  ceremonies: { title: "Your ceremonies", lead: "Tick the ones you're having. You can add your own and choose who is invited to each." },
  theme: { title: "Choose your theme", lead: "Open any theme to see it with your names on it." },
  words: { title: "Your words", lead: "The blessings, the signature and the message that goes out on WhatsApp." },
  guests: { title: "Your guests", lead: "Each family gets its own link with its name on the invitation. You can add them now or later." },
  review: { title: "Review and approve", lead: "Look through your invitation the way a guest will." },
};

export default async function SetupPage({ searchParams }: { searchParams: Promise<{ step?: string; saved?: string }> }) {
  const { member } = await getMembership();
  if (!member) return null;
  const q = await searchParams;
  const sb = await createAuthClient();
  const [{ data: wd }, { data: es }, { count }] = await Promise.all([
    sb.from("weddings").select(SETUP_COLUMNS).eq("id", member.weddingId).single(),
    sb.from("events").select("id, kind, name, event_date, starts_at, venue_name, venue_city, is_published").eq("wedding_id", member.weddingId).order("event_date").order("starts_at"),
    sb.from("households").select("id", { count: "exact", head: true }).eq("wedding_id", member.weddingId),
  ]);
  if (!wd) return <p role="alert">Couldn&apos;t load your wedding. Please refresh the page.</p>;
  const w = wd as unknown as SetupWedding;
  const ceremonies = (es ?? []) as (SetupCeremony & { id: string; venue_city: string | null })[];
  const households = count ?? 0;
  const d = w.details ?? {};
  const p = setupProgress(w, ceremonies, households, (id) => Object.hasOwn(premiumThemes, id));
  const stage = stageOf(w);
  const locked = w.is_published || member.role !== "admin";
  const firstOpen = STEPS.find((s) => p.must[s.id].length)?.id ?? "review";
  const step = STEPS.find((s) => s.id === q.step)?.id ?? firstOpen;
  const index = STEPS.findIndex((s) => s.id === step);
  const missingPresets = CEREMONY_PRESETS.filter((c) => !ceremonies.some((e) => e.kind === c.kind || (c.kind === "wedding" && e.kind === "bibah")));

  return (
    <>
      <nav aria-label="Setup steps" className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <ol className="flex gap-2 pb-2">
          {STEPS.map((s, i) => {
            const done = s.id === "review" ? stage === "live" : s.id === "guests" ? households > 0 : p.must[s.id].length === 0;
            return (
              <li key={s.id} className="shrink-0">
                <Link href={`/admin/setup?step=${s.id}`} aria-current={s.id === step ? "step" : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold no-underline ${s.id === step ? "border-maroon bg-maroon text-ivory" : "border-sand bg-white text-muted"}`}>
                  <span aria-hidden>{done ? "✓" : i + 1}</span>{s.label}{done && <span className="sr-only"> (done)</span>}
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>

      <h1 className="mt-6 font-display text-4xl text-maroon">{INTRO[step].title}</h1>
      <p className="mb-6 mt-1 max-w-[62ch] text-quiet">{INTRO[step].lead}</p>
      {w.is_published && step !== "guests" && step !== "review" && step !== "ceremonies" && (
        <p className="mb-5 rounded-xl bg-cream px-4 py-3 text-muted">Your invitation is live, so this part is locked. <Link href="/admin/requests" className="font-semibold">Ask for a change</Link> and we&apos;ll update it.</p>
      )}
      {q.saved && <p role="status" className="mb-5 rounded-xl bg-[#e6f0e8] px-4 py-2.5 text-sm font-semibold text-[#2f5d3a]">Saved.</p>}

      {step === "couple" && (
        <CoupleForm locked={locked} initial={{ groom: w.groom_name, bride: w.bride_name, date: w.main_date, city: w.city ?? "", groomParents: d.groomParents ?? "", groomPlace: d.groomPlace ?? "", brideParents: d.brideParents ?? "", bridePlace: d.bridePlace ?? "" }} />
      )}

      {step === "ceremonies" && (
        <div className="space-y-6">
          {ceremonies.length > 0 && (
            <ul className="divide-y divide-sand/70 rounded-2xl border border-sand bg-white">
              {ceremonies.map((c) => (
                <li key={c.id}>
                  <Link href={`/admin/ceremonies/${c.id}`} className="flex items-center justify-between gap-4 px-5 py-4 no-underline hover:bg-cream/40">
                    <span><b className="block font-display text-2xl text-maroon">{c.name}</b>
                      <span className="text-sm text-muted">{[formatAd(c.event_date), formatTime(c.starts_at?.slice(0, 5) ?? null) ?? "no time yet", c.venue_name ?? "no venue yet"].join(" · ")}{!c.is_published && " · hidden"}</span></span>
                    <span className="shrink-0 text-sm font-semibold text-sindoor">Edit</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {member.role === "admin" && missingPresets.length > 0 && (
            <section><h2 className="mb-3 font-display text-2xl text-maroon">{ceremonies.length ? "Add more" : "Which ceremonies are you having?"}</h2>
              <AddCeremoniesForm key={missingPresets.map((c) => c.kind).join()} city={w.city ?? ""} presets={missingPresets.map((c) => ({ kind: c.kind, name: c.name, subtitle: c.subtitle, date: addDays(w.main_date, c.dayOffset), time: c.time }))} /></section>
          )}
          {member.role === "admin" && <p><Link href="/admin/ceremonies/new" className="font-semibold text-sindoor">Add a different ceremony</Link></p>}
          {p.must.ceremonies.length > 0 && <p className="text-sm font-semibold text-sindoor">Still needed: {p.must.ceremonies.join(", ")}.</p>}
        </div>
      )}

      {step === "theme" && (
        <ThemeForm locked={locked} current={w.theme} names={new URLSearchParams({ g: w.groom_name, b: w.bride_name }).toString()}
          options={siteThemes.map(({ id, name, tagline, style, opening, thumb }) => ({ id, name, tagline, style, opening, thumb }))} />
      )}

      {step === "words" && (
        <WordsForm locked={locked} initial={{ firstName: d.firstName ?? "groom", blessingFrom: d.blessingFrom ?? "", blessingText: d.blessingText ?? "", signedBy: d.signedBy ?? "", invocation: d.invocation === false ? "" : "on", message: w.invite_message || defaultMessage(w.title) }} />
      )}

      {step === "guests" && (
        <div className="rounded-2xl border border-sand bg-white p-6">
          <p className="font-display text-3xl text-maroon">{households === 0 ? "No families added yet" : `${households} ${households === 1 ? "family" : "families"} added`}</p>
          <p className="mt-1 text-quiet">Paste a list from Excel or Google Sheets, or add families one by one.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/admin/guests/import" className="rounded-full bg-sindoor px-6 py-3 font-semibold text-ivory no-underline">Paste a guest list</Link>
            <Link href="/admin/guests/new" className="rounded-full border border-sand px-6 py-3 font-semibold text-ink no-underline">Add one family</Link>
            {households > 0 && <Link href="/admin/guests" className="rounded-full border border-sand px-6 py-3 font-semibold text-ink no-underline">See the list</Link>}
          </div>
        </div>
      )}

      {step === "review" && (
        <div className="space-y-5">
          {!p.ready && !w.is_published && (
            <section className="rounded-2xl border border-sand bg-white p-6">
              <h2 className="font-display text-2xl text-maroon">Still needed</h2>
              <ul className="mt-3 space-y-2">
                {STEPS.flatMap((s) => p.must[s.id].map((m) => <li key={m}><Link href={`/admin/setup?step=${s.id}`} className="font-semibold text-sindoor">{m}</Link></li>))}
              </ul>
            </section>
          )}
          <section className="rounded-2xl border border-sand bg-white p-6">
            <h2 className="font-display text-2xl text-maroon">{{
              setup: "See it as a guest", review: "We're checking your invitation", approval: "Your preview is ready", approved: "Approved", live: "Your invitation is live",
              paused: "Your invitation is paused", ended: "Your invitation has ended", archived: "This wedding is archived" }[stage]}</h2>
            <p className="mt-1 max-w-[62ch] text-quiet">{{
              setup: "Open the preview on your phone. When you're happy with it, send it to us for a final check.",
              review: "You can still make changes. We'll tell you when it's ready to approve.",
              approval: "Please check every name, date, time and venue. If something is wrong, change it here first.",
              approved: "We'll publish it and tell you when you can start sending. If you change anything now, you'll need to approve it again.",
              live: "Guests can open their links. Next: send each family its invitation.",
              paused: "Guests can't open their links right now. Contact us if you didn't expect this.",
              ended: "Guest links have closed.", archived: "Contact us if you need it again." }[stage]}</p>
            <div className="mt-5 flex flex-wrap items-start gap-3">
              <a href="/admin/preview" target="_blank" className="flex min-h-12 items-center rounded-full border border-gold bg-[#FFF4DC] px-6 font-semibold text-maroon no-underline">Open the preview</a>
              {stage === "live" && <Link href="/admin/send" className="flex min-h-12 items-center rounded-full bg-sindoor px-6 font-semibold text-ivory no-underline">Send invitations</Link>}
              {member.role === "admin" && stage === "setup" && <ReviewButton kind="review" disabled={!p.ready} />}
              {member.role === "admin" && stage === "approval" && <ReviewButton kind="approve" />}
            </div>
          </section>
          {STEPS.some((s) => p.nice[s.id].length) && !w.is_published && (
            <section className="rounded-2xl border border-dashed border-sand p-6">
              <h2 className="font-semibold text-muted">Nice to have</h2>
              <ul className="mt-2 space-y-1.5 text-sm">{STEPS.flatMap((s) => p.nice[s.id].map((m) => <li key={m}><Link href={`/admin/setup?step=${s.id}`}>{m}</Link></li>))}</ul>
            </section>
          )}
        </div>
      )}

      {index > 0 && <p className="mt-8"><Link href={`/admin/setup?step=${STEPS[index - 1].id}`} className="font-semibold text-muted">Back to {STEPS[index - 1].label.toLowerCase()}</Link>{step !== "review" && <> · <Link href={`/admin/setup?step=${STEPS[index + 1].id}`} className="font-semibold text-muted">Skip to {STEPS[index + 1].label.toLowerCase()}</Link></>}</p>}
    </>
  );
}
