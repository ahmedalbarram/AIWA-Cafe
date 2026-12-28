import { describe, expect, it } from "vitest";
import { shouldShowMoodWheelFab } from "../src/data/mood-wheel";
import { hasWebGL2, resetWebGL2CacheForTests } from "../src/lib/webgl";
import { useDemoOrder } from "../src/stores/demo-order";

describe("Stage 8 regressions", () => {
  it("hides the floating Mood Wheel FAB only on cart/checkout/order-confirmation", () => {
    for (const locale of ["en", "ar"]) {
      expect(shouldShowMoodWheelFab(`/${locale}`)).toBe(true);
      expect(shouldShowMoodWheelFab(`/${locale}/menu`)).toBe(true);
      expect(shouldShowMoodWheelFab(`/${locale}/mood`)).toBe(true);
      expect(shouldShowMoodWheelFab(`/${locale}/builder`)).toBe(true);
      expect(shouldShowMoodWheelFab(`/${locale}/gifts`)).toBe(true);
      expect(shouldShowMoodWheelFab(`/${locale}/about`)).toBe(true);
      expect(shouldShowMoodWheelFab(`/${locale}/branches`)).toBe(true);
      expect(shouldShowMoodWheelFab(`/${locale}/experience`)).toBe(true);

      expect(shouldShowMoodWheelFab(`/${locale}/cart`)).toBe(false);
      expect(shouldShowMoodWheelFab(`/${locale}/cart/`)).toBe(false);
      expect(shouldShowMoodWheelFab(`/${locale}/checkout`)).toBe(false);
      expect(shouldShowMoodWheelFab(`/${locale}/order-confirmation`)).toBe(
        false,
      );
    }
  });

  it("safely reports hasWebGL2() === false in non-browser SSR environments", () => {
    resetWebGL2CacheForTests();
    expect(hasWebGL2()).toBe(false);
  });

  it("tracks clearedRef cleanly on in-memory demo order lifecycle", () => {
    useDemoOrder.getState().clearLastOrder();
    expect(useDemoOrder.getState().lastOrder).toBeNull();
    expect(useDemoOrder.getState().clearedRef).toBeNull();

    useDemoOrder.getState().setLastOrder({
      reference: "DEMO-AIWA-4242",
      createdAt: "2026-12-28T00:00:00.000Z",
      branchId: "stanley",
      pickupSlot: "asap",
      paymentMethod: "counter",
      customerName: "Demo Guest",
      customerPhone: "01000000000",
      notes: "",
      lines: [],
      subtotalPiastres: 14600,
    });
    expect(useDemoOrder.getState().clearedRef).toBeNull();

    useDemoOrder.getState().markBagCleared("DEMO-AIWA-4242");
    expect(useDemoOrder.getState().clearedRef).toBe("DEMO-AIWA-4242");

    useDemoOrder.getState().clearLastOrder();
    expect(useDemoOrder.getState().clearedRef).toBeNull();
  });
});
