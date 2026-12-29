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
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });

  // 1. Menu: bilingual search, category filter, sort, reset, 64 UNIQUE 3D visuals
  await page.goto(`${base}/en/menu`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Quick Menu", exact: true }).click();
  await page.locator(".products article").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator(".products article").count(), 64);
  const imgAudit = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll(".products article img")];
    return {
      count: imgs.length,
      uniqueSrcs: new Set(imgs.map((i) => i.getAttribute("src"))).size,
      allLoaded: imgs.every((i) => i.getAttribute("src")?.startsWith("/menu-3d/")),
    };
  });
  assert.equal(imgAudit.count, 64, "Expected 64 menu images");
  assert.equal(imgAudit.uniqueSrcs, 64, `Expected 64 UNIQUE srcs, got ${imgAudit.uniqueSrcs}`);
  assert.equal(imgAudit.allLoaded, true, "All menu images should come from /menu-3d/");

  if (shotDir) {
    await page.screenshot({ path: `${shotDir}/m4-en-menu.png`, fullPage: false });
    await page.locator(".products article").nth(40).scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${shotDir}/m4-en-menu-cookies.png`, fullPage: false });
    await page.evaluate(() => window.scrollTo(0, 0));
  }

  // Arabic search while on EN route
  await page.getByRole("textbox").fill("سبانيش");
  assert.equal(await page.locator(".products article").count(), 1);
  await page.getByRole("button", { name: "Reset filters" }).first().click();
  assert.equal(await page.locator(".products article").count(), 64);

  // Category pill filter: Hot Coffee = 18
  await page.getByRole("tab", { name: /Hot Coffee/ }).click();
  assert.equal(await page.locator(".products article").count(), 18);
  await page.getByRole("tab", { name: /^All/ }).click();
  assert.equal(await page.locator(".products article").count(), 64);

  // Price sort low -> high (Water = 15 EGP first), high -> low (150 EGP first)
  await page.getByLabel("Sort by price").selectOption("low");
  const firstLow = await page.locator(".products article .cm-card-price").first().textContent();
  assert.ok(firstLow.includes("15"), `Expected 15 first, got ${firstLow}`);

  await page.getByLabel("Sort by price").selectOption("high");
  const firstHigh = await page.locator(".products article .cm-card-price").first().textContent();
  assert.ok(firstHigh.includes("150"), `Expected 150 first, got ${firstHigh}`);
  await page.getByLabel("Sort by price").selectOption("source");

  // 2. Add Spanish Latte (Cold, 110) + Double Chocolate Cookie (63) = 173 EGP
  await page.getByRole("button", { name: "Options Spanish Latte" }).click();
  await page.waitForSelector(".cm-drawer", { state: "visible" });
  assert.equal(await page.locator(".cm-drawer-submit").isDisabled(), true);
  await page.locator('.cm-drawer input[value="cold"]').check();
  assert.equal(await page.locator(".cm-drawer-submit").isDisabled(), false);
  await page.locator(".cm-drawer-submit").click();
  await page.waitForSelector(".cm-drawer", { state: "hidden" });

  await page.getByRole("button", { name: "Add Double Chocolate" }).click();
  await page.waitForTimeout(200);
  const bar173 = await page.locator(".cm-bag-bar__total").textContent();
  assert.ok(bar173.includes("173"), `Expected 173 in bag bar, got ${bar173}`);

  // 3. Add Bundle #1 (129) + Extra Espresso Shot (+25) = 154 -> Total 173 + 154 = 327 EGP
  await page.getByRole("tab", { name: /AIWA Bundles/ }).click();
  await page.locator(".products article .cm-card-add").first().click();
  await page.waitForSelector(".cm-drawer", { state: "visible" });
  await page.locator(".cm-drawer input[type=checkbox]").first().check();
  const bundleSubmitText = await page.locator(".cm-drawer-submit").textContent();
  assert.ok(bundleSubmitText.includes("154"), `Expected bundle 154, got ${bundleSubmitText}`);
  await page.locator(".cm-drawer-submit").click();
  await page.waitForSelector(".cm-drawer", { state: "hidden" });

  const bar327 = await page.locator(".cm-bag-bar__total").textContent();
  assert.ok(bar327.includes("327"), `Expected 327 in bag bar, got ${bar327}`);

  // 4. Open /en/cart, verify persistence across reload & locale switch to /ar/cart
  await page.goto(`${base}/en/cart`, { waitUntil: "networkidle" });
  await page.waitForSelector(".cm-cart-line");
  assert.equal(await page.locator(".cm-cart-line").count(), 3);
  if (shotDir) {
    await page.screenshot({ path: `${shotDir}/m4-en-cart.png`, fullPage: true });
  }

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector(".cm-cart-line");
  assert.equal(await page.locator(".cm-cart-line").count(), 3);

  // Switch locale EN -> AR, cart retained!
  await page.locator(".site-header__lang").click();
  await page.waitForURL("**/ar/cart");
  await page.waitForSelector(".cm-cart-line");
  assert.equal(await page.locator(".cm-cart-line").count(), 3);
  assert.equal(await page.evaluate(() => document.documentElement.dir), "rtl");
  if (shotDir) {
    await page.screenshot({ path: `${shotDir}/m4-ar-cart.png`, fullPage: true });
  }

  // Test editing bundle line to add flavor (+25 -> 352 EGP)
  await page.locator(".cm-cart-line").last().getByRole("button", { name: "تعديل الخيارات" }).click();
  await page.waitForSelector(".cm-drawer", { state: "visible" });
  await page.locator(".cm-drawer input[type=checkbox]").nth(1).check();
  await page.locator(".cm-drawer-submit").click();
  await page.waitForSelector(".cm-drawer", { state: "hidden" });
  const arTotal = await page.locator(".cm-summary-total bdi").textContent();
  assert.ok(arTotal.includes("٣٥٢") || arTotal.includes("352"), `Expected 352 in AR cart, got ${arTotal}`);

  // Switch back to EN and go to checkout
  await page.locator(".site-header__lang").click();
  await page.waitForURL("**/en/cart");
  await page.waitForSelector(".cm-cart-line");
  await page.getByRole("link", { name: /Proceed to simulated checkout/ }).click();
  await page.waitForURL("**/en/checkout");
  await page.waitForSelector(".cm-checkout-card");

  // 5. Checkout 4-step flow with validation check + zero PII in storage
  await page.getByRole("button", { name: /Continue/ }).click(); // Step 0 -> 1
  await page.waitForSelector("#demo-name");
  // Trigger validation error on empty details
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.waitForSelector('[role="alert"]');
  assert.ok((await page.locator('[role="alert"]').count()) >= 1);

  // Fill sample data and continue
  await page.getByRole("button", { name: /Fill sample test data/ }).click();
  if (shotDir) {
    await page.screenshot({ path: `${shotDir}/m4-en-checkout.png`, fullPage: true });
  }
  await page.getByRole("button", { name: /Continue/ }).click(); // Step 1 -> 2
  await page.waitForSelector('input[value="counter"]');
  await page.getByRole("button", { name: /Continue/ }).click(); // Step 2 -> 3
  await page.waitForSelector(".cm-review-grid");

  // Submit simulated order
  await page.getByRole("button", { name: /Place simulated demo order/ }).click();
  await page.waitForURL("**/en/order-confirmation");
  await page.waitForSelector(".cm-confirm-card");

  const badge = await page.locator(".cm-demo-badge-lg").textContent();
  assert.ok(badge.toLowerCase().includes("not sent to aiwa"), `Missing demo badge: ${badge}`);
  const ref = await page.locator(".cm-ref-box strong").textContent();
  assert.match(ref, /^DEMO-AIWA-\d{4}$/);

  if (shotDir) {
    await page.screenshot({ path: `${shotDir}/m4-en-confirm.png`, fullPage: true });
  }

  // Verify cart cleared & ZERO PII in localStorage / sessionStorage
  const bagCount = await page.locator(".site-header__bag-count").textContent();
  assert.equal(bagCount, "0");
  const storageDump = await page.evaluate(() => ({
    local: JSON.stringify(localStorage),
    session: JSON.stringify(sessionStorage),
  }));
  assert.equal(storageDump.local.includes("Demo Guest"), false, "PII leaked to localStorage!");
  assert.equal(storageDump.local.includes("01000000000"), false, "Phone leaked to localStorage!");
  assert.equal(storageDump.session.includes("Demo Guest"), false, "PII leaked to sessionStorage!");

  // 6. Direct reload on /ar/order-confirmation shows graceful fallback
  await page.goto(`${base}/ar/order-confirmation`, { waitUntil: "networkidle" });
  await page.waitForSelector(".cm-empty-card");

  // 7. Corrupted localStorage sanitization check
  await page.evaluate(() => {
    localStorage.setItem(
      "aiwa-bag",
      JSON.stringify({
        state: {
          lines: [
            { id: "bad-id", option: "", qty: 5 },
            { id: "aiwa-001", option: "", qty: 2 },
            { id: "aiwa-008", option: "", addons: ["extra-shot"], qty: 1 },
            { id: "aiwa-008", option: "", qty: 1 },
          ],
        },
        version: 2,
      }),
    );
  });
  await page.goto(`${base}/en/cart`, { waitUntil: "networkidle" });
  await page.waitForSelector(".cm-cart-line");
  assert.equal(await page.locator(".cm-cart-line").count(), 1);
  await page.evaluate(() => localStorage.removeItem("aiwa-bag"));

  // 8. Responsive overflow checks across 320 / 390 / 768 / 1024 / 1440 in EN & AR
  for (const locale of ["en", "ar"]) {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      for (const route of ["menu", "cart", "checkout", "order-confirmation"]) {
        await page.goto(`${base}/${locale}/${route}`, { waitUntil: "networkidle" });
        const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.equal(
          scrollW,
          width,
          `Overflow on /${locale}/${route} @ ${width}: ${scrollW}`,
        );
      }
    }
    if (shotDir) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${base}/${locale}/menu`, { waitUntil: "networkidle" });
      await page.screenshot({ path: `${shotDir}/m4-${locale}-menu-390.png` });
    }
  }

  // 9. Interactive 4-Chapter Scroll-Driven Menu 3D Hero Stage + ProductDrawer 3D
  const page3d = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "no-preference",
  });
  page3d.on("pageerror", (e) => errors.push(`3d: ${e.message}`));
  await page3d.goto(`${base}/en/menu?view=classic`, { waitUntil: "networkidle" });
  await page3d.waitForSelector('.m3d-stage[data-live="true"]', { timeout: 30000 });
  await page3d.waitForSelector('.m3d-film[data-scene]', { timeout: 15000 });
  await page3d.waitForTimeout(1300);

  const scrollToFraction = async (fraction) => {
    await page3d.evaluate((f) => {
      const film = document.querySelector(".m3d-film");
      const top = film.getBoundingClientRect().top + window.scrollY;
      const max = Math.max(1, film.clientHeight - window.innerHeight);
      window.scrollTo({ top: top + max * f, behavior: "instant" });
    }, fraction);
    await page3d.waitForTimeout(700);
    return page3d.evaluate(() => ({
      scene: document.querySelector(".m3d-film")?.getAttribute("data-scene"),
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
    }));
  };

  for (const [f, expected, shot] of [
    [0.1, "1", "m4-ch1.png"],
    [0.35, "2", "m4-ch2.png"],
    [0.63, "3", "m4-ch3.png"],
    [0.94, "4", "m4-ch4.png"],
    [0.1, "1", null],
  ]) {
    const res = await scrollToFraction(f);
    assert.equal(res.scene, expected, `Expected scene ${expected} at fraction ${f}, got ${res.scene}`);
    assert.equal(res.scrollW, res.innerW, `Horizontal overflow at fraction ${f}: ${res.scrollW}`);
    if (shot && shotDir) {
      await page3d.screenshot({ path: `${shotDir}/${shot}` });
    }
  }

  // Test Skip link jumps cleanly to #menu-catalog
  await page3d.locator(".m3d-hero__cue").click();
  await page3d.waitForTimeout(700);
  const catalogTop = await page3d.evaluate(
    () => document.querySelector("#menu-catalog").getBoundingClientRect().top,
  );
  assert.ok(catalogTop < 260, `Expected #menu-catalog near top after skip, got ${catalogTop}`);

  // Test interactive 3D preview inside ProductDrawer
  const spanishBtn = page3d.getByRole("button", { name: "Options Spanish Latte" });
  await spanishBtn.scrollIntoViewIfNeeded();
  await page3d.waitForTimeout(450);
  await spanishBtn.click({ force: true });
  await page3d.waitForSelector(".cm-drawer", { state: "visible" });
  await page3d.waitForSelector(".cm-3d-toggle", { state: "visible", timeout: 10000 });
  await page3d.locator('.cm-drawer input[value="cold"]').check();
  await page3d.waitForSelector(".cm-drawer canvas", { timeout: 20000 });
  await page3d.waitForTimeout(1200);
  if (shotDir) {
    await page3d.screenshot({ path: `${shotDir}/m4-drawer-3d.png` });
  }
  await page3d.keyboard.press("Escape");
  await page3d.close();

  // Arabic live 3D Menu hero Chapter 2 screenshot (Yellow + Dual Cups RTL)
  const pageAr = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "no-preference",
  });
  pageAr.on("pageerror", (e) => errors.push(`ar3d: ${e.message}`));
  await pageAr.goto(`${base}/ar/menu?view=classic`, { waitUntil: "networkidle" });
  await pageAr.waitForSelector('.m3d-stage[data-live="true"]', { timeout: 30000 });
  await pageAr.waitForSelector('.m3d-film[data-scene]', { timeout: 15000 });
  await pageAr.evaluate(() => {
    const film = document.querySelector(".m3d-film");
    const top = film.getBoundingClientRect().top + window.scrollY;
    const max = Math.max(1, film.clientHeight - window.innerHeight);
    window.scrollTo({ top: top + max * 0.35, behavior: "instant" });
  });
  await pageAr.waitForTimeout(900);
  const arScene = await pageAr.evaluate(() =>
    document.querySelector(".m3d-film")?.getAttribute("data-scene"),
  );
  assert.equal(arScene, "2", `Expected AR scene 2, got ${arScene}`);
  if (shotDir) {
    await pageAr.screenshot({ path: `${shotDir}/m4-ar-ch2.png` });
  }
  await pageAr.close();

  assert.deepEqual(errors, [], `Browser errors: ${errors.join(" | ")}`);
  console.log("COMMERCE_E2E_OK", {
    totalChecked: "173 / 327 / 352 EGP",
    uniqueImages: 64,
    hero3dLive: true,
    drawer3dVerified: true,
    ref,
    piiLeak: false,
    widthsChecked: [320, 390, 768, 1024, 1440],
  });
} finally {
  await browser.close();
}
