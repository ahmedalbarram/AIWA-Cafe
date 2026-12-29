import type { Locale } from "@/data/catalog";
import type { ProductRecord } from "@/data/commerce-copy";

export type SortMode = "source" | "low" | "high";

export interface CategoryEnvironment {
  preset:
    | "roast"
    | "herbal"
    | "fresh"
    | "mojito"
    | "cool"
    | "cocoa"
    | "waffle"
    | "velvet"
    | "oven"
    | "croafel"
    | "pair";
  bg: string;
  glow: string;
  rim: string;
  thumb: string;
}

export const ALL_CATEGORY_THUMB = "/menu-3d/aiwa-060.webp";

/**
 * Distinct, brand-coherent lighting & backdrop presets for all 11 actual
 * catalog categories. Used by both the Showroom CSS atmosphere and the shared
 * R3F rim-light transition.
 */
export const CATEGORY_ENVIRONMENTS: Record<string, CategoryEnvironment> = {
  "Hot Coffee": {
    preset: "roast",
    bg: "#4a240e",
    glow: "#ffc97270",
    rim: "#ffbd56",
    thumb: "/menu-3d/aiwa-001.webp",
  },
  Herbs: {
    preset: "herbal",
    bg: "#344625",
    glow: "#c8e87860",
    rim: "#cce675",
    thumb: "/menu-3d/aiwa-020.webp",
  },
  "AIWA Fresh": {
    preset: "fresh",
    bg: "#3d2d12",
    glow: "#ffcb5868",
    rim: "#ffcf54",
    thumb: "/menu-3d/aiwa-022.webp",
  },
  Mojito: {
    preset: "mojito",
    bg: "#163d33",
    glow: "#6ff5b960",
    rim: "#78ffbe",
    thumb: "/menu-3d/aiwa-030.webp",
  },
  "Other Cold Drinks": {
    preset: "cool",
    bg: "#1c3844",
    glow: "#9be3ff62",
    rim: "#abeaff",
    thumb: "/menu-3d/aiwa-037.webp",
  },
  "Cookies & Desserts": {
    preset: "cocoa",
    bg: "#4e1e14",
    glow: "#ff9e6664",
    rim: "#ff9959",
    thumb: "/menu-3d/aiwa-042.webp",
  },
  Waffle: {
    preset: "waffle",
    bg: "#5a3210",
    glow: "#ffc35a68",
    rim: "#ffc566",
    thumb: "/menu-3d/aiwa-047.webp",
  },
  Extras: {
    preset: "velvet",
    bg: "#3c1a24",
    glow: "#ff9b8f5e",
    rim: "#ffab8a",
    thumb: "/menu-3d/aiwa-049.webp",
  },
  "Light Bites": {
    preset: "oven",
    bg: "#5e3819",
    glow: "#ffbe6b66",
    rim: "#ffbc6a",
    thumb: "/menu-3d/aiwa-052.webp",
  },
  Croafel: {
    preset: "croafel",
    bg: "#643a18",
    glow: "#ffd07a66",
    rim: "#ffc97e",
    thumb: "/menu-3d/aiwa-058.webp",
  },
  "AIWA Bundles": {
    preset: "pair",
    bg: "#4e2519",
    glow: "#ffc4406e",
    rim: "#ffc440",
    thumb: "/menu-3d/aiwa-062.webp",
  },
};

export function getCategoryEnvironment(
  category: string,
  fallbackPreset?: string,
): CategoryEnvironment {
  if (category && CATEGORY_ENVIRONMENTS[category]) {
    return CATEGORY_ENVIRONMENTS[category];
  }
  if (fallbackPreset) {
    const match = Object.values(CATEGORY_ENVIRONMENTS).find(
      (e) => e.preset === fallbackPreset,
    );
    if (match) return match;
  }
  return CATEGORY_ENVIRONMENTS["Hot Coffee"];
}

/**
 * Normalizes Arabic & Latin text for forgiving bilingual search matching
 * (matches أ/إ/آ → ا, ة → ه, ى → ي, trims & lowercases).
 */
export function normalizeSearchText(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\u064b-\u065f\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ");
}

export function resolveValidCategory(
  raw: string | null | undefined,
  catalog: ProductRecord[],
): string {
  if (!raw) return "";
  const cleaned = raw.trim();
  return catalog.some((p) => p.category.en === cleaned) ? cleaned : "";
}

export interface MenuFilterState {
  category?: string;
  query?: string;
  sort?: SortMode;
}

export function filterCatalog(
  catalog: ProductRecord[],
  { category = "", query = "", sort = "source" }: MenuFilterState,
): ProductRecord[] {
  const validCategory = resolveValidCategory(category, catalog);
  const q = normalizeSearchText(query);

  const matched = catalog.filter((p) => {
    if (validCategory && p.category.en !== validCategory) return false;
    if (!q) return true;
    const haystack = normalizeSearchText(
      `${p.name.en} ${p.name.ar} ${p.category.en} ${p.category.ar} ${p.id}`,
    );
    return haystack.includes(q);
  });

  if (sort === "low") return [...matched].sort((a, b) => a.price - b.price);
  if (sort === "high") return [...matched].sort((a, b) => b.price - a.price);
  return matched;
}

const DISCOVERY_CATEGORY_ORDER = [
  "Hot Coffee",
  "Cookies & Desserts",
  "AIWA Fresh",
  "Light Bites",
  "Mojito",
  "Waffle",
  "AIWA Bundles",
  "Other Cold Drinks",
  "Extras",
  "Croafel",
  "Herbs",
];

/**
 * Deterministic, SSR-safe interleaved discovery order so "All · 64" in the
 * Immersive 3D Showroom continuously mixes coffee, cookies, fresh juices,
 * sandwiches, mojitos, waffles, bundles, and more instead of grouping them.
 */
export function interleaveCatalog(items: ProductRecord[]): ProductRecord[] {
  if (items.length <= 2) return items;
  const buckets = new Map<string, ProductRecord[]>();
  for (const item of items) {
    const key = item.category.en;
    const list = buckets.get(key);
    if (list) list.push(item);
    else buckets.set(key, [item]);
  }
  const orderedKeys = [
    ...DISCOVERY_CATEGORY_ORDER.filter((k) => buckets.has(k)),
    ...[...buckets.keys()].filter((k) => !DISCOVERY_CATEGORY_ORDER.includes(k)),
  ];
  const scored: { key: number; catIdx: number; item: ProductRecord }[] = [];
  orderedKeys.forEach((cat, catIdx) => {
    const list = buckets.get(cat)!;
    const offset = (catIdx / orderedKeys.length) * 0.92;
    list.forEach((item, idx) => {
      // Spread each category evenly across [0, 1) with a staggered start.
      const frac = (idx + 0.08 + offset * 0.95) / list.length;
      scored.push({
        key: idx === 0 && catIdx < 8 ? catIdx * 0.004 : frac,
        catIdx,
        item,
      });
    });
  });
  scored.sort((a, b) => a.key - b.key || a.catIdx - b.catIdx);
  return scored.map((entry) => entry.item);
}

/**
 * Client-only Fisher-Yates shuffle that avoids matching adjacent categories
 * when possible, used when the user taps the Shuffle button on All · 64.
 */
export function shuffleCatalog(items: ProductRecord[]): ProductRecord[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  for (let i = 1; i < copy.length; i++) {
    if (copy[i].category.en === copy[i - 1].category.en) {
      const swapIdx = copy.findIndex(
        (cand, idx) => idx > i && cand.category.en !== copy[i - 1].category.en,
      );
      if (swapIdx > i) [copy[i], copy[swapIdx]] = [copy[swapIdx], copy[i]];
    }
  }
  return copy;
}

export function buildMenuUrl(
  locale: Locale,
  opts: {
    view?: "immersive" | "quick" | "classic";
    category?: string;
    product?: string;
    search?: boolean;
  } = {},
): string {
  const params = new URLSearchParams();
  if (opts.view === "quick") params.set("view", "quick");
  if (opts.view === "classic") params.set("view", "classic");
  if (opts.category) params.set("category", opts.category);
  if (opts.product && (!opts.view || opts.view === "immersive")) {
    params.set("product", opts.product);
  }
  if (opts.search && opts.view === "quick") params.set("search", "1");
  const qs = params.toString();
  return `/${locale}/menu${qs ? `?${qs}` : ""}`;
}
