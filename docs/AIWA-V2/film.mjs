import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
const id = process.argv[2],
  locale = process.argv[3] || "en",
  width = +(process.argv[4] || 1440);
const dir = "docs/AIWA-V2/evidence/step-" + id;
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage({
    viewport: { width, height: width < 700 ? 844 : 900 },
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 110));
  });
  await p.goto(
    (process.env.AIWA_BASE || "http://127.0.0.1:3020") + "/" + locale + "/menu",
    { waitUntil: "networkidle", timeout: 90000 },
  );
  await p.waitForSelector(".m3d-stage[data-live=true]");
  await p.locator(".m3d-hero__cue").click();
  await p.waitForSelector(".sr-film[data-live=true]");
  await p.waitForTimeout(1300);
  assert.equal(await p.locator(".products article").count(), 64);
  const go = async (n) => {
    await p
      .locator(".sr-track")
      .evaluate(
        (el, n) =>
          scrollBy({
            top:
              el.getBoundingClientRect().top +
              (n / 3) * (el.offsetHeight - innerHeight),
            behavior: "instant",
          }),
        n,
      );
    await p.waitForTimeout(460);
  };
  for (const n of {
    3: [0.72, 1.7, 2.7, 0.72],
    4: [0.34, 0.5, 0.74, 1.44, 1.76],
    5: [2.2, 2.48, 2.76, 2.48],
    6: [0.76, 0.94, 1.74, 1.95, 2.45, 2.75],
  }[id] || [0.43, 0.76, 1.43, 1.76, 2.48, 2.76]) {
    await go(n);
    assert.equal(
      await p.locator(".sr-film").getAttribute("data-item"),
      String(Math.min(2, Math.floor(n + 0.06))),
    );
    await p.screenshot({ path: dir + "/" + locale + width + "-" + n + ".png" });
  }
  if (+id >= 6) {
    await p.mouse.move(width * 0.68, 370);
    await p.mouse.move(width * 0.59, 330, { steps: 6 });
    await p.locator(".sr-actions div button").last().click();
    await p.locator(".sr-actions>button").click();
    await p.waitForFunction(() =>
      JSON.parse(localStorage.getItem("aiwa-bag"))?.state.lines.some(
        (l) => l.id === "aiwa-040" && l.qty === 2,
      ),
    );
    await p.locator(".sr-detail button").first().click();
    await p.getByRole("dialog").waitFor();
    await p.keyboard.press("Escape");
    await p.getByRole("dialog").waitFor({ state: "hidden" });
    await p.locator(".sr-nav select").selectOption("0");
    await p.waitForSelector('.sr-film[data-item="0"]');
    await p.waitForTimeout(750);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  }
  await p.locator(".sr-toolbar button").last().click();
  await p.waitForTimeout(300);
  assert.ok(
    Math.abs(
      await p
        .locator("#quick-menu")
        .evaluate((el) => el.getBoundingClientRect().top),
    ) < 150,
  );
  assert.deepEqual(errors, []);
  console.log("film passed", id, locale, width);
} finally {
  await b.close();
}
