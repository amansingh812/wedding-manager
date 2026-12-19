import type { Faq } from "@/lib/site/faq";

/** Questions as open/close rows. Answers stay in the page HTML, so search engines read them. */
export default function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="s-faq">
      {items.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
