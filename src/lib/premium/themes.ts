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
    /** Image shown inside the Ganesh blessing ring; null skips the Ganesh screen. */
    ganesh: string | null;
  };
  /**
   * How the invitation opens. "seal": envelope with wax seal, then painted doors.
   * "video": a cinematic opening clip (made with Veo) that plays after the guest taps.
   */
  opening: { kind: "seal" } | { kind: "video"; src: string; poster: string; seconds: number; label: string };
  /** Share of the art's height (from the top) that must stay above the names: lower = bigger art. */
  focus?: number;
  /**
   * Where the opening film ends up. A finale keeps the film's last frame as the first screen of the
   * invitation and writes the couple's names into that scene (e.g. "sand": names traced in wet sand).
   */
  finale?: { kind: "sand"; still: string };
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
const pichwaiGanesh = "/images/ganesh-pichwai.webp";

/** A Veo opening clip: /themes/<id>/opening.mp4 with its first frame as the poster. */
const film = (id: string, label: string, seconds = 8) =>
  ({ kind: "video", src: `${t(id)}/opening.mp4`, poster: `${t(id)}/opening.webp`, seconds, label }) as const;

/** A theme with one tall artwork used for hero, venue and envelope card. */
const single = (id: string, file = "invite.webp") => ({ hero: `${t(id)}/${file}`, doors: `${t(id)}/${file}`, wide: `${t(id)}/${file}` });

export const premiumThemes: Record<string, PremiumTheme> = {
  "divine-love": {
    id: "divine-love",
    name: "Divine Love",
    style: "Pichwai · Radha–Krishna",
    art: { hero: `${t("divine-love")}/hero.webp`, doors: `${t("divine-love")}/cover.webp`, wide: `${t("divine-love")}/wide.webp`, ganesh: pichwaiGanesh },
    opening: film("divine-love", "Pichwai doors swing open"),
    focus: 0.68,
    colors: { deep: "#3b0a12", deep2: "#5c1220", seal: "#9d1c22", paper: "#fbf3e2", ink: "#3a1d14" },
  },
  "royal-garden": {
    id: "royal-garden",
    name: "Royal Garden",
    style: "Pastel palace · painted couple",
    art: { ...single("royal-garden"), ganesh: pichwaiGanesh },
    opening: film("royal-garden", "A rose arch blooms open"),
    colors: { deep: "#2f3a2c", deep2: "#4a5a43", seal: "#b0475a", paper: "#fbf6ee", ink: "#33302a" },
  },
  "maharaja-seal": {
    id: "maharaja-seal",
    name: "Maharaja Seal",
    style: "Velvet envelope · wax seal",
    art: { hero: `${t("maharaja-seal")}/invite.webp`, doors: `${t("maharaja-seal")}/cover.webp`, wide: `${t("maharaja-seal")}/invite.webp`, ganesh: pichwaiGanesh },
    opening: { kind: "seal" },
    colors: { deep: "#14152e", deep2: "#26285a", seal: "#8c1d24", paper: "#f8f1e3", ink: "#25222e" },
  },
  "mandir-dwaar": {
    id: "mandir-dwaar",
    name: "Mandir Dwaar",
    style: "Temple at sunset · Tanjore gold",
    art: { ...single("mandir-dwaar"), ganesh: pichwaiGanesh },
    opening: film("mandir-dwaar", "Temple lamps light one by one"),
    colors: { deep: "#3d1406", deep2: "#6a2a0c", seal: "#a3261b", paper: "#fbf2df", ink: "#3b2312" },
  },
  "kohbar-mithila": {
    id: "kohbar-mithila",
    name: "Kohbar Mithila",
    style: "Madhubani painting",
    art: { ...single("kohbar-mithila"), ganesh: "/images/ganesh-mithila.jpg" },
    opening: film("kohbar-mithila", "A Madhubani scroll unrolls"),
    colors: { deep: "#43100f", deep2: "#7a1d17", seal: "#b42318", paper: "#fbf1dd", ink: "#3c1c12" },
  },
  sangam: {
    id: "sangam",
    name: "Sangam",
    style: "Two cultures · one painting",
    art: { ...single("sangam"), ganesh: null },
    opening: film("sangam", "Two cultures' patterns meet"),
    colors: { deep: "#3a0f2a", deep2: "#6b1d45", seal: "#c2185b", paper: "#fff5ec", ink: "#3a1a26" },
  },
  "phoolon-ki-chaadar": {
    id: "phoolon-ki-chaadar",
    name: "Phoolon ki Chaadar",
    style: "Flower canopy · watercolour",
    art: { ...single("phoolon-ki-chaadar"), ganesh: pichwaiGanesh },
    opening: film("phoolon-ki-chaadar", "A canopy of flowers lifts"),
    colors: { deep: "#4a2a2a", deep2: "#7a4a45", seal: "#c76b6b", paper: "#fff7f0", ink: "#3d2b28" },
  },
  palki: {
    id: "palki",
    name: "Palki",
    style: "Royal palanquin · miniature",
    art: { ...single("palki"), ganesh: pichwaiGanesh },
    opening: film("palki", "Palanquin curtains part"),
    colors: { deep: "#3b0a0a", deep2: "#6e1414", seal: "#a01818", paper: "#fbf1de", ink: "#3a1a10" },
  },
  "gold-foil": {
    id: "gold-foil",
    name: "Gold Foil",
    style: "Modern minimal · gold foil",
    art: { ...single("gold-foil"), ganesh: null },
    opening: film("gold-foil", "Gold confetti over a monogram card"),
    colors: { deep: "#1d1a16", deep2: "#3a332a", seal: "#b8892e", paper: "#fbf7ef", ink: "#2a2621" },
  },
  "coastal-vows": {
    id: "coastal-vows",
    name: "Coastal Vows",
    style: "Beach wedding · sunset",
    art: { ...single("coastal-vows"), ganesh: null },
    opening: film("coastal-vows", "Waves wash in at sunset"),
    finale: { kind: "sand", still: "/themes/coastal-vows/sand.webp" },
    colors: { deep: "#0f2a3a", deep2: "#1f4a5e", seal: "#d9733b", paper: "#fbf7f0", ink: "#1f2d36" },
  },
  "lantern-night": {
    id: "lantern-night",
    name: "Lantern Night",
    style: "Lake palace · sky lanterns",
    art: { ...single("lantern-night"), ganesh: pichwaiGanesh },
    opening: film("lantern-night", "Sky lanterns rise over the lake"),
    colors: { deep: "#0d1430", deep2: "#1d2a5c", seal: "#c98a2b", paper: "#f9f3e6", ink: "#232338" },
  },
  himalayan: {
    id: "himalayan",
    name: "Himalayan Shubh Vivah",
    style: "Pagoda temple · Himalaya",
    art: { hero: `${t("himalayan")}/invite.webp`, doors: `${t("himalayan")}/temple.webp`, wide: `${t("himalayan")}/wide.webp`, ganesh: "/images/ganesh-paubha.webp" },
    opening: { kind: "seal" },
    colors: { deep: "#2b1310", deep2: "#56241a", seal: "#9b2a1f", paper: "#f9f2e6", ink: "#33211a" },
  },
};

export const premiumThemeIds = Object.keys(premiumThemes);
