import type { Metadata } from "next";
import PageHead from "@/components/site/PageHead";
import CtaBand from "@/components/site/CtaBand";
import DemoViews from "@/components/site/DemoViews";
import QrToPhone from "@/components/site/QrToPhone";
import ThemeCard from "@/components/site/ThemeCard";
import TryNames from "@/components/site/TryNames";
import WalkthroughVideo from "@/components/site/WalkthroughVideo";
import { siteThemes } from "@/lib/site/catalog";

export const metadata: Metadata = {
  title: "Live wedding invitation demos",
  description:
    "Open a live animated wedding invitation, try it with your own names, see the couple's dashboard, and send the demo to your family on WhatsApp.",
  alternates: { canonical: "/demos" },
};

export default function DemosPage() {
  return (
    <>
      <PageHead
        kicker="Demos"
        title="Open a live invitation"
        lead="See exactly what your guests will see, and what you will see: who has opened it. Best on your phone."
      />
      <section className="s-section">
        <div className="s-wrap">
          <div className="s-panel">
            <h2>Try it with your names</h2>
            <p>Type your names and a guest family. Open the demo, or send it to your parents on WhatsApp.</p>
            <TryNames themes={siteThemes} />
          </div>
          <div style={{ marginTop: 18 }}>
            <QrToPhone />
          </div>
        </div>
      </section>
      <section className="s-section s-section-dark">
        <div className="s-wrap s-split">
          <div>
            <h2 className="s-h2">Prefer to watch?</h2>
            <p className="s-sub">A 30-second walkthrough of a whole invitation opening on a phone, from the family&apos;s envelope to the venue.</p>
          </div>
          <WalkthroughVideo />
        </div>
      </section>
      <section className="s-section s-section-cream">
        <div className="s-wrap">
          <h2 className="s-h2" style={{ marginBottom: 18 }}>
            Guest view and couple view
          </h2>
          <DemoViews />
        </div>
      </section>
      <section className="s-section">
        <div className="s-wrap">
          <div className="s-row-head">
            <div>
              <h2 className="s-h2">Every theme, live</h2>
              <p className="s-sub">Each one has its own page and opens as a full invitation.</p>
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
