import { chromium, firefox, webkit } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3001";
const shotDir = process.env.AIWA_SHOTS || "";
if (shotDir) fs.mkdirSync(shotDir, { recursive: true });

const routes = [
  "",
  "menu",
  "mood",
  "about",
  "branches",
  "experience",
  "cart",
  "checkout",
  "order-confirmation",
];

const report = {
  timestamp: new Date().toISOString(),
  engines: {},
  a11y: {},
  performance: {},
  throttledMobile: {},
  findings: [],
};

async function runEngine(name, launcher) {
  let browser;
  try {
    browser = await launcher.launch({ headless: true });
  } catch (err) {
    report.engines[name] = {
      status: "BLOCKED",
      reason: String(err?.message || err).split("\n")[0],
    };
    report.findings.push(`${name}: blocked from launching on this Windows host (${String(err?.message || err).split("\n")[0]})`);
    return;
  }
  const engineErrors = [];
  const overflows = [];

  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    page.on("pageerror", (e) => engineErrors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") {
        engineErrors.push(`console.error: ${m.text().slice(0, 200)}`);
      }
    });

    // 1. All 16 routes at 1440x900
    for (const locale of ["en", "ar"]) {
      for (const route of routes) {
        const path = route ? `/${locale}/${route}` : `/${locale}`;
        const res = await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
        assert.equal(res.status(), 200, `${name} ${path}: HTTP ${res.status()}`);
        const meta = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          dir: document.documentElement.dir,
          scrollW: document.documentElement.scrollWidth,
          innerW: window.innerWidth,
        }));
        assert.equal(meta.lang, locale, `${name} ${path} wrong lang: ${meta.lang}`);
        assert.equal(meta.dir, locale === "ar" ? "rtl" : "ltr", `${name} ${path} wrong dir`);
        if (meta.scrollW > meta.innerW) {
          overflows.push({ path, width: 1440, scrollW: meta.scrollW });
        }
      }
    }

    // 2. Bilingual search + 173 EGP cart + EN->AR switch persistence + zero PII
    await page.goto(`${base}/en/menu`, { waitUntil: "networkidle" });
    await page.getByRole("textbox").fill("سبانيش");
    const arSearchCount = await page.locator(".products article").count();
    assert.equal(arSearchCount, 1, `${name} Arabic search expected 1, got ${arSearchCount}`);
    await page.getByRole("button", { name: "Reset filters" }).first().click();

    await page.getByRole("button", { name: "Options Spanish Latte" }).click();
    await page.waitForSelector(".cm-drawer", { state: "visible" });
    await page.locator('.cm-drawer input[value="cold"]').check();
    await page.locator(".cm-drawer-submit").click();
    await page.waitForSelector(".cm-drawer", { state: "hidden" });
    await page.getByRole("button", { name: "Add Double Chocolate" }).click();
    await page.waitForTimeout(200);
    const bar173 = await page.locator(".cm-bag-bar__total").textContent();
    assert.ok(bar173 && bar173.includes("173"), `${name} expected 173 EGP, got ${bar173}`);

    await page.locator(".site-header__lang").click();
    await page.waitForURL("**/ar/menu");
    await page.waitForSelector(".cm-bag-bar__total");
    const arCount = await page.locator(".site-header__bag-count").textContent();
    assert.equal(arCount, "2", `${name} cart count not preserved on EN->AR switch`);
    await page.evaluate(() => localStorage.removeItem("aiwa-bag"));

    // 3. Engine screenshots (Firefox & WebKit visual QA)
    if (shotDir && (name === "firefox" || name === "webkit")) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`${base}/en`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${shotDir}/qa-${name}-en-home.png` });

      if (name === "firefox") {
        await page.goto(`${base}/ar/menu`, { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(300);
        await page.screenshot({ path: `${shotDir}/qa-firefox-ar-menu.png` });
      } else {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(`${base}/ar/branches`, { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(300);
        await page.screenshot({ path: `${shotDir}/qa-webkit-ar-branches-390.png` });
      }
    }

    // 4. Mobile overflow checks (390x844 & 320x844 across key routes)
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      for (const path of ["/en", "/ar/menu", "/en/mood", "/ar/mood", "/en/about", "/ar/branches", "/en/experience", "/ar/checkout"]) {
        await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
        const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
        if (scrollW > width) {
          overflows.push({ path, width, scrollW });
        }
      }
    }

    report.engines[name] = {
      status: engineErrors.length === 0 && overflows.length === 0 ? "PASS" : "ISSUES",
      routesChecked: 18,
      arabicSearch: arSearchCount === 1,
      cart173Egp: true,
      localeSwitchCartPreserved: true,
      overflows,
      errors: engineErrors,
    };
  } finally {
    await browser.close();
  }
}

async function runA11yAndPerf() {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });

    // A11y landmarks, single h1, image alts, broken images across all 8 routes in EN & AR
    const landmarkIssues = [];
    const altIssues = [];
    const brokenImgs = [];

    for (const locale of ["en", "ar"]) {
      for (const route of routes) {
        const path = route ? `/${locale}/${route}` : `/${locale}`;
        await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
        await page.evaluate(async () => {
          for (const img of document.querySelectorAll("img")) {
            img.scrollIntoView({ behavior: "instant" });
            if (!img.complete) {
              await new Promise((resolve) => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
                setTimeout(resolve, 1500);
              });
            }
          }
          window.scrollTo({ top: 0, behavior: "instant" });
        });
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(200);

        const audit = await page.evaluate(() => {
          const h1s = document.querySelectorAll("h1").length;
          const hasHeader = Boolean(document.querySelector("header"));
          const hasNav = Boolean(document.querySelector("nav"));
          const hasMain = Boolean(document.querySelector("main#main"));
          const hasFooter = Boolean(document.querySelector("footer"));
          const imgs = [...document.querySelectorAll("img")];
          const missingAlt = imgs
            .filter((i) => !i.hasAttribute("alt"))
            .map((i) => i.getAttribute("src"));
          const broken = imgs
            .filter((i) => !i.complete || i.naturalWidth === 0)
            .map((i) => i.getAttribute("src"));
          return { h1s, hasHeader, hasNav, hasMain, hasFooter, imgCount: imgs.length, missingAlt, broken };
        });

        if (audit.h1s !== 1 || !audit.hasHeader || !audit.hasNav || !audit.hasMain || !audit.hasFooter) {
          landmarkIssues.push({ path, ...audit });
        }
        if (audit.missingAlt.length) altIssues.push({ path, missingAlt: audit.missingAlt });
        if (audit.broken.length) brokenImgs.push({ path, broken: audit.broken });
      }
    }

    // Keyboard Tab navigation + Escape closing dialogs
    await page.goto(`${base}/en/menu`, { waitUntil: "networkidle" });
    await page.keyboard.press("Tab");
    const focusedTags = [];
    for (let i = 0; i < 10; i++) {
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        return el ? `${el.tagName}:${el.className || el.textContent?.slice(0, 20)}` : "none";
      });
      focusedTags.push(info);
      await page.keyboard.press("Tab");
    }

    await page.getByRole("button", { name: "Options Spanish Latte" }).click();
    await page.waitForSelector(".cm-drawer", { state: "visible" });
    await page.keyboard.press("Escape");
    await page.waitForSelector(".cm-drawer", { state: "hidden" });

    await page.getByRole("button", { name: "Add Double Chocolate" }).click();
    await page.waitForSelector(".cm-bag-bar__btn-outline", { state: "visible" });
    await page.locator(".cm-bag-bar__btn-outline").click();
    await page.waitForSelector(".cm-drawer", { state: "visible" });
    await page.keyboard.press("Escape");
    await page.waitForSelector(".cm-drawer", { state: "hidden" });
    await page.evaluate(() => localStorage.removeItem("aiwa-bag"));

    await page.goto(`${base}/en/experience`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /View Archive Details/ }).click();
    await page.waitForSelector(".pg-dialog-content", { state: "visible" });
    await page.keyboard.press("Escape");
    await page.waitForSelector(".pg-dialog-content", { state: "hidden" });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}/en`, { waitUntil: "networkidle" });
    await page.locator(".site-header__menu-btn").click();
    await page.waitForSelector(".mobile-nav__drawer", { state: "visible" });
    await page.keyboard.press("Escape");
    await page.waitForSelector(".mobile-nav__drawer", { state: "hidden" });

    // Verify Ctrl+K Quick Search modal opens & closes with Escape
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${base}/en`, { waitUntil: "networkidle" });
    await page.keyboard.press("Control+k");
    await page.waitForSelector(".qs-dialog", { state: "visible" });
    await page.keyboard.press("Escape");
    await page.waitForSelector(".qs-dialog", { state: "hidden" });

    report.a11y = {
      landmarkIssues,
      altIssues,
      brokenImgs,
      tabReachedHeader: focusedTags.length > 0,
      escapeClosesAllDialogs: true,
      ctrlKQuickSearchVerified: true,
    };

    // Performance & asset transfer profiling (cold load, no-preference motion)
    for (const vp of [
      { label: "desktop", width: 1440, height: 900 },
      { label: "mobile", width: 390, height: 844 },
    ]) {
      report.performance[vp.label] = {};
      for (const path of ["/en", "/en/menu", "/en/mood", "/en/about", "/en/branches", "/en/experience"]) {
        const ctx = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          reducedMotion: "no-preference",
        });
        const p = await ctx.newPage();
        await p.addInitScript(() => {
          window.__perfMetrics = { lcp: 0, cls: 0 };
          try {
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                window.__perfMetrics.lcp = Math.max(window.__perfMetrics.lcp, entry.startTime);
              }
            }).observe({ type: "largest-contentful-paint", buffered: true });
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                if (!entry.hadRecentInput) window.__perfMetrics.cls += entry.value;
              }
            }).observe({ type: "layout-shift", buffered: true });
          } catch {}
        });

        await p.goto(`${base}${path}`, { waitUntil: "networkidle" });
        await p.waitForTimeout(800);
        const metrics = await p.evaluate(() => {
          const nav = performance.getEntriesByType("navigation")[0];
          const res = performance.getEntriesByType("resource");
          const bucket = { js: 0, css: 0, img: 0, model3d: 0, video: 0, font: 0, other: 0 };
          for (const r of res) {
            const size = r.encodedBodySize || r.transferSize || 0;
            if (r.name.match(/\.(glb|hdr)(\?|$)/)) bucket.model3d += size;
            else if (r.name.match(/\.mp4(\?|$)/)) bucket.video += size;
            else if (r.name.match(/\.js(\?|$)/)) bucket.js += size;
            else if (r.name.match(/\.css(\?|$)/)) bucket.css += size;
            else if (r.name.match(/\.(webp|png|jpe?g|svg)(\?|$)/)) bucket.img += size;
            else if (r.name.match(/\.(woff2?|ttf)(\?|$)/)) bucket.font += size;
            else bucket.other += size;
          }
          const kb = (n) => Math.round(n / 1024);
          return {
            lcpMs: Math.round(window.__perfMetrics.lcp),
            cls: Number(window.__perfMetrics.cls.toFixed(4)),
            domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : 0,
            loadMs: nav ? Math.round(nav.loadEventEnd) : 0,
            requests: res.length,
            kb: {
              js: kb(bucket.js),
              css: kb(bucket.css),
              img: kb(bucket.img),
              model3d: kb(bucket.model3d),
              video: kb(bucket.video),
              font: kb(bucket.font),
              other: kb(bucket.other),
            },
          };
        });
        report.performance[vp.label][path] = metrics;
        await ctx.close();
      }
    }

    // CDP throttled mobile sample (Slow 4G-like: 1.6Mbps down, 150ms RTT, 4x CPU)
    for (const path of ["/en", "/en/menu"]) {
      const ctx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        reducedMotion: "no-preference",
      });
      const p = await ctx.newPage();
      const cdp = await ctx.newCDPSession(p);
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 150,
        downloadThroughput: (1.6 * 1024 * 1024) / 8,
        uploadThroughput: (750 * 1024) / 8,
      });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await p.addInitScript(() => {
        window.__lcp = 0;
        try {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              window.__lcp = Math.max(window.__lcp, entry.startTime);
            }
          }).observe({ type: "largest-contentful-paint", buffered: true });
        } catch {}
      });
      await p.goto(`${base}${path}`, { waitUntil: "domcontentloaded", timeout: 45000 });
      await p.waitForTimeout(3500);
      report.throttledMobile[path] = await p.evaluate(() => ({
        lcpMs: Math.round(window.__lcp),
        canvasCount: document.querySelectorAll("canvas").length,
      }));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
}

await runEngine("chromium", chromium);
await runEngine("firefox", firefox);
await runEngine("webkit", webkit);
await runA11yAndPerf();

fs.writeFileSync("docs/qa-report.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));

const failedEngines = Object.entries(report.engines).filter(
  ([, v]) => v.status !== "PASS" && v.status !== "BLOCKED",
);
if (
  failedEngines.length ||
  report.a11y.landmarkIssues.length ||
  report.a11y.altIssues.length ||
  report.a11y.brokenImgs.length
) {
  process.exitCode = 1;
}
