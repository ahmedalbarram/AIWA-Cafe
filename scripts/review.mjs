import { chromium } from "@playwright/test";
import sharp from "sharp";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1366, height: 850 } });
page.on("pageerror", (e) => console.log(e.message.slice(0, 320)));
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 300));
});
const base = process.env.AIWA_BASE || "http://127.0.0.1:3001";
try {
  await page.goto(base + "/en", { timeout: 60000 });
  await page.waitForSelector("[data-live=true]", { timeout: 40000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  await page.screenshot({ path: "docs/product.png" });
  console.log(
    await page
      .locator("canvas")
      .evaluate((c) => [c.width, c.height, c.dataset.calls]),
  );
  if (process.argv.includes("--poster")) {
    const png = await page
      .locator("canvas")
      .screenshot({
        omitBackground: true,
        style:
          "body,html,.product,.display,.stage{background:transparent!important}.stage:after{display:none}",
      });
    await sharp(png).webp({ quality: 94 }).toFile("public/product/poster.webp");
  }
  await page.getByLabel("Rotate right").click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/turned.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "/ar");
  await page.waitForSelector("[data-live=true]");
  await page.waitForTimeout(500);
  await page.screenshot({ path: "docs/product-ar.png" });
} finally {
  await browser.close();
}
