import { describe, expect, it } from "vitest";
import { addDays, addMonths, coupleSlug, isRealDate, setupProgress, stageOf, type SetupCeremony, type SetupWedding } from "./onboarding";

const w = (over: Partial<SetupWedding> = {}): SetupWedding => ({
  id: "1", slug: "rohan-meera", title: "Rohan & Meera", groom_name: "Rohan", bride_name: "Meera", main_date: "2027-02-27", main_date_bs: "",
  theme: "palki", design: "theme", currency: "INR", city: "Udaipur", details: { groomParents: "A", brideParents: "B" }, status: "in_progress",
  is_published: false, live_until: "2027-05-27", submitted_at: null, approved_at: null, invite_message: null, contact_name: null, contact_phone: null,
  contact_email: null, created_at: "2026-12-22", ...over,
});
const main: SetupCeremony = { kind: "wedding", name: "Wedding", event_date: "2027-02-27", starts_at: "19:30", venue_name: "Raj Bagh", is_published: true };
const theme = (id: string) => id === "palki";

describe("setup progress", () => {
  it("is ready when every must-have is filled in", () => expect(setupProgress(w(), [main], 0, theme)).toMatchObject({ ready: true, missing: [] }));
  it("lists what is missing", () => {
    const p = setupProgress(w({ city: null, details: null, theme: "gone" }), [], 0, theme);
    expect(p.ready).toBe(false);
    expect(p.missing).toEqual(["Wedding city", "Groom's parents", "Bride's parents", "The wedding ceremony", "Choose a theme"]);
  });
  it("catches a wedding ceremony left on the old date", () => expect(setupProgress(w({ main_date: "2027-03-01" }), [main], 0, theme).missing[0]).toMatch(/different day/));
  it("doesn't count a hidden ceremony", () => expect(setupProgress(w(), [{ ...main, is_published: false }], 0, theme).ready).toBe(false));
});

describe("stage", () => {
  const at = "2027-01-01";
  it.each([
    [{}, "setup"], [{ submitted_at: "x" }, "review"], [{ submitted_at: "x", status: "preview_sent" }, "approval"],
    [{ status: "preview_sent", approved_at: "x" }, "approved"], [{ status: "live", is_published: true }, "live"],
    [{ status: "live", is_published: false }, "paused"], [{ status: "live", is_published: true, live_until: "2026-12-31" }, "ended"], [{ status: "archived" }, "archived"],
  ] as const)("%o → %s", (over, stage) => expect(stageOf(w(over as Partial<SetupWedding>), at)).toBe(stage));
});

describe("dates and names", () => {
  it("adds days and months without drifting", () => {
    expect(addDays("2027-02-28", 1)).toBe("2027-03-01");
    expect(addMonths("2026-11-30", 3)).toBe("2027-02-28");
    expect(addMonths("2027-02-27", 3)).toBe("2027-05-27");
  });
  it("rejects dates that don't exist", () => {
    expect(isRealDate("2027-02-30")).toBe(false);
    expect(isRealDate("27/02/2027")).toBe(false);
    expect(isRealDate("2028-02-29")).toBe(true);
  });
  it("makes address names, also for names in Hindi", () => {
    expect(coupleSlug("Rohan Kumar", "Meera")).toBe("rohan-kumar-meera");
    expect(coupleSlug("रोहन", "मीरा")).toBe("wedding");
  });
});
