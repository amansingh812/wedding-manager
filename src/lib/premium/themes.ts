/**
 * Premium invitation themes. One engine (src/components/premium) renders every theme;
 * a theme only supplies art and colours. Add a theme by adding an entry here and its
 * images under public/themes/<id>/.
 */
export interface PremiumTheme {
  id: string;
  name: string;
  /** Short line shown on the demo badge. */
  style: string;
  art: {
    /** Tall scene behind the couple's names (9:16-ish). */
    hero: string;
    /** Painted panel used for the two doors. */
    doors: string;
    /** Wide scene for the venue section. */
    wide: string;
    /** Image shown inside the Ganesh blessing ring. */
    ganesh: string;
  };
  /** Share of the art's height (from the top) that must stay above the names: lower = bigger art. */
  focus?: number;
  colors: {
    /** Page background behind the card and the deep tone of the theme. */
    deep: string;
    /** Second deep tone for gradients. */
    deep2: string;
    /** Wax seal colour. */
    seal: string;
    /** Paper colour of the inner pages. */
    paper: string;
    /** Body text on paper. */
    ink: string;
  };
}

const t = (id: string) => `/themes/${id}`;

export const premiumThemes: Record<string, PremiumTheme> = {
  "divine-love": {
    id: "divine-love",
    name: "Divine Love",
    style: "Pichwai · Radha–Krishna",
    art: {
      hero: `${t("divine-love")}/hero.webp`,
      doors: `${t("divine-love")}/cover.webp`,
      wide: `${t("divine-love")}/wide.webp`,
      ganesh: "/images/ganesh-pichwai.webp",
    },
    colors: { deep: "#3b0a12", deep2: "#5c1220", seal: "#9d1c22", paper: "#fbf3e2", ink: "#3a1d14" },
  },
  "royal-garden": {
    id: "royal-garden",
    name: "Royal Garden",
    style: "Pastel palace · painted couple",
    art: {
      hero: `${t("royal-garden")}/invite.webp`,
      doors: `${t("royal-garden")}/cover.webp`,
      wide: `${t("royal-garden")}/wide.webp`,
      ganesh: "/images/ganesh-pichwai.webp",
    },
    focus: 0.56,
    colors: { deep: "#2f3a2c", deep2: "#4a5a43", seal: "#b0475a", paper: "#fbf6ee", ink: "#33302a" },
  },
  "maharaja-seal": {
    id: "maharaja-seal",
    name: "Maharaja Seal",
    style: "Velvet envelope · wax seal",
    art: {
      hero: `${t("maharaja-seal")}/invite.webp`,
      doors: `${t("maharaja-seal")}/cover.webp`,
      wide: `${t("maharaja-seal")}/wide.webp`,
      ganesh: "/images/ganesh-pichwai.webp",
    },
    focus: 0.56,
    colors: { deep: "#14152e", deep2: "#26285a", seal: "#8c1d24", paper: "#f8f1e3", ink: "#25222e" },
  },
  "mandir-dwaar": {
    id: "mandir-dwaar",
    name: "Mandir Dwaar",
    style: "South Indian temple doors",
    art: {
      hero: `${t("mandir-dwaar")}/invite.webp`,
      doors: `${t("mandir-dwaar")}/cover.webp`,
      wide: `${t("mandir-dwaar")}/wide.webp`,
      ganesh: "/images/ganesh-pichwai.webp",
    },
    focus: 0.56,
    colors: { deep: "#3d1406", deep2: "#6a2a0c", seal: "#a3261b", paper: "#fbf2df", ink: "#3b2312" },
  },
  "kohbar-mithila": {
    id: "kohbar-mithila",
    name: "Kohbar Mithila",
    style: "Mithila painting · Janakpur",
    art: {
      hero: `${t("kohbar-mithila")}/invite.webp`,
      doors: `${t("kohbar-mithila")}/hero.webp`,
      wide: `${t("kohbar-mithila")}/wide.webp`,
      ganesh: "/images/ganesh-mithila.jpg",
    },
    focus: 0.56,
    colors: { deep: "#43100f", deep2: "#7a1d17", seal: "#b42318", paper: "#fbf1dd", ink: "#3c1c12" },
  },
  himalayan: {
    id: "himalayan",
    name: "Himalayan Shubh Vivah",
    style: "Pagoda temple · Himalaya",
    art: {
      hero: `${t("himalayan")}/invite.webp`,
      doors: `${t("himalayan")}/temple.webp`,
      wide: `${t("himalayan")}/wide.webp`,
      ganesh: "/images/ganesh-paubha.webp",
    },
    focus: 0.56,
    colors: { deep: "#2b1310", deep2: "#56241a", seal: "#9b2a1f", paper: "#f9f2e6", ink: "#33211a" },
  },
};

export const premiumThemeIds = Object.keys(premiumThemes);
