import { describe, it, expect } from "vitest";
import {
  matchMoodPairing,
  type DrinkStyleId,
  type MoodId,
  type TreatId,
} from "../src/data/mood-copy";
import { lookup } from "../src/components/home-bag";

const MOODS: MoodId[] = ["focus", "chill", "hangout", "commute"];
const DRINKS: DrinkStyleId[] = ["hot", "iced", "fresh"];
const TREATS: TreatId[] = [
  "chocolate",
  "nutella",
  "red-velvet",
  "lotus",
  "croissant",
];

describe("mood 3D pairing engine", () => {
  it("resolves all 60 mood x drink x treat combinations to valid catalog items", () => {
    let checked = 0;
    for (const mood of MOODS) {
      for (const drink of DRINKS) {
        for (const treat of TREATS) {
          const result = matchMoodPairing(mood, drink, treat);
          expect(result.lines.length).toBeGreaterThan(0);
          expect(Number.isInteger(result.totalPrice)).toBe(true);
          expect(result.totalPrice).toBeGreaterThan(0);

          let sum = 0;
          for (const line of result.lines) {
            const found = lookup({
              id: line.id,
              option: line.option,
              addons: [],
            });
            expect(found, `Invalid line for ${result.key}: ${line.id}`).toBeDefined();
            expect(found!.unitPrice).toBe(line.price);
            sum += found!.unitPrice;
          }
          expect(sum).toBe(result.totalPrice);
          checked += 1;
        }
      }
    }
    expect(checked).toBe(60);
  });

  it("unlocks official AIWA Bundles for Hot Coffee + Cookie pairings", () => {
    for (const mood of MOODS) {
      for (const treat of ["chocolate", "nutella", "red-velvet", "lotus"] as TreatId[]) {
        const result = matchMoodPairing(mood, "hot", treat);
        expect(result.isOfficialBundle).toBe(true);
        expect(result.lines).toHaveLength(1);
        expect(result.lines[0].category.en).toBe("AIWA Bundles");
        if (result.bundleSavings !== undefined) {
          expect(result.bundleSavings).toBeGreaterThan(0);
        }
      }
    }
  });

  it("pairs non-bundle items accurately (e.g. iced focus + lotus = Spanish Latte Cold + Lotus)", () => {
    const res = matchMoodPairing("focus", "iced", "lotus");
    expect(res.isOfficialBundle).toBe(false);
    expect(res.lines).toHaveLength(2);
    expect(res.lines[0].id).toBe("aiwa-012");
    expect(res.lines[0].option).toBe("cold");
    expect(res.lines[1].id).toBe("aiwa-043");
    expect(res.totalPrice).toBe(18300);
  });
});
