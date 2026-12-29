import { chromium, firefox, webkit } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import fs from "node:fs";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3017";
const dir = "docs/AIWA-V2/evidence/step-24";
fs.mkdirSync(dir, { recursive: true });

const report = {
  browsers: {},
  axe: [],
  classicHero: {},
  routes24: [],
};

async function runBrowserSmoke(name, launchFn) {
  let browser;
  try {
    browser = await launchFn();
  } catch (err) {
    report.browsers[name] = {
      status: "BLOCKED_ENV",
      reason: String(err?.message || err).split("\n")[0].slice(0, 220),
    };
    return;
  }
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror:${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console:${m.text().slice(0, 160)}`);
    });

    await page.goto(`${base}/en`, { waitUntil: "networkidle", timeout: 90000 });
    await page.waitForTimeout(500);
    const homeOp = await page.evaluate(() => {
      const line = document.querySelector(".product .line:not([hidden])");
      return line ? parseFloat(getComputedStyle(line).opacity) : 0;
    });
    assert.ok(homeOp >= 0.9, `${name}: /en hero opacity=${homeOp}`);

    await page.goto(`${base}/en/menu`, { waitUntil: "networkidle", timeout: 90000 });
    await page.waitForSelector(".sr-film", { timeout: 25000 });
    await page.waitForTimeout(500);
    const enOver = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(enOver <= 1, `${name}: /en/menu overflow=${enOver}`);

    await page.getByRole("button", { name: "Details" }).click();
    await page.waitForSelector(".cm-drawer", { state: "visible" });
    const r = page.locator('.cm-drawer input[type="radio"]').first();
    if ((await r.count()) > 0) await r.check();
    await page.locator(".cm-drawer-submit").click();
    await page.waitForSelector(".cm-drawer", { state: "hidden" });
    const bagEn = await page.locator(".sr-count").textContent();
    assert.equal(bagEn, "1", `${name}: expected bag=1, got ${bagEn}`);

    await page.goto(`${base}/ar/menu`, { waitUntil: "networkidle", timeout: 90000 });
    await page.waitForSelector(".sr-film", { timeout: 25000 });
    await page.waitForTimeout(400);
    const arOver = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(arOver <= 1, `${name}: /ar/menu overflow=${arOver}`);
    const arDir = await page.evaluate(() => document.documentElement.dir);
    assert.equal(arDir, "rtl", `${name}: expected dir=rtl`);

    report.browsers[name] = {
      status: "PASSED",
      homeOpacity: homeOp,
      bagAdded: bagEn,
      arDir,
      overflowX: { en: enOver, ar: arOver },
      errorsCount: errors.length,
    };
  } catch (err) {
    report.browsers[name] = {
      status: "FAILED",
      reason: String(err?.message || err).slice(0, 300),
    };
  } finally {
    await browser.close();
  }
}

// 1. Cross-Browser Matrix
await runBrowserSmoke("chromium_msedge", () => chromium.launch({ channel: "msedge" }));
await runBrowserSmoke("firefox", () => firefox.launch());
await runBrowserSmoke("webkit", () => webkit.launch());

// 2. Accessibility (axe-core WCAG 2.2 AA), Classic Hero & 24-route sweep on Edge
const browser = await chromium.launch({ channel: "msedge" });
try {
  // Axe-core checks
  for (const [label, path, openDrawer] of [
    ["en-menu-showroom", "/en/menu", false],
    ["ar-menu-showroom", "/ar/menu", false],
    ["en-menu-focus-mode", "/en/menu", true],
    ["en-menu-quick", "/en/menu?view=quick", false],
  ]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(`${base}${path}`, { waitUntil: "networkidle", timeout: 90000 });
    if (path.includes("quick")) {
      await p.waitForSelector(".products article");
    } else {
      await p.waitForSelector(".sr-film");
      await p.waitForTimeout(450);
    }
    if (openDrawer) {
      await p.getByRole("button", { name: "Details" }).click();
      await p.waitForSelector(".cm-drawer", { state: "visible" });
      await p.waitForTimeout(450);
    }
    const res = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    const serious = res.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    report.axe.push({
      label,
      totalViolations: res.violations.length,
      seriousOrCritical: serious.length,
      violations: res.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
      })),
    });
    await ctx.close();
  }

  // Classic Hero parity EN & AR
  for (const locale of ["en", "ar"]) {
    const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(`${base}/${locale}/menu?view=classic`, { waitUntil: "networkidle", timeout: 90000 });
    await p.waitForSelector('.m3d-stage[data-live="true"]', { timeout: 25000 });
    await p.waitForSelector(".m3d-film[data-scene]", { timeout: 15000 });
    const cards = await p.locator(".products article").count();
    assert.equal(cards, 64);
    assert.deepEqual(errs, []);
    report.classicHero[locale] = { live: true, cards, errors: 0 };
    await p.close();
  }

  // 24 localized route sweep
  const routes = [
    "",
    "/menu",
    "/menu?view=quick",
    "/mood",
    "/builder",
    "/gifts",
    "/about",
    "/branches",
    "/experience",
    "/cart",
    "/checkout",
    "/order-confirmation",
  ];
  for (const locale of ["en", "ar"]) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    for (const r of routes) {
      const resp = await p.goto(`${base}/${locale}${r}`, { waitUntil: "networkidle", timeout: 90000 });
      await p.waitForTimeout(200);
      const status = resp?.status() ?? 0;
      const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      report.routes24.push({ path: `/${locale}${r}`, status, overflowX: over, errors: errs.length });
      assert.equal(status, 200, `/${locale}${r} returned ${status}`);
      assert.ok(over <= 1, `/${locale}${r} overflow=${over}`);
      errs.length = 0;
    }
    await p.close();
  }
} finally {
  await browser.close();
}

fs.writeFileSync(`${dir}/qa-results.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
console.log("STEP24_QA_DONE");
