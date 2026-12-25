import { chromium } from "@playwright/test";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => {
  console.log(e.message);
  errors.push(e.message);
});
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 180));
});
const base = process.env.AIWA_BASE || "http://127.0.0.1:3001";
try {
  for (const [locale, width, height] of [
    ["en", 1366, 850],
    ["ar", 390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(base + "/" + locale);
    await page.waitForSelector("[data-live=true]", { timeout: 25000 });
    await page.waitForTimeout(1450);
    const slides = [];
    for (const [i, p] of [0.061, 0.244, 0.47, 0.743, 0.95, 0.05].entries()) {
      await page.evaluate((p) => {
        const f = document.querySelector(".film");
        window.scrollTo(
          0,
          scrollY +
            f.getBoundingClientRect().top +
            (f.offsetHeight - innerHeight) * p,
        );
      }, p);
      await page.waitForTimeout(850);
      const info = await page
        .locator(".film")
        .evaluate((f) => [
          f.dataset.scene,
          f.offsetHeight,
          document.documentElement.scrollWidth,
          f.querySelector(".product").getBoundingClientRect().top,
        ]);
      console.log(locale, i, info);
      assert.equal(info[0], String((i % 5) + 1));
      assert.equal(info[2], width);
      if (i < 5) {
        const png = await page.screenshot({
          path: "docs/" + locale + "-scene-" + (i + 1) + ".png",
        });
        slides.push({
          input: await sharp(png)
            .resize(locale === "en" ? 420 : 214)
            .png()
            .toBuffer(),
          left: i * (locale === "en" ? 420 : 214),
          top: 0,
        });
      }
    }
    await sharp({
      create: {
        width: locale === "en" ? 2100 : 1070,
        height: locale === "en" ? 265 : 465,
        channels: 3,
        background: "#111",
      },
    })
      .composite(slides)
      .png()
      .toFile("docs/" + locale + "-film.png");
    await page.locator(".skip").click();
    await page.waitForTimeout(500);
    assert(
      await page
        .locator("#discover")
        .evaluate((e) => e.getBoundingClientRect().top < innerHeight),
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
