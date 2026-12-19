import type { Metadata } from "next";
import LegalPage from "@/components/site/LegalPage";
import { studio } from "@/config/studio";

export const metadata: Metadata = { title: "Privacy notice", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy notice" updated="19 December 2026">
      <p>
        This notice explains what personal data {studio.name} collects, why, and the choices you have. It is written for India&apos;s Digital
        Personal Data Protection Act, 2023.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>From couples: names, family names, ceremony dates, venues, photos and wording you send us for your invitation.</li>
        <li>Your guest list: the family names you give us, and phone numbers only if you choose to add them.</li>
        <li>From guests opening an invitation: whether and when their link was opened.</li>
        <li>From visitors to this website: pages visited and the advert that brought you here, if any.</li>
      </ul>
      <h2>Why we use it</h2>
      <ul>
        <li>To make, deliver and update your invitation and show you who opened it.</li>
        <li>To reply to your messages on WhatsApp.</li>
        <li>To measure which adverts and pages work, so we can improve them.</li>
      </ul>
      <h2>Who can see it</h2>
      <p>
        Invitations are not listed on search engines; only people with a link can open them. We do not sell personal data. Service providers that
        host the website and database process data for us under contract.
      </p>
      <h2>How long we keep it</h2>
      <p>Invitations stay online until {studio.liveMonthsAfter} months after the wedding. After that we take it offline. You can ask us to delete your data sooner at any time.</p>
      <h2>Your choices</h2>
      <p>
        You can ask us to show, correct or delete your data, or withdraw consent, at any time by messaging us on WhatsApp or through the contact
        page. Guests can ask the couple, or us, to remove their family from a guest list.
      </p>
    </LegalPage>
  );
}
