import { products, type Locale } from "./catalog";

export type MoodId = "focus" | "chill" | "hangout" | "commute";
export type DrinkStyleId = "hot" | "iced" | "fresh";
export type TreatId =
  | "chocolate"
  | "nutella"
  | "red-velvet"
  | "lotus"
  | "croissant";

export interface MoodOption<T extends string> {
  id: T;
  label: string;
  desc: string;
  image: string;
  tag: string;
}

export interface PairingLine {
  id: string;
  option: string;
  name: Record<Locale, string>;
  category: Record<Locale, string>;
  price: number;
  image: string;
  note?: Record<Locale, string>;
}

export interface MoodPairingResult {
  key: string;
  title: Record<Locale, string>;
  reason: Record<Locale, string>;
  isOfficialBundle: boolean;
  bundleSavings?: number;
  lines: PairingLine[];
  totalPrice: number;
  stageMode: "hot-cookie" | "iced-cookie" | "hot-pastry" | "iced-pastry";
  cookieIndex: number; // 0=chocolate, 1=nutella, 2=red-velvet, 3=lotus
  posterSrc: string;
}

function getItem(id: string) {
  const found = products.find((p) => p.id === id);
  if (!found) throw new Error(`Missing catalog product: ${id}`);
  return found;
}

export function matchMoodPairing(
  mood: MoodId,
  drink: DrinkStyleId,
  treat: TreatId,
): MoodPairingResult {
  const key = `${mood}-${drink}-${treat}`;
  const cookieIdxMap: Record<TreatId, number> = {
    chocolate: 0,
    nutella: 1,
    "red-velvet": 2,
    lotus: 3,
    croissant: 0,
  };
  const cookieIndex = cookieIdxMap[treat];

  const moodReason: Record<MoodId, Record<Locale, string>> = {
    focus: {
      en: "Balanced caffeine and comfort tuned for deep focus and laptop sessions.",
      ar: "توازن مظبوط بين الكافيين والطعم اللذيذ لجلسات التركيز والشغل على اللابتوب.",
    },
    chill: {
      en: "Smooth, easy-going flavors crafted for a slow Alexandria afternoon.",
      ar: "نكهات ناعمة ورايقة معمولة لقعدة هادية ومزاج مظبوط.",
    },
    hangout: {
      en: "Bold, photo-ready flavors made to match good conversations with friends.",
      ar: "نكهات جريئة وتصويرها خطير تناسب السهرة والضحك مع الصحاب.",
    },
    commute: {
      en: "Fast, energizing grab-and-go pairing inspired by Sidi Gaber commuters.",
      ar: "اختيار سريع ومنعش يصحّيك في الطريق أو قبل القطر.",
    },
  };

  // Case 1: Official AIWA Bundle when drink is Hot & treat is one of the 4 cookies
  if (drink === "hot" && treat !== "croissant") {
    const bundleMap: Record<
      Exclude<TreatId, "croissant">,
      { bundleId: string; drinkId: string; cookieId: string }
    > = {
      chocolate: { bundleId: "aiwa-060", drinkId: "aiwa-008", cookieId: "aiwa-040" },
      nutella: { bundleId: "aiwa-061", drinkId: "aiwa-006", cookieId: "aiwa-042" },
      "red-velvet": { bundleId: "aiwa-062", drinkId: "aiwa-007", cookieId: "aiwa-041" },
      lotus: { bundleId: "aiwa-063", drinkId: "aiwa-009", cookieId: "aiwa-043" },
    };
    const spec = bundleMap[treat];
    const bundle = getItem(spec.bundleId);
    const separateTotal = getItem(spec.drinkId).price + getItem(spec.cookieId).price;
    const savings = Math.max(0, separateTotal - bundle.price);
    return {
      key,
      title: bundle.name,
      reason: moodReason[mood],
      isOfficialBundle: true,
      bundleSavings: savings > 0 ? savings : undefined,
      lines: [
        {
          id: bundle.id,
          option: "",
          name: bundle.name,
          category: bundle.category,
          price: bundle.price,
          image: `/menu-3d/${bundle.id}.webp`,
          note: {
            en: "Official AIWA Bundle · single cart line",
            ar: "باقة أيوة الرسمية · عنصر واحد في السلة",
          },
        },
      ],
      totalPrice: bundle.price,
      stageMode: "hot-cookie",
      cookieIndex,
      posterSrc: `/menu-3d/${bundle.id}.webp`,
    };
  }

  // Pick primary beverage based on mood + drink style
  let drinkId = "aiwa-008";
  let drinkOption = "";
  let drinkPrice = 0;

  if (drink === "hot") {
    // Hot + Croissant
    if (mood === "commute" || mood === "focus") {
      drinkId = "aiwa-001"; // Espresso Double
      drinkOption = "double";
    } else {
      drinkId = "aiwa-008"; // Flat White
      drinkOption = "";
    }
  } else if (drink === "iced") {
    if (mood === "hangout" || mood === "chill") {
      drinkId = "aiwa-036"; // Frappe Classic
      drinkOption = "";
    } else {
      drinkId = "aiwa-012"; // Spanish Latte Cold
      drinkOption = "cold";
    }
  } else {
    // Fresh
    if (mood === "hangout") {
      drinkId = "aiwa-031"; // Mojito Pomegranate
    } else if (mood === "chill") {
      drinkId = "aiwa-022"; // Mango
    } else if (mood === "commute") {
      drinkId = "aiwa-023"; // Orange
    } else {
      drinkId = "aiwa-030"; // Mojito Classic
    }
  }

  const bev = getItem(drinkId);
  const variantObj = bev.variants.find((v) => v.id === drinkOption);
  drinkPrice = variantObj ? variantObj.price : bev.price;

  const treatIdMap: Record<TreatId, string> = {
    chocolate: "aiwa-040",
    nutella: "aiwa-042",
    "red-velvet": "aiwa-041",
    lotus: "aiwa-043",
    croissant: "aiwa-052",
  };
  const tr = getItem(treatIdMap[treat]);

  const lines: PairingLine[] = [
    {
      id: bev.id,
      option: drinkOption,
      name: {
        en: variantObj ? `${bev.name.en} (${variantObj.en})` : bev.name.en,
        ar: variantObj ? `${bev.name.ar} (${variantObj.ar})` : bev.name.ar,
      },
      category: bev.category,
      price: drinkPrice,
      image: `/menu-3d/${bev.id}.webp`,
    },
    {
      id: tr.id,
      option: "",
      name: {
        en:
          treat === "croissant" ? tr.name.en : `${tr.name.en} Cookie`,
        ar:
          treat === "croissant" ? tr.name.ar : `كوكيز ${tr.name.ar}`,
      },
      category: tr.category,
      price: tr.price,
      image: `/menu-3d/${tr.id}.webp`,
    },
  ];

  const isPastry = treat === "croissant";
  const stageMode =
    drink === "hot"
      ? isPastry
        ? "hot-pastry"
        : "hot-cookie"
      : isPastry
        ? "iced-pastry"
        : "iced-cookie";

  return {
    key,
    title: {
      en: `${lines[0].name.en} + ${lines[1].name.en}`,
      ar: `${lines[0].name.ar} + ${lines[1].name.ar}`,
    },
    reason: moodReason[mood],
    isOfficialBundle: false,
    lines,
    totalPrice: lines.reduce((sum, l) => sum + l.price, 0),
    stageMode,
    cookieIndex,
    posterSrc: `/menu-3d/${bev.id}.webp`,
  };
}

export const moodCopy = {
  en: {
    eyebrow: "AIWA / 3D Pairing Studio",
    title: "Find Your Mood.",
    subtitle:
      "Pick your vibe, drink style, and favorite bite in three taps. We'll build a live 3D pairing straight from the real 64-item reference catalog.",
    surpriseBtn: "Surprise Me",
    resetBtn: "Start Over",
    steps: [
      { num: "01", label: "Mood" },
      { num: "02", label: "Drink" },
      { num: "03", label: "Treat" },
      { num: "04", label: "Your Pairing" },
    ],
    step1Title: "What's the mood today?",
    step1Sub: "Sets the energy and caffeine balance of your cup.",
    moods: [
      {
        id: "focus",
        label: "Focus & Work",
        desc: "Deep laptop flow & crisp caffeine",
        image: "/menu-3d/aiwa-001.webp",
        tag: "Sharp",
      },
      {
        id: "chill",
        label: "Chill & Unwind",
        desc: "Smooth, cozy flavors for slow hours",
        image: "/menu-3d/aiwa-007.webp",
        tag: "Smooth",
      },
      {
        id: "hangout",
        label: "Night Hangout",
        desc: "Fun, bold picks made for friends",
        image: "/menu-3d/aiwa-031.webp",
        tag: "Social",
      },
      {
        id: "commute",
        label: "Quick Grab",
        desc: "Fast station boost before the train",
        image: "/menu-3d/aiwa-008.webp",
        tag: "Fast",
      },
    ] as MoodOption<MoodId>[],
    step2Title: "How do you want your drink?",
    step2Sub: "Choose hot comfort, icy espresso, or fresh citrus.",
    drinks: [
      {
        id: "hot",
        label: "Hot Coffee",
        desc: "Velvety microfoam & bold espresso",
        image: "/menu-3d/aiwa-006.webp",
        tag: "Warm",
      },
      {
        id: "iced",
        label: "Iced Coffee",
        desc: "Cold Spanish Latte or creamy Frappe",
        image: "/menu-3d/aiwa-012.webp",
        tag: "Chilled",
      },
      {
        id: "fresh",
        label: "Fresh & Mojito",
        desc: "Crisp juice or sparkling lime & mint",
        image: "/menu-3d/aiwa-030.webp",
        tag: "Zesty",
      },
    ] as MoodOption<DrinkStyleId>[],
    step3Title: "Pick your cookie or pastry",
    step3Sub: "Hot coffee + any cookie automatically unlocks an official AIWA Bundle.",
    treats: [
      {
        id: "chocolate",
        label: "Double Chocolate",
        desc: "Rich cocoa chunks",
        image: "/menu-3d/aiwa-040.webp",
        tag: "Classic",
      },
      {
        id: "nutella",
        label: "Nutella",
        desc: "Hazelnut chocolate core",
        image: "/menu-3d/aiwa-042.webp",
        tag: "Creamy",
      },
      {
        id: "red-velvet",
        label: "Red Velvet",
        desc: "White chocolate chips",
        image: "/menu-3d/aiwa-041.webp",
        tag: "Sweet",
      },
      {
        id: "lotus",
        label: "Lotus Biscoff",
        desc: "Caramelized biscuit crunch",
        image: "/menu-3d/aiwa-043.webp",
        tag: "Spiced",
      },
      {
        id: "croissant",
        label: "Butter Croissant",
        desc: "Flaky laminated bakery",
        image: "/menu-3d/aiwa-052.webp",
        tag: "Bakery",
      },
    ] as MoodOption<TreatId>[],
    resultEyebrow: "Recommended Live Pairing",
    bundleBadge: "Official AIWA Bundle",
    savingsLabel: (amount: string) => `Save ${amount} vs. separate`,
    customBadge: "Custom 2-Item Pairing",
    dragHint: "Drag 3D stage to rotate",
    totalLabel: "Total (reference)",
    addBtn: "Add Pairing to Bag",
    addedToast: (title: string) => `Added pairing • ${title}`,
    cappedToast: "Bag limit (99) reached for this selection.",
    viewBagBtn: "View Bag",
    checkoutBtn: "Simulated Checkout",
    disclosure:
      "Reference prices from 17 Oct 2026 Sidi Gaber snapshot. Interactive demo only — no live orders or payments.",
  },
  ar: {
    eyebrow: "أيوة / استوديو اختيار المزاج 3D",
    title: "اختار مودك.",
    subtitle:
      "اختار مودك، نوع مشروبك، والكوكي أو المخبوزات اللي تحبها في ٣ خطوات سريعة — وهنجهّز لك تركيبة 3D تفاعلية من المنيو الحقيقي (٦٤ منتج).",
    surpriseBtn: "فاجئني",
    resetBtn: "ابدأ من الأول",
    steps: [
      { num: "01", label: "مودك" },
      { num: "02", label: "المشروب" },
      { num: "03", label: "الكوكي" },
      { num: "04", label: "الترشيح" },
    ],
    step1Title: "مودك إيه النهاردة؟",
    step1Sub: "بيحدد طاقة الفنجان ومستوى الكافيين المناسب ليك.",
    moods: [
      {
        id: "focus",
        label: "تركيز وشغل",
        desc: "طاقة صافية لجلسات اللابتوب والمذاكرة",
        image: "/menu-3d/aiwa-001.webp",
        tag: "تركيز",
      },
      {
        id: "chill",
        label: "روقان وهدوء",
        desc: "طعم ناعم وهادي لوقت الاسترخاء",
        image: "/menu-3d/aiwa-007.webp",
        tag: "رايق",
      },
      {
        id: "hangout",
        label: "سهرة مع صحاب",
        desc: "اختيارات منعشة وجريئة للّمة",
        image: "/menu-3d/aiwa-031.webp",
        tag: "صحاب",
      },
      {
        id: "commute",
        label: "سريع قبل القطر",
        desc: "تيك أواي يصحّيك في الطريق فورًا",
        image: "/menu-3d/aiwa-008.webp",
        tag: "سريع",
      },
    ] as MoodOption<MoodId>[],
    step2Title: "تحب مشروبك إزاي؟",
    step2Sub: "سخن دافي، قهوة مثلّجة، ولا فريش وموهيتو منعش؟",
    drinks: [
      {
        id: "hot",
        label: "قهوة سخنة",
        desc: "رغوة ناعمة وإسبريسو مركز",
        image: "/menu-3d/aiwa-006.webp",
        tag: "سخن",
      },
      {
        id: "iced",
        label: "قهوة مثلّجة",
        desc: "سبانيش لاتيه بارد أو فرابيه كريمي",
        image: "/menu-3d/aiwa-012.webp",
        tag: "مثلّج",
      },
      {
        id: "fresh",
        label: "فريش وموهيتو",
        desc: "عصير طازج أو ليمون ونعناع فوار",
        image: "/menu-3d/aiwa-030.webp",
        tag: "منعش",
      },
    ] as MoodOption<DrinkStyleId>[],
    step3Title: "اختار الكوكي أو المخبوزات",
    step3Sub: "لو اخترت قهوة سخنة + أي كوكي بتطلع لك باقة أيوة الرسمية تلقائيًا.",
    treats: [
      {
        id: "chocolate",
        label: "دبل شوكولاتة",
        desc: "قطع شوكولاتة غنية",
        image: "/menu-3d/aiwa-040.webp",
        tag: "كلاسيك",
      },
      {
        id: "nutella",
        label: "نوتيلا",
        desc: "شوكولاتة بالبندق كريمية",
        image: "/menu-3d/aiwa-042.webp",
        tag: "كريمي",
      },
      {
        id: "red-velvet",
        label: "ريد فيلفيت",
        desc: "شوكولاتة بيضاء ناعمة",
        image: "/menu-3d/aiwa-041.webp",
        tag: "حلو",
      },
      {
        id: "lotus",
        label: "لوتس",
        desc: "بسكويت مكرمل مقرمش",
        image: "/menu-3d/aiwa-043.webp",
        tag: "مميز",
      },
      {
        id: "croissant",
        label: "كرواسون بالزبدة",
        desc: "مخبوز طازة بطبقات مقرمشة",
        image: "/menu-3d/aiwa-052.webp",
        tag: "مخبوزات",
      },
    ] as MoodOption<TreatId>[],
    resultEyebrow: "ترشيحك المخصص 3D",
    bundleBadge: "باقة أيوة الرسمية",
    savingsLabel: (amount: string) => `وفّر ${amount} عن الطلب المنفصل`,
    customBadge: "تركيبة مخصصة (منتجين)",
    dragHint: "اسحب المجسم 3D للتدوير",
    totalLabel: "الإجمالي (مرجعي)",
    addBtn: "أضف التركيبة للحقيبة",
    addedToast: (title: string) => `تمت الإضافة • ${title}`,
    cappedToast: "وصلت للحد الأقصى (٩٩) لهذا الاختيار.",
    viewBagBtn: "عرض الحقيبة",
    checkoutBtn: "إتمام الطلب التجريبي",
    disclosure:
      "أسعار مرجعية من لقطة سيدي جابر بتاريخ ١٧ أكتوبر ٢٠٢٦. عرض تجريبي فقط — لا توجد طلبات أو مدفوعات حقيقية.",
  },
} as const;
