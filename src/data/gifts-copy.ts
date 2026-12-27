import type { Locale } from "./catalog";

export type GiftThemeId = "stanley-sunset" | "night-spot" | "coffee-cookies";

export const GIFT_AMOUNTS = [15000, 25000, 50000, 75000] as const;

export interface GiftThemeDef {
  id: GiftThemeId;
  label: Record<Locale, string>;
  tag: Record<Locale, string>;
  swatch: string;
}

export const GIFT_THEMES: readonly GiftThemeDef[] = [
  {
    id: "stanley-sunset",
    label: { en: "Stanley Sunset", ar: "غروب ستانلي" },
    tag: { en: "Golden Corniche Foil", ar: "فويل ذهبي دافي" },
    swatch: "linear-gradient(135deg, #ffc400, #d47b19)",
  },
  {
    id: "night-spot",
    label: { en: "Night Spot", ar: "سهرة أيوة" },
    tag: { en: "Midnight Espresso & Gold", ar: "إسبريسو ليلي وذهبي" },
    swatch: "linear-gradient(135deg, #251b14, #ffc400)",
  },
  {
    id: "coffee-cookies",
    label: { en: "Coffee & Cookies", ar: "قهوة وكوكيز" },
    tag: { en: "Roast Brown & Cream", ar: "بني محمّص وكريمي" },
    swatch: "linear-gradient(135deg, #5a3524, #f1dec0)",
  },
] as const;

export const giftsCopy = {
  en: {
    eyebrow: "AIWA / 3D GIFT CARD STUDIO",
    title: "Send a",
    titleEm: "Good Mood.",
    subtitle:
      "Design a metallic 3D AIWA gift card concept with holographic shine, flip it 180° to preview your message & local QR, and download a crisp PNG card to share.",
    demoBadge: "Private demo concept · no payment or live voucher value",
    stepTheme: "01 · Card Edition",
    stepAmount: "02 · Illustrative Value (Demo Only)",
    stepDetails: "03 · Personalize Your Card",
    recipientLabel: "Recipient name",
    recipientPlaceholder: "e.g. Sarah",
    senderLabel: "From (your name)",
    senderPlaceholder: "e.g. Ahmed",
    messageLabel: "Short message",
    messagePlaceholder: "Coffee & cookies are on me next time we meet in Stanley!",
    sampleBtn: "Fill sample gift",
    flipBtn: "Flip card 180°",
    flipBackBtn: "Show front",
    downloadBtn: "Download gift card PNG",
    downloading: "Rendering PNG…",
    downloadedToast: "Gift card preview saved as PNG",
    frontToLabel: "TO",
    frontDefaultRecipient: "Someone Special",
    frontWatermark: "DEMO GIFT PREVIEW · NO LIVE VALUE",
    frontTapHint: "Tap to flip 180°",
    backMessageLabel: "PERSONAL NOTE",
    backDefaultMessage: "Wishing you good coffee, warm cookies, and an even better mood.",
    backFromLabel: "FROM",
    backDefaultSender: "A Friend",
    qrLabel: "Local demo QR pattern — not redeemable",
    qrCaption: "Local SVG QR · Concept only",
    privacyNote:
      "Names and messages stay strictly in page memory and vanish on refresh. Nothing is saved or sent.",
    exploreExp: "Explore Rewards & Experience",
    sampleRecipient: "Omar",
    sampleSender: "Ahmed",
    sampleMessage: "Good coffee & a warm cookie next time we pass by Stanley!",
  },
  ar: {
    eyebrow: "أيوة / استوديو كروت الهدية 3D",
    title: "ابعت لحد",
    titleEm: "مزاج حلو.",
    subtitle:
      "صمّم كارت هدية أيوة معدني 3D بلمعة holographic، اقلبه ١٨٠° عشان تشوف رسالتك والـ QR المحلي، وحمّله كصورة PNG جاهزة للمشاركة.",
    demoBadge: "تصور تجريبي للعرض فقط · بدون دفع أو رصيد حقيقي",
    stepTheme: "٠١ · تصميم الكارت",
    stepAmount: "٠٢ · القيمة التوضيحية (تجريبي فقط)",
    stepDetails: "٠٣ · اكتب الإهداء",
    recipientLabel: "اسم المستلم",
    recipientPlaceholder: "مثال: سارة",
    senderLabel: "من (اسمك)",
    senderPlaceholder: "مثال: أحمد",
    messageLabel: "رسالة قصيرة",
    messagePlaceholder: "القهوة والكوكيز عليّا المرة الجاية في ستانلي!",
    sampleBtn: "تعبئة مثال جاهز",
    flipBtn: "اقلب الكارت ١٨٠°",
    flipBackBtn: "اعرض الوجه الأمامي",
    downloadBtn: "تحميل الكارت كصورة PNG",
    downloading: "جاري تجهيز الصورة…",
    downloadedToast: "تم حفظ كارت الهدية كصورة PNG",
    frontToLabel: "إلى",
    frontDefaultRecipient: "شخص مميز",
    frontWatermark: "تصور هدية تجريبي · بدون رصيد حقيقي",
    frontTapHint: "اضغط للقلب ١٨٠°",
    backMessageLabel: "رسالة الإهداء",
    backDefaultMessage: "أتمنى لك قهوة مظبوطة، كوكيز دافية، ومزاج حلو دايمًا.",
    backFromLabel: "من",
    backDefaultSender: "صديقك",
    qrLabel: "رمز QR تجريبي محلي — غير قابل للاسترداد",
    qrCaption: "QR محلي · للعرض فقط",
    privacyNote:
      "الأسماء والرسائل بتفضل في ذاكرة الصفحة بس وبتتمسح مع Refresh. مفيش أي حفظ أو إرسال.",
    exploreExp: "استكشف التجربة والمكافآت",
    sampleRecipient: "عمر",
    sampleSender: "أحمد",
    sampleMessage: "قهوة حلوة وكوكيز دافية المرة الجاية لما نعدّي على ستانلي!",
  },
} as const;
