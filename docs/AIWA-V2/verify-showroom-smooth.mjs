import { chromium } from "@playwright/test";
import assert from "node:assert/strict";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3017";
const browser = await chromium.launch({ channel: "msedge" });
const summary = [];

try {
  for (const [locale, w, h, minPerItem] of [
    ["en", 1280, 515, 1150],
    ["en", 1440, 900, 1500],
    ["ar", 1280, 515, 1150],
  ]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror:${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console:${m.text().slice(0, 160)}`);
    });

    await page.goto(`${base}/${locale}/menu`, {
      waitUntil: "networkidle",
      timeout: 90000,
    });
    await page.waitForSelector('.sr-film[data-live="true"]', { timeout: 25000 });
    await page.waitForTimeout(450);

    const trackHeight = await page.evaluate(
      () => Math.round(document.querySelector(".sr-track")?.getBoundingClientRect().height ?? 0),
    );
    const minTotal = 64 * minPerItem;
    assert.ok(
      trackHeight >= minTotal,
      `${locale}@${w}x${h} trackHeight=${trackHeight} < ${minTotal}`,
    );

    const id0 = await page.locator(".sr-track").getAttribute("data-review");
    const overflowX = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert.ok(overflowX <= 1, `${locale}@${w}x${h} overflowX=${overflowX}`);

    // Wait until initial --read is settled at 0, then trigger a real mouse.wheel step
    await page.waitForFunction(
      () => parseFloat(document.querySelector(".sr-track")?.style.getPropertyValue("--read") || "0") === 0,
      { timeout: 5000 },
    );

    const samplerPromise = page.evaluate(async () => {
      const track = document.querySelector(".sr-track");
      const vals = [];
      const start = performance.now();
      return await new Promise((resolve) => {
        function tick() {
          vals.push(Number(parseFloat(track?.style.getPropertyValue("--read") || "0").toFixed(6)));
          if (performance.now() - start >= 650) resolve(vals);
          else requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    });
    await page.mouse.wheel(0, 120);
    const wheelSamples = await samplerPromise;
    const bestSamples = [...new Set(wheelSamples.filter((v) => v > 0))];

    assert.ok(
      bestSamples.length >= 3,
      `${locale}@${w}x${h} expected >=3 eased intermediate --read values, got ${JSON.stringify(bestSamples)}`,
    );
    for (let i = 1; i < bestSamples.length; i++) {
      assert.ok(
        bestSamples[i] >= bestSamples[i - 1],
        `${locale}@${w}x${h} non-monotonic --read: ${bestSamples[i - 1]} -> ${bestSamples[i]}`,
      );
    }

    // Steadily scroll just past 1 item runway -> transitions cleanly from item 0 to item 1 (NOT jumping to item 2/3)
    const ticks = Math.ceil((minPerItem + 240) / 120);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForFunction(
      () => parseFloat(document.querySelector(".sr-track")?.style.getPropertyValue("--read") || "0") === 0,
      { timeout: 5000 },
    );
    for (let i = 0; i < ticks; i++) {
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(1000);
    const afterTicksIdx = Number(await page.locator(".sr-film").getAttribute("data-item"));
    const afterTicksId = await page.locator(".sr-track").getAttribute("data-review");
    assert.ok(
      afterTicksIdx === 1,
      `${locale}@${w}x${h} expected item 1 after ${ticks} wheel ticks, got index=${afterTicksIdx} (${afterTicksId})`,
    );

    // Move mouse cursor across 3D stage to exercise weighted parallax
    const box = await page.locator(".sr-stage").boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.35);
      await page.waitForTimeout(180);
      await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.6);
      await page.waitForTimeout(260);
    }

    // Scroll smoothly back to item 0 and wait until settled
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForFunction(
      () => parseFloat(document.querySelector(".sr-track")?.style.getPropertyValue("--read") || "0") === 0,
      { timeout: 5000 },
    );
    const backId = await page.locator(".sr-track").getAttribute("data-review");
    assert.equal(backId, id0, `${locale}@${w}x${h} did not return to item 0 (${id0} vs ${backId})`);
    assert.deepEqual(errors, [], `${locale}@${w}x${h} errors: ${errors.join("; ")}`);

    summary.push({
      id: `${locale}@${w}x${h}`,
      trackHeight,
      perItemPx: Math.round((trackHeight - h) / 64),
      easedSamplesCount: bestSamples.length,
      ticksToItem1: ticks,
      afterTicksIdx,
      returnedToStart: true,
      overflowX,
      errors: errors.length,
    });
    await page.close();
  }

  console.log(JSON.stringify(summary, null, 2));
  console.log("VERIFY_SHOWROOM_SMOOTH_OK");
} finally {
  await browser.close();
}
