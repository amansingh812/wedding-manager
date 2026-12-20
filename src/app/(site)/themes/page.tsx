import type { Metadata } from "next";
import PageHead from "@/components/site/PageHead";
import CtaBand from "@/components/site/CtaBand";
import ThemeGallery from "@/components/site/ThemeGallery";
import { siteThemes } from "@/lib/site/catalog";

export const metadata: Metadata = {
  title: "Wedding invitation themes",
  description:
    "Hand-painted wedding invitation themes from across India: Pichwai, pastel palace, Rajasthani royal, South Indian temple and Madhubani. Open any as a live demo.",
  alternates: { canonical: "/themes" },
};

export default function ThemesPage() {
  return (
    <>
      <PageHead
        kicker="Themes"
        title="Art from where you come from"
        lead="Where your cultures meet. Each theme is hand-painted, has its own opening animation, and opens like a gift on your guests' phones. Tap any theme to see it up close and open its live demo."
      />
      <section className="s-section">
        <div className="s-wrap">
          <ThemeGallery themes={siteThemes} />
          <p className="s-note" style={{ marginTop: 26 }}>
            Don&apos;t see your community&apos;s style? We paint new themes on request: Punjabi, Bengali, Marathi, Gujarati and more. Ask us on WhatsApp.
          </p>
        </div>
      </section>
      <CtaBand title="Found a theme you love?" text="Send us its name and your wedding date. We reply within the hour." />
    </>
  );
}
