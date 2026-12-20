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
    await expect(page.locator("#rail a.tc")).toHaveCount(11);
    await expect(page.locator("#rail a.tc").first()).toHaveAttribute("href", "/themes/sangam");
    await expect(page.locator("#one-platform h3")).toHaveText(["Invite", "Guests", "Plan", "Budget"]);
    await expect(page.locator("body")).not.toContainText("Nepal");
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
      ["/features", /Guest tracking/],
      ["/faq", /Questions/],
      ["/real-weddings", /Real weddings/],
      ["/contact", /Contact/],
      ["/privacy", /Privacy/],
      ["/terms", /Terms/],
      ["/refunds", /Refund/],
      ["/for-planners", /wedding planners/],
    ];
    for (const [path, title] of pages) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await expect(page, path).toHaveTitle(title);
      await expect(page.locator(".s-header .s-logo")).toBeVisible();
      await expect(page.locator("h1")).toHaveCount(1);
    }
  });

  test("themes page filters by style, not by region", async ({ page }) => {
    await page.goto("/themes");
    await expect(page.locator(".s-theme")).toHaveCount(11);
    await expect(page.getByRole("group", { name: "Filter by region" })).toHaveCount(0);
    await page.getByRole("button", { name: "Temple", exact: true }).click();
    await expect(page.locator(".s-theme h3")).toHaveText(["Mandir Dwaar"]);
    await page.getByRole("button", { name: "Modern", exact: true }).click();
    await expect(page.locator(".s-theme h3")).toHaveText(["Gold Foil", "Coastal Vows"]);
    await expect(page.locator(".s-theme-open").first()).toContainText("Opens:");
  });

  test("each theme has its own page with a live demo and its own title", async ({ page }) => {
    for (const id of ["sangam", "divine-love", "royal-garden", "palki", "phoolon-ki-chaadar", "maharaja-seal", "mandir-dwaar", "kohbar-mithila", "gold-foil", "coastal-vows", "lantern-night"]) {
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
    await page.goto("/demo/maharaja-seal?to=Rayamajhi%20Parivar&g=Nirajan&b=Ashika");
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

  test("film opening: cover with the guest's name, Skip goes straight to the invitation", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto("/demo/divine-love?to=Sharma%20Parivar&g=Nirajan&b=Ashika");
    await expect(page.locator(".pv-film-cover .pv-guest")).toHaveText("Sharma Parivar");
    await expect(page.locator(".pv-film-couple")).toContainText("Nirajan & Ashika");
    await expect(page.locator(".pv-film-cover .pv-hint")).toHaveText("Pichwai doors swing open");
    await page.getByRole("button", { name: "Tap to open" }).click();
    await page.locator(".pv-skip").click();
    await expect(page.locator(".pv-intro")).toHaveCount(0, { timeout: 5000 });
    await expect(page.getByRole("heading", { name: /Nirajan and Ashika/ })).toBeAttached();
    expect(errors).toEqual([]);
  });

  test("film opening: a clip that fails to load still opens the invitation", async ({ page }) => {
    await page.route("**/opening.mp4", (r) => r.fulfill({ status: 404, body: "" }));
    await page.goto("/demo/gold-foil?to=Verma%20Family");
    await page.getByRole("button", { name: "Tap to open" }).click();
    // Gold Foil has no Ganesh screen, so it goes straight to the invitation
    await expect(page.locator(".pv-intro")).toHaveCount(0, { timeout: 6000 });
    await expect(page.locator(".pv-card").first()).toBeAttached();
  });

  test("every theme demo opens without errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    for (const id of ["sangam", "divine-love", "royal-garden", "palki", "phoolon-ki-chaadar", "maharaja-seal", "mandir-dwaar", "kohbar-mithila", "gold-foil", "coastal-vows", "lantern-night", "himalayan"]) {
      const res = await page.goto(`/demo/${id}?to=Test%20Family`);
      expect(res?.status(), id).toBe(200);
      await expect(page.locator(".pv-guest").first(), id).toHaveText("Test Family");
    }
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

test.describe("SEO and AEO", () => {
  test("sitemap lists every public page and no private ones", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const p of ["/themes", "/themes/divine-love", "/demos", "/faq", "/guides/wedding-invitation-wording-in-hindi", "/privacy"]) {
      expect(xml, p).toContain(`${p}</loc>`);
    }
    for (const p of ["/admin", "/invite/", "/i/", "/go/", "/demo/", "himalayan"]) expect(xml, p).not.toContain(p);
  });

  test("robots.txt keeps private areas out and lets AI crawlers read public pages", async ({ request }) => {
    const txt = await (await request.get("/robots.txt")).text();
    for (const p of ["/admin", "/invite/", "/i/", "/go/", "/demo/"]) expect(txt).toContain(`Disallow: ${p}`);
    for (const bot of ["GPTBot", "PerplexityBot", "ClaudeBot", "Google-Extended"]) expect(txt).toContain(`User-Agent: ${bot}`);
    expect(txt).toContain("Sitemap:");
  });

  test("llms.txt summarises the site with facts and questions", async ({ request }) => {
    const res = await request.get("/llms.txt");
    expect(res.headers()["content-type"]).toContain("text/plain");
    const txt = await res.text();
    expect(txt).toMatch(/^# PlanMyMarriage/);
    expect(txt).toContain("Q: Do guests need to download an app?");
  });

  test("pages carry structured data that parses", async ({ page }) => {
    const expectTypes: [string, string[]][] = [
      ["/", ["Organization", "WebSite"]],
      ["/faq", ["FAQPage"]],
      ["/how-it-works", ["HowTo"]],
      ["/themes/mandir-dwaar", ["Service", "BreadcrumbList"]],
      ["/guides/how-to-send-wedding-invitations-on-whatsapp", ["Article"]],
    ];
    for (const [path, types] of expectTypes) {
      await page.goto(path);
      const found = await page.locator('script[type="application/ld+json"]').evaluateAll((els) =>
        els.flatMap((e) => {
          const j = JSON.parse(e.textContent || "null");
          return (Array.isArray(j) ? j : [j]).map((x) => x["@type"]);
        }),
      );
      for (const t of types) expect(found, `${path} ${t}`).toContain(t);
    }
  });

  test("every public page has one h1, a description and a canonical link", async ({ page }) => {
    for (const path of ["/", "/themes", "/themes/royal-garden", "/demos", "/features", "/faq", "/guides", "/guides/wedding-invitation-wording-in-hindi"]) {
      await page.goto(path);
      await expect(page.locator("h1"), path).toHaveCount(1);
      await expect(page.locator('meta[name="description"]'), path).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]'), path).toHaveCount(1);
      await expect(page.locator('meta[name="robots"][content*="noindex"]'), path).toHaveCount(0);
    }
  });

  test("invitations and ad pages stay out of search", async ({ page }) => {
    for (const path of ["/i/nirajan-ashika", "/demo/divine-love"]) {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"][content*="noindex"]'), path).toHaveCount(1);
    }
  });
});

test("logo icons are served", async ({ request }) => {
  for (const p of ["/icon.png", "/apple-icon.png", "/favicon.ico"]) {
    const res = await request.get(p);
    expect(res.status(), p).toBe(200);
  }
});

test.describe("phase 4 content", () => {
  test("budget tracker example adds an expense and updates the totals", async ({ page }) => {
    await page.goto("/features#budget");
    const left = page.locator(".s-budget-top div").nth(3).locator("b");
    const before = await left.innerText();
    await page.getByLabel("What for").fill("Mehendi artist");
    await page.getByLabel("Amount in rupees").fill("25000");
    await page.getByRole("button", { name: "Add expense" }).click();
    await expect(page.locator(".s-budget-list li").first()).toContainText("Mehendi artist");
    await expect(left).not.toHaveText(before);
    await page.locator(".s-budget-list li").first().getByRole("button", { name: "Due" }).click();
    await expect(page.locator(".s-budget-list li").first().getByRole("button", { name: "Paid" })).toBeVisible();
  });

  test("features page shows the guest tracking demo", async ({ page }) => {
    await page.goto("/features#tracking");
    await expect(page.locator("#tracking .s-dash")).toBeVisible();
  });

  test("walkthrough video is on how it works, demos and real weddings", async ({ page, request }) => {
    for (const path of ["/how-it-works", "/demos", "/real-weddings"]) {
      await page.goto(path);
      await expect(page.locator('video[src="/video/walkthrough.mp4"]'), path).toHaveCount(1);
    }
    expect((await request.get("/video/walkthrough.mp4")).status()).toBe(200);
  });

  test("real weddings shows the six ceremonies of the case study", async ({ page }) => {
    await page.goto("/real-weddings");
    await expect(page.locator(".s-gallery figure")).toHaveCount(6);
    await expect(page.getByRole("link", { name: "Open their invitation" })).toHaveAttribute("href", "/i/nirajan-ashika");
  });
});
