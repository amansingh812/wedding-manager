import Link from "next/link";
import { daysUntil, formatAdLong } from "@/lib/format";
import { SETUP_COLUMNS, setupProgress, stageOf, STAGES, type SetupCeremony, type SetupWedding } from "@/lib/onboarding";
import { premiumThemes } from "@/lib/premium/themes";
import { createAuthClient, getStudio } from "@/lib/supabase/server";

type Row = SetupWedding & { events: SetupCeremony[]; households: { count: number }[]; requests: { status: string }[] };
const TONE = { act: "bg-sindoor text-ivory", wait: "bg-cream text-muted", good: "bg-[#e6f0e8] text-[#2f5d3a]", off: "bg-[#ece6dc] text-quiet" } as const;
const VIEWS = [["", "All"], ["act", "Needs you"], ["live", "Live"], ["archived", "Archived"]] as const;

export default async function StudioHome({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  if (!(await getStudio())) return null;
  const { view = "" } = await searchParams;
  const sb = await createAuthClient();
  const { data, error } = await sb.from("weddings")
    .select(`${SETUP_COLUMNS}, events(kind, name, event_date, starts_at, venue_name, is_published), households(count), requests(status)`)
    .order("main_date").limit(500);
  if (error) return <p role="alert" className="rounded-xl bg-white p-5 text-sindoor">Couldn&apos;t load the weddings. Please refresh the page.</p>;
  const all = ((data ?? []) as unknown as Row[]).map((w) => {
    const stage = stageOf(w);
    const families = w.households[0]?.count ?? 0;
    const open = w.requests.filter((r) => r.status === "open").length;
    const missing = w.design === "theme" && stage === "setup" ? setupProgress(w, w.events, families, (id) => Object.hasOwn(premiumThemes, id)).missing : [];
    return { w, stage, families, open, missing, needsYou: STAGES[stage].tone === "act" || (open > 0 && stage !== "archived") };
  });
  const shown = all.filter((x) => view === "archived" ? x.stage === "archived" : x.stage !== "archived" && (view === "act" ? x.needsYou : view === "live" ? x.stage === "live" : true));
  const waiting = all.filter((x) => x.needsYou).length;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-maroon">Weddings</h1>
          <p className="mt-1 text-quiet">{waiting === 0 ? "Nothing is waiting for you." : waiting === 1 ? "1 wedding needs you." : `${waiting} weddings need you.`}</p>
        </div>
        <Link href="/studio/new" className="flex min-h-12 items-center rounded-full bg-sindoor px-6 font-semibold text-ivory no-underline">Add a customer</Link>
      </div>
      <nav aria-label="Filter weddings" className="mt-6 flex flex-wrap gap-2">
        {VIEWS.map(([id, label]) => <Link key={id} href={id ? `/studio?view=${id}` : "/studio"} aria-current={view === id ? "page" : undefined} className={`flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold no-underline ${view === id ? "border-maroon bg-maroon text-ivory" : "border-sand bg-white text-muted"}`}>{label}</Link>)}
      </nav>
      {shown.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-sand p-8 text-center text-quiet">{all.length === 0 ? "No customers yet. Add the first one when an order comes in on WhatsApp." : "No weddings in this list."}</p>
      ) : (
        <ul className="mt-6 divide-y divide-sand/70 overflow-hidden rounded-2xl border border-sand bg-white">
          {shown.map(({ w, stage, families, open, missing }) => (
            <li key={w.id}>
              <Link href={`/studio/w/${w.id}`} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 no-underline hover:bg-cream/40">
                <span className="min-w-0">
                  <b className="block font-display text-2xl text-maroon">{w.title}</b>
                  <span className="block text-sm text-muted">{formatAdLong(w.main_date)} ({daysUntil(w.main_date)} days) · {w.design === "classic" ? "First family design" : premiumThemes[w.theme]?.name ?? "No theme"} · {families} {families === 1 ? "family" : "families"}</span>
                  {missing.length > 0 && <span className="block text-sm text-quiet">Missing: {missing.slice(0, 3).join(", ")}{missing.length > 3 && ` and ${missing.length - 3} more`}</span>}
                </span>
                <span className="flex flex-wrap gap-2">
                  {open > 0 && <span className="rounded-full bg-sindoor px-3 py-1 text-sm font-semibold text-ivory">{open} {open === 1 ? "request" : "requests"}</span>}
                  <span className={`rounded-full px-3 py-1 text-sm font-semibold ${TONE[STAGES[stage].tone]}`}>{STAGES[stage].label}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
