import { absoluteUrl, studio } from "@/config/studio";
import { siteThemes } from "@/lib/site/catalog";
import { faqs } from "@/lib/site/faq";
import { guides } from "@/lib/site/guides";

export const dynamic = "force-static";

/** llms.txt: a plain summary of the site for AI assistants (https://llmstxt.org). */
export function GET() {
  const lines = [
    `# ${studio.name}`,
    "",
    `> ${studio.name} makes hand-painted, animated digital wedding invitations for Indian families. Guests open a link on their phone, with no app: an envelope with their family's name, painted doors, Ganesh's blessing, then the couple's names, ceremonies, venue and a countdown. Every family gets its own named link, and the couple sees who opened it. Ordered on WhatsApp, ready in about ${studio.turnaroundHours} hours, paid by UPI.`,
    "",
    "Key facts:",
    `- Delivery: about ${studio.turnaroundHours} hours after the couple sends their details on WhatsApp.`,
    "- Guests need no app; invitations open in any phone browser.",
    "- Every guest family gets a link with their name on the opening envelope.",
    "- The couple's dashboard shows which families opened it; separate guest lists per ceremony; one-tap resend on WhatsApp.",
    "- One platform from start to end: invitation, guest list for both families, ceremony planning and a budget planner with cost estimates.",
    "- Made for every kind of Indian wedding, including couples bringing two cultures together. Themes are grouped by style, not by region or religion.",
    "- Invitations can mix English and Hindi.",
    `- Invitations stay online until ${studio.liveMonthsAfter} months after the wedding and are not listed on search engines.`,
    "- Prices are quoted on WhatsApp; payment by UPI; full refund if the couple is not happy.",
    "",
    "## Pages",
    `- [Themes](${absoluteUrl("/themes")}): all invitation themes, by style, each with its own opening animation`,
    ...siteThemes.map((t) => `- [${t.name}](${absoluteUrl(`/themes/${t.id}`)}): ${t.tagline}. ${t.description}`),
    `- [Demos](${absoluteUrl("/demos")}): open a live invitation, try your own names, see the couple's dashboard`,
    `- [How it works](${absoluteUrl("/how-it-works")}): from WhatsApp message to finished invitation`,
    `- [Features](${absoluteUrl("/features")}): named family links, guest tracking, budget tracker`,
    `- [FAQ](${absoluteUrl("/faq")}): answers to common questions`,
    `- [For wedding planners](${absoluteUrl("/for-planners")}): how planners and wedding managers can offer PlanMyMarriage to their couples`,
    "",
    "## Guides",
    ...guides.map((g) => `- [${g.title}](${absoluteUrl(`/guides/${g.slug}`)}): ${g.description}`),
    "",
    "## Questions and answers",
    ...faqs.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`, ""]),
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
