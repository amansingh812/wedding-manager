import { expect, test } from "@playwright/test";

test.describe("PlanMyMarriage public pages", () => {
  test("landing page loads with brand, no prices, and every section", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page).toHaveTitle(/PlanMyMarriage/);
    await expect(page.getByRole("heading", { name: /Your wedding invitation/ })).toBeVisible();
    for (const id of ["how", "video", "themes", "track", "budget", "price", "reels", "faq", "cta"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    // Prices are quoted on WhatsApp, never shown on the site.
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/₹\s?\d/);
    expect(text).toContain("Price on WhatsApp");
    // No sideways scroll on a phone.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test("Nepal ad page: Nepali first, English switch, WhatsApp link carries the ad source", async ({ page }) => {
    await page.goto("/go/nepal?utm_source=tiktok&utm_campaign=dec");
    await expect(page.locator("h1")).toContainText("बिहेको निम्तो");
    const wa = page.locator("#wa");
    await expect(wa).toHaveAttribute("href", /tiktok%2Fdec/);
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.locator("h1")).toContainText("opened like a gift");
  });

  test("couple home page lives at /i/<couple>; unknown couples get the placeholder", async ({ page }) => {
    await page.goto("/i/nirajan-ashika");
    await expect(page.getByText("शुभ विवाह").first()).toBeVisible();
    await page.goto("/i/no-such-couple");
    await expect(page.getByText("Our wedding site is on its way")).toBeVisible();
  });
});
