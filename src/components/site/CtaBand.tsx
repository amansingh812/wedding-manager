import WhatsAppButton from "./WhatsAppButton";

/** Closing call to action used at the bottom of pages. */
export default function CtaBand({
  title = "Let's make the first thing your guests see beautiful.",
  text = "Message us with your wedding date. We reply within the hour.",
  message,
}: {
  title?: string;
  text?: string;
  message?: string;
}) {
  return (
    <section className="s-cta">
      <div className="s-wrap">
        <span className="s-cta-deva s-deva">॥ आपका स्वागत है ॥</span>
        <h2>{title}</h2>
        <p>{text}</p>
        <WhatsAppButton message={message} />
      </div>
    </section>
  );
}
