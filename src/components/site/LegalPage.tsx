import PageHead from "./PageHead";

/** Shared shell for the privacy, terms and refund pages. */
export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <PageHead title={title} lead={`Last updated ${updated}`} />
      <section className="s-section">
        <div className="s-wrap s-narrow s-prose">{children}</div>
      </section>
    </>
  );
}
