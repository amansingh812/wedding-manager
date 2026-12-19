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

test.describe("premium template demo", () => {
  test("envelope shows the guest name and opens into the invitation", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto("/demo/divine-love?to=Rayamajhi%20Parivar&g=Nirajan&b=Ashika");
    await expect(page.locator(".pv-guest")).toHaveText("Rayamajhi Parivar");
    await expect(page.locator(".pv-seal")).toContainText("N · A");
    await page.locator(".pv-seal").click({ force: true });
    await page.locator(".pv-skip").click();
    await expect(page.locator(".pv-intro")).toHaveCount(0, { timeout: 5000 });
    await expect(page.getByRole("heading", { name: /Nirajan and Ashika/ })).toBeAttached();
    await expect(page.locator(".pv-card")).toHaveCount(5);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test("guest names from the link are cleaned", async ({ page }) => {
    await page.goto("/demo/divine-love?to=%3Cscript%3Ealert(1)%3C%2Fscript%3E");
    await expect(page.locator(".pv-guest")).toHaveText("scriptalertscript");
  });

  test("unknown theme is a 404", async ({ page }) => {
    const res = await page.goto("/demo/not-a-theme");
    expect(res?.status()).toBe(404);
  });
});

test("premium demo hydrates without mismatches", async ({ page }) => {
  const logs: string[] = [];
  page.on("console", (m) => m.type() === "error" && logs.push(m.text()));
  await page.goto("/demo/divine-love");
  await page.waitForTimeout(1500);
  expect(logs.filter((l) => /hydrat|#418|#423|#425/i.test(l))).toEqual([]);
  await expect(page.locator(".pv-card-when").first()).toHaveText("Thu, 25 Feb · 10:00 am");
});
