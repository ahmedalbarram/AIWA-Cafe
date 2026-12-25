import type { Locale } from "./catalog";

export const siteLinks = {
  instagram: "https://www.instagram.com/aiwacafe/",
  facebook: "https://www.facebook.com/aiwacafe/",
  tiktok: "https://www.tiktok.com/@aiwa.cafe",
  mapsStanley:
    "https://www.google.com/maps/search/?api=1&query=AIWA+Cafe+Stanley+Alexandria",
  mapsSidiGaber:
    "https://www.google.com/maps/search/?api=1&query=AIWA+Cafe+Sidi+Gaber+Railway+Station",
  creditBean:
    "https://sketchfab.com/3d-models/coffee-bean-pbr-ac5f051f20fa4912bfe100d6ae98ef82",
  creditCookie:
    "https://sketchfab.com/3d-models/cookie-with-chocolate-chips-e1d57f68aa7941889cc4afdb3f24a5d8",
  creditHdri: "https://polyhaven.com/a/studio_small_09",
  ccBy: "https://creativecommons.org/licenses/by/4.0/",
  polyHavenLicense: "https://polyhaven.com/license",
} as const;

export const referencePhones = [
  "01112290266",
  "01122290266",
  "01100333285",
] as const;

export interface BranchInfo {
  id: "stanley" | "sidi-gaber";
  name: string;
  areaTag: string;
  address: string;
  plusCode: string;
  areaDetail: string;
  hoursLabel: string;
  hoursRange: string;
  hoursNote: string;
  highlights: string[];
  mapsUrl: string;
  directionsLabel: string;
}

export interface ExperienceItem {
  id: "focus" | "pickup" | "workshop";
  eyebrow: string;
  title: string;
  description: string;
  meta: string;
  badge?: string;
  note?: string;
}

export interface SiteCopy {
  meta: {
    title: string;
    description: string;
  };
  demoBanner: string;
  nav: {
    homeLabel: string;
    ariaMain: string;
    items: { route: string; label: string }[];
    switchLang: string;
    switchLangCode: Locale;
    bagLabel: string;
    bagAria: (count: number) => string;
    exploreCta: string;
    openMenu: string;
    closeMenu: string;
    mobileMenuTitle: string;
    mobileMenuDesc: string;
  };
  story: {
    eyebrow: string;
    title: string;
    lead: string;
    body: string;
    stats: { value: string; label: string }[];
    visualNote: string;
    coffeeCaption: string;
    cookieCaption: string;
    cta: string;
  };
  more: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: ExperienceItem[];
    cta: string;
  };
  branches: {
    eyebrow: string;
    title: string;
    subtitle: string;
    disclaimer: string;
    list: BranchInfo[];
    cta: string;
  };
  finalCta: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primary: string;
    secondary: string;
  };
  footer: {
    displayTitle: string;
    brandLine: string;
    navHeading: string;
    branchesHeading: string;
    connectHeading: string;
    phonesHeading: string;
    phonesNote: string;
    demoHeading: string;
    demoText: string;
    demoLegal: string;
    socialLinks: { label: string; href: string }[];
    creditsLabel: string;
    creditsItems: {
      text: string;
      href: string;
      license: string;
      licenseHref: string;
    }[];
    directionsShort: string;
    hoursShortNote: string;
  };
  routeLabels: Record<string, string>;
}

const sharedBranches = {
  en: [
    {
      id: "stanley",
      name: "Stanley",
      areaTag: "Corniche · Branch 01",
      address: "First Tower, next to Fathallah Stanley, Alexandria",
      plusCode: "6XJ3+XGM",
      areaDetail: "Abd El-Rahman Shokry, Fleming, El Raml 1",
      hoursLabel: "Daily",
      hoursRange: "08:00–01:00",
      hoursNote: "Listed hours — management confirmation required",
      highlights: ["Focus Zone", "Takeaway & pickup"],
      mapsUrl: siteLinks.mapsStanley,
      directionsLabel: "Get directions",
    },
    {
      id: "sidi-gaber",
      name: "Sidi Gaber Railway Station",
      areaTag: "Station · Branch 02",
      address:
        "First floor, near air-conditioned class ticket desk, railway station, Alexandria",
      plusCode: "6W9V+P68",
      areaDetail: "Abou Quer, Sidi Gaber",
      hoursLabel: "Daily",
      hoursRange: "07:00–23:00",
      hoursNote: "Listed hours — management confirmation required",
      highlights: ["Commuter takeaway", "Quick coffee stop"],
      mapsUrl: siteLinks.mapsSidiGaber,
      directionsLabel: "Get directions",
    },
  ] as BranchInfo[],
  ar: [
    {
      id: "stanley",
      name: "ستانلي",
      areaTag: "الكورنيش · فرع ٠١",
      address: "فيرست تاور، بجوار فتح الله ستانلي، الإسكندرية",
      plusCode: "6XJ3+XGM",
      areaDetail: "عبد الرحمن شكري، فلمنج، الرمل ١",
      hoursLabel: "يومياً",
      hoursRange: "08:00–01:00",
      hoursNote: "مواعيد مرجعية — تحتاج تأكيد الإدارة",
      highlights: ["Focus Zone", "تيك أواي واستلام"],
      mapsUrl: siteLinks.mapsStanley,
      directionsLabel: "الاتجاهات",
    },
    {
      id: "sidi-gaber",
      name: "محطة سيدي جابر",
      areaTag: "المحطة · فرع ٠٢",
      address:
        "الدور الأول، بالقرب من شباك تذاكر الدرجات المكيفة، محطة القطار، الإسكندرية",
      plusCode: "6W9V+P68",
      areaDetail: "أبو قير، سيدي جابر",
      hoursLabel: "يومياً",
      hoursRange: "07:00–23:00",
      hoursNote: "مواعيد مرجعية — تحتاج تأكيد الإدارة",
      highlights: ["تيك أواي للمسافرين", "وقفة قهوة سريعة"],
      mapsUrl: siteLinks.mapsSidiGaber,
      directionsLabel: "الاتجاهات",
    },
  ] as BranchInfo[],
};

export const siteCopy: Record<Locale, SiteCopy> = {
  en: {
    meta: {
      title: "AIWA Café — Private concept",
      description:
        "Unofficial interactive concept for AIWA Café, Alexandria. Reference menu only — no live orders.",
    },
    demoBanner: "UNOFFICIAL INTERACTIVE CONCEPT · PRIVATE DEMO · NO LIVE ORDERS",
    nav: {
      homeLabel: "AIWA home",
      ariaMain: "Main navigation",
      items: [
        { route: "", label: "Home" },
        { route: "menu", label: "Menu" },
        { route: "about", label: "About" },
        { route: "branches", label: "Branches" },
        { route: "experience", label: "Experience" },
      ],
      switchLang: "العربية",
      switchLangCode: "ar",
      bagLabel: "Bag",
      bagAria: (count) => `Shopping bag, ${count} item${count === 1 ? "" : "s"}`,
      exploreCta: "Explore menu",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      mobileMenuTitle: "Navigate AIWA",
      mobileMenuDesc: "Unofficial private concept demo",
    },
    story: {
      eyebrow: "Alexandria · Public brand statement",
      title: "Coffee & Cookies Since 2020.",
      lead: "An urban coffee-and-cookies spot rooted in Alexandria — made for slow mornings, quick station stops, and everyday good mood.",
      body: "With two city locations at Stanley and Sidi Gaber Railway Station, AIWA pairs espresso drinks, iced signatures, fresh juices, light bites, and signature cookies in a bold, casual format. Every menu item here is presented from public reference snapshots while official brand materials remain to be confirmed.",
      stats: [
        { value: "2020", label: "Public est. statement" },
        { value: "2", label: "Alexandria branches" },
        { value: "64", label: "Reference menu items" },
      ],
      visualNote: "Concept 3D renders · illustrative packaging",
      coffeeCaption: "Signature espresso & iced drinks",
      cookieCaption: "Fresh-baked style cookies & pairings",
      cta: "Our story",
    },
    more: {
      eyebrow: "Beyond the cup",
      title: "More Than Coffee.",
      subtitle:
        "Spaces, takeaway moments, and community workshops drawn from public AIWA content — no invented promos or unconfirmed schedules.",
      items: [
        {
          id: "focus",
          eyebrow: "Stanley · Corniche",
          title: "Stanley Focus Zone",
          description:
            "Brand content promoted a dedicated Focus Zone at Stanley — an easy spot for studying, remote work, or catching up over coffee and a cookie.",
          meta: "Stanley branch · facilities unconfirmed at Sidi Gaber",
        },
        {
          id: "pickup",
          eyebrow: "Takeaway & Commuters",
          title: "Coffee on the Go",
          description:
            "Message-ahead pickup was featured for Stanley alongside everyday commuter takeaway inside Sidi Gaber Railway Station.",
          meta: "Pickup flow in this demo is simulated only",
        },
        {
          id: "workshop",
          eyebrow: "Events & Workshops",
          title: "Mosaic Art Workshop with Artiva",
          description:
            "Historical community workshop hosted with Artiva at the Stanley branch. Shown as an archive reference only — bookings are closed.",
          meta: "22 October 2026 · 5–9 pm · Stanley",
          badge: "Past Event",
          note: "No confirmed upcoming events.",
        },
      ],
      cta: "Explore experience",
    },
    branches: {
      eyebrow: "Alexandria, Egypt",
      title: "Find Your AIWA.",
      subtitle:
        "Two reference locations across Alexandria. Listed opening hours and contact details are public snapshots requiring management confirmation.",
      disclaimer:
        "Menu availability and prices shown in this demo use the Sidi Gaber reference snapshot (17 Oct 2026). Stanley availability is unconfirmed.",
      list: sharedBranches.en,
      cta: "View all branches",
    },
    finalCta: {
      eyebrow: "Coffee & Cookies · Alexandria",
      title: "Ready for a Good Mood?",
      subtitle:
        "Explore all 64 reference items across 11 categories, or check directions to Stanley and Sidi Gaber Railway Station.",
      primary: "Explore menu",
      secondary: "Find a branch",
    },
    footer: {
      displayTitle: "Good things are brewing.",
      brandLine: "Coffee & Cookies Since 2020 · Alexandria, Egypt",
      navHeading: "Navigation",
      branchesHeading: "Branches",
      connectHeading: "Social",
      phonesHeading: "Reference phone candidates",
      phonesNote:
        "Unconfirmed directory numbers — branch assignment requires management approval. No live ordering or WhatsApp transmission.",
      demoHeading: "Private demo notice",
      demoText:
        "Unofficial interactive concept built for private review. Menu prices are reference data from 17 Oct 2026. No real orders, payments, or bookings are processed.",
      demoLegal:
        "Reference identity & imagery supplied for private research. Publication rights and vector brand assets require confirmation before any public release.",
      socialLinks: [
        { label: "Instagram", href: siteLinks.instagram },
        { label: "Facebook", href: siteLinks.facebook },
        { label: "TikTok", href: siteLinks.tiktok },
      ],
      creditsLabel: "3D assets & lighting credits",
      creditsItems: [
        {
          text: "Coffee bean – Fervinas",
          href: siteLinks.creditBean,
          license: "CC BY 4.0",
          licenseHref: siteLinks.ccBy,
        },
        {
          text: "Cookie – texturecan",
          href: siteLinks.creditCookie,
          license: "CC BY 4.0",
          licenseHref: siteLinks.ccBy,
        },
        {
          text: "Studio Small 09 – Sergej Majboroda / Poly Haven",
          href: siteLinks.creditHdri,
          license: "CC0",
          licenseHref: siteLinks.polyHavenLicense,
        },
      ],
      directionsShort: "Maps",
      hoursShortNote: "Hours require confirmation",
    },
    routeLabels: {
      "": "Home",
      menu: "Menu",
      about: "About",
      branches: "Branches",
      experience: "Experience",
      cart: "Your bag",
      checkout: "Checkout",
      "order-confirmation": "Demo confirmation",
    },
  },
  ar: {
    meta: {
      title: "أيوة كافيه — تصور خاص",
      description:
        "تصور تفاعلي غير رسمي لكافيه أيوة في الإسكندرية. قائمة مرجعية فقط — لا توجد طلبات حقيقية.",
    },
    demoBanner: "تصور تفاعلي غير رسمي • عرض خاص • لا توجد طلبات حقيقية",
    nav: {
      homeLabel: "الصفحة الرئيسية لأيوة",
      ariaMain: "التنقل الرئيسي",
      items: [
        { route: "", label: "الرئيسية" },
        { route: "menu", label: "القائمة" },
        { route: "about", label: "عن أيوة" },
        { route: "branches", label: "الفروع" },
        { route: "experience", label: "التجربة" },
      ],
      switchLang: "EN",
      switchLangCode: "en",
      bagLabel: "الحقيبة",
      bagAria: (count) => `حقيبة التسوق، ${count} منتج`,
      exploreCta: "اكتشف القائمة",
      openMenu: "افتح القائمة",
      closeMenu: "إغلاق القائمة",
      mobileMenuTitle: "التنقل في أيوة",
      mobileMenuDesc: "عرض تجريبي غير رسمي",
    },
    story: {
      eyebrow: "الإسكندرية · الشعار التعريفي العام",
      title: "قهوة وكوكيز منذ ٢٠٢٠.",
      lead: "مكان قهوة وكوكيز بطابع إسكندراني حي — مصمم للصباح الهادي، وقفات السفر السريعة، والمزاج الحلو اليومي.",
      body: "بفرعين في الإسكندرية — ستانلي ومحطة سيدي جابر — يجمع أيوة بين القهوة الساخنة والمثلجة، المشروبات الفريش، المخبوزات الخفيفة، والكوكيز بستايل بسيط وعصري. كل العناصر هنا مبنية على بيانات مرجعية عامة لحين تأكيد المواد الرسمية.",
      stats: [
        { value: "٢٠٢٠", label: "سنة البداية المعلنة" },
        { value: "٢", label: "فرع في الإسكندرية" },
        { value: "٦٤", label: "منتج في القائمة المرجعية" },
      ],
      visualNote: "رسومات ثلاثية الأبعاد توضيحية • تغليف تخيلي",
      coffeeCaption: "إسبريسو ومشروبات باردة ومثلجة",
      cookieCaption: "كوكيز وباقات قهوة مختارة",
      cta: "اعرف قصتنا",
    },
    more: {
      eyebrow: "أبعد من الفنجان",
      title: "أكثر من قهوة.",
      subtitle:
        "مساحات، تجربة تيك أواي سريعة، وورش مجتمعية موثقة من محتوى أيوة العام — بدون أي عروض مختلقة أو مواعيد غير مؤكدة.",
      items: [
        {
          id: "focus",
          eyebrow: "ستانلي · الكورنيش",
          title: "Stanley Focus Zone",
          description:
            "أشار محتوى البراند إلى وجود منطقة مخصصة للتركيز في فرع ستانلي — مناسبة للمذاكرة، الشغل، أو جلسة سريعة مع قهوة وكوكيز.",
          meta: "فرع ستانلي · توافرها في سيدي جابر غير مؤكد",
        },
        {
          id: "pickup",
          eyebrow: "تيك أواي والمسافرين",
          title: "Coffee on the Go",
          description:
            "فكرة الطلب المسبق والاستلام السريع ظهرت في محتوى ستانلي، إلى جانب خدمة التيك أواي اليومية للمسافرين داخل محطة سيدي جابر.",
          meta: "خطوات الطلب والاستلام في هذا العرض محاكاة فقط",
        },
        {
          id: "workshop",
          eyebrow: "الفعاليات والورش",
          title: "ورشة فن الفسيفساء مع Artiva",
          description:
            "فعالية مجتمعية سابقة أقيمت بالتعاون مع Artiva في فرع ستانلي. تُعرض للأرشيف المرجعي فقط — الحجز غير متاح.",
          meta: "٢٢ أكتوبر ٢٠٢٦ · ٥–٩ مساءً · ستانلي",
          badge: "فعالية سابقة",
          note: "لا توجد فعاليات قادمة مؤكدة.",
        },
      ],
      cta: "اكتشف التجربة",
    },
    branches: {
      eyebrow: "الإسكندرية، مصر",
      title: "اعرف فرعك.",
      subtitle:
        "فرعان موثقان في الإسكندرية. المواعيد وأرقام التواصل المعروضة مأخوذة من مصادر مرجعية وتحتاج لتأكيد الإدارة.",
      disclaimer:
        "توافر المنتجات والأسعار في هذا العرض يعتمد على لقطة مرجعية لفرع سيدي جابر (١٧ أكتوبر ٢٠٢٦). توافر قائمة ستانلي غير مؤكد.",
      list: sharedBranches.ar,
      cta: "عرض كل الفروع",
    },
    finalCta: {
      eyebrow: "قهوة وكوكيز · الإسكندرية",
      title: "جاهز لمزاج حلو؟",
      subtitle:
        "تصفح ٦٤ منتج مرجعي ضمن ١١ قسم، أو شوف الاتجاهات لفرعي ستانلي ومحطة سيدي جابر.",
      primary: "اكتشف القائمة",
      secondary: "اعرف الفرع",
    },
    footer: {
      displayTitle: "أحلى مزاج بيجهز.",
      brandLine: "قهوة وكوكيز منذ ٢٠٢٠ · الإسكندرية، مصر",
      navHeading: "التنقل",
      branchesHeading: "الفروع",
      connectHeading: "السوشيال",
      phonesHeading: "أرقام تواصل مرجعية",
      phonesNote:
        "أرقام غير مؤكدة من دلائل عامة — تخصيص كل رقم لفرعه يحتاج تأكيد الإدارة. لا توجد طلبات أو رسائل واتساب فعلية.",
      demoHeading: "ملاحظة العرض التجريبي",
      demoText:
        "تصور تفاعلي غير رسمي مخصص للمراجعة الخاصة. الأسعار مرجعية بتاريخ ١٧ أكتوبر ٢٠٢٦. لا مدفوعات ولا طلبات ولا حجوزات حقيقية.",
      demoLegal:
        "تم استخدام الهوية والصور المرجعية لأغراض البحث الخاص فقط. النشر العام يتطلب حقوق استخدام وملف شعار متجه رسمي.",
      socialLinks: [
        { label: "إنستجرام", href: siteLinks.instagram },
        { label: "فيسبوك", href: siteLinks.facebook },
        { label: "تيك توك", href: siteLinks.tiktok },
      ],
      creditsLabel: "حقوق المجسمات والإضاءة ثلاثية الأبعاد",
      creditsItems: [
        {
          text: "Coffee bean – Fervinas",
          href: siteLinks.creditBean,
          license: "CC BY 4.0",
          licenseHref: siteLinks.ccBy,
        },
        {
          text: "Cookie – texturecan",
          href: siteLinks.creditCookie,
          license: "CC BY 4.0",
          licenseHref: siteLinks.ccBy,
        },
        {
          text: "Studio Small 09 – Sergej Majboroda / Poly Haven",
          href: siteLinks.creditHdri,
          license: "CC0",
          licenseHref: siteLinks.polyHavenLicense,
        },
      ],
      directionsShort: "الخريطة",
      hoursShortNote: "المواعيد تحتاج تأكيد",
    },
    routeLabels: {
      "": "الرئيسية",
      menu: "القائمة",
      about: "عن أيوة",
      branches: "الفروع",
      experience: "التجربة",
      cart: "حقيبتك",
      checkout: "إتمام الطلب",
      "order-confirmation": "تأكيد تجريبي",
    },
  },
};
