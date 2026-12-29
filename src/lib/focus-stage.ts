import type { Visual } from "../data/product-visuals";

export const FOCUS_MIN_FACTOR = 0.62;
export const FOCUS_MAX_FACTOR = 1.48;
export const FOCUS_ZOOM_STEP = 0.84;

export interface FocusBounds {
  min: number;
  max: number;
  initial: number;
}

/**
 * Returns safe bounded orbit zoom distances derived from a product's base
 * camera distance so Focus Mode never clips geometry or zooms out too far.
 */
export function getFocusBounds(baseDistance: number): FocusBounds {
  const safeBase = Math.max(4.5, Math.min(12, baseDistance));
  return {
    min: Number((safeBase * FOCUS_MIN_FACTOR).toFixed(3)),
    max: Number((safeBase * FOCUS_MAX_FACTOR).toFixed(3)),
    initial: Number((safeBase * 0.92).toFixed(3)),
  };
}

export function clampFocusDistance(
  distance: number,
  baseDistance: number,
): number {
  const { min, max } = getFocusBounds(baseDistance);
  if (!Number.isFinite(distance)) return getFocusBounds(baseDistance).initial;
  return Math.max(min, Math.min(max, distance));
}

export function stepFocusDistance(
  current: number,
  direction: "in" | "out",
  baseDistance: number,
): number {
  const factor = direction === "in" ? FOCUS_ZOOM_STEP : 1 / FOCUS_ZOOM_STEP;
  return clampFocusDistance(current * factor, baseDistance);
}

/**
 * Adapts a dual hot/cold batch-1 visual to the chilled glass study when the
 * user chooses the "cold" option (e.g., Spanish Latte Cold), keeping all other
 * product visuals intact.
 */
export function resolveFocusVisual(visual: Visual, option?: string): Visual {
  if (option === "cold" && visual.batch === 1) {
    return {
      ...visual,
      batch: 2,
      family: "shake" as Visual["family"],
      animation: "froth" as Visual["animation"],
      preset: "cool",
      models: ["/product/shake.glb", "/product/film-pour.glb"],
    };
  }
  return visual;
}
