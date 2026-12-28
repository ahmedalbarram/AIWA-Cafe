import type { Locale } from "./catalog";

export interface MoodWheelLine {
  readonly id: string;
  readonly option: string;
  readonly addons?: readonly string[];
}

export interface MoodWheelSlice {
  readonly id: string;
  readonly wedgeLabel: { readonly en: string; readonly ar: string };
  readonly title: { readonly en: string; readonly ar: string };
  readonly moodTag: { readonly en: string; readonly ar: string };
  readonly image: string;
  readonly secondaryImage?: string;
  readonly bgColor: string;
  readonly textColor: string;
  readonly isOfficialBundle: boolean;
  readonly savingsPiastres?: number;
  readonly totalPiastres: number;
  readonly lines: readonly MoodWheelLine[];
}

/**
 * Hide the floating Mood Wheel FAB on transactional routes where it could
 * obstruct checkout forms, cart summaries, or the pickup ticket.
 */
const HIDDEN_FAB_SUFFIXES = ["/cart", "/checkout", "/order-confirmation"];

export function shouldShowMoodWheelFab(pathname: string): boolean {
  if (!pathname) return true;
  const clean = pathname.endsWith("/") && pathname.length > 1
    ? pathname.slice(0, -1)
    : pathname;
  return !HIDDEN_FAB_SUFFIXES.some((suffix) => clean.endsWith(suffix));
}

export const MOOD_WHEEL_SLICES: readonly MoodWheelSlice[] = [
  {
    id: "flat-white-choc",
    wedgeLabel: { en: "Flat White", ar: "فلات وايت" },
    title: {
      en: "Flat White + Chocolate Cookie",
      ar: "فلات وايت + كوكيز شوكولاتة",
    },
    moodTag: { en: "Focus Boost", ar: "تركيز وشغل" },
    image: "/menu-3d/aiwa-060.webp",
    bgColor: "#FFC400",
    textColor: "#140d08",
    isOfficialBundle: true,
    savingsPiastres: 2200,
    totalPiastres: 12900,
    lines: [{ id: "aiwa-060", option: "" }],
  },
  {
    id: "iced-spanish-lotus",
    wedgeLabel: { en: "Iced Spanish", ar: "سبانش بارد" },
    title: {
      en: "Iced Spanish Latte + Lotus Cookie",
      ar: "سبانش لاتيه بارد + كوكيز لوتس",
    },
    moodTag: { en: "Golden Chill", ar: "روقان بارد" },
    image: "/menu-3d/aiwa-012.webp",
    secondaryImage: "/menu-3d/aiwa-043.webp",
    bgColor: "#1b120c",
    textColor: "#fff6e5",
    isOfficialBundle: false,
    totalPiastres: 18300,
    lines: [
      { id: "aiwa-012", option: "cold" },
      { id: "aiwa-043", option: "" },
    ],
  },
  {
    id: "cappuccino-nutella",
    wedgeLabel: { en: "Cappuccino", ar: "كابتشينو" },
    title: {
      en: "Cappuccino + Nutella Cookie",
      ar: "كابتشينو + كوكيز نوتيلا",
    },
    moodTag: { en: "Sweet Escape", ar: "روقان حلو" },
    image: "/menu-3d/aiwa-061.webp",
    bgColor: "#ebd3ac",
    textColor: "#1a110b",
    isOfficialBundle: true,
    savingsPiastres: 4400,
    totalPiastres: 12000,
    lines: [{ id: "aiwa-061", option: "" }],
  },
  {
    id: "mojito-double-choc",
    wedgeLabel: { en: "Classic Mojito", ar: "موهيتو كلاسيك" },
    title: {
      en: "Mojito Classic + Double Chocolate Cookie",
      ar: "موهيتو كلاسيك + دبل شوكولاتة",
    },
    moodTag: { en: "Fresh Spark", ar: "انتعاش فوري" },
    image: "/menu-3d/aiwa-030.webp",
    secondaryImage: "/menu-3d/aiwa-040.webp",
    bgColor: "#5d3622",
    textColor: "#fff6e5",
    isOfficialBundle: false,
    totalPiastres: 12800,
    lines: [
      { id: "aiwa-030", option: "" },
      { id: "aiwa-040", option: "" },
    ],
  },
  {
    id: "latte-red-velvet",
    wedgeLabel: { en: "Red Velvet", ar: "ريد فيلفيت" },
    title: {
      en: "Latte + Red Velvet Cookie",
      ar: "لاتيه + كوكيز ريد فيلفيت",
    },
    moodTag: { en: "Velvet Mood", ar: "مود دافي" },
    image: "/menu-3d/aiwa-062.webp",
    bgColor: "#FFC400",
    textColor: "#140d08",
    isOfficialBundle: true,
    savingsPiastres: 2100,
    totalPiastres: 12000,
    lines: [{ id: "aiwa-062", option: "" }],
  },
  {
    id: "frappe-nutella",
    wedgeLabel: { en: "Frappe", ar: "فرابيه" },
    title: {
      en: "Frappe Flavors + Nutella Cookie",
      ar: "فرابيه نكهات + كوكيز نوتيلا",
    },
    moodTag: { en: "Treat Yourself", ar: "دلع نفسك" },
    image: "/menu-3d/aiwa-037.webp",
    secondaryImage: "/menu-3d/aiwa-042.webp",
    bgColor: "#1b120c",
    textColor: "#fff6e5",
    isOfficialBundle: false,
    totalPiastres: 17100,
    lines: [
      { id: "aiwa-037", option: "" },
      { id: "aiwa-042", option: "" },
    ],
  },
  {
    id: "mocha-lotus",
    wedgeLabel: { en: "Mocha Lotus", ar: "موكا لوتس" },
    title: {
      en: "Mocha + Lotus Cookie",
      ar: "موكا + كوكيز لوتس",
    },
    moodTag: { en: "Night Craving", ar: "سهرة لذيذة" },
    image: "/menu-3d/aiwa-063.webp",
    bgColor: "#ebd3ac",
    textColor: "#1a110b",
    isOfficialBundle: true,
    savingsPiastres: 1100,
    totalPiastres: 15000,
    lines: [{ id: "aiwa-063", option: "" }],
  },
  {
    id: "americano-oatmeal",
    wedgeLabel: { en: "Americano", ar: "أمريكانو" },
    title: {
      en: "Americano + Oatmeal Cookie",
      ar: "أمريكانو + كوكيز شوفان",
    },
    moodTag: { en: "Early Express", ar: "صحصحة سريعة" },
    image: "/menu-3d/aiwa-064.webp",
    bgColor: "#5d3622",
    textColor: "#fff6e5",
    isOfficialBundle: true,
    savingsPiastres: 3100,
    totalPiastres: 11000,
    lines: [{ id: "aiwa-064", option: "" }],
  },
] as const;

/**
 * Pure deterministic rotation calculator.
 * Wedge `sliceIndex` occupies `[sliceIndex * step, (sliceIndex + 1) * step)`
 * clockwise from 12 o'clock (0 deg). To bring its center under the 12 o'clock
 * pointer, the wheel's total clockwise rotation mod 360 must equal
 * `(360 - centerAngle) % 360`.
 */
export function computeLandingRotation(
  currentDeg: number,
  sliceIndex: number,
  sliceCount = 8,
  extraTurns = 5,
): number {
  const safeIndex = ((sliceIndex % sliceCount) + sliceCount) % sliceCount;
  const step = 360 / sliceCount;
  const centerAngle = safeIndex * step + step / 2;
  const desiredMod = (360 - centerAngle) % 360;
  const currentMod = ((currentDeg % 360) + 360) % 360;
  const deltaMod = (desiredMod - currentMod + 360) % 360;
  return currentDeg + Math.max(1, extraTurns) * 360 + deltaMod;
}

export interface MoodWheelLocaleCopy {
  readonly fabLabel: string;
  readonly fabAria: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly spinCta: string;
  readonly hubLabel: string;
  readonly spinning: string;
  readonly idleTitle: string;
  readonly idlePoints: readonly string[];
  readonly resultBadge: string;
  readonly officialBundleTag: string;
  readonly customPairingTag: string;
  readonly addToBag: string;
  readonly addedToBag: string;
  readonly addedToast: string;
  readonly spinAgain: string;
  readonly closeAria: string;
  readonly demoNote: string;
}

export const moodWheelCopy: Record<Locale, MoodWheelLocaleCopy> = {
  en: {
    fabLabel: "Pick My Coffee",
    fabAria: "Open Spin the Mood Wheel to pick a random coffee and cookie pairing",
    eyebrow: "AIWA EASTER EGG · 3D MOOD WHEEL",
    title: "Spin the Mood Wheel",
    subtitle:
      "Can't decide? Spin the 3D wheel for a curated coffee & cookie pairing from our real reference menu.",
    spinCta: "Spin the Wheel",
    hubLabel: "SPIN",
    spinning: "Spinning...",
    idleTitle: "Let luck pick your cup today",
    idlePoints: [
      "8 real drink & cookie pairings from the catalog",
      "Includes all 5 official AIWA Bundles with savings",
      "One-click add straight to your demo bag",
    ],
    resultBadge: "Today's Pick",
    officialBundleTag: "Official AIWA Bundle · Save",
    customPairingTag: "Curated Pairing",
    addToBag: "Add Pairing to Bag",
    addedToBag: "Added to Bag!",
    addedToast: "Added pairing to your bag",
    spinAgain: "Spin Again",
    closeAria: "Close Spin the Mood Wheel",
    demoNote:
      "Uses real Sidi Gaber reference menu items (17 Oct 2026) · Demo bag only.",
  },
  ar: {
    fabLabel: "اخترلي قهوة النهارده",
    fabAria: "افتح عجلة حظ القهوة لاختيار مشروب وكوكيز عشوائي",
    eyebrow: "مفاجأة AIWA · عجلة المزاج ثلاثية الأبعاد",
    title: "لف عجلة حظ قهوتك",
    subtitle:
      "محتار تطلب إيه؟ لف العجلة ثلاثية الأبعاد وهنرشحلك قهوة + كوكيز من المنيو الحقيقي.",
    spinCta: "لف العجلة",
    hubLabel: "لف",
    spinning: "بتلف...",
    idleTitle: "سيب الحظ يختارلك قهوتك النهارده",
    idlePoints: [
      "8 ترشيحات حقيقية من مشروبات وكوكيز المنيو",
      "بتشمل الـ 5 باندلز الرسمية بتوفير حقيقي",
      "إضافة مباشرة للحقيبة بضغطة واحدة",
    ],
    resultBadge: "ترشيح النهارده",
    officialBundleTag: "باندل AIWA الرسمي · وفّر",
    customPairingTag: "ترشيح مختار",
    addToBag: "أضف للحقيبة",
    addedToBag: "تمت الإضافة!",
    addedToast: "تمت إضافة الترشيح للحقيبة",
    spinAgain: "لف تاني",
    closeAria: "إغلاق عجلة حظ القهوة",
    demoNote:
      "مبنية على منتجات منيو سيدي جابر المرجعي (17 أكتوبر 2026) · حقيبة تجريبية للعرض فقط.",
  },
};
