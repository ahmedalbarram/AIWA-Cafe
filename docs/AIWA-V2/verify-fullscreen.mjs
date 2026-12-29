import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";

const base = process.env.AIWA_BASE || "http://127.0.0.1:3017";
const dir = "docs/AIWA-V2/screens";
fs.mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ channel: "msedge" });
const report = { checks: [], responsiveOverflows: [] };

try {
  for (const [locale, w, h] of [
    ["en", 1440, 900],
    ["en", 1280, 515],
    ["ar", 1440, 900],
    ["ar", 1280, 515],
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
    await page.waitForTimeout(350);

    const fsBtn = page.locator(".sr-fs-btn");
    await fsBtn.waitFor({ state: "visible" });
    assert.equal(await fsBtn.getAttribute("aria-pressed"), "false");

    if (locale === "en" && w === 1440) {
      await page.screenshot({ path: `${dir}/menu-fullscreen-btn.png` });
    }
    if (locale === "ar" && w === 1440) {
      await page.screenshot({ path: `${dir}/menu-fullscreen-btn-ar.png` });
    }

    // Enter fullscreen on trusted click
    await fsBtn.click();
    await page.waitForTimeout(350);
    const entered = await page.evaluate(
      () => document.fullscreenElement === document.documentElement,
    );
    assert.equal(entered, true, `${locale}@${w}x${h} did not enter fullscreen`);
    assert.equal(await fsBtn.getAttribute("aria-pressed"), "true");

    // Verify Focus Mode modal opens visibly inside fullscreen
    await page
      .getByRole("button", { name: locale === "ar" ? "التفاصيل" : "Details" })
      .click();
    await page.waitForSelector(".cm-drawer", { state: "visible" });
    await page.keyboard.press("Escape");
    await page.waitForSelector(".cm-drawer", { state: "hidden" });

    // Exit fullscreen cleanly via button
    await fsBtn.click();
    await page.waitForTimeout(300);
    const exited = await page.evaluate(() => document.fullscreenElement === null);
    assert.equal(exited, true, `${locale}@${w}x${h} did not exit fullscreen`);
    assert.equal(await fsBtn.getAttribute("aria-pressed"), "false");

    assert.deepEqual(errors, [], `${locale}@${w}x${h} errors: ${errors.join("; ")}`);
    report.checks.push({ id: `${locale}@${w}x${h}`, entered, exited, errors: 0 });
    await page.close();
  }

  // Responsive overflow sweep across 320..1440 EN & AR
  for (const locale of ["en", "ar"]) {
    for (const width of [320, 390, 768, 1024, 1280, 1440]) {
      const p = await browser.newPage({
        viewport: { width, height: width <= 390 ? 720 : 850 },
        reducedMotion: width <= 320 ? "reduce" : "no-preference",
      });
      await p.goto(`${base}/${locale}/menu`, {
        waitUntil: "networkidle",
        timeout: 90000,
      });
      await p.waitForSelector(".sr-fs-btn");
      await p.waitForTimeout(200);
      const over = await p.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      if (over > 1) report.responsiveOverflows.push(`${locale}@${width}(+${over}px)`);
      await p.close();
    }
  }
  assert.deepEqual(
    report.responsiveOverflows,
    [],
    `Overflows: ${report.responsiveOverflows.join(", ")}`,
  );

  console.log(JSON.stringify(report, null, 2));
  console.log("VERIFY_FULLSCREEN_OK");
} finally {
  await browser.close();
}
