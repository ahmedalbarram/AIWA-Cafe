import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3017";
const dir = "docs/AIWA-V2/evidence/step-23";
fs.mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ channel: "msedge" });
const report = {
  coldLoads: [],
  routeHop: {},
  failureInjection: {},
};

async function collectVitals(page, path, width, height, waitLiveSelector) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror:${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console:${m.text().slice(0, 180)}`);
  });

  await page.addInitScript(() => {
    window.__aiwaVitals = { lcp: 0, cls: 0 };
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (e.entryType === "largest-contentful-paint") {
            window.__aiwaVitals.lcp = Math.round(e.startTime);
          }
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (!e.hadRecentInput) {
            window.__aiwaVitals.cls += e.value;
          }
        }
      }).observe({ type: "layout-shift", buffered: true });
    } catch {}
  });

  await page.setViewportSize({ width, height });
  await page.goto(`${base}${path}`, { waitUntil: "networkidle", timeout: 90000 });
  if (waitLiveSelector) {
    await page.waitForSelector(waitLiveSelector, { timeout: 25000 });
  }
  await page.waitForTimeout(800);

  const metrics = await page.evaluate(() => {
    const paint = performance.getEntriesByType("paint");
    const fcp = Math.round(paint.find((e) => e.name === "first-contentful-paint")?.startTime ?? 0);
    const resources = performance.getEntriesByType("resource");
    let transferBytes = 0;
    const glbFiles = new Set();
    let glbBytes = 0;
    let studioHdrCount = 0;
    for (const r of resources) {
      const url = new URL(r.name);
      const size = r.transferSize || r.encodedBodySize || 0;
      transferBytes += size;
      if (url.pathname.endsWith(".glb")) {
        glbFiles.add(url.pathname);
        glbBytes += size;
      }
      if (url.pathname.includes("studio.hdr")) {
        studioHdrCount++;
      }
    }
    return {
      fcpMs: fcp,
      lcpMs: window.__aiwaVitals?.lcp ?? 0,
      cls: Number((window.__aiwaVitals?.cls ?? 0).toFixed(4)),
      resourceCount: resources.length,
      transferBytes,
      glbCount: glbFiles.size,
      glbList: [...glbFiles].sort(),
      glbBytes,
      studioHdrCount,
      canvasCount: document.querySelectorAll("canvas").length,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    };
  });

  return { path, viewport: `${width}x${height}`, ...metrics, errors };
}

try {
  // 1. Isolated Cold Load Profiling
  const targets = [
    ["/en/menu", 1440, 900, '.sr-film[data-live="true"]'],
    ["/en/menu", 390, 844, '.sr-film[data-live="true"]'],
    ["/ar/menu", 1440, 900, '.sr-film[data-live="true"]'],
    ["/ar/menu", 390, 844, '.sr-film[data-live="true"]'],
    ["/en/menu?view=quick", 1440, 900, ".products article"],
    ["/en/menu?view=classic", 1440, 900, '.m3d-stage[data-live="true"]'],
    ["/en", 1440, 900, '.stage[data-live="true"]'],
    ["/en", 390, 844, '.stage[data-live="true"]'],
  ];

  for (const [path, w, h, sel] of targets) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    const res = await collectVitals(page, path, w, h, sel);
    report.coldLoads.push(res);

    assert.equal(res.studioHdrCount, 0, `${path}@${w} requested studio.hdr!`);
    assert.deepEqual(res.errors, [], `${path}@${w} errors: ${res.errors.join("; ")}`);
    assert.ok(res.overflowX <= 1, `${path}@${w} overflowX=${res.overflowX}`);
    if (path === "/en/menu" || path === "/ar/menu") {
      assert.equal(res.canvasCount, 1, `${path}@${w} expected 1 canvas, got ${res.canvasCount}`);
      assert.ok(res.glbCount <= 8, `${path}@${w} loaded ${res.glbCount} GLBs (expected windowed <=8): ${res.glbList.join(", ")}`);
    }
    await ctx.close();
  }

  // 2. Route-Hop Memory & Stability Stress Test
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror:${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console:${m.text().slice(0, 180)}`);
    });
    const hops = [
      "/en",
      "/en/menu",
      "/en/builder",
      "/en/mood",
      "/en/menu",
      "/ar/menu",
      "/ar/cart",
      "/ar",
    ];
    const counts = [];
    for (const hop of hops) {
      await page.goto(`${base}${hop}`, { waitUntil: "networkidle", timeout: 90000 });
      await page.waitForTimeout(350);
      const c = await page.evaluate(() => document.querySelectorAll("canvas").length);
      assert.ok(c <= 1, `Route hop ${hop} had ${c} canvases (>1)`);
      counts.push({ hop, canvasCount: c });
    }
    assert.deepEqual(errors, [], `Route-hop errors: ${errors.join("; ")}`);
    report.routeHop = { hops: counts, errors: 0 };
    await ctx.close();
  }

  // 3. Asset Failure Injection (HTTP 500 on /product/short.glb)
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const pageErrors = [];
    page.on("pageerror", (e) => pageErrors.push(e.message));
    await page.route("**/product/short.glb", (route) =>
      route.fulfill({ status: 500, body: "Simulated failure" }),
    );
    await page.goto(`${base}/en/menu`, { waitUntil: "networkidle", timeout: 90000 });
    await page.waitForSelector(".sr-stage", { timeout: 20000 });
    await page.waitForTimeout(900);

    const state = await page.evaluate(() => ({
      fallbackAttr: document.querySelector(".sr-track")?.getAttribute("data-fallback"),
      posterVisible: Boolean(document.querySelector(".sr-stage img")),
      canvasCount: document.querySelectorAll("canvas").length,
    }));
    // Fallback gracefully shows poster and allows Details + Add to Bag
    assert.equal(state.posterVisible, true, "Poster missing after GLB 500 failure!");
    const unexpectedErrors = pageErrors.filter(
      (msg) => !msg.includes("/product/short.glb") && !msg.includes("500"),
    );
    assert.equal(
      unexpectedErrors.length,
      0,
      `Unexpected pageerrors on GLB 500: ${unexpectedErrors.join("; ")}`,
    );

    await page.getByRole("button", { name: "Details" }).click();
    await page.waitForSelector(".cm-drawer", { state: "visible" });
    const firstRadio = page.locator('.cm-drawer input[type="radio"]').first();
    if ((await firstRadio.count()) > 0) await firstRadio.check();
    await page.locator(".cm-drawer-submit").click();
    await page.waitForSelector(".cm-drawer", { state: "hidden" });
    const bagCount = await page.locator(".sr-count").textContent();
    assert.equal(bagCount, "1", `Expected bag=1 after GLB 500 fallback add, got ${bagCount}`);

    report.failureInjection = {
      blockedAsset: "/product/short.glb -> HTTP 500",
      ...state,
      addToBagSucceeded: true,
      simulatedErrorsCaughtByBoundary: pageErrors.length,
      unexpectedPageErrors: 0,
    };
    await ctx.close();
  }

  fs.writeFileSync(`${dir}/perf.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  console.log("STEP23_PERF_OK");
} finally {
  await browser.close();
}
