import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/site/PageHead";
import CtaBand from "@/components/site/CtaBand";
import { guides } from "@/lib/site/guides";

export const metadata: Metadata = {
  title: "Wedding invitation guides",
  description: "Practical guides for Indian families: wedding invitation wording in Hindi, sending invitations on WhatsApp, and more.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <>
      <PageHead kicker="Guides" title="Wedding invitation guides" lead="Short, practical answers to what families ask us most, from Hindi wording to sending invitations on WhatsApp." />
      <section className="s-section">
        <div className="s-wrap">
          <div className="s-cards">
            {guides.map((g) => (
              <article key={g.slug} className="s-card">
                <h2 style={{ fontSize: 26 }}>
                  <Link href={`/guides/${g.slug}`} style={{ textDecoration: "none" }}>
                    {g.title}
                  </Link>
                </h2>
                <p>{g.description}</p>
                <Link className="s-link" href={`/guides/${g.slug}`} style={{ display: "inline-block", marginTop: 12 }}>
                  Read the guide →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
