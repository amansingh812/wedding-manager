import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/site/PageHead";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import CtaBand from "@/components/site/CtaBand";
import { JsonLd, breadcrumbs } from "@/lib/seo/jsonld";
import { studio } from "@/config/studio";

export const metadata: Metadata = {
  title: "For wedding planners",
  description:
    "Wedding planners and managers: give your couples animated invitations, a shared guest list and a budget planner, made for them in 48 hours.",
  alternates: { canonical: "/for-planners" },
};

const gives = [
  ["Invitations your couples will show off", "Hand-painted, animated invitations with each family's name on the opening. Ready in about 48 hours."],
  ["Less chasing for you", "Timings, venues and maps for every ceremony on one link. Change a time once and every family sees it."],
  ["See who has opened it", "The couple's dashboard shows which families opened the invitation, so nobody is missed."],
  ["A budget everyone can see", "Estimate costs before booking, then track what's paid and due. Add yourself as a helper to keep it current."],
] as const;

const steps = [
  ["Tell us about your work", "Message us on WhatsApp with your city and the weddings you plan."],
  ["Share your couples' details", "Or pass on our link. We take it from there on WhatsApp."],
  ["We make it, you stay in charge", "You get the preview before the couple does, if you prefer."],
] as const;

export default function ForPlannersPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "For wedding planners", path: "/for-planners" },
        ])}
      />
      <PageHead
        kicker="For wedding planners and managers"
        title="Give your couples an invitation they'll remember"
        lead="You plan the wedding. We make the invitation, the guest list and the budget planner your couples share with their families, so you spend less time on WhatsApp forwards."
      >
        <div className="s-hero-links" style={{ marginTop: 22 }}>
          <WhatsAppButton label="Talk to us about partnering" message="Hi PlanMyMarriage, I'm a wedding planner and I'd like to know about working with you." />
          <Link className="s-btn s-btn-ghost" href="/demos">
            See live demos
          </Link>
        </div>
      </PageHead>

      <section className="s-section">
        <div className="s-wrap">
          <h2>What your couples get</h2>
          <div className="s-grid" style={{ marginTop: 24, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
            {gives.map(([h, p]) => (
              <div className="s-feature" key={h}>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="s-section s-section-cream">
        <div className="s-wrap">
          <h2>How working with us goes</h2>
          <ol className="s-steps" style={{ marginTop: 24, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", listStyle: "none", padding: 0 }}>
            {steps.map(([h, p]) => (
              <li key={h} className="s-step">
                <h3>{h}</h3>
                <p>{p}</p>
              </li>
            ))}
          </ol>
          <p className="s-note" style={{ marginTop: 18 }}>
            Partner terms are shared on WhatsApp. Every theme opens for any culture or mix of cultures, so you can offer it to every couple you work with.
          </p>
        </div>
      </section>

      <CtaBand
        title="Show your next couple a live demo"
        text={`Open any demo on your phone, type their names and send it to them. Questions? Message us, or find us on Instagram @${studio.instagram}.`}
        message="Hi PlanMyMarriage, I'm a wedding planner and I'd like to know about working with you."
      />
    </>
  );
}
