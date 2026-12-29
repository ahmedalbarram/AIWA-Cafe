import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
const phase = process.argv[2],
  base = process.env.AIWA_BASE || "http://127.0.0.1:3017";
assert(["before", "after"].includes(phase));
const dir = "docs/AIWA-V2/evidence/" + phase;
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
try {
  for (const locale of ["en", "ar"])
    for (const width of [1440, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 900 },
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      const prefix = dir + "/" + locale + width;
      await page.goto(base + "/" + locale + "/menu", {
        waitUntil: "networkidle",
      });
      await page.waitForSelector(".m3d-stage[data-live=true]");
      await page.waitForTimeout(1050);
      assert.equal(await page.locator(".products article").count(), 64);
      const sample = await page.evaluate(async () => {
        const g = document
            .querySelector(".m3d-stage canvas")
            .getContext("webgl2"),
          ext = g.getExtension("WEBGL_debug_renderer_info");
        const start = performance.now();
        for (let i = 0; i < 12; i++) await new Promise(requestAnimationFrame);
        const entries = performance.getEntriesByType("resource");
        return {
          renderer: ext && g.getParameter(ext.UNMASKED_RENDERER_WEBGL),
          canvases: document.querySelectorAll("canvas").length,
          raf12ms: Math.round(performance.now() - start),
          fcp: performance.getEntriesByName("first-contentful-paint")[0]
            ?.startTime,
          resourceBytes: entries.reduce((s, x) => s + x.transferSize, 0),
          glbBytes: entries
            .filter((x) => x.name.endsWith(".glb"))
            .reduce((s, x) => s + x.encodedBodySize, 0),
        };
      });
      await page.screenshot({ path: prefix + "-hero.png" });
      await page.locator(".m3d-hero__cue").click();
      await page.waitForFunction(
        () =>
          Math.abs(
            document.querySelector("#menu-catalog").getBoundingClientRect().top,
          ) < 170,
      );
      await page.waitForTimeout(1000);
      await page.screenshot({ path: prefix + "-catalog.png" });
      console.log(prefix, sample, errors);
      assert.deepEqual(errors, []);
      await page.close();
    }
} finally {
  await browser.close();
}
