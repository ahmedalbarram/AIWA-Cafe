import { describe, expect, it, beforeEach } from "vitest";
import {
  clampFocusDistance,
  getFocusBounds,
  resolveFocusVisual,
  stepFocusDistance,
} from "../src/lib/focus-stage";
import { visualById } from "../src/data/product-visuals";
import { buildMenuUrl } from "../src/lib/menu-filter";
import { useBag } from "../src/components/home-bag";

describe("Stage 5 Focus Mode helpers & bag confirmation", () => {
  beforeEach(() => {
    useBag.getState().clear();
  });

  it("bounds zoom distances strictly inside [min, max]", () => {
    const bounds = getFocusBounds(7.6);
    expect(bounds.min).toBeLessThan(bounds.initial);
    expect(bounds.initial).toBeLessThan(bounds.max);
    expect(clampFocusDistance(0.5, 7.6)).toBe(bounds.min);
    expect(clampFocusDistance(50, 7.6)).toBe(bounds.max);
    expect(clampFocusDistance(Number.NaN, 7.6)).toBe(bounds.initial);

    let d = bounds.initial;
    for (let i = 0; i < 12; i++) d = stepFocusDistance(d, "in", 7.6);
    expect(d).toBe(bounds.min);
    for (let i = 0; i < 12; i++) d = stepFocusDistance(d, "out", 7.6);
    expect(d).toBe(bounds.max);
  });

  it("switches batch-1 dual drink to chilled shake glass with valid models on cold option", () => {
    const spanish = visualById.get("aiwa-012")!;
    const cold = resolveFocusVisual(spanish, "cold");
    expect(cold.batch).toBe(2);
    expect(cold.family).toBe("shake");
    expect(cold.models).toEqual(["/product/shake.glb", "/product/film-pour.glb"]);

    const hot = resolveFocusVisual(spanish, "hot");
    expect(hot).toBe(spanish);

    const cookie = visualById.get("aiwa-040")!;
    expect(resolveFocusVisual(cookie, "cold")).toBe(cookie);
  });

  it("reports added=0 & capped=true when bag line reaches max 99", () => {
    const first = useBag.getState().add({ id: "aiwa-001", option: "single", addons: [], qty: 99 });
    expect(first.added).toBe(99);
    const second = useBag.getState().add({ id: "aiwa-001", option: "single", addons: [], qty: 1 });
    expect(second.added).toBe(0);
    expect(second.capped).toBe(true);
  });

  it("preserves view, category, and product in EN/AR menu URLs", () => {
    const urlEn = buildMenuUrl("en", {
      view: "immersive",
      category: "Mojito",
      product: "aiwa-030",
    });
    expect(urlEn).toBe("/en/menu?category=Mojito&product=aiwa-030");

    const urlAr = buildMenuUrl("ar", {
      view: "quick",
      category: "AIWA Bundles",
      product: "aiwa-062",
    });
    expect(urlAr).toBe("/ar/menu?view=quick&category=AIWA+Bundles");
  });
});
