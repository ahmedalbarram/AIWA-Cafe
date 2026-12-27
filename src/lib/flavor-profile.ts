import { products } from "../data/catalog";
import type { ProductRecord } from "../data/commerce-copy";

export interface FlavorProfile {
  roast: number; // 0..100 illustrative coffee intensity
  sweetness: number; // 0..100 illustrative sweetness
  chill: number; // 0..100 illustrative coldness / refreshment
  richness: number; // 0..100 illustrative body / creaminess
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function getFlavorProfile(
  product: ProductRecord,
  opts?: { option?: string; hasShot?: boolean; hasFlavor?: boolean },
): FlavorProfile {
  const id = product.id;
  const cat = product.category.en;
  const name = product.name.en.toLowerCase();
  const opt = (opts?.option ?? "").toLowerCase();

  let roast = 0;
  let sweetness = 40;
  let chill = 15;
  let richness = 45;

  if (cat === "Hot Coffee") {
    chill = name.includes("spanish") && opt === "cold" ? 92 : 12;
    if (name === "espresso") {
      roast = opt === "double" ? 98 : 92;
      sweetness = 8;
      richness = 78;
    } else if (name.includes("macchiato") && name.includes("espresso")) {
      roast = opt === "double" ? 94 : 88;
      sweetness = 18;
      richness = 70;
    } else if (name === "cortado") {
      roast = 84;
      sweetness = 26;
      richness = 68;
    } else if (name.includes("nutella")) {
      roast = 62;
      sweetness = 84;
      richness = 88;
    } else if (name === "americano") {
      roast = 90;
      sweetness = 10;
      richness = 40;
    } else if (name === "cappuccino") {
      roast = 74;
      sweetness = 34;
      richness = 72;
    } else if (name === "latte") {
      roast = 60;
      sweetness = 44;
      richness = 74;
    } else if (name === "flat white") {
      roast = 82;
      sweetness = 30;
      richness = 78;
    } else if (name === "mocha") {
      roast = 68;
      sweetness = 76;
      richness = 86;
    } else if (name.includes("hot chocolate")) {
      roast = 18;
      sweetness = 86;
      richness = 90;
    } else if (name.includes("caramel macchiato")) {
      roast = 64;
      sweetness = 84;
      richness = 80;
    } else if (name.includes("spanish")) {
      roast = 66;
      sweetness = 82;
      richness = 84;
    } else if (name.includes("turkish")) {
      roast = name.includes("double") ? 96 : 88;
      sweetness = 22;
      richness = 82;
    } else if (name.includes("french")) {
      roast = 68;
      sweetness = 38;
      richness = 66;
    } else if (name.includes("hazelnut")) {
      roast = 66;
      sweetness = 58;
      richness = 72;
    } else if (name.includes("milk tea")) {
      roast = 28;
      sweetness = 50;
      richness = 60;
    } else if (name.includes("tea")) {
      roast = 24;
      sweetness = 18;
      richness = 25;
    }
  } else if (cat === "Herbs") {
    roast = 0;
    chill = 10;
    sweetness = name.includes("sidar") ? 64 : name.includes("mix") ? 40 : 32;
    richness = name.includes("sidar") ? 48 : 26;
  } else if (cat === "AIWA Fresh") {
    roast = 0;
    chill = 96;
    sweetness = name.includes("lemon mint") || name === "lemon" ? 48 : 76;
    richness = name.includes("mango") || name.includes("guava") || name.includes("colada") ? 74 : 44;
  } else if (cat === "Mojito") {
    roast = 0;
    chill = 100;
    sweetness = name === "classic" ? 56 : 70;
    richness = 34;
  } else if (cat === "Other Cold Drinks") {
    if (name === "water") {
      roast = 0;
      sweetness = 0;
      chill = 92;
      richness = 8;
    } else if (name.includes("soda")) {
      roast = 0;
      sweetness = 62;
      chill = 98;
      richness = 20;
    } else if (name.includes("frappe")) {
      roast = 58;
      sweetness = name.includes("flavor") ? 88 : 76;
      chill = 96;
      richness = 86;
    } else if (name.includes("milkshake")) {
      roast = 0;
      sweetness = 90;
      chill = 92;
      richness = 92;
    } else {
      // Smoothie
      roast = 0;
      sweetness = 78;
      chill = 96;
      richness = 72;
    }
  } else if (cat === "Cookies & Desserts") {
    roast = name.includes("chocolate") ? 28 : 10;
    chill = 12;
    sweetness = name.includes("nutella") ? 94 : name.includes("oatmeal") ? 68 : 86;
    richness = name.includes("oatmeal") ? 74 : 92;
  } else if (cat === "Waffle") {
    roast = name.includes("chocolate") || name.includes("nutella") ? 20 : 8;
    chill = 14;
    sweetness = name.includes("four") ? 92 : 86;
    richness = 88;
  } else if (cat === "Extras") {
    roast = name.includes("molten") ? 30 : 5;
    chill = name.includes("ice cream") ? 100 : name.includes("cheese") ? 64 : 12;
    sweetness = name.includes("molten") ? 92 : 82;
    richness = name.includes("molten") ? 96 : 86;
  } else if (cat === "Light Bites") {
    roast = 0;
    chill = 14;
    sweetness = name.includes("butter") ? 34 : 16;
    richness = name.includes("chicken") || name.includes("turkey") ? 76 : 62;
  } else if (cat === "Croafel") {
    roast = 6;
    chill = 14;
    sweetness = name.includes("flavor") ? 86 : 68;
    richness = 82;
  } else if (cat === "AIWA Bundles") {
    // Balanced coffee + cookie pairing
    chill = 12;
    if (id === "aiwa-060") {
      roast = 82;
      sweetness = 76;
      richness = 88;
    } else if (id === "aiwa-061") {
      roast = 74;
      sweetness = 86;
      richness = 92;
    } else if (id === "aiwa-062") {
      roast = 62;
      sweetness = 82;
      richness = 86;
    } else if (id === "aiwa-063") {
      roast = 68;
      sweetness = 84;
      richness = 90;
    } else {
      roast = 88;
      sweetness = 62;
      richness = 74;
    }
  }

  if (opts?.hasShot) {
    roast += 14;
    richness += 6;
  }
  if (opts?.hasFlavor) {
    sweetness += 14;
    richness += 5;
  }

  return {
    roast: clamp(roast),
    sweetness: clamp(sweetness),
    chill: clamp(chill),
    richness: clamp(richness),
  };
}

export function getCompareCandidates(product: ProductRecord): ProductRecord[] {
  const sameCat = products.filter(
    (p) => p.category.en === product.category.en && p.id !== product.id,
  );
  const contrastIds = ["aiwa-012", "aiwa-008", "aiwa-001", "aiwa-030", "aiwa-040", "aiwa-043"];
  const contrast = contrastIds
    .map((id) => products.find((p) => p.id === id))
    .filter(
      (p): p is ProductRecord =>
        Boolean(p) &&
        p!.id !== product.id &&
        !sameCat.some((s) => s.id === p!.id),
    );
  return [...sameCat.slice(0, 6), ...contrast].slice(0, 10);
}
