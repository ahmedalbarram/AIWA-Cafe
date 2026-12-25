import { describe, it, expect, beforeEach } from "vitest";
import {
  lineKey,
  lookup,
  sanitizeLines,
  useBag,
} from "../src/components/home-bag";
import { products } from "../src/data/catalog";

describe("bag store, variants & bundle modifiers", () => {
  beforeEach(() => {
    useBag.getState().clear();
  });

  it("calculates Spanish Latte (110) + Double Chocolate Cookie (63) = 173 EGP", () => {
    const spanish = products.find((p) => p.name.en === "Spanish Latte")!;
    const cookie = products.find((p) => p.name.en === "Double Chocolate")!;

    const l1 = lookup({ id: spanish.id, option: spanish.variants[1].id, addons: [] });
    const l2 = lookup({ id: cookie.id, option: "", addons: [] });

    expect(l1).toBeDefined();
    expect(l2).toBeDefined();
    expect(l1!.unitPrice).toBe(11000);
    expect(l2!.unitPrice).toBe(6300);
    expect(l1!.unitPrice + l2!.unitPrice).toBe(17300);
  });

  it("calculates Espresso Single (48) & Double (68) variants accurately", () => {
    const esp = products[0];
    expect(lookup({ id: esp.id, option: "single" })?.unitPrice).toBe(4800);
    expect(lookup({ id: esp.id, option: "double" })?.unitPrice).toBe(6800);
    expect(lookup({ id: esp.id, option: "" })).toBeUndefined();
  });

  it("applies +25 EGP extra shot and +25 EGP extra flavor ONLY on bundles", () => {
    const bundle = products.find((p) => p.category.en === "AIWA Bundles")!;
    const regular = products.find((p) => p.name.en === "Flat White")!;

    const bBase = lookup({ id: bundle.id, option: "", addons: [] });
    const bShot = lookup({ id: bundle.id, option: "", addons: ["extra-shot"] });
    const bBoth = lookup({
      id: bundle.id,
      option: "",
      addons: ["extra-shot", "extra-flavor:caramel"],
    });

    expect(bShot!.unitPrice).toBe(bBase!.unitPrice + 2500);
    expect(bBoth!.unitPrice).toBe(bBase!.unitPrice + 5000);

    // Rejects addons on non-bundle products
    expect(
      lookup({ id: regular.id, option: "", addons: ["extra-shot"] }),
    ).toBeUndefined();

    // Rejects two flavors on the same bundle line
    expect(
      lookup({
        id: bundle.id,
        option: "",
        addons: ["extra-flavor:caramel", "extra-flavor:vanilla"],
      }),
    ).toBeUndefined();
  });

  it("sanitizes corrupted storage data and migrates v1 lines cleanly", () => {
    const bundle = products.find((p) => p.category.en === "AIWA Bundles")!;
    const clean = sanitizeLines([
      // Valid v1 line without addons property
      { id: "aiwa-008", option: "", qty: 2 },
      // Valid bundle with addons
      { id: bundle.id, option: "", addons: ["extra-shot"], qty: 1 },
      // Duplicate of aiwa-008 -> should merge to qty 3
      { id: "aiwa-008", option: "", addons: [], qty: 1 },
      // Invalid cases -> all dropped
      { id: "fake-999", option: "", qty: 1 },
      { id: "aiwa-001", option: "", qty: 1 }, // missing required variant
      { id: "aiwa-008", option: "", addons: ["extra-shot"], qty: 1 }, // addon on non-bundle
      { id: "aiwa-008", option: "", qty: 0 },
      { id: "aiwa-008", option: "", qty: 100 },
      { id: "aiwa-008", option: "", qty: 1.5 },
      null,
      "garbage",
    ]);

    expect(clean).toHaveLength(2);
    expect(clean[0]).toEqual({ id: "aiwa-008", option: "", addons: [], qty: 3 });
    expect(clean[1]).toEqual({
      id: bundle.id,
      option: "",
      addons: ["extra-shot"],
      qty: 1,
    });
  });

  it("supports add, updateQty, replaceLine (with merge), remove, and clear", () => {
    const bag = useBag.getState();

    // Add Espresso Single x1 and Double x2
    expect(bag.add({ id: "aiwa-001", option: "single", qty: 1 })).toEqual({
      added: 1,
      capped: false,
    });
    bag.add({ id: "aiwa-001", option: "double", qty: 2 });
    expect(useBag.getState().lines).toHaveLength(2);

    // Update qty
    const singleKey = lineKey({ id: "aiwa-001", option: "single" });
    bag.updateQty(singleKey, 4);
    expect(
      useBag.getState().lines.find((l) => lineKey(l) === singleKey)?.qty,
    ).toBe(4);

    // Replace single -> double (should merge 4 + 2 = 6!)
    bag.replaceLine(singleKey, { id: "aiwa-001", option: "double", qty: 4 });
    expect(useBag.getState().lines).toHaveLength(1);
    expect(useBag.getState().lines[0]).toEqual({
      id: "aiwa-001",
      option: "double",
      addons: [],
      qty: 6,
    });

    // Remove & clear
    bag.remove(lineKey(useBag.getState().lines[0]));
    expect(useBag.getState().lines).toHaveLength(0);

    bag.add({ id: "aiwa-008", option: "", qty: 2 });
    bag.clear();
    expect(useBag.getState().lines).toHaveLength(0);
  });
});
