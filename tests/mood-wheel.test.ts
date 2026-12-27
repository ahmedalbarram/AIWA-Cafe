import { describe, expect, it } from "vitest";
import { lookup } from "../src/components/home-bag";
import {
  MOOD_WHEEL_SLICES,
  computeLandingRotation,
} from "../src/data/mood-wheel";

describe("MOOD_WHEEL_SLICES", () => {
  it("resolves every slice line in the catalog and matches exact piastre totals", () => {
    expect(MOOD_WHEEL_SLICES).toHaveLength(8);
    for (const slice of MOOD_WHEEL_SLICES) {
      let sum = 0;
      for (const line of slice.lines) {
        const resolved = lookup({
          id: line.id,
          option: line.option,
          addons: line.addons ? [...line.addons] : [],
        });
        expect(resolved, `Slice ${slice.id} line ${line.id} must resolve`).toBeDefined();
        sum += resolved!.unitPrice;
      }
      expect(sum, `Slice ${slice.id} totalPiastres`).toBe(slice.totalPiastres);
    }
  });

  it("marks only official AIWA Bundles as bundles with positive savings", () => {
    for (const slice of MOOD_WHEEL_SLICES) {
      if (slice.isOfficialBundle) {
        expect(slice.lines).toHaveLength(1);
        const resolved = lookup({
          id: slice.lines[0].id,
          option: slice.lines[0].option,
        });
        expect(resolved?.item.category.en).toBe("AIWA Bundles");
        expect(slice.savingsPiastres ?? 0).toBeGreaterThan(0);
      } else {
        expect(slice.savingsPiastres).toBeUndefined();
      }
    }
  });
});

describe("computeLandingRotation", () => {
  it("always lands every wedge dead-center under the 12 o'clock pointer", () => {
    const count = MOOD_WHEEL_SLICES.length;
    const step = 360 / count;
    let angle = 0;

    for (const idx of [0, 3, 7, 2, 5, 1, 6, 4, 0]) {
      angle = computeLandingRotation(angle, idx, count, 5);
      const centerAngle = idx * step + step / 2;
      const pointerPosition = (((centerAngle + angle) % 360) + 360) % 360;
      expect(pointerPosition).toBeCloseTo(0, 6);
    }
  });

  it("always rotates forward by at least extraTurns full revolutions", () => {
    const start = 142.5;
    const next = computeLandingRotation(start, 2, 8, 5);
    expect(next - start).toBeGreaterThanOrEqual(5 * 360);
  });
});
