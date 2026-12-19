import type { Metadata } from "next";
import PageHead from "@/components/site/PageHead";
import CtaBand from "@/components/site/CtaBand";

export const metadata: Metadata = {
  title: "Real weddings",
  description: "Real wedding invitations made by PlanMyMarriage and how families used them.",
  alternates: { canonical: "/real-weddings" },
};

export default function RealWeddingsPage() {
  return (
    <>
      <PageHead kicker="Real weddings" title="Invitations families have sent" lead="Every couple's invitation is different. Here are the real ones, shared with each family's permission." />
      <section className="s-section">
        <div className="s-wrap">
          <div className="s-cards">
            <article className="s-card">
              <p className="s-kicker" style={{ marginBottom: 6 }}>28 February 2027 · Biratnagar &amp; Gaighat</p>
              <h2 style={{ fontSize: 30 }}>Nirajan &amp; Ashika</h2>
              <p>
                The invitation that started PlanMyMarriage: Mithila art, painted doors that open to Ganesh, a named link for every family, and the
                family&apos;s own dashboard to see who opened it.
              </p>
              <a className="s-btn s-btn-rani" href="/i/nirajan-ashika" target="_blank" rel="noopener noreferrer">
                Open their invitation
              </a>
            </article>
            <article className="s-card" style={{ background: "var(--cream)" }}>
              <h2 style={{ fontSize: 30 }}>Your wedding next</h2>
              <p>We add new real weddings here, with each family&apos;s permission, as their invitations go out.</p>
            </article>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
