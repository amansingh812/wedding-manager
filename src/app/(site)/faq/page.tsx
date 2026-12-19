import type { Metadata } from "next";
import PageHead from "@/components/site/PageHead";
import CtaBand from "@/components/site/CtaBand";
import FaqList from "@/components/site/FaqList";
import { faqs, type Faq } from "@/lib/site/faq";
import { JsonLd, faqPage } from "@/lib/seo/jsonld";

export const metadata: Metadata = {
  title: "Questions about digital wedding invitations",
  description:
    "Answers to what Indian families ask about digital wedding invitations: how guests open them, Hindi wording, changing details, guest tracking, delivery time and payment.",
  alternates: { canonical: "/faq" },
};

const groups: Faq["group"][] = ["Basics", "Your invitation", "Guests", "Ordering"];

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqPage(faqs)} />
      <PageHead kicker="FAQ" title="Questions families ask" lead="Short answers first. Anything else, ask us on WhatsApp: we reply within the hour." />
      <section className="s-section">
        <div className="s-wrap s-narrow">
          {groups.map((g) => (
            <div key={g}>
              <h2 className="s-faq-group">{g}</h2>
              <FaqList items={faqs.filter((f) => f.group === g)} />
            </div>
          ))}
        </div>
      </section>
      <CtaBand title="Still have a question?" text="Ask us on WhatsApp. We reply within the hour." />
    </>
  );
}
