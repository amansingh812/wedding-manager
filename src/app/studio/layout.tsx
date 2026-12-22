import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/admin/actions";
import { authConfigured, getAccess } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Studio", template: "%s · Studio" }, robots: { index: false, follow: false } };

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  if (!authConfigured()) redirect("/admin/login");
  const { studio } = await getAccess();
  if (!studio) redirect("/admin/login"); // couples are sent on to their own dashboard from there
  return (
    <div className="admin min-h-svh bg-[#F6EFE2]">
      <header className="bg-maroon text-ivory">
        <div className="mx-auto flex max-w-[1080px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 sm:px-8">
          <Link href="/studio" className="font-display text-2xl text-ivory no-underline">PlanMyMarriage Studio</Link>
          <nav aria-label="Studio" className="flex gap-5 text-[15px]">
            <Link href="/studio" className="py-2 text-gold-light no-underline hover:text-ivory">Weddings</Link>
            <Link href="/studio/new" className="py-2 text-gold-light no-underline hover:text-ivory">New customer</Link>
          </nav>
          <form action={signOut} className="ml-auto"><button className="py-2 text-sm text-gold-light hover:text-ivory">Sign out</button></form>
        </div>
      </header>
      <main className="mx-auto max-w-[1080px] px-5 pb-16 pt-8 sm:px-8">{children}</main>
    </div>
  );
}
