import type { Metadata } from "next";
import PageHead from "@/components/site/PageHead";
import CtaBand from "@/components/site/CtaBand";
import { features } from "@/lib/site/features";
import BudgetExample from "@/components/site/BudgetExample";
import CoupleDashboard from "@/components/site/CoupleDashboard";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { CalendarIcon, ClockIcon, EditIcon, EyeIcon, LinkIcon, WalletIcon } from "@/components/site/icons";

export const metadata: Metadata = {
  title: "Guest tracking, family links and budget tracker",
  description:
    "Every invitation includes a named link for each guest family, a dashboard showing who opened it, guest lists per ceremony and a wedding budget tracker.",
  alternates: { canonical: "/features" },
};

const featureIcons = { links: LinkIcon, tracking: EyeIcon, budget: WalletIcon, ceremonies: CalendarIcon, changes: EditIcon, live: ClockIcon };

export default function FeaturesPage() {
  return (
    <>
      <PageHead
        kicker="Features"
        title="More than an invitation"
        lead="Every invitation comes with a host dashboard: named links for each family, who has opened it, and your wedding budget in one place."
      />
      <section className="s-section">
        <div className="s-wrap">
          <div className="s-cards">
            {features.map((f) => {
              const Icon = featureIcons[f.id];
              return (
                <article key={f.id} className="s-feature">
                  <span className="s-feature-icon">
                    <Icon />
                  </span>
                  <h2 style={{ fontSize: 26 }}>{f.title}</h2>
                  <p>{f.short}</p>
                  <ul style={{ margin: "12px 0 0", paddingLeft: 18, color: "var(--soft)" }}>
                    {f.detail.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <section className="s-section s-section-cream" id="tracking">
        <div className="s-wrap s-split">
          <div>
            <p className="s-kicker">Guest tracking</p>
            <h2 className="s-h2">Know who opened it. Nudge who didn&apos;t.</h2>
            <p className="s-sub">
              Every family gets their own link, so your dashboard shows exactly who has opened their invitation, ceremony by ceremony.
            </p>
            <ul className="s-ticks">
              <li>Opened or not, family by family, as it happens</li>
              <li>Separate guest lists for Haldi, Mehendi, Sangeet, the wedding and the reception</li>
              <li>Resend to anyone with one tap on WhatsApp</li>
              <li>Change a time or venue once; every family&apos;s link updates</li>
            </ul>
          </div>
          <CoupleDashboard />
        </div>
      </section>
      <section className="s-section" id="budget">
        <div className="s-wrap s-split s-split-rev">
          <BudgetExample />
          <div>
            <p className="s-kicker">Budget tracker</p>
            <h2 className="s-h2">Your wedding budget, in the same place</h2>
            <p className="s-sub">
              Set a budget for each part of the wedding, add expenses as they happen, and see what is paid, what is due and what is left. Try it:
              add an expense or mark one paid.
            </p>
            <ul className="s-ticks">
              <li>Venue, catering, decor, outfits, photography and your own categories</li>
              <li>Paid and due, and who paid</li>
              <li>Shared with the family members helping you plan</li>
            </ul>
            <div style={{ marginTop: 20 }}>
              <WhatsAppButton label="Ask us about it" message="Hi PlanMyMarriage, I'd like to know more about the guest tracking and budget tracker." />
            </div>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
