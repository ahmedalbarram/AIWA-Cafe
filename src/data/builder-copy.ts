import { products, type Locale } from "./catalog";
import type { BundleAddonId } from "../components/home-bag";

export type CupStyleId = "hot" | "iced";
export type SleeveThemeId = "kraft" | "espresso" | "gold";
export type BuilderCookieId =
  | "none"
  | "aiwa-040"
  | "aiwa-042"
  | "aiwa-041"
  | "aiwa-043"
  | "aiwa-044";
export type ExtraFlavorChoice = "" | "caramel" | "hazelnut" | "vanilla";

export interface BuilderBaseDef {
  id: string;
  style: CupStyleId;
  option?: string;
  brewColor: string;
  milkColor: string;
  splashColor: string;
  roast: number; // 0-100 illustrative indicator
  sweetness: number; // 0-100 illustrative indicator
  chill: number; // 0-100 illustrative indicator
  tag: Record<Locale, string>;
}

export const BUILDER_BASES: readonly BuilderBaseDef[] = [
  // Hot bases
  {
    id: "aiwa-008", // Flat White
    style: "hot",
    brewColor: "#63381e",
    milkColor: "#f3e3cc",
    splashColor: "#7c4727",
    roast: 82,
    sweetness: 30,
    chill: 10,
    tag: { en: "Velvety", ar: "ناعم ومخملي" },
  },
  {
    id: "aiwa-006", // Cappuccino
    style: "hot",
    brewColor: "#6f4024",
    milkColor: "#f7ebda",
    splashColor: "#8a5230",
    roast: 74,
    sweetness: 35,
    chill: 10,
    tag: { en: "Foamy", ar: "فوم غني" },
  },
  {
    id: "aiwa-007", // Latte
    style: "hot",
    brewColor: "#8b5634",
    milkColor: "#f7ecdc",
    splashColor: "#9c643f",
    roast: 62,
    sweetness: 44,
    chill: 10,
    tag: { en: "Creamy", ar: "كريمي" },
  },
  {
    id: "aiwa-009", // Mocha
    style: "hot",
    brewColor: "#4b2615",
    milkColor: "#d9b796",
    splashColor: "#5e311c",
    roast: 70,
    sweetness: 74,
    chill: 10,
    tag: { en: "Chocolatey", ar: "شوكولاتة" },
  },
  {
    id: "aiwa-005", // Americano
    style: "hot",
    brewColor: "#2d170b",
    milkColor: "#4c2916",
    splashColor: "#3e2112",
    roast: 92,
    sweetness: 12,
    chill: 10,
    tag: { en: "Bold", ar: "قوي" },
  },
  {
    id: "aiwa-012", // Spanish Latte Hot
    style: "hot",
    option: "hot",
    brewColor: "#85522f",
    milkColor: "#fcebd0",
    splashColor: "#a86d42",
    roast: 66,
    sweetness: 84,
    chill: 10,
    tag: { en: "Signature", ar: "الأكثر طلبًا" },
  },
  {
    id: "aiwa-011", // Caramel Macchiato
    style: "hot",
    brewColor: "#9c5e25",
    milkColor: "#f7e7cc",
    splashColor: "#c98133",
    roast: 64,
    sweetness: 82,
    chill: 10,
    tag: { en: "Caramel", ar: "كراميل" },
  },
  {
    id: "aiwa-001", // Espresso (Single/Double)
    style: "hot",
    option: "double",
    brewColor: "#241108",
    milkColor: "#4d2a16",
    splashColor: "#391d0e",
    roast: 98,
    sweetness: 8,
    chill: 10,
    tag: { en: "Pure Shot", ar: "شوت صافي" },
  },
  // Iced bases
  {
    id: "aiwa-012", // Spanish Latte Cold
    style: "iced",
    option: "cold",
    brewColor: "#754626",
    milkColor: "#f8ebd6",
    splashColor: "#8d5733",
    roast: 66,
    sweetness: 84,
    chill: 92,
    tag: { en: "Iced Hit", ar: "أيقونة الصيف" },
  },
  {
    id: "aiwa-036", // Frappe Classic
    style: "iced",
    brewColor: "#7a4c2d",
    milkColor: "#eedbc2",
    splashColor: "#996441",
    roast: 60,
    sweetness: 76,
    chill: 96,
    tag: { en: "Blended", ar: "فرابيه" },
  },
  {
    id: "aiwa-037", // Frappe Flavors
    style: "iced",
    brewColor: "#9b5c26",
    milkColor: "#f3dfbe",
    splashColor: "#c27a34",
    roast: 56,
    sweetness: 88,
    chill: 96,
    tag: { en: "Flavored", ar: "نكهات" },
  },
  {
    id: "aiwa-030", // Mojito Classic
    style: "iced",
    brewColor: "#4da866",
    milkColor: "#d9f4d8",
    splashColor: "#63bf7c",
    roast: 0,
    sweetness: 58,
    chill: 100,
    tag: { en: "Mint Lime", ar: "نعناع وليمون" },
  },
  {
    id: "aiwa-031", // Mojito Pomegranate
    style: "iced",
    brewColor: "#a82442",
    milkColor: "#f6ced7",
    splashColor: "#c93657",
    roast: 0,
    sweetness: 68,
    chill: 100,
    tag: { en: "Ruby", ar: "رمان منعش" },
  },
  {
    id: "aiwa-033", // Mojito Cherry
    style: "iced",
    brewColor: "#8c1d34",
    milkColor: "#f3c7d1",
    splashColor: "#b82c49",
    roast: 0,
    sweetness: 72,
    chill: 100,
    tag: { en: "Cherry", ar: "كرز مثلج" },
  },
  {
    id: "aiwa-029", // Lemon Mint
    style: "iced",
    brewColor: "#75b84f",
    milkColor: "#e6f5cc",
    splashColor: "#92cf67",
    roast: 0,
    sweetness: 52,
    chill: 98,
    tag: { en: "Fresh", ar: "فريش" },
  },
] as const;

export const BUILDER_COOKIES: readonly {
  id: BuilderCookieId;
  cookieIndex: number;
  label: Record<Locale, string>;
  price: number;
}[] = [
  {
    id: "none",
    cookieIndex: -1,
    label: { en: "Cup only", ar: "الكوب لوحده" },
    price: 0,
  },
  {
    id: "aiwa-040",
    cookieIndex: 0,
    label: { en: "Double Chocolate", ar: "دبل شوكولاتة" },
    price: 6300,
  },
  {
    id: "aiwa-042",
    cookieIndex: 1,
    label: { en: "Nutella", ar: "نوتيلا" },
    price: 8600,
  },
  {
    id: "aiwa-041",
    cookieIndex: 2,
    label: { en: "Red Velvet", ar: "ريد فيلفت" },
    price: 6300,
  },
  {
    id: "aiwa-043",
    cookieIndex: 3,
    label: { en: "Lotus", ar: "لوتس" },
    price: 7300,
  },
  {
    id: "aiwa-044",
    cookieIndex: 4,
    label: { en: "Oatmeal & Walnuts", ar: "شوفان وجوز" },
    price: 7300,
  },
] as const;

const OFFICIAL_BUNDLE_PAIRS: Record<string, string> = {
  "aiwa-008|aiwa-040": "aiwa-060", // Flat White + Chocolate Cookie (129)
  "aiwa-006|aiwa-042": "aiwa-061", // Cappuccino + Nutella Cookie (120)
  "aiwa-007|aiwa-041": "aiwa-062", // Latte + Red Velvet Cookie (120)
  "aiwa-009|aiwa-043": "aiwa-063", // Mocha + Lotus Cookie (150)
  "aiwa-005|aiwa-044": "aiwa-064", // Americano + Oatmeal Cookie (110)
};

export interface BuilderSelection {
  style: CupStyleId;
  baseId: string;
  espressoOption: "single" | "double";
  cookieId: BuilderCookieId;
  sleeve: SleeveThemeId;
  extraShot: boolean;
  extraFlavor: ExtraFlavorChoice;
}

export interface ResolvedBuilderLine {
  id: string;
  option: string;
  addons: BundleAddonId[];
  name: Record<Locale, string>;
  price: number;
  image: string;
}

export interface ResolvedBuilderOrder {
  isOfficialBundle: boolean;
  bundleSavings: number;
  lines: ResolvedBuilderLine[];
  totalPrice: number;
  appliedAddons: BundleAddonId[];
}

function findProduct(id: string) {
  const found = products.find((p) => p.id === id);
  if (!found) throw new Error(`Missing catalog product: ${id}`);
  return found;
}

export function resolveBuilderOrder(sel: BuilderSelection): ResolvedBuilderOrder {
  const baseDef =
    BUILDER_BASES.find((b) => b.style === sel.style && b.id === sel.baseId) ??
    BUILDER_BASES.find((b) => b.style === sel.style)!;
  const baseProd = findProduct(baseDef.id);

  const bundleKey = `${baseDef.id}|${sel.cookieId}`;
  const bundleId = sel.style === "hot" ? OFFICIAL_BUNDLE_PAIRS[bundleKey] : undefined;

  if (bundleId && sel.cookieId !== "none") {
    const bundle = findProduct(bundleId);
    const cookieProd = findProduct(sel.cookieId);
    const addons: BundleAddonId[] = [];
    if (sel.extraShot) addons.push("extra-shot");
    if (sel.extraFlavor) addons.push(`extra-flavor:${sel.extraFlavor}`);
    const addonsCost = addons.length * 2500;
    const separateTotal = baseProd.price + cookieProd.price;
    const savings = Math.max(0, separateTotal - bundle.price);
    return {
      isOfficialBundle: true,
      bundleSavings: savings,
      appliedAddons: addons,
      lines: [
        {
          id: bundle.id,
          option: "",
          addons,
          name: bundle.name,
          price: bundle.price + addonsCost,
          image: `/menu-3d/${bundle.id}.webp`,
        },
      ],
      totalPrice: bundle.price + addonsCost,
    };
  }

  let option = baseDef.option ?? "";
  if (baseDef.id === "aiwa-001") {
    option = sel.espressoOption;
  } else if (baseDef.id === "aiwa-012") {
    option = sel.style === "iced" ? "cold" : "hot";
  }

  const variant = baseProd.variants.find((v) => v.id === option);
  const basePrice = variant ? variant.price : baseProd.price;

  const lines: ResolvedBuilderLine[] = [
    {
      id: baseProd.id,
      option,
      addons: [],
      name: {
        en: variant ? `${baseProd.name.en} (${variant.en})` : baseProd.name.en,
        ar: variant ? `${baseProd.name.ar} (${variant.ar})` : baseProd.name.ar,
      },
      price: basePrice,
      image: `/menu-3d/${baseProd.id}.webp`,
    },
  ];

  if (sel.cookieId !== "none") {
    const cookieProd = findProduct(sel.cookieId);
    lines.push({
      id: cookieProd.id,
      option: "",
      addons: [],
      name: {
        en: `${cookieProd.name.en} Cookie`,
        ar: `كوكيز ${cookieProd.name.ar}`,
      },
      price: cookieProd.price,
      image: `/menu-3d/${cookieProd.id}.webp`,
    });
  }

  return {
    isOfficialBundle: false,
    bundleSavings: 0,
    appliedAddons: [],
    lines,
    totalPrice: lines.reduce((sum, l) => sum + l.price, 0),
  };
}

export const builderCopy = {
  en: {
    eyebrow: "AIWA / 3D CUP STUDIO",
    title: "Build Your",
    titleEm: "Own Cup.",
    subtitle:
      "Customize your drink live in 3D — switch hot or iced vessels, choose from real catalog drinks, pair a signature cookie to unlock official AIWA Bundles, and add straight to your bag.",
    dragHint: "Drag to spin 360°",
    randomizeBtn: "Randomize Cup",
    resetBtn: "Reset",
    stepStyle: "01 · Vessel & Temperature",
    stepBase: "02 · Choose Your Base Drink",
    stepShot: "Espresso size",
    shotSingle: "Single · EGP 48",
    shotDouble: "Double · EGP 68",
    stepCookie: "03 · Cookie Companion (Optional)",
    cookieHint:
      "Tip: Pair Flat White + Chocolate, Cappuccino + Nutella, Latte + Red Velvet, Mocha + Lotus, or Americano + Oatmeal to unlock an official AIWA Bundle.",
    stepFinish: "04 · Studio Sleeve & Bundle Extras",
    sleeveLabel: "3D Sleeve preview (visual only)",
    sleeves: [
      { id: "kraft" as SleeveThemeId, label: "Kraft Classic", swatch: "#c09060" },
      { id: "espresso" as SleeveThemeId, label: "Midnight Espresso", swatch: "#231a15" },
      { id: "gold" as SleeveThemeId, label: "AIWA Gold", swatch: "#ffc400" },
    ],
    bundleExtrasTitle: "Official Bundle Additions (+25 EGP each)",
    bundleLockedNote:
      "Select one of the 5 official hot coffee + cookie bundle pairings above to enable reference +25 EGP extra shot & extra flavor additions.",
    extraShotLabel: "Extra espresso shot (+25 EGP)",
    extraFlavorLabel: "Extra flavor (+25 EGP)",
    flavors: [
      { id: "" as ExtraFlavorChoice, label: "No extra flavor" },
      { id: "caramel" as ExtraFlavorChoice, label: "Caramel" },
      { id: "hazelnut" as ExtraFlavorChoice, label: "Hazelnut" },
      { id: "vanilla" as ExtraFlavorChoice, label: "Vanilla" },
    ],
    styles: [
      { id: "hot" as CupStyleId, label: "Hot Cup", desc: "Corrugated kraft sleeve & warm aroma" },
      { id: "iced" as CupStyleId, label: "Iced Tumbler", desc: "Chilled glass, ice cubes & splash" },
    ],
    tasteHeading: "Illustrative Taste Profile",
    tasteNote: "Studio visual indicator only — not official nutrition specs",
    tasteRoast: "Roast",
    tasteSweet: "Sweetness",
    tasteChill: "Chill",
    bundleUnlocked: (savings: string) =>
      `Official AIWA Bundle unlocked · Save ${savings}`,
    totalLabel: "Reference total",
    addCta: "Add custom cup to bag",
    addedToast: (name: string) => `Added ${name} to your bag`,
    viewBag: "View bag",
    checkout: "Checkout",
    demoFootnote:
      "All prices use the 17 Oct 2026 Sidi Gaber reference catalog. Simulated demo bag only.",
  },
  ar: {
    eyebrow: "أيوة / استوديو تصميم الكوب 3D",
    title: "صمّم كوبك",
    titleEm: "بنفسك.",
    subtitle:
      "عدّل مشروبك لايف بالـ 3D — بدّل بين الكوب السخن والكوب المثلّج، اختار من المنيو الحقيقي، ضيف كوكيز عشان تفتح باقة أيوة الرسمية بالخصم، وضيفه للحقيبة بضغطة واحدة.",
    dragHint: "اسحب للتدوير 360°",
    randomizeBtn: "فاجئني بمشروب",
    resetBtn: "إعادة ضبط",
    stepStyle: "٠١ · نوع الكوب والحرارة",
    stepBase: "٠٢ · اختار المشروب الأساسي",
    stepShot: "مقاس الإسبريسو",
    shotSingle: "سنجل · ٤٨ ج.م.",
    shotDouble: "دبل · ٦٨ ج.م.",
    stepCookie: "٠٣ · ضيف كوكيز جنب الكوب (اختياري)",
    cookieHint:
      "تلميح: اختار فلات وايت + شوكولاتة، كابتشينو + نوتيلا، لاتيه + ريد فيلفت، موكا + لوتس، أو أمريكانو + شوفان عشان تفتح باقة أيوة الرسمية بالخصم تلقائيًا.",
    stepFinish: "٠٤ · لون الغلاف وإضافات الباقات",
    sleeveLabel: "معاينة لون الغلاف الـ 3D (بصري فقط)",
    sleeves: [
      { id: "kraft" as SleeveThemeId, label: "كرافت كلاسيك", swatch: "#c09060" },
      { id: "espresso" as SleeveThemeId, label: "إسبريسو غامق", swatch: "#231a15" },
      { id: "gold" as SleeveThemeId, label: "ذهبي أيوة", swatch: "#ffc400" },
    ],
    bundleExtrasTitle: "إضافات الباقات الرسمية (+٢٥ ج.م. لكل إضافة)",
    bundleLockedNote:
      "اختار واحدة من باقات القهوة السخنة + الكوكيز الرسمية فوق عشان تفعّل إضافات الشوت الإضافي والنكهة (+٢٥ ج.م.).",
    extraShotLabel: "شوت إسبريسو إضافي (+٢٥ ج.م.)",
    extraFlavorLabel: "نكهة إضافية (+٢٥ ج.م.)",
    flavors: [
      { id: "" as ExtraFlavorChoice, label: "بدون نكهة إضافية" },
      { id: "caramel" as ExtraFlavorChoice, label: "كراميل" },
      { id: "hazelnut" as ExtraFlavorChoice, label: "بندق" },
      { id: "vanilla" as ExtraFlavorChoice, label: "فانيليا" },
    ],
    styles: [
      { id: "hot" as CupStyleId, label: "كوب ساخن", desc: "غلاف كرافت مضلع ودفا الإسبريسو" },
      { id: "iced" as CupStyleId, label: "كوب مثلّج", desc: "كوب شفاف، مكعبات ثلج وانتعاش" },
    ],
    tasteHeading: "مؤشر الطعم التوضيحي",
    tasteNote: "مؤشر بصري للاستوديو فقط — مش مواصفة غذائية رسمية",
    tasteRoast: "التحميص",
    tasteSweet: "الحلاوة",
    tasteChill: "البرودة",
    bundleUnlocked: (savings: string) =>
      `اتفتحت باقة أيوة الرسمية · وفّرت ${savings}`,
    totalLabel: "الإجمالي المرجعي",
    addCta: "أضف كوبك للحقيبة",
    addedToast: (name: string) => `تمت إضافة ${name} للحقيبة`,
    viewBag: "عرض الحقيبة",
    checkout: "إتمام الطلب",
    demoFootnote:
      "كل الأسعار من قائمة سيدي جابر المرجعية (١٧ أكتوبر ٢٠٢٦). حقيبة عرض تجريبية فقط.",
  },
} as const;
