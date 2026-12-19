import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CtaBand from "@/components/site/CtaBand";
import PageHead from "@/components/site/PageHead";
import { JsonLd, article, breadcrumbs } from "@/lib/seo/jsonld";
import { findGuide, guides, type Block } from "@/lib/site/guides";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = findGuide((await params).slug);
  if (!g) return {};
  return {
    title: { absolute: g.title },
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { type: "article", title: g.title, description: g.description, publishedTime: g.published, images: [{ url: "/themes/divine-love/invite-640.webp", width: 560, height: 931 }] },
  };
}

const fmt = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Blk({ b }: { b: Block }) {
  if ("p" in b) return <p>{b.p}</p>;
  if ("list" in b)
    return (
      <ul>
        {b.list.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    );
  if ("wording" in b)
    return (
      <table className="s-wording">
        <thead>
          <tr>
            <th>Hindi</th>
            <th>Say it as</th>
            <th>Meaning</th>
          </tr>
        </thead>
        <tbody>
          {b.wording.map((w) => (
            <tr key={w.deva}>
              <td className="s-deva" lang="hi">
                {w.deva}
              </td>
              <td>{w.roman}</td>
              <td>{w.meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  return (
    <blockquote className="s-sample">
      {b.sample.map((line) => (
        <p key={line} lang={/[\u0900-\u097F]/.test(line) ? "hi" : undefined} className={/[\u0900-\u097F]/.test(line) ? "s-deva" : undefined}>
          {line}
        </p>
      ))}
    </blockquote>
  );
}

export default async function GuidePage({ params }: Props) {
  const g = findGuide((await params).slug);
  if (!g) notFound();
  return (
    <>
      <JsonLd
        data={[
          article({ title: g.title, description: g.description, path: `/guides/${g.slug}`, published: g.published }),
          breadcrumbs([
            { name: "Guides", path: "/guides" },
            { name: g.title, path: `/guides/${g.slug}` },
          ]),
        ]}
      />
      <PageHead kicker="Guide" title={g.title}>
        <p className="s-lead" style={{ fontSize: 15 }}>
          <Link href="/guides">Guides</Link> · {fmt(g.published)}
        </p>
      </PageHead>
      <section className="s-section">
        <div className="s-wrap s-narrow s-prose">
          <p className="s-answer">{g.answer}</p>
          {g.sections.map((s) => (
            <div key={s.h}>
              <h2>{s.h}</h2>
              {s.blocks.map((b, i) => (
                <Blk key={i} b={b} />
              ))}
            </div>
          ))}
        </div>
      </section>
      <CtaBand title="Want your invitation worded like this?" text="Send us your family's wording on WhatsApp. We set it in Hindi, English or both." />
    </>
  );
}
