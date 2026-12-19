import { absoluteUrl, studio } from "@/config/studio";
import type { Faq } from "@/lib/site/faq";

/**
 * schema.org structured data. Search engines and AI assistants read these to know exactly what the
 * business is, what each page offers and the answers to common questions.
 */
type Json = Record<string, unknown>;

/** Renders one JSON-LD block. "<" is escaped so page text can never close the script tag. */
export function JsonLd({ data }: { data: Json | Json[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

const orgId = () => absoluteUrl("/#organization");

export function organization(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": orgId(),
    name: studio.name,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icon.png"),
    description:
      "Hand-painted, animated digital wedding invitations for Indian families, with a named link for every guest family, guest tracking and a budget tracker.",
    areaServed: { "@type": "Country", name: "India" },
    sameAs: [`https://www.instagram.com/${studio.instagram}/`],
    ...(studio.whatsapp
      ? { contactPoint: { "@type": "ContactPoint", contactType: "customer service", telephone: `+${studio.whatsapp}`, availableLanguage: ["English", "Hindi"] } }
      : {}),
  };
}

export function website(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    url: absoluteUrl("/"),
    name: studio.name,
    inLanguage: "en-IN",
    publisher: { "@id": orgId() },
  };
}

export function faqPage(items: Faq[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function howTo(name: string, description: string, steps: { h: string; p: string }[], totalTime?: string): Json {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description,
    ...(totalTime ? { totalTime } : {}),
    step: steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.h, text: s.p })),
  };
}

export function breadcrumbs(items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function service(opts: { name: string; description: string; path: string; image: string }): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    serviceType: "Digital wedding invitation",
    description: opts.description,
    url: absoluteUrl(opts.path),
    image: absoluteUrl(opts.image),
    areaServed: { "@type": "Country", name: "India" },
    provider: { "@id": orgId() },
  };
}

export function article(opts: { title: string; description: string; path: string; published: string; image?: string }): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.title,
    description: opts.description,
    url: absoluteUrl(opts.path),
    mainEntityOfPage: absoluteUrl(opts.path),
    datePublished: opts.published,
    dateModified: opts.published,
    inLanguage: "en-IN",
    ...(opts.image ? { image: absoluteUrl(opts.image) } : {}),
    author: { "@id": orgId() },
    publisher: { "@id": orgId() },
  };
}
