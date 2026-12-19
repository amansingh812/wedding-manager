import type { Metadata } from "next";
import PageHead from "@/components/site/PageHead";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { studio } from "@/config/studio";

export const metadata: Metadata = {
  title: "Contact",
  description: "Message PlanMyMarriage on WhatsApp about your wedding invitation. We reply within the hour.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHead kicker="Contact" title="Talk to us" lead="The quickest way is WhatsApp. Send your wedding date and the theme you like, and we reply within the hour." />
      <section className="s-section">
        <div className="s-wrap s-narrow">
          <div className="s-panel">
            <h2>WhatsApp</h2>
            {studio.whatsapp ? (
              <>
                <p>Chat with us about themes, your guest list and pricing.</p>
                <WhatsAppButton />
              </>
            ) : (
              <p>Our WhatsApp number is being set up. Please check back soon, or reach us on Instagram meanwhile.</p>
            )}
          </div>
          <div className="s-panel" style={{ marginTop: 18 }}>
            <h2>Instagram</h2>
            <p>New invitation reels every day.</p>
            <a className="s-btn s-btn-ghost" href={`https://www.instagram.com/${studio.instagram}/`} target="_blank" rel="noopener noreferrer">
              @{studio.instagram}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
