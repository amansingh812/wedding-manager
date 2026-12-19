import type { Metadata } from "next";
import LegalPage from "@/components/site/LegalPage";
import { studio } from "@/config/studio";

export const metadata: Metadata = { title: "Terms of service", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of service" updated="19 December 2026">
      <p>These terms cover invitations ordered from {studio.name}. By ordering, you agree to them.</p>
      <h2>What you get</h2>
      <ul>
        <li>An animated invitation website in the theme you choose, with a link for each guest family you give us.</li>
        <li>A dashboard to see who opened the invitation, and a wedding budget tracker.</li>
        <li>Changes to details you request before and after sending, made by us.</li>
        <li>The invitation stays online until {studio.liveMonthsAfter} months after your wedding.</li>
      </ul>
      <h2>Your content</h2>
      <p>
        You confirm you have the right to use the names, photos and wording you send us. You keep ownership of them; you let us use them only to make
        your invitation, and to show it as an example only if you agree.
      </p>
      <h2>Price and payment</h2>
      <p>The price is agreed with you on WhatsApp before we start. Payment is by UPI. Refunds follow our refund policy.</p>
      <h2>Fair use</h2>
      <p>Invitations must not be used for anything unlawful, hateful or misleading. We may take down an invitation that breaks this rule.</p>
      <h2>Our responsibility</h2>
      <p>We take care to keep invitations online and correct. We are not responsible for losses caused by outages of internet, phone or messaging services we do not control.</p>
    </LegalPage>
  );
}
