import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3017";
const dir = "docs/AIWA-V2/evidence/step-22";
fs.mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ channel: "msedge" });
const summary = {
  desktopEn: {},
  desktopAr: {},
  modeSwitch: {},
  responsiveOverflows: [],
  fallbacks: {},
};

try {
  // 1. Desktop EN (1440x900) — Focus Mode from Showroom
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror:${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console:${m.text().slice(0, 180)}`);
  });

  await page.goto(`${base}/en/menu`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForSelector('.sr-film[data-live="true"]', { timeout: 25000 });
  await page.waitForTimeout(450);

  const initialProduct = await page.locator(".sr-track").getAttribute("data-review");
  const detailsBtn = page.getByRole("button", { name: "Details" });
  await detailsBtn.focus();
  await detailsBtn.click();

  await page.waitForSelector(".cm-drawer", { state: "visible" });
  await page.waitForSelector(".cm-drawer canvas", { timeout: 20000 });
  await page.waitForSelector(".cm-focus-controls", { state: "visible", timeout: 15000 });
  await page.waitForTimeout(700);

  // Confirm ONLY 1 active WebGL canvas while Focus Mode is open (Showroom suspended!)
  const canvasCountOpen = await page.locator("canvas").count();
  assert.equal(canvasCountOpen, 1, `Expected 1 live canvas in Focus Mode, got ${canvasCountOpen}`);

  const drawerBox = await page.locator(".cm-drawer").boundingBox();
  assert.ok(
    drawerBox &&
      drawerBox.width >= 820 &&
      drawerBox.x >= 100 &&
      drawerBox.x + drawerBox.width <= 1340,
    `Expected centered split desktop modal (EN), got ${JSON.stringify(drawerBox)}`,
  );

  await page.screenshot({ path: `${dir}/focus-en-1440-3d.png` });

  // Zoom in, Zoom out, Exploded/Detail toggle
  await page.getByRole("button", { name: "Zoom in" }).click();
  await page.waitForTimeout(350);
  await page.getByRole("button", { name: "Zoom out" }).click();
  await page.waitForTimeout(350);
  const detailBtn = page.getByRole("button", { name: "Detail view" });
  await detailBtn.click();
  assert.equal(await detailBtn.getAttribute("aria-pressed"), "true");
  await page.waitForTimeout(750);
  await page.screenshot({ path: `${dir}/focus-en-1440-exploded.png` });

  // Reset View resets exploded state back to false
  await page.getByRole("button", { name: "Reset 3D view" }).click();
  await page.waitForTimeout(550);
  assert.equal(await detailBtn.getAttribute("aria-pressed"), "false");

  // Keyboard shortcuts on 3D stage + Escape closes & restores focus to Details button
  const stage = page.locator(".cm-drawer-media");
  await stage.focus();
  await page.keyboard.press("+");
  await page.waitForTimeout(250);
  await page.keyboard.press("-");
  await page.waitForTimeout(250);
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(350);
  await page.keyboard.press("r");
  await page.waitForTimeout(450);
  await page.keyboard.press("Escape");

  await page.waitForSelector(".cm-drawer", { state: "hidden" });
  await page.waitForSelector('.sr-film[data-live="true"]', { timeout: 15000 });
  const restoredProduct = await page.locator(".sr-track").getAttribute("data-review");
  assert.equal(restoredProduct, initialProduct);
  const activeTag = await page.evaluate(() => document.activeElement?.textContent?.trim());
  assert.equal(activeTag, "Details", `Expected focus restored to Details, got "${activeTag}"`);

  // Deep link Spanish Latte -> switch to Cold -> qty 2 -> Add -> persist across reload
  await page.goto(`${base}/en/menu?product=aiwa-012`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForSelector('.sr-track[data-review="aiwa-012"]', { timeout: 20000 });
  await page.waitForSelector('.sr-film[data-live="true"]', { timeout: 25000 });
  await page.getByRole("button", { name: "Details" }).click();
  await page.waitForSelector(".cm-drawer canvas", { timeout: 20000 });
  await page.locator('.cm-drawer input[value="cold"]').check();
  await page.waitForTimeout(700);
  await page.locator(".cm-drawer .cm-qty-control button").nth(1).click();
  await page.locator(".cm-drawer-submit").click();
  await page.waitForSelector(".cm-drawer", { state: "hidden" });
  await page.waitForTimeout(300);
  assert.equal(await page.locator(".sr-count").textContent(), "2");

  await page.reload({ waitUntil: "networkidle", timeout: 90000 });
  await page.waitForSelector(".sr-count");
  assert.equal(await page.locator(".sr-count").textContent(), "2");

  // Bundle aiwa-060 -> Extra Shot (+25) + Extra Flavor (+25) = 179 EGP -> Add -> bag shows 3
  await page.goto(`${base}/en/menu?category=AIWA%20Bundles&product=aiwa-060`, {
    waitUntil: "networkidle",
    timeout: 90000,
  });
  await page.waitForSelector('.sr-film[data-env="pair"]', { timeout: 20000 });
  await page.waitForSelector('.sr-film[data-live="true"]', { timeout: 25000 });
  await page.getByRole("button", { name: "Details" }).click();
  await page.waitForSelector(".cm-drawer input[type=checkbox]");
  await page.locator(".cm-drawer input[type=checkbox]").nth(0).check();
  await page.locator(".cm-drawer input[type=checkbox]").nth(1).check();
  const submitText = await page.locator(".cm-drawer-submit").textContent();
  assert.ok(submitText?.includes("179"), `Expected 179 on bundle submit, got ${submitText}`);
  await page.locator(".cm-drawer-submit").click();
  await page.waitForSelector(".cm-drawer", { state: "hidden" });
  await page.waitForTimeout(250);
  assert.equal(await page.locator(".sr-count").textContent(), "3");

  // Quick Menu screenshot + category/bag preservation across mode switches (Mojito = 4)
  await page.goto(`${base}/en/menu?category=Mojito`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForSelector('.sr-film[data-env="mojito"]', { timeout: 20000 });
  await page.getByRole("button", { name: "Quick Menu", exact: true }).click();
  await page.waitForSelector(".products article");
  assert.equal(await page.locator(".products article").count(), 4);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${dir}/quick-menu-en-1440.png` });
  await page.getByRole("button", { name: "Immersive 3D View" }).click();
  await page.waitForSelector(".sr-film");
  assert.equal(await page.locator(".sr-nav select option").count(), 4);
  assert.equal(await page.locator(".sr-count").textContent(), "3");
  summary.modeSwitch = { category: "Mojito", countPreserved: 4, bagCountPreserved: 3 };

  summary.desktopEn = {
    canvasCountOpen,
    splitModalWidth: Math.round(drawerBox.width),
    focusRestoredTo: activeTag,
    spanishColdQtyPersisted: 2,
    bundleTotalChecked: "179 EGP",
    bagAfterBundle: 3,
  };

  assert.deepEqual(errors, [], `EN errors: ${errors.join("; ")}`);
  await page.close();

  // 2. Desktop AR RTL (1440x900)
  const pageAr = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errorsAr = [];
  pageAr.on("pageerror", (e) => errorsAr.push(`pageerror:${e.message}`));
  pageAr.on("console", (m) => {
    if (m.type() === "error") errorsAr.push(`console:${m.text().slice(0, 180)}`);
  });
  await pageAr.goto(`${base}/ar/menu`, { waitUntil: "networkidle", timeout: 90000 });
  await pageAr.waitForSelector('.sr-film[data-live="true"]', { timeout: 25000 });
  await pageAr.getByRole("button", { name: "التفاصيل" }).click();
  await pageAr.waitForSelector(".cm-drawer canvas", { timeout: 20000 });
  await pageAr.waitForSelector(".cm-focus-controls", { state: "visible", timeout: 15000 });
  await pageAr.waitForTimeout(700);
  const arDir = await pageAr.locator(".cm-drawer").getAttribute("dir");
  assert.equal(arDir, "rtl");
  const arBox = await pageAr.locator(".cm-drawer").boundingBox();
  assert.ok(
    arBox && arBox.width >= 820 && arBox.x >= 100 && arBox.x + arBox.width <= 1340,
    `Expected centered split desktop modal (AR RTL), got ${JSON.stringify(arBox)}`,
  );
  await pageAr.screenshot({ path: `${dir}/focus-ar-1440-rtl.png` });
  await pageAr.keyboard.press("Escape");
  await pageAr.waitForSelector(".cm-drawer", { state: "hidden" });
  summary.desktopAr = { dir: arDir, focusControlsVisible: true };
  assert.deepEqual(errorsAr, [], `AR errors: ${errorsAr.join("; ")}`);
  await pageAr.close();

  // 3. Responsive Matrix WITH Focus Mode OPEN (320, 390, 768, 1024, 1440 EN & AR)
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
    const p = await browser.newPage({
      viewport: { width: w, height: h },
      reducedMotion: w <= 320 ? "reduce" : "no-preference",
    });
    await p.goto(`${base}/${locale}/menu`, { waitUntil: "networkidle", timeout: 90000 });
    await p.waitForSelector(".sr-film");
    await p.getByRole("button", { name: locale === "ar" ? "التفاصيل" : "Details" }).click();
    await p.waitForSelector(".cm-drawer", { state: "visible" });
    await p.waitForTimeout(w <= 320 ? 250 : 650);
    const over = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (over) summary.responsiveOverflows.push(`${locale}@${w}`);
    if (locale === "en" && w === 390) await p.screenshot({ path: `${dir}/focus-en-390-mobile.png` });
    if (locale === "ar" && w === 390) await p.screenshot({ path: `${dir}/focus-ar-390-mobile.png` });
    if (locale === "en" && w === 320) {
      assert.equal(await p.locator("canvas").count(), 0);
      assert.equal(await p.locator(".cm-drawer-media img").isVisible(), true);
      await p.screenshot({ path: `${dir}/focus-en-320-fallback.png` });
      summary.fallbacks.reducedMotion320 = { canvasCount: 0, posterVisible: true };
    }
    await p.close();
  }
  assert.deepEqual(
    summary.responsiveOverflows,
    [],
    `Focus Mode overflows: ${summary.responsiveOverflows.join(", ")}`,
  );

  // 4. WebGL2 unavailable fallback on 768x900
  const pNoGl = await browser.newPage({ viewport: { width: 768, height: 900 } });
  await pNoGl.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === "webgl2") return null;
      return orig.call(this, type, ...args);
    };
  });
  await pNoGl.goto(`${base}/en/menu`, { waitUntil: "networkidle", timeout: 90000 });
  await pNoGl.waitForSelector('.sr-track[data-fallback="true"]');
  await pNoGl.getByRole("button", { name: "Details" }).click();
  await pNoGl.waitForSelector(".cm-drawer", { state: "visible" });
  assert.equal(await pNoGl.locator("canvas").count(), 0);
  const firstRadio = pNoGl.locator('.cm-drawer input[type="radio"]').first();
  if ((await firstRadio.count()) > 0) await firstRadio.check();
  await pNoGl.locator(".cm-drawer-submit").click();
  await pNoGl.waitForSelector(".cm-drawer", { state: "hidden" });
  assert.equal(await pNoGl.locator(".sr-count").textContent(), "1");
  summary.fallbacks.noWebGL2 = { canvasCount: 0, addToBagSucceeded: true };
  await pNoGl.close();

  fs.writeFileSync(`${dir}/summary.json`, JSON.stringify(summary, null, 2));
  console.log("STEP22_STAGE5_OK", JSON.stringify(summary, null, 2));
} finally {
  await browser.close();
}
