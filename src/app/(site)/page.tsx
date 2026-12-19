import type { Metadata } from "next";
import Link from "next/link";
import CtaBand from "@/components/site/CtaBand";
import FaqList from "@/components/site/FaqList";
import ThemeCard from "@/components/site/ThemeCard";
import TryNames from "@/components/site/TryNames";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { EyeIcon, LinkIcon, WalletIcon } from "@/components/site/icons";
import { studio } from "@/config/studio";
import { siteThemes } from "@/lib/site/catalog";
import { homeFaqs } from "@/lib/site/faq";
import { features } from "@/lib/site/features";

export const metadata: Metadata = {
  title: { absolute: `Digital wedding invitations for Indian families · ${studio.name}` },
  description: `Hand-painted, animated digital wedding invitations that open like a gift. A named link for every guest family, guest tracking and a budget tracker. Ready in ${studio.turnaroundHours} hours, ordered on WhatsApp.`,
  alternates: { canonical: "/" },
};

const icons = { links: LinkIcon, tracking: EyeIcon, budget: WalletIcon } as const;

/** Home page: six short sections, each linking to its own page for detail. */
export default function HomePage() {
  const heroTheme = siteThemes[0];
  return (
    <>
      {/* 1. Hero: a real invitation playing inside a phone, and "type your names" */}
      <section className="s-hero">
        <div className="s-hero-bg" style={{ backgroundImage: `url(${heroTheme.art})` }} aria-hidden="true" />
        <div className="s-wrap s-hero-in">
          <div className="s-hero-text">
            <p className="s-hero-kick s-deva">॥ शुभ विवाह · निमंत्रण ॥</p>
            <h1>
              Your wedding invitation, <span>opened like a gift.</span>
            </h1>
            <p className="s-hero-lead">
              Hand-painted, animated invitations in your region&apos;s art. Every family gets a link with their name on it, and you see who has
              opened it.
            </p>
            <div className="s-hero-try">
              <p>Type your names and watch it open:</p>
              <TryNames themes={siteThemes} compact />
            </div>
            <div className="s-hero-links">
              <Link className="s-btn s-btn-ghost" href="/demos">
                See all demos
              </Link>
              <WhatsAppButton label="WhatsApp us" />
            </div>
          </div>
          <div className="s-hero-phone">
            <div className="s-phone" aria-label="Live demo of the Divine Love invitation">
              <iframe
                src={`/demo/${heroTheme.id}?embed=1`}
                title={`Live demo: ${heroTheme.name} invitation`}
                loading="lazy"
                width={375}
                height={780}
              />
            </div>
            <p className="s-phone-cap">Live demo · tap the seal</p>
          </div>
        </div>
      </section>

      {/* 2. Trust strip */}
      <section className="s-trust" aria-label="Why families choose us">
        <div className="s-wrap s-trust-in">
          <p>
            <b>Made for you</b> by hand, every couple
          </p>
          <p>
            <b>{studio.turnaroundHours} hours</b> to your finished invitation
          </p>
          <p>
            <b>1 link</b> per guest family
          </p>
          <p>
            <b>No app</b> guests just tap
          </p>
        </div>
      </section>

      {/* 3. Themes preview */}
      <section className="s-section">
        <div className="s-wrap">
          <div className="s-row-head">
            <div>
              <h2 className="s-h2">Art from where you come from</h2>
              <p className="s-sub">Each theme is painted in a regional Indian style. Tap one to open it as a live invitation.</p>
            </div>
            <Link className="s-link" href="/themes">
              See all themes →
            </Link>
          </div>
          <div className="s-grid s-grid-themes">
            {siteThemes.slice(0, 4).map((t, i) => (
              <ThemeCard key={t.id} theme={t} priority={i === 0} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. How it works */}
      <section className="s-section s-section-dark">
        <div className="s-wrap">
          <div className="s-row-head">
            <div>
              <h2 className="s-h2">You send details. We make everything.</h2>
              <p className="s-sub">No laptop, no website editor. Just WhatsApp.</p>
            </div>
            <Link className="s-link" href="/how-it-works" style={{ color: "var(--haldi)" }}>
              How it works →
            </Link>
          </div>
          <ol className="s-steps" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            <li className="s-step">
              <h3>Choose a theme</h3>
              <p>Open the live demos and pick the one that feels like your family.</p>
            </li>
            <li className="s-step">
              <h3>Send details on WhatsApp</h3>
              <p>Names, ceremonies, venues and your guest list. We make the whole invitation.</p>
            </li>
            <li className="s-step">
              <h3>Share named links</h3>
              <p>In {studio.turnaroundHours} hours, every family gets their own link. You see who opened it.</p>
            </li>
          </ol>
        </div>
      </section>

      {/* 5. Features */}
      <section className="s-section">
        <div className="s-wrap">
          <div className="s-row-head">
            <div>
              <h2 className="s-h2">More than an invitation</h2>
              <p className="s-sub">Every invitation comes with a dashboard for the couple and their family.</p>
            </div>
            <Link className="s-link" href="/features">
              All features →
            </Link>
          </div>
          <div className="s-steps">
            {features
              .filter((f) => f.home)
              .map((f) => {
                const Icon = icons[f.id as keyof typeof icons];
                return (
                  <article key={f.id} className="s-feature">
                    <span className="s-feature-icon">
                      <Icon />
                    </span>
                    <h3>{f.title}</h3>
                    <p>{f.short}</p>
                  </article>
                );
              })}
          </div>
        </div>
      </section>

      {/* 6. Short FAQ */}
      <section className="s-section s-section-cream">
        <div className="s-wrap s-narrow">
          <div className="s-row-head">
            <h2 className="s-h2">Questions families ask</h2>
            <Link className="s-link" href="/faq">
              All questions →
            </Link>
          </div>
          <FaqList items={homeFaqs} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
