import { expect, test } from "@playwright/test";

test.describe("PlanMyMarriage public pages", () => {
  test("home page: the original landing page, every section, no prices", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page).toHaveTitle(/PlanMyMarriage/);
    await expect(page.getByRole("heading", { name: /Your wedding invitation/ })).toBeVisible();
    for (const id of ["how", "video", "themes", "track", "budget", "price", "reels", "faq", "cta"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/₹\s?\d/);
    expect(text).toContain("Price on WhatsApp");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test("home page links each section and the header to its own page", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("nav.top .links a")).toHaveText(["Themes", "Demos", "How it works", "Features", "FAQ"]);
    const hrefs = await page.locator("a.more").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual(["/how-it-works", "/demos", "/themes", "/demos", "/features#tracking", "/features#budget", "/faq"]);
    await expect(page.locator("#rail a.tc").first()).toHaveAttribute("href", "/themes/divine-love");
    // on a phone the header links sit behind the menu button
    await page.locator("#menu").click();
    await page.locator("#mnav a", { hasText: "Features" }).click();
    await expect(page).toHaveURL(/\/features$/);
    await expect(page.locator("h1")).toHaveText("More than an invitation");
  });

  test("every header page loads with its own title and the shared header", async ({ page }) => {
    const pages: [string, RegExp][] = [
      ["/themes", /themes/i],
      ["/demos", /demos/i],
      ["/how-it-works", /How it works/],
      ["/features", /Features/],
      ["/faq", /Questions/],
      ["/real-weddings", /Real weddings/],
      ["/contact", /Contact/],
      ["/privacy", /Privacy/],
      ["/terms", /Terms/],
      ["/refunds", /Refund/],
    ];
    for (const [path, title] of pages) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await expect(page, path).toHaveTitle(title);
      await expect(page.locator(".s-header .s-logo")).toBeVisible();
      await expect(page.locator("h1")).toHaveCount(1);
    }
  });

  test("themes page filters by region and shows only India themes", async ({ page }) => {
    await page.goto("/themes");
    await expect(page.locator(".s-theme")).toHaveCount(5);
    await page.getByRole("button", { name: "South", exact: true }).click();
    await expect(page.locator(".s-theme")).toHaveCount(1);
    await expect(page.locator(".s-theme h3")).toHaveText("Mandir Dwaar");
  });

  test("each theme has its own page with a live demo and its own title", async ({ page }) => {
    for (const id of ["divine-love", "royal-garden", "maharaja-seal", "mandir-dwaar", "kohbar-mithila"]) {
      const res = await page.goto(`/themes/${id}`);
      expect(res?.status(), id).toBe(200);
      await expect(page.locator(".s-phone iframe")).toHaveAttribute("src", `/demo/${id}?embed=1`);
      await expect(page.locator("h1")).toContainText("wedding invitation");
    }
    expect((await page.goto("/themes/himalayan"))?.status()).toBe(404);
  });

  test("demos page: couple view shows the sample dashboard", async ({ page }) => {
    await page.goto("/demos");
    await page.getByRole("button", { name: "What you see" }).click();
    await expect(page.locator(".s-dash")).toBeVisible();
    await expect(page.locator(".s-dash-list li")).toHaveCount(7);
    await page.getByRole("button", { name: "What a guest sees" }).click();
    await expect(page.locator(".s-views .s-phone iframe")).toBeVisible();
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
