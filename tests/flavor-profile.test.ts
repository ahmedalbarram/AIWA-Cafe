import { describe, it, expect } from "vitest";
import { products } from "../src/data/catalog";
import {
  getCompareCandidates,
  getFlavorProfile,
} from "../src/lib/flavor-profile";

describe("flavor radar profile engine", () => {
  it("computes valid 0..100 integer scores for all 64 canonical products", () => {
    expect(products).toHaveLength(64);
    for (const p of products) {
      const f = getFlavorProfile(p);
      for (const val of [f.roast, f.sweetness, f.chill, f.richness]) {
        expect(Number.isInteger(val)).toBe(true);
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThanOrEqual(100);
      }
    }
  });

  it("shifts Spanish Latte chill score dynamically between hot and cold", () => {
    const spanish = products.find((p) => p.id === "aiwa-012")!;
    const hot = getFlavorProfile(spanish, { option: "hot" });
    const cold = getFlavorProfile(spanish, { option: "cold" });
    expect(cold.chill).toBeGreaterThan(hot.chill);
  });

  it("boosts roast/sweetness on bundle extras and excludes self from compare list", () => {
    const bundle = products.find((p) => p.id === "aiwa-060")!;
    const base = getFlavorProfile(bundle);
    const boosted = getFlavorProfile(bundle, { hasShot: true, hasFlavor: true });
    expect(boosted.roast).toBeGreaterThanOrEqual(base.roast);
    expect(boosted.sweetness).toBeGreaterThan(base.sweetness);

    const peers = getCompareCandidates(bundle);
    expect(peers.length).toBeGreaterThan(3);
    expect(peers.some((p) => p.id === bundle.id)).toBe(false);
  });
});
