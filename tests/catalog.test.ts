import { describe, it, expect } from "vitest";
import { products } from "../src/data/catalog";
describe("canonical reference catalog", () => {
  it("preserves 64 bilingual records and 11 categories", () => {
    expect(products).toHaveLength(64);
    expect(new Set(products.map((p) => p.category.en)).size).toBe(11);
    expect(products.every((p) => p.name.ar && Number.isInteger(p.price))).toBe(
      true,
    );
  });
  it("preserves the reference 173 EGP combination", () => {
    expect(
      products.find((p) => p.name.en === "Spanish Latte")!.price +
        products.find((p) => p.name.en === "Double Chocolate")!.price,
    ).toBe(17300);
  });
  it("preserves espresso variants", () => {
    expect(products[0].variants.map((v) => v.price)).toEqual([4800, 6800]);
  });
});
