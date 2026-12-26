import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3001";
const shotDir = process.env.AIWA_SHOTS || "";
if (shotDir) fs.mkdirSync(shotDir, { recursive: true });

const browser = await chromium.launch({ channel: "msedge" });
const errors = [];

try {
  // 1. Live ScrollCinema tests (no-preference)
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "no-preference",
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });

  const checks = [
    ["/en", "sc-top-home.png", "sc-scrolled-home.png"],
    ["/en/menu", "sc-top-menu.png", "sc-scrolled-menu.png"],
    ["/en/about", "sc-top-about.png", "sc-scrolled-about.png"],
    ["/en/branches", null, null],
    ["/en/experience", null, null],
    ["/ar/menu", "sc-ar-top-menu.png", null],
  ];

  for (const [route, topShot, scrolledShot] of checks) {
    await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForSelector(".sc-arrow", { timeout: 10000 });
    await page.waitForTimeout(350);

    // At scrollY = 0: header visible, NO scroll-to-begin box, subtle arrow visible, hero hidden!
    const topState = await page.evaluate(() => {
      const header = document.querySelector(".site-header");
      const cueBox = document.querySelector(".sc-cue");
      const arrow = document.querySelector(".sc-arrow");
      const hero = document.querySelector(".sc-hero-veil");
      const footer = document.querySelector(".site-footer__top");
      return {
        headerOp: header ? parseFloat(getComputedStyle(header).opacity) : 0,
        cueBoxCount: cueBox ? 1 : 0,
        arrowOp: arrow ? parseFloat(getComputedStyle(arrow).opacity) : 0,
        heroOp: hero ? parseFloat(getComputedStyle(hero).opacity) : -1,
        footerOp: footer ? parseFloat(getComputedStyle(footer).opacity) : -1,
      };
    });
    assert.equal(topState.headerOp, 1, `${route} header not visible at top`);
    assert.equal(topState.cueBoxCount, 0, `${route} old .sc-cue box must be removed`);
    assert.ok(
      topState.arrowOp > 0.3 && topState.arrowOp < 0.7,
      `${route} subtle arrow expected opacity ~0.45 at top, got ${topState.arrowOp}`,
    );
    assert.ok(topState.heroOp < 0.08, `${route} hero should start hidden at top (${topState.heroOp})`);
    if (topState.footerOp >= 0) {
      assert.ok(topState.footerOp < 0.15, `${route} footer should start hidden at top (${topState.footerOp})`);
    }
    if (topShot && shotDir) {
      await page.screenshot({ path: `${shotDir}/${topShot}` });
    }

    // Scroll down 190px: arrow faded out, hero revealed!
    await page.evaluate(() => window.scrollTo({ top: 190, behavior: "instant" }));
    await page.waitForTimeout(450);
    const revealed = await page.evaluate(() => {
      const arrow = document.querySelector(".sc-arrow");
      const hero = document.querySelector(".sc-hero-veil");
      return {
        arrowOp: arrow ? parseFloat(getComputedStyle(arrow).opacity) : 0,
        heroOp: hero ? parseFloat(getComputedStyle(hero).opacity) : 0,
      };
    });
    assert.ok(revealed.arrowOp < 0.08, `${route} arrow should fade after scroll (${revealed.arrowOp})`);
    assert.ok(revealed.heroOp > 0.9, `${route} hero should reveal after scroll (${revealed.heroOp})`);
    if (scrolledShot && shotDir) {
      await page.screenshot({ path: `${shotDir}/${scrolledShot}` });
    }

    // Verify sequential row progression on Menu grid (row 1 reveals before row 2)
    if (route === "/en/menu") {
      await page.evaluate(() => {
        const grid = document.querySelector(".cm-products-grid");
        const top = grid.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top - window.innerHeight * 0.84, behavior: "instant" });
      });
      await page.waitForTimeout(550);
      const rowOps = await page.evaluate(() => {
        const cards = Array.from(document.querySelectorAll(".cm-products-grid article.cm-card"));
        const op = (el) => parseFloat(getComputedStyle(el).opacity);
        return {
          row1Top: Math.round(cards[0].getBoundingClientRect().top),
          row2Top: Math.round(cards[4].getBoundingClientRect().top),
          row1First: cards[0] ? op(cards[0]) : 0,
          row1Last: cards[3] ? op(cards[3]) : 0,
          row2First: cards[4] ? op(cards[4]) : 0,
        };
      });
      console.log("MENU_ROW_OPS", rowOps);
      assert.ok(
        rowOps.row1First >= rowOps.row1Last,
        `Menu row 1 should reveal sequentially (first=${rowOps.row1First}, last=${rowOps.row1Last})`,
      );
      assert.ok(
        rowOps.row1First >= rowOps.row2First,
        `Menu row 1 should lead row 2 (row1=${rowOps.row1First}, row2=${rowOps.row2First})`,
      );
    }

    // Scroll to bottom: footer & last card revealed!
    await page.evaluate(() =>
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }),
    );
    await page.waitForTimeout(900);
    const footerAfter = await page.evaluate(() => {
      const footer = document.querySelector(".site-footer__top");
      const lastCard = document.querySelector(".cm-products-grid article.cm-card:last-child");
      return {
        footerOp: footer ? parseFloat(getComputedStyle(footer).opacity) : 1,
        lastCardOp: lastCard ? parseFloat(getComputedStyle(lastCard).opacity) : 1,
      };
    });
    assert.ok(footerAfter.footerOp > 0.88, `${route} footer should reveal at bottom (${footerAfter.footerOp})`);
    assert.ok(footerAfter.lastCardOp > 0.88, `${route} last card should reveal at bottom (${footerAfter.lastCardOp})`);
  }

  // Responsive overflow across 5 widths
  for (const route of ["/en", "/en/menu", "/ar/about", "/ar/branches", "/en/experience"]) {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
      const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.equal(scrollW, width, `Overflow on ${route} @ ${width}: ${scrollW}`);
    }
  }
  await page.close();

  // 2. Reduced motion: zero arrow, hero immediately visible
  const pageRm = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "reduce",
  });
  await pageRm.goto(`${base}/en`, { waitUntil: "networkidle" });
  await pageRm.waitForTimeout(300);
  const rmState = await pageRm.evaluate(() => ({
    arrowCount: document.querySelectorAll(".sc-arrow").length,
    cueCount: document.querySelectorAll(".sc-cue").length,
    heroCopyOp: parseFloat(getComputedStyle(document.querySelector(".film .product .copy")).opacity),
  }));
  assert.equal(rmState.arrowCount, 0, "Scroll arrow must not render under reduced-motion");
  assert.equal(rmState.cueCount, 0, "Old cue box must not render");
  assert.equal(rmState.heroCopyOp, 1, "Hero copy must be immediately visible under reduced-motion");
  await pageRm.close();

  assert.deepEqual(errors, [], `Browser errors: ${errors.join(" | ")}`);
  console.log("SCROLL_CINEMA_OK", {
    routesVerified: checks.map((c) => c[0]),
    sequentialRowsVerified: true,
    reducedMotionVerified: true,
    widthsChecked: [320, 390, 768, 1024, 1440],
  });
} finally {
  await browser.close();
}
