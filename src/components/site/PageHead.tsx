/** The title block at the top of every inner page. */
export default function PageHead({ kicker, title, lead, children }: { kicker?: string; title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <section className="s-pagehead">
      <div className="s-wrap">
        {kicker && <p className="s-kicker">{kicker}</p>}
        <h1>{title}</h1>
        {lead && <p className="s-lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
