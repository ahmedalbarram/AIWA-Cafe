import { describe, it, expect } from "vitest";
import {
  BUILDER_BASES,
  BUILDER_COOKIES,
  resolveBuilderOrder,
} from "../src/data/builder-copy";
import { lookup } from "../src/components/home-bag";
import {
  ALEX_LANDMARKS,
  haversineKm,
  rankBranches,
} from "../src/lib/branch-distance";

describe("3D Cup Builder order resolver", () => {
  it("resolves every base x cookie combination cleanly via bag lookup()", () => {
    let checked = 0;
    for (const base of BUILDER_BASES) {
      for (const ck of BUILDER_COOKIES) {
        const res = resolveBuilderOrder({
          style: base.style,
          baseId: base.id,
          espressoOption: "double",
          cookieId: ck.id,
          sleeve: "kraft",
          extraShot: false,
          extraFlavor: "",
        });
        expect(res.lines.length).toBeGreaterThan(0);
        expect(res.totalPrice).toBeGreaterThan(0);
        let sum = 0;
        for (const line of res.lines) {
          const found = lookup({
            id: line.id,
            option: line.option,
            addons: line.addons,
          });
          expect(found, `Invalid builder line: ${base.style}/${base.id}/${ck.id}`).toBeDefined();
          expect(found!.unitPrice).toBe(line.price);
          sum += found!.unitPrice;
        }
        expect(sum).toBe(res.totalPrice);
        checked += 1;
      }
    }
    expect(checked).toBe(BUILDER_BASES.length * BUILDER_COOKIES.length);
  });

  it("unlocks official AIWA Bundle + +25 EGP extras on Flat White + Chocolate", () => {
    const res = resolveBuilderOrder({
      style: "hot",
      baseId: "aiwa-008",
      espressoOption: "double",
      cookieId: "aiwa-040",
      sleeve: "gold",
      extraShot: true,
      extraFlavor: "caramel",
    });
    expect(res.isOfficialBundle).toBe(true);
    expect(res.lines).toHaveLength(1);
    expect(res.lines[0].id).toBe("aiwa-060");
    expect(res.totalPrice).toBe(12900 + 2500 + 2500);
    expect(res.bundleSavings).toBe(2200); // (88 + 63) - 129 = 22 EGP
  });

  it("supports Single and Double Espresso options accurately", () => {
    const single = resolveBuilderOrder({
      style: "hot",
      baseId: "aiwa-001",
      espressoOption: "single",
      cookieId: "none",
      sleeve: "espresso",
      extraShot: true, // ignored on non-bundle
      extraFlavor: "vanilla",
    });
    expect(single.isOfficialBundle).toBe(false);
    expect(single.lines[0].option).toBe("single");
    expect(single.lines[0].addons).toEqual([]);
    expect(single.totalPrice).toBe(4800);
  });
});

describe("branch distance calculator", () => {
  it("ranks Stanley nearest from Stanley Bridge and Sidi Gaber nearest from Station", () => {
    const stanleyBridge = ALEX_LANDMARKS.find((l) => l.id === "stanley-bridge")!;
    const sidiStation = ALEX_LANDMARKS.find((l) => l.id === "sidi-gaber-station")!;

    const fromStanley = rankBranches(stanleyBridge.lat, stanleyBridge.lng);
    expect(fromStanley[0].id).toBe("stanley");
    expect(fromStanley[0].isNearest).toBe(true);
    expect(fromStanley[0].distanceKm).toBeLessThan(1);

    const fromSidi = rankBranches(sidiStation.lat, sidiStation.lng);
    expect(fromSidi[0].id).toBe("sidi-gaber");
    expect(fromSidi[0].isNearest).toBe(true);
    expect(fromSidi[0].distanceKm).toBeLessThan(0.5);
  });

  it("returns 0 km for identical points", () => {
    expect(haversineKm({ lat: 31.23, lng: 29.95 }, { lat: 31.23, lng: 29.95 })).toBe(0);
  });
});
