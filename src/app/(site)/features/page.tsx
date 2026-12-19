import type { Metadata } from "next";
import PageHead from "@/components/site/PageHead";
import CtaBand from "@/components/site/CtaBand";
import { features } from "@/lib/site/features";
import { CalendarIcon, ClockIcon, EditIcon, EyeIcon, LinkIcon, WalletIcon } from "@/components/site/icons";

export const metadata: Metadata = {
  title: "Features: guest tracking, named family links and budget tracker",
  description:
    "Every PlanMyMarriage invitation includes a named link for each guest family, a dashboard showing who opened it, separate guest lists per ceremony and a wedding budget tracker.",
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
                <article key={f.id} className="s-feature" id={f.id}>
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
      <CtaBand />
    </>
  );
}
