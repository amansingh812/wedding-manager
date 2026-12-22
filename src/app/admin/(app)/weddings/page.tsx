import type { Metadata } from "next";
import { openWedding } from "@/app/admin/actions";
import { getAccess } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your weddings" };

/** For someone helping with more than one wedding. */
export default async function WeddingsPage() {
  const { weddings, member } = await getAccess();
  return (
    <>
      <h1 className="font-display text-4xl text-maroon">Your weddings</h1>
      <ul className="mt-6 space-y-3">
        {weddings.map((w) => (
          <li key={w.id}>
            <form action={openWedding}>
              <input type="hidden" name="wedding" value={w.id} />
              <button className="flex w-full items-center justify-between rounded-2xl border border-sand bg-white px-5 py-4 text-left hover:border-gold">
                <span className="font-display text-2xl text-maroon">{w.title}</span>
                <span className="text-sm font-semibold text-sindoor">{w.id === member?.weddingId ? "Open now" : "Open"}</span>
              </button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
