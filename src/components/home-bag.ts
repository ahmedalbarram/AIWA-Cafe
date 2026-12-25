import { create } from "zustand";
import { persist } from "zustand/middleware";
import { products } from "../data/catalog";

export type BundleAddonId =
  | "extra-shot"
  | "extra-flavor:caramel"
  | "extra-flavor:hazelnut"
  | "extra-flavor:vanilla";

export interface AddonDef {
  id: BundleAddonId;
  group: "shot" | "flavor";
  price: number; // integer piastres
  en: string;
  ar: string;
  flavorEn?: string;
  flavorAr?: string;
}

// Supported reference bundle modifiers from Master Prompt Section 3:
// extra espresso shot +25 EGP; extra flavor +25 EGP (NearbyGPT examples: caramel, hazelnut, vanilla).
export const BUNDLE_ADDONS: readonly AddonDef[] = [
  {
    id: "extra-shot",
    group: "shot",
    price: 2500,
    en: "Extra espresso shot",
    ar: "شوت إسبريسو إضافي",
  },
  {
    id: "extra-flavor:caramel",
    group: "flavor",
    price: 2500,
    en: "Extra flavor: Caramel",
    ar: "نكهة إضافية: كراميل",
    flavorEn: "Caramel",
    flavorAr: "كراميل",
  },
  {
    id: "extra-flavor:hazelnut",
    group: "flavor",
    price: 2500,
    en: "Extra flavor: Hazelnut",
    ar: "نكهة إضافية: بندق",
    flavorEn: "Hazelnut",
    flavorAr: "بندق",
  },
  {
    id: "extra-flavor:vanilla",
    group: "flavor",
    price: 2500,
    en: "Extra flavor: Vanilla",
    ar: "نكهة إضافية: فانيليا",
    flavorEn: "Vanilla",
    flavorAr: "فانيليا",
  },
] as const;

export const ALLOWED_ADDON_IDS = new Set<string>(
  BUNDLE_ADDONS.map((a) => a.id),
);

export type CartLine = {
  id: string;
  option: string;
  addons: string[];
  qty: number;
};

export type CartLineInput = {
  id: string;
  option: string;
  addons?: string[];
  qty: number;
};

export function normalizeAddons(raw?: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  let hasFlavor = false;
  for (const entry of raw) {
    if (typeof entry !== "string" || !ALLOWED_ADDON_IDS.has(entry)) continue;
    const isFlavor = entry.startsWith("extra-flavor:");
    if (isFlavor) {
      if (hasFlavor) continue; // max 1 flavor addon per line
      hasFlavor = true;
    }
    seen.add(entry);
  }
  return [...seen].sort();
}

export function lineKey(line: {
  id: string;
  option: string;
  addons?: string[];
}): string {
  const addons = normalizeAddons(line.addons);
  return `${line.id}|${line.option}|${addons.join(",")}`;
}

export function isBundleItem(item: (typeof products)[number]): boolean {
  return item.category.en === "AIWA Bundles";
}

export function lookup(line: {
  id: string;
  option: string;
  addons?: string[];
}) {
  const item = products.find((p) => p.id === line.id);
  if (!item) return undefined;

  const variant = item.variants.find((v) => v.id === line.option);
  if (item.variants.length ? !variant : line.option !== "") return undefined;

  const rawAddons = Array.isArray(line.addons) ? line.addons : [];
  if (rawAddons.length > 0 && !isBundleItem(item)) return undefined;

  const validAddons: AddonDef[] = [];
  let hasFlavor = false;
  const seen = new Set<string>();
  for (const id of rawAddons) {
    if (typeof id !== "string" || seen.has(id)) return undefined;
    const def = BUNDLE_ADDONS.find((a) => a.id === id);
    if (!def) return undefined;
    if (def.group === "flavor") {
      if (hasFlavor) return undefined;
      hasFlavor = true;
    }
    seen.add(id);
    validAddons.push(def);
  }

  validAddons.sort((a, b) => a.id.localeCompare(b.id));
  const addonsTotal = validAddons.reduce((sum, a) => sum + a.price, 0);
  const unitPrice = (variant?.price ?? item.price) + addonsTotal;

  return {
    item,
    variant,
    addons: validAddons,
    unitPrice,
    // Keep `price` alias for backwards compatibility
    price: unitPrice,
  };
}

function isValidLine(raw: unknown): raw is CartLine {
  if (!raw || typeof raw !== "object") return false;
  const l = raw as Record<string, unknown>;
  if (typeof l.id !== "string" || typeof l.option !== "string") return false;
  if (typeof l.qty !== "number" || !Number.isInteger(l.qty)) return false;
  if (l.qty < 1 || l.qty > 99) return false;
  if (l.addons !== undefined && !Array.isArray(l.addons)) return false;
  const addons = l.addons === undefined ? [] : (l.addons as unknown[]);
  if (addons.some((a) => typeof a !== "string")) return false;
  return Boolean(
    lookup({
      id: l.id,
      option: l.option,
      addons: addons as string[],
    }),
  );
}

export function sanitizeLines(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, CartLine>();
  for (const entry of raw) {
    if (!isValidLine(entry)) continue;
    const addons = normalizeAddons(entry.addons);
    const key = lineKey({ id: entry.id, option: entry.option, addons });
    const prev = merged.get(key);
    if (prev) {
      merged.set(key, {
        ...prev,
        qty: Math.min(99, prev.qty + entry.qty),
      });
    } else {
      merged.set(key, {
        id: entry.id,
        option: entry.option,
        addons,
        qty: entry.qty,
      });
    }
  }
  return [...merged.values()];
}

type BagState = {
  lines: CartLine[];
  set: (line: CartLineInput) => void;
  add: (line: CartLineInput) => { added: number; capped: boolean };
  updateQty: (key: string, qty: number) => void;
  replaceLine: (oldKey: string, nextLine: CartLineInput) => void;
  remove: (key: string) => void;
  clear: () => void;
};

export const useBag = create<BagState>()(
  persist(
    (set) => ({
      lines: [],
      set: (input) =>
        set((state) => {
          const addons = normalizeAddons(input.addons);
          const candidate: CartLine = {
            id: input.id,
            option: input.option,
            addons,
            qty: input.qty,
          };
          const key = lineKey(candidate);
          const rest = state.lines.filter((l) => lineKey(l) !== key);
          if (isValidLine(candidate)) {
            rest.push(candidate);
          }
          return { lines: rest };
        }),
      add: (input) => {
        let result = { added: 0, capped: false };
        set((state) => {
          const addons = normalizeAddons(input.addons);
          const key = lineKey({ id: input.id, option: input.option, addons });
          const existing = state.lines.find((l) => lineKey(l) === key);
          const desired = (existing?.qty ?? 0) + input.qty;
          if (desired > 99) {
            result = { added: Math.max(0, 99 - (existing?.qty ?? 0)), capped: true };
            if (!existing) {
              const candidate: CartLine = {
                id: input.id,
                option: input.option,
                addons,
                qty: 99,
              };
              if (!isValidLine(candidate)) return state;
              return { lines: [...state.lines, candidate] };
            }
            return {
              lines: state.lines.map((l) =>
                lineKey(l) === key ? { ...l, qty: 99 } : l,
              ),
            };
          }
          const candidate: CartLine = {
            id: input.id,
            option: input.option,
            addons,
            qty: desired,
          };
          if (!isValidLine(candidate)) return state;
          result = { added: input.qty, capped: false };
          const rest = state.lines.filter((l) => lineKey(l) !== key);
          return { lines: [...rest, candidate] };
        });
        return result;
      },
      updateQty: (key, qty) =>
        set((state) => {
          if (!Number.isInteger(qty) || qty < 1) {
            return { lines: state.lines.filter((l) => lineKey(l) !== key) };
          }
          const clamped = Math.min(99, qty);
          return {
            lines: state.lines.map((l) =>
              lineKey(l) === key ? { ...l, qty: clamped } : l,
            ),
          };
        }),
      replaceLine: (oldKey, input) =>
        set((state) => {
          const addons = normalizeAddons(input.addons);
          const candidate: CartLine = {
            id: input.id,
            option: input.option,
            addons,
            qty: Math.min(99, Math.max(1, input.qty)),
          };
          if (!isValidLine(candidate)) return state;
          const nextKey = lineKey(candidate);
          const next: CartLine[] = [];
          let placed = false;

          for (const l of state.lines) {
            const lk = lineKey(l);
            if (lk === oldKey) {
              // If the new key matches a different existing line, merge there instead
              if (nextKey !== oldKey && state.lines.some((x) => lineKey(x) === nextKey)) {
                continue;
              }
              next.push(candidate);
              placed = true;
            } else if (lk === nextKey && nextKey !== oldKey) {
              next.push({
                ...l,
                qty: Math.min(99, l.qty + candidate.qty),
              });
              placed = true;
            } else {
              next.push(l);
            }
          }

          if (!placed) next.push(candidate);
          return { lines: next };
        }),
      remove: (key) =>
        set((state) => ({
          lines: state.lines.filter((l) => lineKey(l) !== key),
        })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "aiwa-bag",
      version: 2,
      skipHydration: true,
      partialize: (state) => ({ lines: state.lines }),
      migrate: (persistedState: unknown) => {
        const raw = (persistedState as { lines?: unknown } | null)?.lines;
        return { lines: sanitizeLines(raw) };
      },
      merge: (saved, current) => {
        const raw = (saved as Partial<BagState> | null)?.lines;
        return {
          ...current,
          lines: sanitizeLines(raw),
        };
      },
    },
  ),
);
