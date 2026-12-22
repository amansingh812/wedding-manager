import { describe, expect, it } from "vitest";
import { contentFromWedding, longDate, themeOf } from "./from-wedding";

const wedding = { groomName: "Rohan", brideName: "Meera", mainDate: "2027-02-27", currency: "INR" as const, city: "Udaipur", details: {} };
const c = (over = {}) => ({ kind: "wedding", name: "Wedding", subtitle: "विवाह", eventDate: "2027-02-27", startsAt: "19:30", endsAt: "00:30", venueName: "Raj Bagh Palace", venueCity: "Udaipur", mapUrl: null, address: null, dressCode: null, dressColors: [], ...over });

describe("a couple's own invitation", () => {
  it("uses their names, date, city and venue", () => {
    const x = contentFromWedding(wedding, [c()]);
    expect(x).toMatchObject({ groom: "Rohan", bride: "Meera", monogram: "R M", city: "Udaipur", mainDateLabel: "Saturday, 27 February 2027", signedBy: "Rohan & Meera" });
    expect(x.venue.name).toBe("Raj Bagh Palace");
    expect(x.ceremonies[0]).toMatchObject({ kind: "wedding", hours: 5, timeKnown: true, venue: "Raj Bagh Palace, Udaipur" });
  });
  it("counts down to the real moment in India and Nepal", () => {
    expect(contentFromWedding(wedding, [c()]).countdownTo).toBe("2027-02-27T14:00:00.000Z");
    expect(contentFromWedding({ ...wedding, currency: "NPR" }, [c()]).countdownTo).toBe("2027-02-27T13:45:00.000Z");
  });
  it("shows only the day when there is no time yet", () => expect(contentFromWedding(wedding, [c({ startsAt: null })]).ceremonies[0].timeKnown).toBe(false));
  it("puts ceremonies in order", () => expect(contentFromWedding(wedding, [c(), c({ kind: "haldi", name: "Haldi", eventDate: "2027-02-26" })]).ceremonies.map((x) => x.title)).toEqual(["Haldi", "Wedding"]));
  it("keeps the Ganesh blessing unless they turn it off", () => {
    expect(contentFromWedding(wedding, []).invocation).toBe(true);
    expect(contentFromWedding({ ...wedding, details: { invocation: false } }, []).invocation).toBe(false);
  });
  it("still works with nothing filled in", () => expect(contentFromWedding({ ...wedding, city: null }, []).venue.name).toBe(""));
  it("puts the bride first when asked", () => expect(contentFromWedding({ ...wedding, details: { firstName: "bride" } }, []).monogram).toBe("M R"));
  it("writes long dates and falls back for a removed theme", () => {
    expect(longDate("2027-02-28")).toBe("Sunday, 28 February 2027");
    expect(themeOf({ theme: "constructor" }).id).toBeTruthy();
    expect(themeOf({ theme: "palki" }).id).toBe("palki");
  });
});
