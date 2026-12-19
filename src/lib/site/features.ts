/** What every invitation includes. Used by the Features page and the home page. */
export interface Feature {
  id: "links" | "tracking" | "budget" | "ceremonies" | "changes" | "live";
  title: string;
  short: string;
  detail: string[];
  home?: boolean;
}

export const features: Feature[] = [
  {
    id: "links",
    home: true,
    title: "A named link for every family",
    short: "Each guest family opens an invitation with their own name on the envelope.",
    detail: [
      "\"A special invitation for Sharma Parivar\" on the envelope before it opens",
      "One link per family, shared on WhatsApp",
      "Invite some families to every ceremony and others only to the wedding",
    ],
  },
  {
    id: "tracking",
    home: true,
    title: "See who opened it",
    short: "Your dashboard shows which families opened their invitation and who hasn't yet.",
    detail: ["Opened or not, family by family, as it happens", "Separate guest lists for each ceremony", "Resend to anyone with one tap on WhatsApp"],
  },
  {
    id: "budget",
    home: true,
    title: "Wedding budget tracker",
    short: "Set a budget, add expenses as they happen, see what is paid and what is due.",
    detail: ["Venue, catering, decor, outfits, photography and more", "Paid, due and who paid", "Share it with the family members helping you plan"],
  },
  {
    id: "ceremonies",
    title: "Every ceremony on its own card",
    short: "Haldi, Mehendi, Sangeet, the wedding and the reception, each with time, venue and dress code.",
    detail: ["Date, time and venue with a Google Maps button", "Dress-code colours for each ceremony", "Add-to-calendar for every guest"],
  },
  {
    id: "changes",
    title: "Change details any time",
    short: "If a time or venue changes, every family's link shows the update. Nobody needs a new link.",
    detail: ["Changes made by us on WhatsApp request", "Same link for every family, always up to date"],
  },
  {
    id: "live",
    title: "Online until 3 months after",
    short: "Your invitation stays online for 3 months after the wedding, so families can look back at it.",
    detail: ["Private: not listed on Google, only people with a link can open it"],
  },
];
