import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3017";
const dir = "docs/AIWA-V2/screens";
fs.mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ channel: "msedge" });
const report = { checks: [], scenes: [], reloads: [] };

async function waitLive(page) {
  await page.waitForSelector(".film", { timeout: 25000 });
  await page
    .waitForSelector('.stage[data-live="true"]', { timeout: 20000 })
    .catch(() => {});
  await page.waitForTimeout(700);
}

async function measureHero(page) {
  return page.evaluate(() => {
    const film = document.querySelector(".film");
    const h1 = document.querySelector(".product h1");
    const origin = document.querySelector(".product .origin");
    const p = document.querySelector(".product .copy p");
    const small = document.querySelector(".product small");
    const stage = document.querySelector(".stage");
    const activeLine = Array.from(document.querySelectorAll(".product .line")).find(
      (el) => !el.hidden,
    );
    const vis = (el) => {
      if (!el) return false;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return (
        cs.display !== "none" &&
        cs.visibility !== "hidden" &&
        parseFloat(cs.opacity) > 0.5 &&
        r.width > 0 &&
        r.height > 0
      );
    };
    const h1Rect = h1?.getBoundingClientRect();
    const stageRect = stage?.getBoundingClientRect();
    const activeLineStyle = activeLine ? getComputedStyle(activeLine) : null;
    const fab = document.querySelector(".mw-fab, [class*='pick-coffee']");
    const pill = document.querySelector(".product .pill");
    const pillRect = pill?.getBoundingClientRect();
    const fabRect = fab?.getBoundingClientRect();
    return {
      scene: film?.getAttribute("data-scene") ?? null,
      cinematic: film?.getAttribute("data-cinematic") ?? null,
      live: stage?.getAttribute("data-live") ?? null,
      scrollY: window.scrollY,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      h1FontSize: h1 ? parseFloat(getComputedStyle(h1).fontSize) : 0,
      h1Bottom: h1Rect ? Math.round(h1Rect.bottom) : 0,
      h1Height: h1Rect ? Math.round(h1Rect.height) : 0,
      originVisible: vis(origin),
      pVisible: vis(p),
      smallVisible: vis(small),
      stageWidth: stageRect ? Math.round(stageRect.width) : 0,
      stageHeight: stageRect ? Math.round(stageRect.height) : 0,
      activeLineText: activeLine?.textContent?.trim() ?? "",
      activeLineOpacity: activeLineStyle ? parseFloat(activeLineStyle.opacity) : 0,
      pillBottom: pillRect ? Math.round(pillRect.bottom) : 0,
      viewportHeight: window.innerHeight,
      fabTop: fabRect ? Math.round(fabRect.top) : null,
      filmHeight: film ? Math.round(film.getBoundingClientRect().height) : 0,
    };
  });
}

try {
  // 1. Laptop 1280x515 EN & AR
  for (const locale of ["en", "ar"]) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 515 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror:${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console:${m.text().slice(0, 180)}`);
    });

    await page.goto(`${base}/${locale}`, { waitUntil: "networkidle", timeout: 90000 });
    await waitLive(page);
    const m = await measureHero(page);
    report.checks.push({ id: `${locale}-1280x515`, ...m, errors });
    await page.screenshot({ path: `${dir}/home-laptop-1280x515-${locale}.png` });

    assert.equal(errors.length, 0, `${locale} 1280x515 errors: ${errors.join("; ")}`);
    assert.ok(m.overflowX <= 1, `${locale} 1280x515 overflowX=${m.overflowX}`);
    assert.ok(
      m.h1FontSize >= (locale === "en" ? 86 : 72),
      `${locale} 1280x515 h1FontSize=${m.h1FontSize}`,
    );
    assert.equal(m.originVisible, true, `${locale} 1280x515 origin hidden`);
    assert.equal(m.pVisible, true, `${locale} 1280x515 copy p hidden`);
    assert.equal(m.smallVisible, true, `${locale} 1280x515 small hidden`);
    assert.ok(m.stageWidth <= 340, `${locale} 1280x515 stageWidth=${m.stageWidth}`);
    assert.ok(m.pillBottom <= 485, `${locale} 1280x515 pillBottom=${m.pillBottom}`);

    // Real Refresh (F5) test after scrolling to ~35% of .film
    await page.evaluate(() => {
      const film = document.querySelector(".film");
      const max = (film?.clientHeight || 2000) - window.innerHeight;
      window.scrollTo({ top: Math.round(max * 0.35), behavior: "instant" });
    });
    await page.waitForTimeout(450);
    const beforeReload = await measureHero(page);
    await page.reload({ waitUntil: "networkidle", timeout: 90000 });
    await waitLive(page);
    const afterReload = await measureHero(page);
    report.reloads.push({
      locale,
      beforeScene: beforeReload.scene,
      beforeScrollY: beforeReload.scrollY,
      afterScene: afterReload.scene,
      afterScrollY: afterReload.scrollY,
      afterLive: afterReload.live,
      afterOpacity: afterReload.activeLineOpacity,
      errors,
    });
    if (locale === "en") {
      await page.screenshot({ path: `${dir}/home-after-reload-en.png` });
    }
    assert.equal(afterReload.scrollY, 0, `${locale} reload scrollY=${afterReload.scrollY}`);
    assert.equal(afterReload.scene, "1", `${locale} reload scene=${afterReload.scene}`);
    assert.equal(
      afterReload.activeLineOpacity,
      1,
      `${locale} reload activeLineOpacity=${afterReload.activeLineOpacity}`,
    );
    assert.equal(afterReload.live, "true", `${locale} reload stage not live`);
    assert.equal(errors.length, 0, `${locale} reload errors: ${errors.join("; ")}`);

    await page.close();
  }

  // 2. Desktop 1440x900 EN + all 5 scenes
  {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror:${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console:${m.text().slice(0, 180)}`);
    });

    await page.goto(`${base}/en`, { waitUntil: "networkidle", timeout: 90000 });
    await waitLive(page);
    const m = await measureHero(page);
    report.checks.push({ id: "en-1440x900", ...m, errors });
    await page.screenshot({ path: `${dir}/home-desktop-1440-en.png` });

    assert.equal(errors.length, 0, `en-1440 errors: ${errors.join("; ")}`);
    assert.ok(m.overflowX <= 1, `en-1440 overflowX=${m.overflowX}`);
    assert.ok(m.h1FontSize >= 130, `en-1440 h1FontSize=${m.h1FontSize}`);

    const progresses = [0, 0.24, 0.47, 0.74, 0.94];
    for (let i = 0; i < progresses.length; i++) {
      await page.evaluate((p) => {
        const film = document.querySelector(".film");
        const max = (film?.clientHeight || 3000) - window.innerHeight;
        window.scrollTo({ top: Math.round(max * p), behavior: "instant" });
      }, progresses[i]);
      await page.waitForTimeout(450);
      const sm = await measureHero(page);
      report.scenes.push({
        target: i + 1,
        actual: sm.scene,
        text: sm.activeLineText,
        opacity: sm.activeLineOpacity,
      });
      assert.equal(
        sm.scene,
        String(i + 1),
        `Scene ${i + 1} mismatch: got ${sm.scene}`,
      );
      if (i > 0) {
        await page.screenshot({ path: `${dir}/home-desktop-1440-scene-0${i + 1}.png` });
      }
    }
    await page.close();
  }

  // 3. Mobile 390x844 EN
  {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror:${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console:${m.text().slice(0, 180)}`);
    });

    await page.goto(`${base}/en`, { waitUntil: "networkidle", timeout: 90000 });
    await waitLive(page);
    const m = await measureHero(page);
    report.checks.push({ id: "en-390x844", ...m, errors });
    await page.screenshot({ path: `${dir}/home-mobile-390-en.png` });

    assert.equal(errors.length, 0, `en-390 errors: ${errors.join("; ")}`);
    assert.ok(m.overflowX <= 1, `en-390 overflowX=${m.overflowX}`);
    await page.close();
  }

  console.log(JSON.stringify(report, null, 2));
  console.log("VERIFY_HOME_HERO_OK");
} finally {
  await browser.close();
}
