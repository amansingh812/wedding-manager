import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PremiumInvite from "@/components/premium/PremiumInvite";
import { toCeremony, toWedding, WEDDING_COLUMNS, type EventRow, type WeddingRow } from "@/lib/data/supabase-store";
import { contentFromWedding, themeOf } from "@/lib/premium/from-wedding";
import { authConfigured, createAuthClient, getMembership } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

/** The couple's own invitation before it is published. Only their family and the studio can open it. */
export default async function PreviewPage() {
  if (!authConfigured()) redirect("/admin/login");
  const { member } = await getMembership();
  if (!member) redirect("/admin/login");
  const sb = await createAuthClient();
  const [{ data: w }, { data: es }, { data: h }] = await Promise.all([
    sb.from("weddings").select(WEDDING_COLUMNS).eq("id", member.weddingId).single(),
    sb.from("events").select("*").eq("wedding_id", member.weddingId).eq("is_published", true),
    sb.from("households").select("display_name").eq("wedding_id", member.weddingId).order("created_at").limit(1).maybeSingle(),
  ]);
  if (!w) redirect("/admin");
  const wedding = toWedding(w as unknown as WeddingRow);
  return (
    <>
      <PremiumInvite theme={themeOf(wedding)} content={contentFromWedding(wedding, ((es ?? []) as EventRow[]).map(toCeremony))} guest={h?.display_name ?? "Sharma Parivar"} />
      <Link href="/admin/setup?step=review" className="fixed left-3 top-3 z-[200] rounded-full bg-[rgba(27,11,16,.82)] px-4 py-2.5 text-sm font-semibold text-ivory no-underline">Preview · Close</Link>
    </>
  );
}
