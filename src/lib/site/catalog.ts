import { premiumThemes } from "@/lib/premium/themes";

/**
 * The themes shown on the public site, in display order. Browsed by style, not by region or
 * religion: many families today bring two cultures together. Himalayan is Nepal-only and left out.
 */
export type Style = "Fusion" | "Royal" | "Pastel" | "Painted" | "Temple" | "Folk art" | "Modern";

export interface SiteTheme {
  id: string;
  name: string;
  /** One line under the name. */
  tagline: string;
  style: Style;
  /** How this invitation opens, shown on cards and theme pages. */
  opening: string;
  /** Who it suits, in a few words. */
  bestFor: string;
  /** Two short sentences for the theme page and cards. */
  description: string;
  /** Tall invitation art (9:16), full size. */
  art: string;
  /** The same art at 560 px wide, for cards and blurred backgrounds. */
  thumb: string;
  /** What people search for, used as the theme page's main phrase. */
  searchPhrase: string;
}

const openingOf = (id: string) => {
  const o = premiumThemes[id].opening;
  return o.kind === "video" ? o.label : "A wax-sealed envelope and painted doors";
};

type Entry = Omit<SiteTheme, "id" | "art" | "thumb" | "opening">;
const theme = (id: string, t: Entry): SiteTheme => ({
  id,
  art: premiumThemes[id].art.hero,
  thumb: `/themes/${id}/invite-640.webp`,
  opening: openingOf(id),
  ...t,
});

export const siteThemes: SiteTheme[] = [
  theme("sangam", {
    name: "Sangam",
    tagline: "Where two cultures meet",
    style: "Fusion",
    bestFor: "Couples bringing two traditions together",
    description:
      "Two families' patterns painted into one picture, meeting in the middle. Made for couples whose wedding brings two cultures together.",
    searchPhrase: "intercultural wedding invitation",
  }),
  theme("divine-love", {
    name: "Divine Love",
    tagline: "Radha–Krishna in Pichwai painting",
    style: "Painted",
    bestFor: "Lovers of traditional painted art",
    description:
      "Radha and Krishna under a flowering tree, painted in the Nathdwara Pichwai style, with a Pichwai Ganesh blessing.",
    searchPhrase: "Radha Krishna wedding invitation",
  }),
  theme("royal-garden", {
    name: "Royal Garden",
    tagline: "Pastel palace garden in watercolour",
    style: "Pastel",
    bestFor: "Couples who love soft pastels and florals",
    description: "A bride and groom under a rose arch before a white palace, in soft watercolour. Light, elegant and modern.",
    searchPhrase: "pastel wedding invitation video",
  }),
  theme("palki", {
    name: "Palki",
    tagline: "The bride's palanquin, in miniature style",
    style: "Royal",
    bestFor: "Grand, traditional weddings",
    description: "A royal palki carried through a palace courtyard, painted in miniature style with rich reds and gold.",
    searchPhrase: "royal wedding invitation video",
  }),
  theme("phoolon-ki-chaadar", {
    name: "Phoolon ki Chaadar",
    tagline: "The bride's walk under a canopy of flowers",
    style: "Pastel",
    bestFor: "Day weddings and garden ceremonies",
    description: "The bride walks under a canopy of jasmine and roses held by her brothers, in dreamy watercolour.",
    searchPhrase: "floral wedding invitation",
  }),
  theme("maharaja-seal", {
    name: "Maharaja Seal",
    tagline: "Palace courtyard by lamplight",
    style: "Royal",
    bestFor: "Palace and heritage-hotel weddings",
    description: "A maharaja and maharani in a lamp-lit palace courtyard under a starry sky, in miniature-painting style with gold.",
    searchPhrase: "royal palace wedding invitation",
  }),
  theme("mandir-dwaar", {
    name: "Mandir Dwaar",
    tagline: "Temple at sunset, Tanjore gold",
    style: "Temple",
    bestFor: "Temple ceremonies",
    description:
      "A couple in Kanjeevaram silk and veshti before a temple gopuram, in Tanjore style with gold leaf, banana leaves and kolam.",
    searchPhrase: "South Indian wedding invitation",
  }),
  theme("kohbar-mithila", {
    name: "Kohbar Mithila",
    tagline: "Madhubani painting",
    style: "Folk art",
    bestFor: "Lovers of folk art and bold colour",
    description: "A couple in bold Madhubani lines with bamboo, fish, parrots, sun and moon, the motifs of the Kohbar room.",
    searchPhrase: "Madhubani wedding invitation",
  }),
  theme("gold-foil", {
    name: "Gold Foil",
    tagline: "Modern minimal, in ivory and gold",
    style: "Modern",
    bestFor: "Modern couples and city weddings",
    description: "A clean, editorial couple portrait with fine gold-foil line art on cream. Quiet, modern and elegant.",
    searchPhrase: "modern wedding invitation video",
  }),
  theme("coastal-vows", {
    name: "Coastal Vows",
    tagline: "Beach wedding at sunset",
    style: "Modern",
    bestFor: "Destination and beach weddings",
    description: "A mandap of white drapes and marigolds on the sand at sunset, painted in warm, soft light.",
    searchPhrase: "destination wedding invitation",
  }),
  theme("lantern-night", {
    name: "Lantern Night",
    tagline: "Sky lanterns over a lake palace",
    style: "Painted",
    bestFor: "Evening weddings and sangeet nights",
    description: "A couple on a lit palace ghat as sky lanterns rise over the lake, in deep blue and gold.",
    searchPhrase: "night wedding invitation",
  }),
];

export const styles: Style[] = ["Fusion", "Royal", "Pastel", "Painted", "Temple", "Folk art", "Modern"];

export const demoHref = (id: string) => `/demo/${id}`;
export const themeHref = (id: string) => `/themes/${id}`;
export const findTheme = (id: string) => siteThemes.find((t) => t.id === id);
