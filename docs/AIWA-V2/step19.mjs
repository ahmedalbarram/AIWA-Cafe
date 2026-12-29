import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3017";
const dir = "docs/AIWA-V2/evidence/step-19";
fs.mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ channel: "msedge" });
const summary = {
  initialFirst6: [],
  afterShuffleFirst6: [],
  distinctFirst3Categories: false,
  pickerClosedOnSelect: false,
  pickerClosedOnEscape: false,
  responsiveOverflows: [],
};

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror:${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console:${m.text().slice(0, 160)}`);
  });

  await page.goto(`${base}/en/menu`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForSelector(".sr-film[data-live=true]", { timeout: 25000 });
  await page.waitForTimeout(400);

  // 1. Verify interleaved mixed discovery order (no grouped categories)
  const first6 = await page.evaluate(async () => {
    const opts = [...document.querySelectorAll(".sr-nav select option")];
    return opts.slice(0, 6).map((o) => o.textContent.trim());
  });
  summary.initialFirst6 = first6;
  const first3Ids = first6.slice(0, 3);
  assert.equal(new Set(first3Ids).size, 3);
  // Check actual displayed category label on scroll positions 0, 1, 2
  const cats = [];
  for (let i = 0; i < 3; i++) {
    await page.locator(".sr-nav select").selectOption(String(i));
    await page.waitForTimeout(260);
    cats.push(await page.locator(".sr-copy small").textContent());
  }
  const cleanCats = cats.map((c) => c.split("/")[0].trim());
  assert.equal(new Set(cleanCats).size, 3, `Expected 3 distinct leading categories, got ${cleanCats.join(" | ")}`);
  summary.distinctFirst3Categories = true;
  summary.leading3Categories = cleanCats;
  await page.locator(".sr-nav select").selectOption("0");
  await page.waitForTimeout(260);

  // 2. Open custom animated Category Picker Popover (EN 1440)
  await page.locator(".sr-picker-btn").click();
  await page.locator(".sr-picker-panel").waitFor({ state: "visible" });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${dir}/en-1440-picker-open.png` });

  // Select Waffle from popover -> closes & updates env
  await page.locator(".sr-picker-opt", { hasText: "Waffle" }).click();
  await page.locator(".sr-picker-panel").waitFor({ state: "hidden" });
  assert.equal(await page.locator(".sr-film").getAttribute("data-env"), "waffle");
  assert.equal(await page.locator(".sr-nav select option").count(), 4);
  summary.pickerClosedOnSelect = true;

  // Back to All via popover, then test Escape close
  await page.locator(".sr-picker-btn").click();
  await page.locator(".sr-picker-panel").waitFor({ state: "visible" });
  await page.locator(".sr-picker-opt").first().click();
  await page.waitForTimeout(300);
  assert.equal(await page.locator(".sr-nav select option").count(), 64);

  await page.locator(".sr-picker-btn").click();
  await page.locator(".sr-picker-panel").waitFor({ state: "visible" });
  await page.keyboard.press("Escape");
  await page.locator(".sr-picker-panel").waitFor({ state: "hidden" });
  summary.pickerClosedOnEscape = true;

  // 3. Test Shuffle button re-mixes All · 64
  await page.locator(".sr-shuffle-btn").click();
  await page.waitForTimeout(350);
  const shuffled6 = await page.evaluate(() =>
    [...document.querySelectorAll(".sr-nav select option")].slice(0, 6).map((o) => o.textContent.trim()),
  );
  summary.afterShuffleFirst6 = shuffled6;
  assert.notDeepEqual(first6, shuffled6, "Expected Shuffle to change order");

  // 4. AR RTL open picker desktop screenshot
  await page.goto(`${base}/ar/menu`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForSelector(".sr-film[data-live=true]", { timeout: 25000 });
  await page.waitForTimeout(350);
  await page.locator(".sr-picker-btn").click();
  await page.locator(".sr-picker-panel").waitFor({ state: "visible" });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${dir}/ar-1440-picker-open.png` });

  assert.deepEqual(errors, [], `Desktop errors: ${errors.join("; ")}`);
  await page.close();

  // 5. Responsive check + AR 390 open picker screenshot
  for (const [locale, w, h] of [
    ["en", 320, 620],
    ["ar", 320, 620],
    ["en", 390, 844],
    ["ar", 390, 844],
    ["en", 768, 1024],
    ["ar", 1024, 768],
    ["en", 1440, 900],
  ]) {
    const p = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: w <= 320 ? "reduce" : "no-preference" });
    await p.goto(`${base}/${locale}/menu`, { waitUntil: "networkidle", timeout: 90000 });
    await p.waitForSelector(".sr-picker-btn");
    await p.waitForTimeout(250);
    const overClosed = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (overClosed) summary.responsiveOverflows.push(`${locale}@${w}(closed)`);
    if (locale === "ar" && w === 390) {
      await p.locator(".sr-picker-btn").click();
      await p.locator(".sr-picker-panel").waitFor({ state: "visible" });
      await p.waitForTimeout(300);
      const overOpen = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      if (overOpen) summary.responsiveOverflows.push(`${locale}@${w}(open)`);
      await p.screenshot({ path: `${dir}/ar-390-picker-open.png` });
    }
    await p.close();
  }
  assert.deepEqual(summary.responsiveOverflows, [], `Overflows: ${summary.responsiveOverflows.join(", ")}`);
  fs.writeFileSync(`${dir}/summary.json`, JSON.stringify(summary, null, 2));
  console.log("STEP19_POLISH_OK", JSON.stringify(summary));
} finally {
  await browser.close();
}
