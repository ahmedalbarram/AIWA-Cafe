import { describe, expect, it } from "vitest";
import { products } from "../src/data/catalog";
import {
  CATEGORY_ENVIRONMENTS,
  buildMenuUrl,
  filterCatalog,
  getCategoryEnvironment,
  interleaveCatalog,
  normalizeSearchText,
  resolveValidCategory,
} from "../src/lib/menu-filter";
import { ShowroomCameraController } from "../src/components/showroom-camera";

describe("Stage 4 showroom state, filtering, environments & camera controller", () => {
  it("maps every actual catalog category to a distinct studio environment and totals 64", () => {
    const actualCategories = [...new Set(products.map((p) => p.category.en))];
    expect(actualCategories).toHaveLength(11);
    const presets = new Set<string>();
    let total = 0;
    for (const cat of actualCategories) {
      const env = CATEGORY_ENVIRONMENTS[cat];
      expect(env).toBeDefined();
      presets.add(env.preset);
      total += filterCatalog(products, { category: cat }).length;
    }
    expect(presets.size).toBe(11);
    expect(total).toBe(64);
    expect(getCategoryEnvironment("Mojito").preset).toBe("mojito");
    expect(getCategoryEnvironment("Unknown").preset).toBe("roast");
  });

  it("handles invalid category values gracefully and normalizes Arabic search", () => {
    expect(resolveValidCategory("Waffle", products)).toBe("Waffle");
    expect(resolveValidCategory("NoSuchCategory", products)).toBe("");
    expect(filterCatalog(products, { category: "NoSuchCategory" })).toHaveLength(64);

    expect(normalizeSearchText("أمريكانو")).toBe("امريكانو");
    expect(normalizeSearchText("شوكولاتة")).toBe("شوكولاته");
    expect(filterCatalog(products, { query: "سبانيش" })).toHaveLength(1);
    expect(filterCatalog(products, { query: "لوتس" }).length).toBeGreaterThanOrEqual(2);
    expect(filterCatalog(products, { query: "امريكانو" }).length).toBeGreaterThanOrEqual(1);
    expect(filterCatalog(products, { query: "zzzz-no-match" })).toHaveLength(0);
  });

  it("sorts low-to-high and high-to-low accurately and builds canonical URLs", () => {
    const low = filterCatalog(products, { sort: "low" });
    const high = filterCatalog(products, { sort: "high" });
    expect(low[0].price).toBe(1500);
    expect(high[0].price).toBe(15000);

    expect(buildMenuUrl("en", { view: "immersive", category: "Waffle" })).toBe(
      "/en/menu?category=Waffle",
    );
    expect(buildMenuUrl("ar", { view: "immersive", product: "aiwa-062" })).toBe(
      "/ar/menu?product=aiwa-062",
    );
    expect(buildMenuUrl("en", { view: "quick", category: "Mojito", search: true })).toBe(
      "/en/menu?view=quick&category=Mojito&search=1",
    );
    expect(buildMenuUrl("en", { view: "classic" })).toBe("/en/menu?view=classic");
  });

  it("switches camera modes and cancels obsolete transitions cleanly", () => {
    const ctrl = new ShowroomCameraController("#ffbd56");
    expect(ctrl.mode).toBe("gallery");
    ctrl.triggerTransition("categoryTransition", () => {}, 0.4);
    expect(ctrl.mode).toBe("categoryTransition");
    expect(ctrl.state.categoryPulse).toBeGreaterThan(0);
    ctrl.triggerTransition("navigating", () => {}, 0.4);
    expect(ctrl.mode).toBe("navigating");
    ctrl.cancel();
    ctrl.setMode("gallery");
    expect(ctrl.mode).toBe("gallery");
    ctrl.dispose();
  });

  it("interleaves all 64 products across contrasting categories deterministically", () => {
    const mixed = interleaveCatalog(products);
    expect(mixed).toHaveLength(64);
    expect(new Set(mixed.map((p) => p.id)).size).toBe(64);
    expect(interleaveCatalog(products).map((p) => p.id)).toEqual(
      mixed.map((p) => p.id),
    );
    const first8Cats = new Set(mixed.slice(0, 8).map((p) => p.category.en));
    expect(first8Cats.size).toBeGreaterThanOrEqual(7);
    for (let i = 1; i < 8; i++) {
      expect(mixed[i].category.en).not.toBe(mixed[i - 1].category.en);
    }
  });
});
