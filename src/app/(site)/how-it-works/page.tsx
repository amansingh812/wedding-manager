import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/site/PageHead";
import CtaBand from "@/components/site/CtaBand";
import { studio } from "@/config/studio";
import { JsonLd, howTo } from "@/lib/seo/jsonld";
import WalkthroughVideo from "@/components/site/WalkthroughVideo";

export const metadata: Metadata = {
  title: "How it works",
  description: `Choose a theme, send your details on WhatsApp, and get your animated wedding invitation in ${studio.turnaroundHours} hours with a named link for every guest family.`,
  alternates: { canonical: "/how-it-works" },
};

const steps = [
  {
    h: "Choose a theme",
    p: "Open the live demos and pick the one that feels like your family. Not sure? Tell us your community and style and we suggest one.",
  },
  {
    h: "Send your details on WhatsApp",
    p: "Your names, families, ceremony dates and venues, any photos or wording, and your guest list. No forms, no website editor.",
  },
  {
    h: `Get it in ${studio.turnaroundHours} hours`,
    p: "We make the whole invitation and a personal link for every guest family. You check it, ask for changes, and we refine it with you.",
  },
  {
    h: "Send each family their link",
    p: "Share the links on WhatsApp. Each family opens an invitation with their own name on the envelope, with no app to install.",
  },
  {
    h: "See who opened it",
    p: "Your dashboard shows which families opened their invitation. Resend to anyone who hasn't with one tap, and track your wedding budget in the same place.",
  },
];

const timeline = [
  { when: "Day 1", what: "You message us on WhatsApp with your date and the theme you like. We reply within the hour." },
  { when: "Same day", what: "You send your details and guest list. We agree the price and any special touches with you." },
  { when: `Within ${studio.turnaroundHours} hours`, what: "Your invitation is ready with a link for every family. You check it on your phone." },
  { when: "Before sending", what: "Ask for any changes: wording, photos, colours, Hindi lines. We make them with you." },
  { when: "4–6 weeks before", what: "You send each family their link on WhatsApp and watch your dashboard as they open it." },
  { when: "Wedding week", what: "Resend to families who haven't opened it. Change a time or venue once; every link updates." },
  { when: `${studio.liveMonthsAfter} months after`, what: "The invitation stays online until then, so families can look back at it." },
];

export default function HowItWorksPage() {
  return (
    <>
      <JsonLd
        data={howTo(
          "How to get an animated digital wedding invitation",
          `Choose a theme, send your details on WhatsApp and share a named link with every guest family, in about ${studio.turnaroundHours} hours.`,
          steps,
          `PT${studio.turnaroundHours}H`,
        )}
      />
      <PageHead
        kicker="How it works"
        title="You send details. We make everything."
        lead={`From your first WhatsApp message to a finished invitation in about ${studio.turnaroundHours} hours. You never touch a laptop or a website editor.`}
      />
      <section className="s-section">
        <div className="s-wrap">
          <ol className="s-steps" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", listStyle: "none", padding: 0, margin: 0 }}>
            {steps.map((s) => (
              <li key={s.h} className="s-step">
                <h2 style={{ fontSize: 24 }}>{s.h}</h2>
                <p>{s.p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="s-section s-section-dark">
        <div className="s-wrap s-split">
          <div>
            <p className="s-kicker" style={{ color: "var(--haldi)" }}>
              What your guests see
            </p>
            <h2 className="s-h2">30 seconds, start to finish</h2>
            <p className="s-sub">
              The family&apos;s name on the envelope, the seal, painted doors, Ganesh&apos;s blessing, your names in gold, then every ceremony and the
              venue.
            </p>
            <p style={{ marginTop: 18 }}>
              <Link className="s-btn s-btn-haldi" href="/demos">
                Try it with your names
              </Link>
            </p>
          </div>
          <WalkthroughVideo />
        </div>
      </section>
      <section className="s-section">
        <div className="s-wrap s-narrow">
          <h2 className="s-h2" style={{ marginBottom: 12 }}>
            What happens when
          </h2>
          <ol className="s-when">
            {timeline.map((t) => (
              <li key={t.when}>
                <b>{t.when}</b>
                <p>{t.what}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="s-section s-section-cream">
        <div className="s-wrap s-narrow s-prose">
          <h2 className="s-h2" style={{ marginTop: 0 }}>What to send us</h2>
          <ul>
            <li>Your names and your parents&apos; names, as you want them written</li>
            <li>Every ceremony: name, date, time, venue and dress code if any</li>
            <li>Your guest list: one line per family, e.g. &quot;Sharma Parivar&quot;</li>
            <li>Which families are invited to which ceremonies</li>
            <li>Optional: photos, a family message, Hindi wording, your colours</li>
          </ul>
          <p>
            Want to see it first? <Link className="s-link" href="/demos">Open a live demo</Link> with your own names.
          </p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
