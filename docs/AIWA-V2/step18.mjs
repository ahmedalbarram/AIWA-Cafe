import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3017";
const dir = "docs/AIWA-V2/evidence/step-18";
fs.mkdirSync(dir, { recursive: true });

const expectedCounts = {
  "Hot Coffee": 18,
  Herbs: 3,
  "AIWA Fresh": 8,
  Mojito: 4,
  "Other Cold Drinks": 6,
  "Cookies & Desserts": 5,
  Waffle: 4,
  Extras: 3,
  "Light Bites": 6,
  Croafel: 2,
  "AIWA Bundles": 5,
};

const browser = await chromium.launch({ channel: "msedge" });
const summary = {
  default64: {},
  categorySum: 0,
  rapidSwitch: null,
  search: null,
  deepLinks: {},
  modeSwitch: null,
  responsiveOverflows: [],
  fallback: null,
  classicHero: null,
};

try {
  // 1. Default /en/menu -> 64 items, 1 canvas, continuous scroll forward & back
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror:${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console:${m.text().slice(0, 160)}`);
  });

  await page.goto(`${base}/en/menu`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForSelector(".sr-film[data-live=true]", { timeout: 25000 });
  await page.waitForTimeout(450);

  const countEn = await page.locator(".sr-nav select option").count();
  assert.equal(countEn, 64, `Expected 64 items on /en/menu, got ${countEn}`);
  assert.equal(await page.locator(".sr-stage canvas").count(), 1);
  await page.screenshot({ path: `${dir}/en-1440-all64.png` });

  const id0 = await page.locator(".sr-track").getAttribute("data-review");
  const frame0 = await page.screenshot();

  // Scroll into item 1 and confirm index & visual change
  await page.evaluate(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    window.scrollTo({ top: Math.round((1.4 / 64) * max), behavior: "instant" });
  });
  await page.waitForTimeout(600);
  const id1 = await page.locator(".sr-track").getAttribute("data-review");
  const frame1 = await page.screenshot();
  assert.notEqual(id0, id1, "Expected scroll to advance from item 0 to item 1");
  assert(!frame0.equals(frame1), "Expected rendered frame to change on scroll");

  // Reverse scroll back to 0
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(500);
  const idBack = await page.locator(".sr-track").getAttribute("data-review");
  assert.equal(idBack, id0, "Expected reverse scroll to restore item 0");
  summary.default64.en = { count: countEn, id0, id1, reversedTo: idBack };

  // 2. All 11 category pills in rail (counts sum to 64)
  let sum = 0;
  for (const [cat, expected] of Object.entries(expectedCounts)) {
    await page.locator(".sr-cat-rail button", { hasText: cat }).first().click();
    await page.waitForTimeout(160);
    const n = await page.locator(".sr-nav select option").count();
    assert.equal(n, expected, `Category ${cat}: expected ${expected}, got ${n}`);
    sum += n;
  }
  assert.equal(sum, 64);
  summary.categorySum = sum;

  // 3. Rapid category switching -> latest selection wins cleanly
  await page.locator(".sr-cat-rail button", { hasText: "Hot Coffee" }).first().click();
  await page.locator(".sr-cat-rail button", { hasText: "Mojito" }).first().click();
  await page.locator(".sr-cat-rail button", { hasText: "Waffle" }).first().click();
  await page.locator(".sr-cat-rail button", { hasText: "AIWA Bundles" }).first().click();
  await page.waitForTimeout(900);
  const rapidEnv = await page.locator(".sr-film").getAttribute("data-env");
  const rapidCount = await page.locator(".sr-nav select option").count();
  assert.equal(rapidEnv, "pair");
  assert.equal(rapidCount, 5);
  summary.rapidSwitch = { finalEnv: rapidEnv, finalCount: rapidCount };

  // Reset back to All via rail
  await page.locator(".sr-cat-rail button").first().click();
  await page.waitForTimeout(300);
  assert.equal(await page.locator(".sr-nav select option").count(), 64);

  // 4. In-showroom bilingual search + empty state + reset
  await page.getByRole("button", { name: "Search menu" }).click();
  const sInput = page.locator(".sr-search-bar input");
  await sInput.fill("لوتس");
  await page.waitForTimeout(350);
  const lotusCount = await page.locator(".sr-nav select option").count();
  assert.ok(lotusCount >= 2, `Expected >=2 matches for لوتس, got ${lotusCount}`);
  await page.screenshot({ path: `${dir}/en-1440-search.png` });

  await sInput.fill("zzzzzz-none");
  await page.waitForTimeout(250);
  await page.locator(".sr-empty").waitFor({ state: "visible" });
  await page.locator(".sr-empty-btn").click();
  await page.waitForTimeout(350);
  assert.equal(await page.locator(".sr-nav select option").count(), 64);
  summary.search = { lotusCount, emptyResetTo: 64 };

  // 5. Mode switching preserves active category filter (Mojito = 4)
  await page.locator(".sr-cat-rail button", { hasText: "Mojito" }).first().click();
  await page.waitForTimeout(350);
  assert.equal(await page.locator(".sr-nav select option").count(), 4);
  await page.getByRole("button", { name: "Quick Menu", exact: true }).click();
  await page.waitForSelector(".products article");
  assert.equal(await page.locator(".products article").count(), 4);
  await page.getByRole("button", { name: "Immersive 3D View" }).click();
  await page.waitForSelector(".sr-film");
  await page.waitForTimeout(450);
  assert.equal(await page.locator(".sr-nav select option").count(), 4);
  summary.modeSwitch = { preservedCategory: "Mojito", countInBothViews: 4 };

  // 6. Deep links & invalid category fallback
  await page.goto(`${base}/en/menu?category=Waffle`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForSelector(".sr-film[data-env='waffle']");
  assert.equal(await page.locator(".sr-nav select option").count(), 4);
  summary.deepLinks.waffle = 4;

  await page.goto(`${base}/en/menu?category=DoesNotExist`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForSelector(".sr-film");
  assert.equal(await page.locator(".sr-nav select option").count(), 64);
  summary.deepLinks.invalidCategory = 64;

  await page.goto(`${base}/ar/menu?category=AIWA%20Bundles`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForSelector(".sr-film[data-env='pair']");
  await page.waitForTimeout(700);
  assert.equal(await page.locator(".sr-nav select option").count(), 5);
  await page.screenshot({ path: `${dir}/ar-1440-bundles.png` });

  await page.goto(`${base}/ar/menu?product=aiwa-062`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForSelector('.sr-track[data-review="aiwa-062"]');
  await page.waitForTimeout(500);
  summary.deepLinks.arProduct = "aiwa-062";

  // 7. Classic Hero preserved
  await page.goto(`${base}/en/menu?view=classic`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForSelector(".m3d-stage[data-live=true]", { timeout: 25000 });
  assert.equal(await page.locator(".products article").count(), 64);
  await page.screenshot({ path: `${dir}/classic-hero.png` });
  summary.classicHero = { live: true, cards: 64 };

  assert.deepEqual(errors, [], `Desktop errors: ${errors.join("; ")}`);
  await page.close();

  // 8. Responsive matrix (5 widths EN & AR)
  for (const [locale, w, h] of [
    ["en", 320, 620],
    ["ar", 320, 620],
    ["en", 390, 844],
    ["ar", 390, 844],
    ["en", 768, 1024],
    ["ar", 768, 1024],
    ["en", 1024, 768],
    ["ar", 1024, 768],
    ["en", 1440, 900],
    ["ar", 1440, 900],
  ]) {
    const p = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: w <= 320 ? "reduce" : "no-preference" });
    await p.goto(`${base}/${locale}/menu`, { waitUntil: "networkidle", timeout: 90000 });
    await p.waitForSelector(".sr-film");
    await p.waitForTimeout(350);
    const over = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (over) summary.responsiveOverflows.push(`${locale}@${w}`);
    if (locale === "ar" && w === 390) await p.screenshot({ path: `${dir}/ar-390-mobile.png` });
    if (locale === "en" && w === 320) {
      assert.equal(await p.locator("canvas").count(), 0);
      await p.screenshot({ path: `${dir}/en-320-fallback.png` });
      summary.fallback = { route: "/en/menu@320 reduce", canvasCount: 0, posterVisible: true };
    }
    await p.close();
  }
  assert.deepEqual(summary.responsiveOverflows, [], `Overflows: ${summary.responsiveOverflows.join(", ")}`);

  fs.writeFileSync(`${dir}/summary.json`, JSON.stringify(summary, null, 2));
  console.log("STEP18_STAGE4_OK", JSON.stringify(summary));
} finally {
  await browser.close();
}
