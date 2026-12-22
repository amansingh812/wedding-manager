import type { Metadata } from "next";
import { RequestForm } from "@/components/admin/SetupForms";
import { formatAd } from "@/lib/format";
import { createAuthClient, getMembership } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Ask for a change" };

const LABEL = { open: "Waiting", done: "Done", declined: "Not possible" } as const;

export default async function RequestsPage() {
  const { member } = await getMembership();
  if (!member) return null;
  const sb = await createAuthClient();
  const { data } = await sb.from("requests").select("id, body, status, reply, created_at").eq("wedding_id", member.weddingId).order("created_at", { ascending: false });
  const rows = (data ?? []) as { id: string; body: string; status: keyof typeof LABEL; reply: string | null; created_at: string }[];
  return (
    <>
      <h1 className="font-display text-4xl text-maroon">Ask for a change</h1>
      <p className="mb-6 mt-1 max-w-[62ch] text-quiet">For names, the date, the theme or anything else that is locked once your invitation is live.</p>
      {member.role === "admin" && <RequestForm />}
      {rows.length > 0 && (
        <ul className="mt-6 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-2xl border border-sand bg-white p-5">
              <p className="whitespace-pre-line text-ink">{r.body}</p>
              <p className="mt-2 text-sm text-quiet">{formatAd(r.created_at.slice(0, 10))} · <b>{LABEL[r.status]}</b></p>
              {r.reply && <p className="mt-3 whitespace-pre-line rounded-xl bg-cream px-4 py-3 text-ink">{r.reply}</p>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
