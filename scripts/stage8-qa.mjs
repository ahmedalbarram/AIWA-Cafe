import { chromium, firefox, webkit } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import path from "node:path";

const LOCAL_BASE = process.env.AIWA_BASE || "http://127.0.0.1:3001";
const LIVE_BASE = "https://aiwa-cafe.pages.dev";
const SHOT_DIR = path.resolve(process.cwd(), "docs", "final-qa-screenshots");
const RESULTS_PATH = path.resolve(process.cwd(), "docs", "FINAL-QA-RESULTS.json");

fs.mkdirSync(SHOT_DIR, { recursive: true });

const WIDTHS = [320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920];

const results = {
  generatedAt: new Date().toISOString(),
  target: LOCAL_BASE,
  liveBaselineUrl: LIVE_BASE,
  visibilityAudit: {},
  builderStress: {},
  checkoutTransition: {},
  fabOverlapAudit: {},
  responsiveMatrix: { widths: WIDTHS, overflows: [], checked: 0 },
  crossBrowser: {},
  accessibility: { routes: [], totalViolations: 0, criticalOrSerious: [] },
  performance: { cold: [], warm: [], throttled: [], memory: {} },
  liveSiteAudit: { routes: [], errors: [], studioHdrBytes: 0 },
  screenshots: [],
  errors: [],
};

async function collectPerf(page, url, waitMs = 1800) {
  let bytesByType = {
    js: 0,
    css: 0,
    img: 0,
    glb: 0,
    hdr: 0,
    video: 0,
    font: 0,
    other: 0,
  };
  let studioHdrBytes = 0;

  const onResponse = async (res) => {
    try {
      const rUrl = res.url();
      const ct = (res.headers()["content-type"] || "").toLowerCase();
      const len = Number.parseInt(res.headers()["content-length"] || "0", 10) || 0;
      if (rUrl.includes("studio.hdr")) studioHdrBytes += len || 1;
      if (rUrl.endsWith(".glb") || ct.includes("gltf")) bytesByType.glb += len;
      else if (rUrl.endsWith(".hdr")) bytesByType.hdr += len;
      else if (rUrl.endsWith(".mp4") || ct.includes("video/")) bytesByType.video += len;
      else if (rUrl.endsWith(".woff2") || ct.includes("font")) bytesByType.font += len;
      else if (rUrl.endsWith(".css") || ct.includes("text/css")) bytesByType.css += len;
      else if (rUrl.endsWith(".js") || ct.includes("javascript")) bytesByType.js += len;
      else if (ct.includes("image/")) bytesByType.img += len;
      else bytesByType.other += len;
    } catch {
      // ignore aborted responses
    }
  };

  page.on("response", onResponse);
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(waitMs);
  page.off("response", onResponse);

  const metrics = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const nav = performance.getEntriesByType("navigation")[0];
        const paints = performance.getEntriesByType("paint");
        const fcp = paints.find((p) => p.name === "first-contentful-paint")?.startTime ?? null;
        let lcp = null;
        let cls = 0;
        let tbt = 0;
        try {
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            if (entries.length) lcp = entries[entries.length - 1].startTime;
          }).observe({ type: "largest-contentful-paint", buffered: true });
        } catch {}
        try {
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) {
              if (!e.hadRecentInput) cls += e.value;
            }
          }).observe({ type: "layout-shift", buffered: true });
        } catch {}
        try {
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) {
              if (e.duration > 50) tbt += e.duration - 50;
            }
          }).observe({ type: "longtask", buffered: true });
        } catch {}
        setTimeout(() => {
          resolve({
            fcpMs: fcp !== null ? Math.round(fcp) : null,
            lcpMs: lcp !== null ? Math.round(lcp) : null,
            cls: Number(cls.toFixed(4)),
            tbtMs: Math.round(tbt),
            dclMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
            loadMs: nav ? Math.round(nav.loadEventEnd) : null,
            canvasCount: document.querySelectorAll("canvas").length,
          });
        }, 250);
      }),
  );

  const kb = Object.fromEntries(
    Object.entries(bytesByType).map(([k, v]) => [k, Math.round(v / 1024)]),
  );
  return { url, ...metrics, transferKB: kb, studioHdrBytes };
}

async function saveShot(page, name, options = {}) {
  const full = path.join(SHOT_DIR, name);
  await page.screenshot({ path: full, ...options });
  results.screenshots.push(`docs/final-qa-screenshots/${name}`);
}

const browser = await chromium.launch({ headless: true });

try {
  // 1. Visibility & Hero Audit + Evidence Screenshots
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => results.errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") results.errors.push(`console.error: ${m.text()}`);
  });

  // Homepage EN + 5 hero scenes
  await page.goto(`${LOCAL_BASE}/en`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1100);
  results.visibilityAudit.enHome = await page.evaluate(() => {
    const copy = document.querySelector(".film .product > .copy");
    const cta = document.querySelector(".film .product .pill.yellow");
    return {
      copyOpacity: copy ? Number.parseFloat(getComputedStyle(copy).opacity) : 0,
      ctaVisible: cta ? cta.getBoundingClientRect().height > 0 : false,
      canvasCount: document.querySelectorAll("canvas").length,
    };
  });
  await saveShot(page, "01-home-en.png");

  // Capture all 5 cinematic hero scenes
  const sceneTargets = [0.02, 0.24, 0.47, 0.74, 0.94];
  for (let i = 0; i < sceneTargets.length; i++) {
    await page.evaluate((p) => {
      const film = document.querySelector(".film");
      if (!film) return;
      const top = film.getBoundingClientRect().top + window.scrollY;
      const max = Math.max(0, film.clientHeight - window.innerHeight);
      window.scrollTo({ top: top + max * p, behavior: "instant" });
    }, sceneTargets[i]);
    await page.waitForTimeout(650);
    await saveShot(page, `0${3 + i}-hero-scene-${i + 1}.png`);
  }

  // Footer FAB hide check
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(450);
  results.fabOverlapAudit.homeFooterHidden = await page.evaluate(() => {
    const fab = document.querySelector(".mw-fab");
    return fab ? fab.classList.contains("mw-fab--hidden") || getComputedStyle(fab).opacity === "0" : true;
  });

  // Check zero stuck .sc-item on homepage
  results.visibilityAudit.enHomeStuckItems = await page.evaluate(
    () => [...document.querySelectorAll(".sc-item")].filter((el) => Number.parseFloat(getComputedStyle(el).opacity) < 0.5).length,
  );

  // Homepage AR
  await page.goto(`${LOCAL_BASE}/ar`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1100);
  results.visibilityAudit.arHome = await page.evaluate(() => {
    const copy = document.querySelector(".film .product > .copy");
    return {
      copyOpacity: copy ? Number.parseFloat(getComputedStyle(copy).opacity) : 0,
      dir: document.documentElement.dir,
    };
  });
  await saveShot(page, "02-home-ar.png");

  // Menu Desktop + Product Drawer + FAB lift
  await page.goto(`${LOCAL_BASE}/en/menu`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(950);
  results.visibilityAudit.enMenu = await page.evaluate(() => {
    const hero = document.querySelector(".m3d-hero__grid");
    return { heroOpacity: hero ? Number.parseFloat(getComputedStyle(hero).opacity) : 0 };
  });
  await saveShot(page, "08-menu-desktop.png");

  // Quick-add Spanish Latte via drawer + Double Chocolate Cookie = 173 EGP
  await page.locator("#menu-catalog").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.locator(".cm-card", { hasText: "Spanish Latte" }).first().locator("button").first().click();
  await page.locator(".cm-drawer").waitFor({ state: "visible", timeout: 10000 });
  await page.waitForTimeout(700);
  await saveShot(page, "10-product-drawer.png");
  // Select Cold & add
  const coldBtn = page.locator(".cm-drawer .cm-variant-btn, .cm-drawer input[value='cold'], .cm-drawer label", { hasText: /Cold/i }).first();
  if (await coldBtn.isVisible().catch(() => false)) await coldBtn.click();
  await page.locator(".cm-drawer button[type='button'], .cm-drawer .pill.yellow", { hasText: /Add to/i }).last().click();
  await page.waitForTimeout(350);

  // Add Double Chocolate Cookie
  await page.locator(".cm-card", { hasText: "Double Chocolate" }).first().locator("button", { hasText: /Add|Quick/i }).last().click();
  await page.waitForTimeout(350);

  // Check FAB lifted on /menu when bagCount > 0
  results.fabOverlapAudit.menuFabLifted = await page.evaluate(() => {
    const fab = document.querySelector(".mw-fab");
    return fab ? fab.classList.contains("mw-fab--lifted") : false;
  });

  // Mood Studio
  await page.goto(`${LOCAL_BASE}/en/mood`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  await saveShot(page, "11-mood-studio.png");

  // Gift Cards
  await page.goto(`${LOCAL_BASE}/en/gifts`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  await saveShot(page, "13-gift-cards.png");

  // About, Branches, Experience
  await page.goto(`${LOCAL_BASE}/en/about`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  await saveShot(page, "14-about.png");

  await page.goto(`${LOCAL_BASE}/en/branches`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  await saveShot(page, "15-branches.png");

  await page.goto(`${LOCAL_BASE}/en/experience`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  await saveShot(page, "16-experience.png");

  // 2. Cart -> Checkout -> Order Confirmation transition audit (check NO EGP 0 flash!)
  await page.goto(`${LOCAL_BASE}/en/cart`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  results.fabOverlapAudit.cartFabHidden = (await page.locator(".mw-fab").count()) === 0;
  await saveShot(page, "17-cart.png");

  await page.goto(`${LOCAL_BASE}/en/checkout`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  results.fabOverlapAudit.checkoutFabHidden = (await page.locator(".mw-fab").count()) === 0;
  await saveShot(page, "18-checkout.png");

  // Step 0 -> Step 1
  await page.locator(".cm-next-btn").click();
  await page.waitForTimeout(200);
  await page.locator(".cm-sample-btn").click();
  await page.locator(".cm-next-btn").click();
  await page.waitForTimeout(200);
  // Step 2 -> Step 3
  await page.locator(".cm-next-btn").click();
  await page.waitForTimeout(200);

  // Sample summary total continuously while clicking submit
  await page.evaluate(() => {
    window.__totals = [];
    const timer = setInterval(() => {
      const el = document.querySelector(".cm-summary-total dd, .cm-confirm-total bdi");
      if (el) window.__totals.push((el.textContent || "").trim());
    }, 16);
    window.__stopTotals = () => clearInterval(timer);
  });
  await page.locator(".cm-next-btn").click();
  await page.waitForSelector(".cm-confirm-card", { timeout: 10000 });
  await page.waitForTimeout(500);
  const transitionData = await page.evaluate(() => {
    window.__stopTotals?.();
    const zeroFlashes = (window.__totals || []).filter((t) => /EGP\s*0\b|\b0\.00\b/.test(t));
    const bagRaw = window.localStorage.getItem("aiwa-bag") || "";
    const confirmTotal = document.querySelector(".cm-confirm-total bdi")?.textContent?.trim() || "";
    const hasRef = /^DEMO-AIWA-\d{4}$/.test(
      document.querySelector(".cm-ref-box strong")?.textContent?.trim() || "",
    );
    const hasPii = /Demo Guest|01000000000/i.test(bagRaw + JSON.stringify(window.sessionStorage));
    return { zeroFlashes, confirmTotal, bagAfterClear: bagRaw, hasRef, hasPii };
  });
  results.checkoutTransition = transitionData;
  results.fabOverlapAudit.confirmFabHidden = (await page.locator(".mw-fab").count()) === 0;
  await saveShot(page, "19-order-confirmation.png");

  // 3. 3D Cup Studio Stress Test (/en/builder & /ar/builder)
  const builderRes = {};
  for (const loc of ["en", "ar"]) {
    const bErrors = [];
    const listener = (e) => bErrors.push(e.message);
    page.on("pageerror", listener);
    await page.goto(`${LOCAL_BASE}/${loc}/builder`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(900);
    // Rapid hot <-> iced switches (10 toggles)
    for (let i = 0; i < 10; i++) {
      await page.locator(".bld-choice").nth(i % 2).click();
      await page.waitForTimeout(90);
    }
    // Click Surprise Me & Reset
    await page.locator(".bld-util-btn").click();
    await page.waitForTimeout(220);
    await page.locator(".bld-util-outline").first().click();
    await page.waitForTimeout(300);
    const totalTxt = await page.locator(".bld-summary__total strong").textContent().catch(() => "");
    const bundleBanner = await page.locator(".bld-bundle-banner").count();
    const h1 = await page.locator("h1").textContent().catch(() => "");
    if (loc === "en") await saveShot(page, "12-cup-builder.png");
    page.off("pageerror", listener);
    builderRes[loc] = {
      h1: h1?.trim(),
      resetTotal: totalTxt?.trim(),
      bundleUnlockedOnReset: bundleBanner > 0,
      errors: bErrors,
    };
  }
  results.builderStress = builderRes;

  // 4. Mobile Menu screenshot
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${LOCAL_BASE}/en/menu`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  await saveShot(page, "09-menu-mobile.png");

  // 5. Full 10-width Responsive Matrix
  const respRoutes = [
    "/en",
    "/ar",
    "/en/menu",
    "/ar/menu",
    "/ar/builder",
    "/ar/gifts",
    "/ar/mood",
    "/ar/branches",
    "/ar/experience",
    "/en/checkout",
  ];
  for (const r of respRoutes) {
    for (const w of WIDTHS) {
      await page.setViewportSize({ width: w, height: 844 });
      await page.goto(`${LOCAL_BASE}${r}`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(160);
      results.responsiveMatrix.checked++;
      const dims = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
      }));
      if (dims.sw > dims.iw + 1) {
        results.responsiveMatrix.overflows.push(`${r}@${w}:${dims.sw}>${dims.iw}`);
      }
    }
  }

  // 6. Accessibility Scan (@axe-core/playwright)
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const r of ["/en", "/ar", "/en/menu", "/ar/menu", "/en/mood", "/ar/builder", "/ar/gifts", "/en/branches", "/en/experience", "/en/cart"]) {
    await page.goto(`${LOCAL_BASE}${r}`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);
    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .exclude("canvas")
      .analyze();
    results.accessibility.routes.push({
      route: r,
      violations: axe.violations.length,
      ids: axe.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes.length})`),
    });
    results.accessibility.totalViolations += axe.violations.length;
    for (const v of axe.violations) {
      if (v.impact === "critical" || v.impact === "serious") {
        results.accessibility.criticalOrSerious.push({
          route: r,
          id: v.id,
          impact: v.impact,
          help: v.help,
          nodes: v.nodes.slice(0, 2).map((n) => n.target.join(" ")),
        });
      }
    }
  }

  // 7. Memory check across repeated route transitions
  const heapSamples = [];
  for (const r of ["/en", "/en/menu", "/en/builder", "/en/mood", "/en/branches", "/en/experience", "/en"]) {
    await page.goto(`${LOCAL_BASE}${r}`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(550);
    const heap = await page.evaluate(() =>
      performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1024 / 1024) : null,
    );
    heapSamples.push({ route: r, usedHeapMB: heap });
  }
  results.performance.memory = { samples: heapSamples };

  await ctx.close();

  // 8. Cold & Warm Performance Profiling (clean contexts)
  for (const r of ["/en", "/en/menu", "/en/mood", "/ar/builder", "/en/about", "/en/branches", "/en/experience"]) {
    const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await c.newPage();
    results.performance.cold.push(await collectPerf(p, `${LOCAL_BASE}${r}`, 2000));
    results.performance.warm.push(await collectPerf(p, `${LOCAL_BASE}${r}`, 1400));
    await c.close();
  }

  // Throttled Mobile sample (4x CPU, 1.6 Mbps)
  {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await c.newPage();
    const cdp = await c.newCDPSession(p);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
      latency: 150,
    });
    results.performance.throttled.push(await collectPerf(p, `${LOCAL_BASE}/en`, 2500));
    results.performance.throttled.push(await collectPerf(p, `${LOCAL_BASE}/en/menu`, 2500));
    await c.close();
  }

  // 9. Read-only Live Cloudflare Pages Audit (Current deployed version)
  {
    const c = await browser.newContext({ viewport: { width: 1280, height: 820 } });
    const p = await c.newPage();
    let liveHdrBytes = 0;
    const liveErrs = [];
    p.on("response", (res) => {
      if (res.url().includes("studio.hdr")) liveHdrBytes += 1;
      if (res.status() >= 400) liveErrs.push(`${res.status()} ${res.url()}`);
    });
    p.on("pageerror", (e) => liveErrs.push(`pageerror: ${e.message}`));
    for (const r of ["/en", "/ar", "/en/menu", "/ar/builder", "/en/experience"]) {
      const resp = await p.goto(`${LIVE_BASE}${r}`, { waitUntil: "domcontentloaded", timeout: 30000 });
      await p.waitForTimeout(900);
      const copyOp = await p.evaluate(() => {
        const el = document.querySelector(".film .product > .copy, .m3d-hero__grid, .p3d-hero__grid, .bld-hero");
        return el ? Number.parseFloat(getComputedStyle(el).opacity) : -1;
      });
      results.liveSiteAudit.routes.push({
        route: r,
        status: resp?.status(),
        xRobotsTag: resp?.headers()["x-robots-tag"] || null,
        heroOpacityBeforeStage8: copyOp,
      });
    }
    results.liveSiteAudit.studioHdrRequested = liveHdrBytes > 0;
    results.liveSiteAudit.errors = liveErrs;
    await c.close();
  }
} finally {
  await browser.close();
}

// 10. Cross-Browser Matrix (Chrome, Edge, Firefox, WebKit)
for (const [label, launcher] of [
  ["chromium", () => chromium.launch({ headless: true })],
  ["chrome", () => chromium.launch({ channel: "chrome", headless: true })],
  ["msedge", () => chromium.launch({ channel: "msedge", headless: true })],
  ["firefox", () => firefox.launch({ headless: true })],
  ["webkit", () => webkit.launch({ headless: true })],
]) {
  try {
    const b = await launcher();
    const version = b.version();
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(`${LOCAL_BASE}/en`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await p.waitForTimeout(800);
    const enOk = await p.evaluate(() => Number.parseFloat(getComputedStyle(document.querySelector(".film .product > .copy")).opacity) >= 0.9);
    await p.goto(`${LOCAL_BASE}/ar/builder`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await p.waitForTimeout(800);
    const arBuilderOk = (await p.locator("h1").count()) === 1;
    await b.close();
    results.crossBrowser[label] = { status: enOk && arBuilderOk && errs.length === 0 ? "PASS" : "FAIL", version, enOk, arBuilderOk, errors: errs };
  } catch (err) {
    results.crossBrowser[label] = {
      status: "BLOCKED",
      error: (err.message || String(err)).split("\n")[0],
    };
  }
}

fs.writeFileSync(RESULTS_PATH, JSON.stringify(results, null, 2), "utf8");
console.log(
  JSON.stringify({
    saved: RESULTS_PATH,
    screenshots: results.screenshots.length,
    visibilityAudit: results.visibilityAudit,
    builderStress: results.builderStress,
    checkoutTransition: results.checkoutTransition,
    fabOverlapAudit: results.fabOverlapAudit,
    overflowCount: results.responsiveMatrix.overflows.length,
    overflows: results.responsiveMatrix.overflows,
    axeTotalViolations: results.accessibility.totalViolations,
    axeCriticalOrSerious: results.accessibility.criticalOrSerious.length,
    crossBrowser: Object.fromEntries(Object.entries(results.crossBrowser).map(([k, v]) => [k, v.status])),
    errors: results.errors.length,
  }, null, 2),
);
