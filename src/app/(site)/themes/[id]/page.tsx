import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CtaBand from "@/components/site/CtaBand";
import LiveDemoPhone from "@/components/site/LiveDemoPhone";
import ThemeCard from "@/components/site/ThemeCard";
import TryNames from "@/components/site/TryNames";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { demoHref, findTheme, siteThemes } from "@/lib/site/catalog";
import { JsonLd, breadcrumbs, service } from "@/lib/seo/jsonld";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return siteThemes.map((t) => ({ id: t.id }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = findTheme((await params).id);
  if (!t) return {};
  return {
    title: { absolute: `${t.searchPhrase} – ${t.name}` },
    description: `${t.description} Open the live demo.`,
    alternates: { canonical: `/themes/${t.id}` },
    openGraph: { title: `${t.name} · ${t.tagline}`, description: t.description, images: [{ url: t.thumb, width: 560, height: 931 }] },
  };
}

const included = [
  "Envelope with each guest family's name",
  "Wax seal that breaks on tap",
  "Painted doors that open in 3D",
  "Ganesh blessing",
  "Your names written in gold",
  "A card for every ceremony, with dress code",
  "Venue with a Google Maps button",
  "Add-to-calendar for guests",
  "Countdown to the wedding",
  "Blessings from your elders",
  "Dashboard: who opened it",
  "Wedding budget tracker",
];

export default async function ThemePage({ params }: Props) {
  const t = findTheme((await params).id);
  if (!t) notFound();
  const others = siteThemes.filter((o) => o.id !== t.id).slice(0, 4);
  return (
    <>
      <JsonLd
        data={[
          service({ name: `${t.name} wedding invitation`, description: t.description, path: `/themes/${t.id}`, image: t.thumb }),
          breadcrumbs([
            { name: "Themes", path: "/themes" },
            { name: t.name, path: `/themes/${t.id}` },
          ]),
        ]}
      />
      <section className="s-hero s-th-hero">
        <div className="s-hero-bg" style={{ backgroundImage: `url(${t.thumb})` }} aria-hidden="true" />
        <div className="s-wrap s-hero-in">
          <div className="s-hero-text">
            <nav aria-label="Breadcrumb" style={{ fontSize: 14, marginBottom: 14, opacity: 0.8 }}>
              <Link href="/themes">Themes</Link> / {t.name}
            </nav>
            <div className="s-th-meta">
              <span className="s-tag">{t.style}</span>
            </div>
            <h1>
              {t.name} <span>wedding invitation</span>
            </h1>
            <p className="s-hero-lead">{t.description}</p>
            <p className="s-th-best">Best for: {t.bestFor}</p>
            <p className="s-th-best">How it opens: {t.opening}</p>
            <div className="s-hero-links">
              <a className="s-btn s-btn-rani" href={demoHref(t.id)}>
                Open the full demo
              </a>
              <WhatsAppButton label={`I want ${t.name}`} message={`Hi PlanMyMarriage, I'd like the ${t.name} invitation for our wedding.`} />
            </div>
          </div>
          <LiveDemoPhone themeId={t.id} themeName={t.name} />
        </div>
      </section>

      <section className="s-section">
        <div className="s-wrap">
          <h2 className="s-h2">What&apos;s in every {t.name} invitation</h2>
          <p className="s-sub" style={{ marginBottom: 24 }}>
            Everything below comes with the theme. Ask for your own photos, wording or colours on WhatsApp.
          </p>
          <ul className="s-included">
            {included.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="s-section s-section-cream" id="try">
        <div className="s-wrap s-narrow">
          <div className="s-panel">
            <h2>See {t.name} with your names</h2>
            <p>Type your names and a guest family, then open it or send it to your family on WhatsApp.</p>
            <TryNames themes={siteThemes} initialTheme={t.id} />
          </div>
        </div>
      </section>

      <section className="s-section">
        <div className="s-wrap">
          <div className="s-row-head">
            <h2 className="s-h2">Other themes</h2>
            <Link className="s-link" href="/themes">
              All themes →
            </Link>
          </div>
          <div className="s-grid s-grid-themes">
            {others.map((o) => (
              <ThemeCard key={o.id} theme={o} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand title={`Love ${t.name}?`} text="Send us your wedding date. We reply within the hour." message={`Hi PlanMyMarriage, I'd like the ${t.name} invitation for our wedding.`} />
    </>
  );
}
