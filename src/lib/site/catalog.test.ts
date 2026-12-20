import { describe, expect, it } from "vitest";
import { siteThemes, styles } from "./catalog";
import { faqs, homeFaqs } from "./faq";
import { premiumThemes } from "@/lib/premium/themes";

describe("India catalog", () => {
  it("only lists themes the invitation engine knows, and leaves out Himalayan", () => {
    for (const t of siteThemes) expect(premiumThemes[t.id]).toBeDefined();
    expect(siteThemes.map((t) => t.id)).not.toContain("himalayan");
  });
  it("has 11 themes, every one with its own opening", () => {
    expect(siteThemes).toHaveLength(11);
    const openings = siteThemes.map((t) => t.opening);
    expect(new Set(openings).size).toBe(openings.length);
  });
  it("uses every style at least once", () => {
    expect(new Set(siteThemes.map((t) => t.style)).size).toBe(styles.length);
  });
});

describe("FAQ", () => {
  it("has four home questions and no prices", () => {
    expect(homeFaqs).toHaveLength(4);
    for (const f of faqs) expect(f.a).not.toMatch(/₹\s?\d|Rs\.?\s?\d/);
  });
  it("never mentions Nepal", () => {
    for (const f of faqs) expect(`${f.q} ${f.a}`).not.toMatch(/Nepal/);
  });
});
