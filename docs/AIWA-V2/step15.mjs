import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
import sharp from "sharp";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3017";
const dir = "docs/AIWA-V2/evidence/step-15";
fs.mkdirSync(dir, { recursive: true });

const samples = [
  ["en", "aiwa-001", 1440, 900],
  ["en", "aiwa-022", 1440, 900],
  ["en", "aiwa-041", 1440, 900],
  ["en", "aiwa-050", 1440, 900],
  ["en", "aiwa-052", 1440, 900],
  ["ar", "aiwa-055", 1440, 900],
  ["en", "aiwa-058", 1440, 900],
  ["ar", "aiwa-062", 1440, 900],
];

const browser = await chromium.launch({ channel: "msedge" });
const summary = { stage2: [], stage3: [], fallback: null, errors: [] };

try {
  // 1. Re-verify Stage 2 default immersive 3-story film (/en/menu & /ar/menu) + Classic Hero + Quick Menu
  for (const [locale, w, h, rm] of [
    ["en", 1440, 900, "no-preference"],
    ["ar", 390, 844, "no-preference"],
    ["ar", 320, 620, "reduce"],
  ]) {
    const page = await browser.newPage({
      viewport: { width: w, height: h },
      reducedMotion: rm,
    });
    const errs = [];
    page.on("pageerror", (e) => errs.push(`pageerror:${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errs.push(`console:${m.text().slice(0, 160)}`);
    });
    await page.goto(`${base}/${locale}/menu`, { waitUntil: "networkidle", timeout: 90000 });
    if (rm === "reduce") {
      await page.waitForSelector(".sr-track[data-fallback=true]");
    } else {
      await page.waitForSelector(".sr-film[data-live=true]", { timeout: 25000 });
    }
    await page.waitForTimeout(500);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    assert.equal(overflow, false, `Overflow on Stage 2 /${locale}/menu @ ${w}x${h}`);
    const outPath = `${dir}/stage2-${locale}-${w}.png`;
    await page.screenshot({ path: outPath });
    assert.deepEqual(errs, [], `Errors on Stage 2 /${locale}/menu: ${errs.join("; ")}`);
    summary.stage2.push({ locale, viewport: `${w}x${h}`, reducedMotion: rm, overflow, file: outPath });

    if (locale === "en" && w === 1440) {
      await page.locator(".sr-toolbar button", { hasText: "Quick Menu" }).click();
      await page.waitForSelector(".products article");
      assert.equal(await page.locator(".products article").count(), 64);
      await page.goto(`${base}/en/menu?view=classic`, { waitUntil: "networkidle", timeout: 90000 });
      await page.waitForSelector(".m3d-stage[data-live=true]", { timeout: 25000 });
      assert.equal(await page.locator(".products article").count(), 64);
      await page.screenshot({ path: `${dir}/classic-hero-en.png` });
    }
    await page.close();
  }

  // 2. Verify representative Stage 3 single-product reviews across ALL 5 batches (EN & AR)
  const tiles = [];
  for (const [locale, id, w, h] of samples) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errs = [];
    page.on("pageerror", (e) => errs.push(`pageerror:${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errs.push(`console:${m.text().slice(0, 160)}`);
    });
    await page.goto(`${base}/${locale}/menu?product=${id}`, {
      waitUntil: "networkidle",
      timeout: 90000,
    });
    const panel = page.locator(`[data-review="${id}"] .sr-film[data-live=true]`);
    await panel.waitFor({ timeout: 25000 });
    assert.equal(await panel.locator("canvas").count(), 1);

    const frames = [];
    for (const t of [0.44, 0.92]) {
      await page.evaluate(
        (pos) =>
          scrollTo({
            top: (document.documentElement.scrollHeight - innerHeight) * pos,
            behavior: "instant",
          }),
        t,
      );
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      assert.equal(overflow, false, `Overflow on ${id} (${locale}) t=${t}`);
      const buf = await page.screenshot({ fullPage: false });
      frames.push(buf);
      if (t === 0.44 && ["aiwa-052", "aiwa-055", "aiwa-058", "aiwa-062"].includes(id)) {
        await page.screenshot({ path: `${dir}/${locale}-${id}-mid.png` });
      }
      if (t === 0.92 && ["aiwa-052", "aiwa-055", "aiwa-058", "aiwa-062"].includes(id)) {
        await page.screenshot({ path: `${dir}/${locale}-${id}-end.png` });
      }
    }
    assert(!frames[0].equals(frames[1]), `${id} frames did not animate`);
    assert.deepEqual(errs, [], `Errors on ${id}: ${errs.join("; ")}`);

    const left = await sharp(frames[0]).resize(360, 225).png().toBuffer();
    const right = await sharp(frames[1]).resize(360, 225).png().toBuffer();
    const pair = await sharp({
      create: { width: 720, height: 225, channels: 3, background: "black" },
    })
      .composite([
        { input: left, left: 0, top: 0 },
        { input: right, left: 360, top: 0 },
      ])
      .jpeg({ quality: 90 })
      .toBuffer();
    tiles.push(pair);
    summary.stage3.push({ locale, id, liveCanvas: 1, animated: true, errors: 0 });
    console.log(`VERIFIED ${locale} ${id}`);
    await page.close();
  }

  await sharp({
    create: { width: 1444, height: Math.ceil(tiles.length / 2) * 227, channels: 3, background: "black" },
  })
    .composite(
      tiles.map((input, i) => ({
        input,
        left: (i % 2) * 722,
        top: Math.floor(i / 2) * 227,
      })),
    )
    .jpeg({ quality: 91 })
    .toFile(`${dir}/stage3-export-sheet.jpg`);

  // 3. Reduced-motion poster fallback on Stage 3 product (aiwa-062 AR 390)
  const fbPage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  await fbPage.goto(`${base}/ar/menu?product=aiwa-062`, { waitUntil: "networkidle", timeout: 90000 });
  await fbPage.waitForSelector('.sr-track[data-review="aiwa-062"][data-fallback=true]');
  assert.equal(await fbPage.locator("canvas").count(), 0);
  await fbPage.screenshot({ path: `${dir}/fallback-ar390-aiwa-062.png` });
  summary.fallback = { route: "/ar/menu?product=aiwa-062", canvasCount: 0, posterVisible: true };
  await fbPage.close();

  fs.writeFileSync(`${dir}/summary.json`, JSON.stringify(summary, null, 2));
  console.log("STEP15_E2E_OK", JSON.stringify(summary));
} finally {
  await browser.close();
}
