import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3001";
const shotDir = process.env.AIWA_SHOTS || "";
if (shotDir) fs.mkdirSync(shotDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const errors = [];

try {
  // 1. Stage 8 ScrollCinema check: immediate hero visibility + crisp below-the-fold reveals
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "no-preference",
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });

  const checks = ["/en", "/en/menu", "/en/about", "/en/branches", "/en/experience", "/ar/menu"];

  for (const route of checks) {
    await page.goto(`${base}${route}`, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(950);

    // Hero MUST be immediately visible at scrollY = 0 (never stuck at opacity: 0!)
    const topState = await page.evaluate(() => {
      const header = document.querySelector(".site-header");
      const hero = document.querySelector(".sc-hero-veil, .film .product > .copy, .m3d-hero__grid, .p3d-hero__grid");
      return {
        headerOp: header ? parseFloat(getComputedStyle(header).opacity) : 0,
        heroOp: hero ? parseFloat(getComputedStyle(hero).opacity) : 1,
      };
    });
    assert.equal(topState.headerOp, 1, `${route} header not visible at top`);
    assert.ok(topState.heroOp >= 0.95, `${route} hero MUST be visible immediately at scrollY=0 (got ${topState.heroOp})`);

    // Scroll cleanly down to bottom to trigger all reveals & verify zero stuck opacity: 0
    await page.evaluate(async () => {
      const step = Math.round(window.innerHeight * 0.7);
      for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 80));
      }
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    });
    await page.waitForTimeout(850);

    const footerAfter = await page.evaluate(() => {
      const footer = document.querySelector(".site-footer__top");
      const stuck = [...document.querySelectorAll(".sc-item")].filter(
        (el) => parseFloat(getComputedStyle(el).opacity) < 0.5,
      ).length;
      return {
        footerOp: footer ? parseFloat(getComputedStyle(footer).opacity) : 1,
        stuckCount: stuck,
      };
    });
    assert.ok(footerAfter.footerOp >= 0.9, `${route} footer should be visible at bottom (${footerAfter.footerOp})`);
    assert.equal(footerAfter.stuckCount, 0, `${route} has ${footerAfter.stuckCount} stuck .sc-item elements`);
  }

  // Responsive overflow across 5 widths
  for (const route of ["/en", "/en/menu", "/ar/about", "/ar/branches", "/en/experience"]) {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      await page.goto(`${base}${route}`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(250);
      const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.equal(scrollW, width, `Overflow on ${route} @ ${width}: ${scrollW}`);
    }
  }
  await page.close();

  // 2. Reduced motion: hero immediately visible
  const pageRm = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "reduce",
  });
  await pageRm.goto(`${base}/en`, { waitUntil: "domcontentloaded" });
  await pageRm.waitForTimeout(300);
  const rmHeroOp = await pageRm.evaluate(() =>
    parseFloat(getComputedStyle(document.querySelector(".film .product .copy")).opacity),
  );
  assert.equal(rmHeroOp, 1, "Hero copy must be immediately visible under reduced-motion");
  await pageRm.close();

  assert.deepEqual(errors, [], `Browser errors: ${errors.join(" | ")}`);
  console.log("SCROLL_CINEMA_OK", {
    routesVerified: checks,
    immediateHeroVisibility: true,
    zeroStuckElements: true,
    reducedMotionVerified: true,
    widthsChecked: [320, 390, 768, 1024, 1440],
  });
} finally {
  await browser.close();
}
