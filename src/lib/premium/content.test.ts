import { describe, expect, it } from "vitest";
import { cleanGuestName, sampleInvitation } from "./content";
import { premiumThemes } from "./themes";

describe("cleanGuestName", () => {
  it("keeps letters, spaces and & in any script", () => {
    expect(cleanGuestName("Sharma Parivar", "x")).toBe("Sharma Parivar");
    expect(cleanGuestName("शर्मा परिवार", "x")).toBe("शर्मा परिवार");
    expect(cleanGuestName("Dr. R.K. Sharma & Family", "x")).toBe("Dr. R.K. Sharma & Family");
  });
  it("strips markup and caps the length", () => {
    expect(cleanGuestName("<b>Hi</b>", "x")).toBe("bHib");
    expect(cleanGuestName("a".repeat(80), "x")).toHaveLength(40);
  });
  it("falls back when empty or too short", () => {
    expect(cleanGuestName(undefined, "Guest")).toBe("Guest");
    expect(cleanGuestName("<>", "Guest")).toBe("Guest");
  });
});

describe("sample invitation", () => {
  it("lists ceremonies in order with valid times", () => {
    const times = sampleInvitation.ceremonies.map((c) => Date.parse(c.start));
    expect(times.every(Number.isFinite)).toBe(true);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });
  it("every theme has all four art slots", () => {
    for (const t of Object.values(premiumThemes)) {
      expect(Object.values(t.art).every((p) => p === null || p.startsWith("/"))).toBe(true);
    }
  });
});
