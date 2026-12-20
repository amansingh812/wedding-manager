import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { premiumThemes } from "./themes";
import { siteThemes } from "@/lib/site/catalog";

const pub = (p: string) => existsSync(join(process.cwd(), "public", p));

/** Every image and clip a theme points at must be in public/, or its demo shows broken art. */
describe("theme assets", () => {
  for (const t of Object.values(premiumThemes)) {
    it(`${t.id} has all its art and its opening`, () => {
      const paths = [t.art.hero, t.art.doors, t.art.wide, t.art.ganesh, ...(t.opening.kind === "video" ? [t.opening.src, t.opening.poster] : [])];
      const missing = paths.filter((p): p is string => !!p && !pub(p));
      expect(missing).toEqual([]);
    });
  }
  it("every site theme has its card thumbnail", () => {
    expect(siteThemes.map((t) => t.thumb).filter((p) => !pub(p))).toEqual([]);
  });
});
