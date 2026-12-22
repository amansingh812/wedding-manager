import type { Metadata } from "next";
import { NewWeddingForm } from "@/components/studio/StudioForms";
import { siteThemes } from "@/lib/site/catalog";
import { getStudio } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "New customer" };

export default async function NewCustomerPage() {
  if (!(await getStudio())) return null;
  return (
    <>
      <h1 className="font-display text-4xl text-maroon">New customer</h1>
      <p className="mb-6 mt-1 max-w-[62ch] text-quiet">Enter what they told you on WhatsApp. Next you&apos;ll get a private link to send them, and they fill in the rest.</p>
      <NewWeddingForm themes={siteThemes.map(({ id, name }) => ({ id, name }))} />
    </>
  );
}
