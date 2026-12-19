import type { Metadata } from "next";
import "@fontsource/rozha-one/400.css";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "@fontsource/mukta/700.css";
import "@fontsource/tiro-devanagari-hindi/400.css";
import "@/components/site/site.css";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import { studio } from "@/config/studio";
import { JsonLd, organization, website } from "@/lib/seo/jsonld";

export const metadata: Metadata = {
  metadataBase: new URL(studio.url),
  title: { default: `${studio.name} · Animated digital wedding invitations in India`, template: `%s · ${studio.name}` },
  description:
    "Hand-painted, animated digital wedding invitations for Indian families. A named link for every guest family, guest tracking and a budget tracker. Ready in 48 hours.",
  robots: { index: true, follow: true },
  openGraph: { siteName: studio.name, locale: "en_IN", type: "website", images: [{ url: "/themes/divine-love/invite-640.webp", width: 560, height: 931 }] },
  twitter: { card: "summary_large_image" },
};

/** Public PlanMyMarriage site: shared header and footer for every page. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="s-root">
      <JsonLd data={[organization(), website()]} />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
