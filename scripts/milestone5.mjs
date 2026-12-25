import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3001";
const shotDir = process.env.AIWA_SHOTS || "";
if (shotDir) fs.mkdirSync(shotDir, { recursive: true });

const browser = await chromium.launch({ channel: "msedge" });
const errors = [];

try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });

  // 1. About page (EN & AR) — scroll to trigger lazy images, verify all load, Since 2020 present, RTL dir
  await page.goto(`${base}/en/about`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll("main img")) {
      img.scrollIntoView({ behavior: "instant" });
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(300);
  const aboutImgs = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll("main img")];
    return {
      count: imgs.length,
      broken: imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute("src")),
    };
  });
  assert.ok(aboutImgs.count >= 10, `Expected >=10 images on /en/about, got ${aboutImgs.count}`);
  assert.deepEqual(aboutImgs.broken, [], `Broken images on /en/about: ${aboutImgs.broken.join(", ")}`);
  const aboutText = await page.locator("main").textContent();
  assert.ok(aboutText.includes("Since 2020"), "Missing Since 2020 on /en/about");
  if (shotDir) {
    await page.screenshot({ path: `${shotDir}/m5-en-about.png`, fullPage: true });
  }

  await page.goto(`${base}/ar/about`, { waitUntil: "networkidle" });
  assert.equal(await page.evaluate(() => document.documentElement.dir), "rtl");
  assert.equal(await page.evaluate(() => document.documentElement.lang), "ar");

  // 2. Branches page — both cards, honest Sidi Gaber placeholder, Maps links, 3 phones, pickup handoff to checkout
  await page.goto(`${base}/en/branches`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const branchText = await page.locator("main").textContent();
  assert.ok(branchText.includes("Stanley"), "Missing Stanley branch");
  assert.ok(branchText.includes("Sidi Gaber Railway Station"), "Missing Sidi Gaber branch");
  assert.ok(branchText.includes("Storefront photo not supplied"), "Missing honest Sidi Gaber placeholder");
  for (const num of ["01112290266", "01122290266", "01100333285"]) {
    assert.ok(branchText.includes(num), `Missing reference phone ${num}`);
  }
  const mapHrefs = await page.evaluate(() =>
    [...document.querySelectorAll('main a[href*="google.com/maps"]')].map((a) => a.getAttribute("href")),
  );
  assert.equal(mapHrefs.length, 2, `Expected 2 Google Maps links, got ${mapHrefs.length}`);

  // Select Sidi Gaber for simulated pickup -> add item via Menu client nav -> verify checkout pre-selects Sidi Gaber!
  const sidiCard = page.locator(".pg-branch-card").nth(1);
  await sidiCard.getByRole("button", { name: /Select for simulated pickup/ }).click();
  await page.waitForSelector(".pg-branch-card.is-selected");
  assert.ok(
    (await sidiCard.getByRole("button").getAttribute("aria-pressed")) === "true",
    "Sidi Gaber should be selected",
  );
  if (shotDir) {
    await page.screenshot({ path: `${shotDir}/m5-en-branches.png`, fullPage: true });
  }

  // Client-side nav preserves in-memory preferredBranch into checkout
  await sidiCard.getByRole("link", { name: /Order demo from menu/ }).click();
  await page.waitForURL("**/en/menu");
  await page.getByRole("button", { name: "Add Double Chocolate" }).click();
  await page.waitForTimeout(200);
  await page.locator(".cm-bag-bar__btn").click();
  await page.waitForURL("**/en/checkout");
  await page.waitForSelector('input[value="sidi-gaber"]');
  const sidiChecked = await page.locator('input[value="sidi-gaber"]').isChecked();
  assert.equal(sidiChecked, true, "Expected Sidi Gaber radio to be pre-selected in checkout");
  await page.evaluate(() => localStorage.removeItem("aiwa-bag"));

  // 3. Experience page — Focus Zone, Coffee on the Go, Past Event badge, Dialog, Simulated Booking & zero PII
  await page.goto(`${base}/en/experience`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const expText = await page.locator("main").textContent();
  assert.ok(expText.includes("Stanley Focus Zone"), "Missing Stanley Focus Zone");
  assert.ok(expText.includes("Coffee on the Go"), "Missing Coffee on the Go");
  assert.ok(expText.includes("No confirmed upcoming events"), "Missing no upcoming events state");
  assert.ok(expText.includes("Past Event"), "Missing Past Event badge");
  assert.ok(expText.includes("22 October 2026"), "Missing archived 22 Oct 2026 date");

  // Open archive Radix Dialog and close with Escape
  await page.getByRole("button", { name: /View Archive Details/ }).click();
  await page.waitForSelector(".pg-dialog-content", { state: "visible" });
  await page.keyboard.press("Escape");
  await page.waitForSelector(".pg-dialog-content", { state: "hidden" });

  // Trigger validation error on empty form
  await page.getByRole("button", { name: /Preview simulated booking/ }).click();
  await page.waitForSelector('[role="alert"]');
  assert.ok((await page.locator('[role="alert"]').count()) >= 1);

  // Fill sample data and submit simulated booking
  await page.getByRole("button", { name: /Fill sample test data/ }).click();
  if (shotDir) {
    await page.screenshot({ path: `${shotDir}/m5-en-experience.png`, fullPage: true });
  }
  await page.getByRole("button", { name: /Preview simulated booking/ }).click();
  await page.waitForSelector(".pg-booking-result");
  const resultText = await page.locator(".pg-booking-result").textContent();
  assert.ok(resultText.includes("not sent to AIWA"), "Missing simulated badge in booking result");
  const expRef = await page.locator(".pg-result-ref strong").textContent();
  assert.match(expRef, /^DEMO-EXP-\d{4}$/);

  // Zero PII in localStorage / sessionStorage
  const dump = await page.evaluate(() => ({
    local: JSON.stringify(localStorage),
    session: JSON.stringify(sessionStorage),
  }));
  assert.equal(dump.local.includes("Demo Guest"), false, "PII leaked to localStorage!");
  assert.equal(dump.local.includes("01000000000"), false, "Phone leaked to localStorage!");
  assert.equal(dump.session.includes("Demo Guest"), false, "PII leaked to sessionStorage!");

  // 4. Responsive overflow checks across 320 / 390 / 768 / 1024 / 1440 in EN & AR
  for (const locale of ["en", "ar"]) {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      for (const route of ["about", "branches", "experience"]) {
        await page.goto(`${base}/${locale}/${route}`, { waitUntil: "networkidle" });
        const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.equal(scrollW, width, `Overflow on /${locale}/${route} @ ${width}: ${scrollW}`);
      }
    }
  }

  // Arabic mobile 390px screenshots
  if (shotDir) {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of ["about", "branches", "experience"]) {
      await page.goto(`${base}/ar/${route}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `${shotDir}/m5-ar-${route}-390.png`, fullPage: true });
    }
  }

  assert.deepEqual(errors, [], `Browser errors: ${errors.join(" | ")}`);
  console.log("MILESTONE5_E2E_OK", {
    aboutImages: aboutImgs.count,
    branchHandoff: "sidi-gaber -> checkout verified",
    expRef,
    piiLeak: false,
    widthsChecked: [320, 390, 768, 1024, 1440],
  });
} finally {
  await browser.close();
}
