import { chromium } from "@playwright/test";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => {
  if (!errors.length) console.log(e.stack);
  errors.push(e.message);
});
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 240));
});
try {
  for (const [l, w] of [
    ["en", 1366],
    ["ar", 390],
  ]) {
    await page.setViewportSize({ width: w, height: 850 });
    await page.goto("http://localhost:3001/" + l + "#discover");
    await page.waitForSelector(".tile");
    await page.waitForSelector("[data-live=true]");
    await page.locator(".tickerToggle").click();
    await page.locator(".discoverGrid").scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    const shot = async (name, selector) => {
      await page.locator(selector).scrollIntoViewIfNeeded();
      await page.waitForTimeout(650);
      await sharp(await page.locator(selector).screenshot())
        .resize(Math.min(w, 860))
        .png()
        .toFile("docs/" + l + "-" + name + ".png");
    };
    await shot("discover", ".discoverGrid");
    await shot("featured", ".featured");
    await page.locator(".inspect").first().click();
    assert(await page.locator(".tray .bagBtn").isDisabled());
    await page.locator(".tray input").last().check();
    await page.locator(".tray .bagBtn").click();
    await page.locator(".pairList").scrollIntoViewIfNeeded();
    await page.waitForSelector(".pairBox canvas");
    await page.locator(".pairList button").nth(2).click();
    await page.waitForSelector(".pairBox span");
    await shot("bundles", ".sets");
    await page.locator(".setContent .bagBtn").click();
    assert.equal(await page.locator(".bagLine").count(), 2);
    await page.keyboard.press("Escape");
    await page.reload();
    await page.locator(".featured .bagBtn").click();
    assert.equal(await page.locator(".bagLine").count(), 2);
    await page.keyboard.press("Escape");
    await page.evaluate(() => localStorage.removeItem("aiwa-bag"));
    for (const reducedMotion of ["no-preference", "reduce"]) {
      await page.emulateMedia({ reducedMotion });
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 850 });
        await page.waitForTimeout(250);
        const actual = await page.evaluate(
          () => document.documentElement.scrollWidth,
        );
        assert.equal(
          actual,
          width,
          l + " " + reducedMotion + " " + width + " observed " + actual,
        );
      }
    }
    console.log(l, "bag, preview, responsive checks passed");
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
