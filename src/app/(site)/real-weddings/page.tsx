import type { Metadata } from "next";
import Image from "next/image";
import PageHead from "@/components/site/PageHead";
import CtaBand from "@/components/site/CtaBand";
import WalkthroughVideo from "@/components/site/WalkthroughVideo";

export const metadata: Metadata = {
  title: "Real weddings",
  description: "Real wedding invitations made by PlanMyMarriage: Nirajan and Ashika's Mithila-art invitation, with a named link for every family and six ceremonies.",
  alternates: { canonical: "/real-weddings" },
};

/** Nirajan & Ashika's ceremonies, as they appear on their invitation. */
const ceremonies = [
  { img: "tilak-matkor", name: "Tilak & Matkor", deva: "तिलक आ मटकोर" },
  { img: "haldi", name: "Haldi", deva: "हल्दी" },
  { img: "mehendi", name: "Mehendi", deva: "मेहेन्दी" },
  { img: "baraat", name: "Baraat / Janti", deva: "बरियात" },
  { img: "bibah", name: "Bibah", deva: "बिहे" },
  { img: "reception", name: "Reception", deva: "भोज" },
];

export default function RealWeddingsPage() {
  return (
    <>
      <PageHead kicker="Real weddings" title="Invitations families have sent" lead="Every couple's invitation is different. These are real ones, shared with each family's permission." />

      <section className="s-section">
        <div className="s-wrap s-split">
          <div>
            <p className="s-kicker">28 February 2027 · Fagun 16, 2083 BS</p>
            <h2 className="s-h2">Nirajan &amp; Ashika</h2>
            <p className="s-sub">
              The invitation that started PlanMyMarriage, painted in Mithila art: fish, peacocks and lotus on the walls of a decorated
              courtyard, with a card for each of their six ceremonies.
            </p>
            <h3 style={{ fontSize: 24, marginTop: 26 }}>What their invitation includes</h3>
            <ul className="s-ticks">
              <li>Carved doors that open to Ganesh in Mithila style, then the couple&apos;s names and a countdown</li>
              <li>All six ceremonies, each with its own date, dress code and painted card</li>
              <li>Dates in both the Nepali (Bikram Sambat) and English calendars</li>
              <li>A named link for each guest family, sent on WhatsApp</li>
              <li>A family dashboard showing who opened their invitation, ceremony by ceremony</li>
            </ul>
            <p style={{ marginTop: 22 }}>
              <a className="s-btn s-btn-rani" href="/i/nirajan-ashika" target="_blank" rel="noopener noreferrer">
                Open their invitation
              </a>
            </p>
          </div>
          <figure className="s-video" style={{ maxWidth: 300 }}>
            <div className="s-video-frame">
              <Image
                src="/images/cards/doors.webp"
                alt="The carved doors that open Nirajan and Ashika's invitation"
                width={540}
                height={954}
                style={{ display: "block", width: "100%", height: "auto", borderRadius: 30 }}
              />
            </div>
            <figcaption>The opening doors of their invitation</figcaption>
          </figure>
        </div>
      </section>

      <section className="s-section s-section-cream">
        <div className="s-wrap">
          <h2 className="s-h2" style={{ marginBottom: 6 }}>
            Six ceremonies, one invitation
          </h2>
          <p className="s-sub" style={{ marginBottom: 22 }}>
            Each ceremony has its own painted card. Families invited to only some ceremonies see only those.
          </p>
          <div className="s-gallery">
            {ceremonies.map((c) => (
              <figure key={c.name}>
                <Image src={`/images/cards/${c.img}.webp`} alt={`${c.name} ceremony art from their invitation`} width={400} height={500} />
                <figcaption>
                  {c.name}
                  <span className="s-deva">{c.deva}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="s-section">
        <div className="s-wrap s-split">
          <div>
            <h2 className="s-h2">Your wedding next</h2>
            <p className="s-sub">
              We add new real weddings here, with each family&apos;s permission, as their invitations go out. Here is how one of our India themes
              opens.
            </p>
          </div>
          <WalkthroughVideo />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
