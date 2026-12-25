import { chromium } from "@playwright/test";
import fs from "node:fs";
const browser = await chromium.launch({
  headless: true,
  ...(process.env.AIWA_BROWSER_CHANNEL
    ? { channel: process.env.AIWA_BROWSER_CHANNEL }
    : {}),
});
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const routes = [
  "",
  "menu",
  "about",
  "branches",
  "experience",
  "cart",
  "checkout",
  "order-confirmation",
];
for (const locale of ["en", "ar"])
  for (const route of routes) {
    const response = await page.goto(
      `http://127.0.0.1:3001/${locale}/${route}`,
    );
    if (response.status() !== 200)
      throw Error(`${locale}/${route}: ${response.status()}`);
  }
await page.goto("http://127.0.0.1:3001/en/menu");
await page.getByRole("textbox").fill("سبانيش");
if ((await page.locator(".products article").count()) !== 1)
  throw Error("Arabic search failed");
const widths = [320, 390, 768, 1024, 1440];
for (const width of widths) {
  await page.setViewportSize({ width, height: 900 });
  for (const route of ["/en", "/ar/menu"]) {
    await page.goto("http://127.0.0.1:3001" + route);
    if (
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      )
    )
      throw Error(`Overflow: ${width} ${route}`);
  }
}
await page.goto("http://127.0.0.1:3001/en");
await page.screenshot({ path: "docs/review-home.png", fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://127.0.0.1:3001/ar/menu");
await page.screenshot({
  path: "docs/review-menu.png",
  fullPage: true,
});
fs.writeFileSync(
  "docs/browser-smoke.json",
  JSON.stringify(
    { routes: 16, widths, arabicSearch: "passed", errors },
    null,
    2,
  ),
);
await browser.close();
if (errors.length) throw Error(errors.join("\n"));
console.log("16 routes, bilingual search, 5 viewport widths passed");
