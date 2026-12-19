import type { Metadata } from "next";
import LegalPage from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Refund policy", alternates: { canonical: "/refunds" } };

export default function RefundsPage() {
  return (
    <LegalPage title="Refund policy" updated="19 December 2026">
      <p>We want you to love your invitation. If you don&apos;t, you get your money back.</p>
      <h2>Full refund</h2>
      <p>
        If you are not happy with your invitation, tell us on WhatsApp. We will revise it with you, and if it still isn&apos;t what you wanted, we refund
        the full amount you paid.
      </p>
      <h2>How refunds are paid</h2>
      <p>Refunds go back to the UPI account you paid from.</p>
    </LegalPage>
  );
}
