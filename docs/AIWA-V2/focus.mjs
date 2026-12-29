import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
const dir = "docs/AIWA-V2/evidence/step-8/";
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "msedge" });
const base = "http://127.0.0.1:3017";
try {
  for (const [locale, width, height] of [
    ["en", 1152, 496],
    ["ar", 390, 844],
    ["en", 1440, 900],
    ["ar", 320, 620],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    const errors = [];
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 160));
    });
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(base + "/" + locale + "/menu", { waitUntil: "networkidle" });
    await p.waitForSelector(
      width === 320
        ? ".sr-track[data-fallback=true]"
        : ".sr-film[data-live=true]",
    );
    await p.waitForTimeout(600);
    const shot = async (name) => {
      await p.screenshot({ path: dir + locale + width + name + ".png" });
      const metrics = await p.evaluate(() => {
        const box = document.querySelector(".sr-film").getBoundingClientRect();
        return [
          box.top,
          box.height,
          document.documentElement.scrollWidth,
          document.querySelector(".sr-film").scrollHeight,
        ];
      });
      console.log(locale, width, name, metrics);
      assert.deepEqual(metrics, [0, height, width, height]);
      assert.equal(
        await p
          .locator(
            ".site-header:visible,.site-footer:visible,.mw-fab:visible,.sp-progress:visible,.sp-cursor:visible,.m3d-film,#quick-menu",
          )
          .count(),
        0,
      );
    };
    await shot("-start");
    if (width === 320) await p.locator(".sr-nav select").selectOption("2");
    else
      await p.evaluate(() =>
        scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: "instant",
        }),
      );
    await p.waitForTimeout(550);
    await shot("-end");
    await p.locator(".sr-actions>button").click();
    await p.locator(".sr-bag").click();
    await p.getByRole("dialog").waitFor();
    await p.keyboard.press("Escape");
    await p.getByRole("dialog").waitFor({ state: "hidden" });
    if (locale === "ar")
      await p.locator(".sr-toolbar select").selectOption("AIWA Fresh");
    else await p.locator(".sr-toolbar button").first().click();
    await p.waitForSelector(".cm-search-input");
    await p.waitForTimeout(700);
    assert.equal(
      await p.locator(".products article").count(),
      locale === "ar" ? 8 : 64,
    );
    assert.equal(await p.locator(".site-header:visible").count(), 1);
    if (locale === "en")
      assert.ok(
        await p
          .locator(".cm-search-input")
          .evaluate((el) => el === document.activeElement),
      );
    assert.deepEqual(errors, []);
    await p.close();
  }
  const p = await b.newPage();
  await p.goto(base + "/en/menu?view=classic");
  await p.waitForSelector(".m3d-stage[data-live=true]");
  assert.equal(await p.locator(".products article").count(), 64);
  console.log("PASS");
} finally {
  await b.close();
}
