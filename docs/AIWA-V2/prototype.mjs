import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
const base = process.env.AIWA_BASE || "http://127.0.0.1:3020";
const dir = "docs/AIWA-V2/evidence/prototype";
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
try {
  for (const [locale, width, mode] of [
    ["en", 1440, "live"],
    ["ar", 390, "live"],
    ["en", 390, "live"],
    ["ar", 1440, "live"],
    ["en", 320, "reduce"],
    ["ar", 768, "blocked"],
    ["en", 1024, "live"],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: width < 500 ? 844 : 900 },
      reducedMotion: mode === "reduce" ? "reduce" : "no-preference",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    if (mode === "blocked")
      await page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type === "webgl2" ? null : original.call(this, type, ...args);
        };
      });
    const prefix = dir + "/" + locale + width;
    await page.goto(base + "/" + locale + "/menu", { timeout: 90000 });
    const panel = page.locator("#aiwa-showroom");
    await panel.waitFor();
    if (mode === "live")
      await page.waitForSelector(".m3d-stage[data-live=true]");
    await panel.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    if (mode === "live")
      await page.waitForSelector(".sr-gallery[data-live=true]");
    await page.waitForTimeout(1400);
    assert.equal(
      await page.locator(".sr-stage canvas").count(),
      mode === "live" ? 1 : 0,
    );
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    assert.equal(await page.locator(".products article").count(), 64);
    for (const i of [0, 1, 2]) {
      if (i) await panel.locator("[aria-pressed]").nth(i).click();
      await page.waitForTimeout(950);
      assert.equal(await panel.getAttribute("data-item"), String(i));
      await page.screenshot({ path: prefix + "-" + i + ".png" });
    }
    if (mode === "live") {
      await panel.locator(".sr-actions [aria-label]").click();
      await page.waitForTimeout(600);
      await page.screenshot({ path: prefix + "-turn.png" });
    }
    await panel
      .locator(".sr-controls button")
      .last()
      .press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
    assert.equal(await panel.getAttribute("data-item"), "0");
    const box = await panel.locator(".sr-stage").boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x + (locale==="ar" ? 65 : -65),y);
    await page.mouse.up();
    assert.equal(await panel.getAttribute("data-item"), "1");
    for(const i of [2,1,0]) await panel.locator("[aria-pressed]").nth(i).click();
    assert.equal(await panel.getAttribute("data-item"), "0");
    await panel.locator(".sr-actions button").last().click();
    await page.waitForFunction(() =>
      JSON.parse(localStorage.getItem("aiwa-bag"))?.state.lines.some(
        (l) => l.id === "aiwa-007" && l.qty === 1,
      ),
    );
    await panel.locator(".sr-actions button:nth-last-child(2)").click();
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    console.log(prefix, mode, errors);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
