import type { Metadata } from "next";
import PageHead from "@/components/site/PageHead";
import CtaBand from "@/components/site/CtaBand";
import ThemeCard from "@/components/site/ThemeCard";
import TryNames from "@/components/site/TryNames";
import { siteThemes } from "@/lib/site/catalog";

export const metadata: Metadata = {
  title: "Live wedding invitation demos",
  description:
    "Open a live demo of an animated digital wedding invitation, or type your own names and see your invitation open on your phone.",
  alternates: { canonical: "/demos" },
};

export default function DemosPage() {
  return (
    <>
      <PageHead
        kicker="Demos"
        title="Open a live invitation"
        lead="See exactly what your guests will see: the envelope with their family's name, the doors opening, Ganesh's blessing and your names in gold. Best on your phone."
      />
      <section className="s-section">
        <div className="s-wrap">
          <div className="s-panel">
            <h2>Try it with your names</h2>
            <p>Type your names and a guest family. The demo opens with them on the envelope and in gold.</p>
            <TryNames themes={siteThemes} />
          </div>
        </div>
      </section>
      <section className="s-section s-section-cream">
        <div className="s-wrap">
          <div className="s-row-head">
            <div>
              <h2 className="s-h2">Every theme, live</h2>
              <p className="s-sub">Each one opens as a full invitation with sample names.</p>
            </div>
          </div>
          <div className="s-grid s-grid-themes">
            {siteThemes.map((t) => (
              <ThemeCard key={t.id} theme={t} />
            ))}
          </div>
        </div>
      </section>
      <CtaBand title="Like what you see?" text="Tell us which demo you liked and your wedding date." />
    </>
  );
}
