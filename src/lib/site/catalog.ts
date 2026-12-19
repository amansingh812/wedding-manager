import { premiumThemes } from "@/lib/premium/themes";

/** The themes shown to Indian couples on the public site, in display order. Himalayan is Nepal-only and left out. */
export type Region = "North" | "South" | "East" | "West";
export type Style = "Painted" | "Pastel" | "Royal" | "Temple" | "Folk art";

export interface SiteTheme {
  id: string;
  name: string;
  /** One line under the name. */
  tagline: string;
  region: Region;
  style: Style;
  /** Who it suits, in a few words. */
  bestFor: string;
  /** Two short sentences for the theme page and cards. */
  description: string;
  /** Tall invitation art (9:16), full size. */
  art: string;
  /** The same art at 640 px wide, for cards and blurred backgrounds. */
  thumb: string;
  /** What people search for, used as the theme page's main phrase. */
  searchPhrase: string;
}

const art = (id: string) => premiumThemes[id].art.hero;
const thumb = (id: string) => `/themes/${id}/invite-640.webp`;

export const siteThemes: SiteTheme[] = [
  {
    id: "divine-love",
    name: "Divine Love",
    tagline: "Radha–Krishna in Pichwai painting",
    region: "North",
    style: "Painted",
    bestFor: "Hindu weddings across North India",
    description:
      "Radha and Krishna under a flowering tree, painted in the Nathdwara Pichwai style. Opens with painted doors and a Pichwai Ganesh blessing.",
    art: art("divine-love"),
    thumb: thumb("divine-love"),
    searchPhrase: "Radha Krishna wedding invitation",
  },
  {
    id: "royal-garden",
    name: "Royal Garden",
    tagline: "Pastel palace garden in watercolour",
    region: "North",
    style: "Pastel",
    bestFor: "Couples who love soft pastels and florals",
    description:
      "A bride and groom under a rose arch before a white palace, in soft watercolour. Light, elegant and modern.",
    art: art("royal-garden"),
    thumb: thumb("royal-garden"),
    searchPhrase: "pastel wedding invitation video",
  },
  {
    id: "maharaja-seal",
    name: "Maharaja Seal",
    tagline: "Rajasthani palace by lamplight",
    region: "West",
    style: "Royal",
    bestFor: "Royal Rajasthani and palace weddings",
    description:
      "A maharaja and maharani in a lamp-lit palace courtyard under a starry sky, in miniature-painting style with gold.",
    art: art("maharaja-seal"),
    thumb: thumb("maharaja-seal"),
    searchPhrase: "royal Rajasthani wedding invitation",
  },
  {
    id: "mandir-dwaar",
    name: "Mandir Dwaar",
    tagline: "South Indian temple at sunset",
    region: "South",
    style: "Temple",
    bestFor: "Tamil, Telugu, Kannada and Malayali weddings",
    description:
      "A couple in Kanjeevaram silk and veshti before a temple gopuram, in Tanjore style with gold leaf, banana leaves and kolam.",
    art: art("mandir-dwaar"),
    thumb: thumb("mandir-dwaar"),
    searchPhrase: "South Indian wedding invitation",
  },
  {
    id: "kohbar-mithila",
    name: "Kohbar Mithila",
    tagline: "Madhubani painting from Bihar",
    region: "East",
    style: "Folk art",
    bestFor: "Maithil and Bihari weddings",
    description:
      "A Maithil couple in bold Madhubani lines with bamboo, fish, parrots, sun and moon, the motifs of the Kohbar room.",
    art: art("kohbar-mithila"),
    thumb: thumb("kohbar-mithila"),
    searchPhrase: "Madhubani wedding invitation",
  },
];

export const regions: Region[] = ["North", "South", "East", "West"];
export const styles: Style[] = ["Painted", "Pastel", "Royal", "Temple", "Folk art"];

export const demoHref = (id: string) => `/demo/${id}`;
export const themeHref = (id: string) => `/themes/${id}`;
export const findTheme = (id: string) => siteThemes.find((t) => t.id === id);
