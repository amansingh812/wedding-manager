import type { Ceremony as StoredCeremony, Wedding, WeddingDetails } from "@/lib/types";
import type { Ceremony, CeremonyKind, InvitationContent } from "./content";
import { premiumThemes, type PremiumTheme } from "./themes";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2027-02-27" → "Saturday, 27 February 2027" (a calendar date, never shifted by a time zone). */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${d} ${MONTHS[m - 1]} ${y}`;
}

const KINDS: Record<string, CeremonyKind> = {
  haldi: "haldi", mehendi: "mehendi", sangeet: "sangeet", wedding: "wedding", bibah: "wedding", reception: "reception",
};
const isMain = (kind: string | null) => kind === "wedding" || kind === "bibah";

const DEFAULT_HOURS = 3;
function hoursBetween(from: string | null, to: string | null): number {
  if (!from || !to) return DEFAULT_HOURS;
  const min = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const diff = (min(to) - min(from) + 1440) % 1440; // past midnight counts as the next day
  return diff ? diff / 60 : DEFAULT_HOURS;
}

/** The theme a wedding uses, or the first one if its theme was ever removed. */
export function themeOf(wedding: Pick<Wedding, "theme">): PremiumTheme {
  return Object.hasOwn(premiumThemes, wedding.theme) ? premiumThemes[wedding.theme] : Object.values(premiumThemes)[0];
}

/** Turns a couple's saved wedding into what a painted theme shows. */
export function contentFromWedding(
  w: Pick<Wedding, "groomName" | "brideName" | "mainDate" | "currency" | "city" | "details">,
  list: (Pick<StoredCeremony, "kind" | "name" | "subtitle" | "eventDate" | "startsAt" | "venueName" | "venueCity" | "mapUrl"> & Partial<Pick<StoredCeremony, "endsAt" | "address" | "dressCode" | "dressColors">>)[],
): InvitationContent {
  const d: WeddingDetails = w.details ?? {};
  // The invitation writes times as they are on the wall at the venue. Its clock helpers read +05:30,
  // so the wall time is stored that way; calendar files and the countdown get the real moment.
  const realOffset = w.currency === "NPR" ? "+05:45" : "+05:30";
  const wall = (date: string, time: string | null) => `${date}T${time ?? "00:00"}:00+05:30`;
  const real = (date: string, time: string | null) => new Date(`${date}T${time ?? "00:00"}:00${realOffset}`).toISOString();

  const ceremonies: Ceremony[] = [...list]
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate) || (a.startsAt ?? "99").localeCompare(b.startsAt ?? "99"))
    .map((c) => ({
      kind: (c.kind && KINDS[c.kind]) || "other",
      title: c.name,
      titleDeva: c.subtitle ?? "",
      start: wall(c.eventDate, c.startsAt),
      timeKnown: Boolean(c.startsAt),
      startsAtUtc: real(c.eventDate, c.startsAt),
      hours: hoursBetween(c.startsAt, c.endsAt ?? null),
      venue: joinPlace(c.venueName, c.venueCity),
      note: "",
      dressCode: { label: c.dressCode ?? "", colors: c.dressColors ?? [] },
      mapUrl: c.mapUrl ?? undefined,
    }));

  const main = list.find((c) => isMain(c.kind)) ?? list.find((c) => c.eventDate === w.mainDate && c.venueName) ?? null;
  const city = w.city ?? main?.venueCity ?? "";
  const address = main ? main.address || main.venueCity || "" : "";
  const letter = (s: string) => ([...s.trim()][0] ?? "").toUpperCase();
  const firstName = d.firstName === "bride" ? "bride" : "groom";
  return {
    bride: w.brideName,
    groom: w.groomName,
    monogram: (firstName === "groom" ? [w.groomName, w.brideName] : [w.brideName, w.groomName]).map(letter).join(" "),
    firstName,
    groomFamily: { parents: d.groomParents ?? "", place: d.groomPlace ?? "" },
    brideFamily: { parents: d.brideParents ?? "", place: d.bridePlace ?? "" },
    mainDate: wall(w.mainDate, main?.eventDate === w.mainDate ? main.startsAt : null),
    countdownTo: real(w.mainDate, main?.eventDate === w.mainDate ? main.startsAt : null),
    mainDateLabel: longDate(w.mainDate),
    city,
    ceremonies,
    venue: {
      name: main?.venueName ?? "",
      address,
      mapQuery: [main?.venueName, address || city].filter(Boolean).join(", "),
      mapUrl: main?.mapUrl ?? undefined,
    },
    blessing: { from: d.blessingFrom ?? "", text: d.blessingText ?? "" },
    signedBy: d.signedBy || `${w.groomName} & ${w.brideName}`,
    defaultGuest: "Family & Friends",
    invocation: d.invocation !== false,
  };
}

function joinPlace(name: string | null, city: string | null): string {
  if (name && city && name.toLowerCase().includes(city.toLowerCase())) return name;
  return [name, city].filter(Boolean).join(", ");
}

