/** What one premium invitation says. Demo pages use `sampleInvitation`; real couples get their own copy. */

export type CeremonyKind = "haldi" | "mehendi" | "sangeet" | "wedding" | "reception" | "other";

export interface Ceremony {
  kind: CeremonyKind;
  title: string;
  /** Same name in Devanagari. */
  titleDeva: string;
  /** ISO date-time with offset, e.g. 2027-02-27T19:30:00+05:30 */
  start: string;
  /** False when the couple hasn't set a time yet: only the day is shown. */
  timeKnown?: boolean;
  /** The real moment, when it differs from the wall clock written in `start` (weddings outside India). */
  startsAtUtc?: string;
  /** Length in hours, for the calendar entry. */
  hours: number;
  venue: string;
  /** Short note shown under the venue. */
  note: string;
  dressCode: { label: string; colors: string[] };
  /** The couple's own map link for this ceremony. */
  mapUrl?: string;
}

export interface InvitationContent {
  bride: string;
  groom: string;
  /** Initials on the wax seal, e.g. "A M". */
  monogram: string;
  /** Which name comes first on the cover. */
  firstName: "groom" | "bride";
  groomFamily: { parents: string; place: string };
  brideFamily: { parents: string; place: string };
  /** The main day, shown on the cover and used for the countdown. */
  mainDate: string;
  /** The real moment to count down to, when it differs from the wall clock in mainDate. */
  countdownTo?: string;
  /** Shows the Ganesh blessing and shloka. Couples of any faith can turn it off. */
  invocation?: boolean;
  mainDateLabel: string;
  city: string;
  ceremonies: Ceremony[];
  venue: { name: string; address: string; mapQuery: string; mapUrl?: string };
  blessing: { from: string; text: string };
  /** Who sends the invitation, signed at the bottom. */
  signedBy: string;
  /** Guest name used when the link carries none. */
  defaultGuest: string;
}

export const ceremonyColors: Record<CeremonyKind, { band: string; soft: string; ink: string }> = {
  haldi: { band: "#e9a21b", soft: "#fff3cf", ink: "#6b4300" },
  mehendi: { band: "#5f8a3a", soft: "#eaf3dc", ink: "#2f4a18" },
  sangeet: { band: "#b03a7a", soft: "#fbe3f0", ink: "#5e1640" },
  wedding: { band: "#a3191f", soft: "#fde4dc", ink: "#5a0d10" },
  reception: { band: "#2c3a72", soft: "#e2e6f7", ink: "#1a2350" },
  other: { band: "#b5651d", soft: "#fbead6", ink: "#5a2f0a" },
};

export const sampleInvitation: InvitationContent = {
  bride: "Meera",
  groom: "Aarav",
  monogram: "A M",
  firstName: "groom",
  groomFamily: { parents: "Smt. Kavita & Shri Rajesh Agarwal", place: "Jaipur" },
  brideFamily: { parents: "Smt. Sunita & Shri Vikram Mehta", place: "Udaipur" },
  mainDate: "2027-02-27T19:30:00+05:30",
  mainDateLabel: "Saturday, 27 February 2027",
  city: "Udaipur",
  ceremonies: [
    {
      kind: "haldi",
      title: "Haldi",
      titleDeva: "हल्दी",
      start: "2027-02-25T10:00:00+05:30",
      hours: 3,
      venue: "Courtyard, Raj Bagh Palace",
      note: "Turmeric, laughter and old songs.",
      dressCode: { label: "Shades of yellow", colors: ["#f4c430", "#ffdf73", "#fff1b8"] },
    },
    {
      kind: "mehendi",
      title: "Mehendi",
      titleDeva: "मेहंदी",
      start: "2027-02-25T16:00:00+05:30",
      hours: 4,
      venue: "Garden Lawns, Raj Bagh Palace",
      note: "Henna, chai and dholki.",
      dressCode: { label: "Greens & florals", colors: ["#5f8a3a", "#a8c97f", "#f2a7c3"] },
    },
    {
      kind: "sangeet",
      title: "Sangeet",
      titleDeva: "संगीत",
      start: "2027-02-26T19:00:00+05:30",
      hours: 5,
      venue: "Darbar Hall, Raj Bagh Palace",
      note: "Both families on one stage. Bring your dancing shoes.",
      dressCode: { label: "Indo-western glam", colors: ["#b03a7a", "#6b2c91", "#d4af37"] },
    },
    {
      kind: "wedding",
      title: "Wedding",
      titleDeva: "विवाह",
      start: "2027-02-27T19:30:00+05:30",
      hours: 5,
      venue: "Lakeside Mandap, Raj Bagh Palace",
      note: "Baraat at 7:30 pm · Pheras at the auspicious muhurat.",
      dressCode: { label: "Traditional · reds & golds", colors: ["#a3191f", "#d4af37", "#f3e1b0"] },
    },
    {
      kind: "reception",
      title: "Reception",
      titleDeva: "स्वागत समारोह",
      start: "2027-02-28T20:00:00+05:30",
      hours: 4,
      venue: "Grand Ballroom, Raj Bagh Palace",
      note: "Dinner and blessings for the newlyweds.",
      dressCode: { label: "Black tie · jewel tones", colors: ["#1f2a5a", "#0f5c4d", "#7a1730"] },
    },
  ],
  venue: {
    name: "Raj Bagh Palace",
    address: "Lake Pichola Road, Udaipur, Rajasthan",
    mapQuery: "Lake Pichola Udaipur",
  },
  blessing: {
    from: "Dadi Shanti Devi Agarwal & Nani Kamla Devi Mehta",
    text: "Two families, one home. Come bless our children as they begin their journey together.",
  },
  signedBy: "The Agarwal & Mehta families",
  defaultGuest: "Sharma Parivar",
};

/** Keeps a guest name from a link short and plain. */
export function cleanGuestName(raw: string | undefined | null, fallback: string): string {
  if (!raw) return fallback;
  const s = raw
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\s.&'-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
  return s.length >= 2 ? s : fallback;
}
