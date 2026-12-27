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
  mediaSrc: string;
  mediaAlt: string;
  mediaBadge: string;
  videoSrc?: string;
  videoPoster?: string;
  videoLabel?: string;
  videoBackLabel?: string;
  videoNote?: string;
}

export interface ExperienceItem {
  id: "focus" | "pickup" | "workshop";
  eyebrow: string;
  title: string;
  description: string;
  meta: string;
  imageSrc: string;
  imageAlt: string;
  floatSrc: string;
  badge?: string;
  note?: string;
}

export interface ReelItem {
  id: string;
  title: string;
  tag: string;
  src: string;
  poster: string;
}

export interface LookbookItem {
  id: string;
  src: string;
  title: string;
  tag: string;
  caption: string;
  span: "5" | "4" | "3" | "6";
  aspect: "portrait" | "tall" | "square" | "editorial";
  parallax: "up" | "down" | "none";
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
    coffeePhotoAlt: string;
    cookiePhotoAlt: string;
    coffeeTag: string;
    cookieTag: string;
    emblemText: string;
    cta: string;
  };
  more: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: ExperienceItem[];
    cta: string;
  };
  reels: {
    eyebrow: string;
    title: string;
    subtitle: string;
    hoverHint: string;
    note: string;
    playLabel: string;
    pauseLabel: string;
    muteLabel: string;
    unmuteLabel: string;
    items: ReelItem[];
  };
  lookbook: {
    eyebrow: string;
    title: string;
    subtitle: string;
    marquee: string;
    openLabel: string;
    closeLabel: string;
    prevLabel: string;
    nextLabel: string;
    note: string;
    items: LookbookItem[];
  };
  branches: {
    eyebrow: string;
    title: string;
    subtitle: string;
    disclaimer: string;
    selectCta: string;
    selectedBadge: string;
    selectedToast: (name: string) => string;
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
  quickSearch: {
    triggerLabel: string;
    shortcutHint: string;
    title: string;
    placeholder: string;
    emptyState: string;
    quickLinksHeading: string;
    productsHeading: string;
    resultsHeading: (count: number) => string;
    fromPrefix: string;
    addCta: string;
    customizeCta: string;
    addedToast: (name: string) => string;
    cappedToast: string;
    clearLabel: string;
    closeLabel: string;
    escHint: string;
  };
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
      mediaSrc: "/reference/stanley-map-cup.jpg",
      mediaAlt: "Public reference graphic showing AIWA Stanley map and iced cup",
      mediaBadge: "Reference map graphic · not an official storefront photo",
      videoSrc: "/reels/stanley-storefront.mp4",
      videoPoster: "/reels/stanley-storefront.webp",
      videoLabel: "Watch storefront",
      videoBackLabel: "Back to map",
      videoNote: "Real Stanley clip · archived promo overlay inside video",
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
      mediaSrc: "/showcase/sidi-gaber-map-cup.webp",
      mediaAlt: "Concept map graphic showing Sidi Gaber Railway Station and an AIWA hot cup",
      mediaBadge: "Concept map graphic · not an official storefront photo",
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
      mediaSrc: "/reference/stanley-map-cup.jpg",
      mediaAlt: "جرافيك مرجعي لخريطة أيوة ستانلي مع كوب بارد",
      mediaBadge: "جرافيك خريطة مرجعي · مش صورة واجهة رسمية",
      videoSrc: "/reels/stanley-storefront.mp4",
      videoPoster: "/reels/stanley-storefront.webp",
      videoLabel: "شاهد الواجهة الحقيقية",
      videoBackLabel: "رجوع للخريطة",
      videoNote: "فيديو حقيقي لفرع ستانلي · يحتوي على نص ترويجي قديم",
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
      mediaSrc: "/showcase/sidi-gaber-map-cup.webp",
      mediaAlt: "جرافيك خريطة توضيحي يوضح موقع محطة سيدي جابر وكوب قهوة أيوة",
      mediaBadge: "جرافيك خريطة توضيحي · مش صورة واجهة رسمية",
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
        { route: "mood", label: "Mood" },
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
      visualNote: "Real café photography paired with Blender 3D concept renders",
      coffeeCaption: "Signature espresso & iced drinks",
      cookieCaption: "Fresh-baked style cookies & pairings",
      coffeePhotoAlt: "Warm latte art pour inside AIWA Café",
      cookiePhotoAlt: "Fresh AIWA cookies beside latte art on a sunlit table",
      coffeeTag: "01 · Espresso",
      cookieTag: "02 · Cookies",
      emblemText: "EST. 2020 · ALEXANDRIA · ",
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
          imageSrc: "/gallery/focus-laptop.webp",
          imageAlt: "Laptop, orange AIWA cup, and cookie on a marble café table",
          floatSrc: "/showcase/badge-focus.webp",
        },
        {
          id: "pickup",
          eyebrow: "Takeaway & Commuters",
          title: "Coffee on the Go",
          description:
            "Message-ahead pickup was featured for Stanley alongside everyday commuter takeaway inside Sidi Gaber Railway Station.",
          meta: "Pickup flow in this demo is simulated only",
          imageSrc: "/gallery/dirty-espresso.webp",
          imageAlt: "Two signature orange AIWA takeaway cups featuring Dirty Espresso",
          floatSrc: "/showcase/latte.webp",
        },
        {
          id: "workshop",
          eyebrow: "Events & Workshops",
          title: "Mosaic Art Workshop with Artiva",
          description:
            "Historical community workshop hosted with Artiva at the Stanley branch. Shown as an archive reference only — bookings are closed.",
          meta: "22 October 2026 · 5–9 pm · Stanley",
          imageSrc: "/gallery/artiva-bedazzling.webp",
          imageAlt: "Archived workshop poster showing AIWA and Artiva community session",
          floatSrc: "/showcase/badge-mosaic.webp",
          badge: "Past Event",
          note: "No confirmed upcoming events.",
        },
      ],
      cta: "Explore experience",
    },
    reels: {
      eyebrow: "From the bar · Alexandria",
      title: "Inside AIWA.",
      subtitle:
        "Real moments captured straight from our espresso bar, cold pours, workshops, and café tables.",
      hoverHint: "Hover to play · Tap on mobile",
      note: "Supplied brand reels for private interactive concept review",
      playLabel: "Play reel",
      pauseLabel: "Pause reel",
      muteLabel: "Mute audio",
      unmuteLabel: "Unmute audio",
      items: [
        {
          id: "espresso-craft",
          title: "Espresso Pull & Pour",
          tag: "Barista",
          src: "/reels/espresso-craft.mp4",
          poster: "/reels/espresso-craft.webp",
        },
        {
          id: "aiwa-cup-ring",
          title: "Call for Coffee",
          tag: "Since 2020",
          src: "/reels/aiwa-cup-ring.mp4",
          poster: "/reels/aiwa-cup-ring.webp",
        },
        {
          id: "lemon-mint-blend",
          title: "Fresh Lemon Mint",
          tag: "AIWA Fresh",
          src: "/reels/lemon-mint-blend.mp4",
          poster: "/reels/lemon-mint-blend.webp",
        },
        {
          id: "focus-roast",
          title: "Roast, Focus & Sip",
          tag: "Focus Zone",
          src: "/reels/focus-roast.mp4",
          poster: "/reels/focus-roast.webp",
        },
        {
          id: "mojito-share",
          title: "Mojito Sharing",
          tag: "Mojito",
          src: "/reels/mojito-share.mp4",
          poster: "/reels/mojito-share.webp",
        },
        {
          id: "artiva-workshop",
          title: "Mosaic Workshop",
          tag: "Archive",
          src: "/reels/artiva-workshop.mp4",
          poster: "/reels/artiva-workshop.webp",
        },
        {
          id: "cafe-hangout",
          title: "Good Mood Hangouts",
          tag: "Stanley",
          src: "/reels/cafe-hangout.mp4",
          poster: "/reels/cafe-hangout.webp",
        },
        {
          id: "table-shoot",
          title: "Shot at the Table",
          tag: "Behind the Bar",
          src: "/reels/table-shoot.mp4",
          poster: "/reels/table-shoot.webp",
        },
      ],
    },
    lookbook: {
      eyebrow: "Editorial Lookbook · Alexandria",
      title: "Best Shots from AIWA.",
      subtitle:
        "A fashion-style visual journal straight from our cups, warm lighting, fresh pours, and Alexandria corners. Tap any frame to inspect.",
      marquee:
        "LOOKBOOK 2026 ✦ ESPRESSO ✦ COOKIES ✦ GOOD MOOD ✦ STANLEY ✦ SIDI GABER ✦ ",
      openLabel: "Inspect photo",
      closeLabel: "Close lightbox",
      prevLabel: "Previous photo",
      nextLabel: "Next photo",
      note: "Supplied brand photography for private interactive concept review",
      items: [
        {
          id: "lb-dirty",
          src: "/gallery/dirty-espresso.webp",
          title: "Dirty Espresso",
          tag: "Signature",
          caption: "Layered iced milk topped with a bold shot in the orange AIWA cup.",
          span: "5",
          aspect: "portrait",
          parallax: "up",
        },
        {
          id: "lb-cookies",
          src: "/gallery/cookies-latte.webp",
          title: "All Good Things Start With C",
          tag: "Cookies & Coffee",
          caption: "Sunlit table pairing fresh cookies right beside creamy latte art.",
          span: "4",
          aspect: "tall",
          parallax: "down",
        },
        {
          id: "lb-mojito",
          src: "/gallery/mojito-cherry.webp",
          title: "Mojito Cherry",
          tag: "Cold Bar",
          caption: "Ruby cherry layers over chilled citrus against warm exposed brick.",
          span: "3",
          aspect: "tall",
          parallax: "up",
        },
        {
          id: "lb-wall",
          src: "/gallery/coffee-day-wall.webp",
          title: "Alexandria Wall",
          tag: "Interior",
          caption: "International Coffee Day snapshot with the framed Arabic أيوة emblem.",
          span: "4",
          aspect: "editorial",
          parallax: "down",
        },
        {
          id: "lb-latte",
          src: "/gallery/latte-story.webp",
          title: "Every Cup Tells a Story",
          tag: "Latte Art",
          caption: "Warm microfoam rosetta poured fresh on toasted timber.",
          span: "5",
          aspect: "portrait",
          parallax: "up",
        },
        {
          id: "lb-croissant",
          src: "/gallery/croissant-layers.webp",
          title: "Crafted in Layers",
          tag: "Bakery",
          caption: "Flaky butter croissant sandwich built for quick morning cravings.",
          span: "3",
          aspect: "portrait",
          parallax: "down",
        },
        {
          id: "lb-mocha",
          src: "/gallery/mocha-frappe.webp",
          title: "Mocha Frappe",
          tag: "Chilled",
          caption: "Rich chocolate blend crowned with whipped cream on bright yellow.",
          span: "3",
          aspect: "tall",
          parallax: "up",
        },
        {
          id: "lb-vibes",
          src: "/gallery/good-drinks-vibes.webp",
          title: "Good Drinks, Better Vibes",
          tag: "Atmosphere",
          caption: "Sparkling berry glass framed by golden café glow.",
          span: "5",
          aspect: "editorial",
          parallax: "down",
        },
        {
          id: "lb-lemon",
          src: "/gallery/lemon-mint-table.webp",
          title: "Lemon Mint",
          tag: "AIWA Fresh",
          caption: "Zesty crushed citrus and fresh mint served ice-cold.",
          span: "4",
          aspect: "portrait",
          parallax: "up",
        },
        {
          id: "lb-focus",
          src: "/gallery/focus-laptop.webp",
          title: "But First, Coffee & Cookie",
          tag: "Focus Zone",
          caption: "Laptop sessions paired with a hot cup and chunked chocolate cookie.",
          span: "4",
          aspect: "portrait",
          parallax: "down",
        },
        {
          id: "lb-pull",
          src: "/gallery/espresso-pull.webp",
          title: "Espresso Extraction",
          tag: "Craft",
          caption: "Golden crema cascading straight from the bar group head.",
          span: "4",
          aspect: "tall",
          parallax: "up",
        },
        {
          id: "lb-refresh",
          src: "/gallery/refresh-mind.webp",
          title: "Refresh Your Mind",
          tag: "Campaign",
          caption: "Signature bright orange cup on an energetic yellow backdrop.",
          span: "4",
          aspect: "portrait",
          parallax: "down",
        },
      ],
    },
    branches: {
      eyebrow: "Alexandria, Egypt",
      title: "Find Your AIWA.",
      subtitle:
        "Two reference locations across Alexandria. Listed opening hours and contact details are public snapshots requiring management confirmation.",
      disclaimer:
        "Menu availability and prices shown in this demo use the Sidi Gaber reference snapshot (17 Oct 2026). Stanley availability is unconfirmed.",
      selectCta: "Select for pickup",
      selectedBadge: "Selected for pickup",
      selectedToast: (name) => `${name} selected for simulated pickup`,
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
      mood: "Find Your Mood",
      builder: "Cup Studio",
      gifts: "Gift Cards",
      about: "About",
      branches: "Branches",
      experience: "Experience",
      cart: "Your bag",
      checkout: "Checkout",
      "order-confirmation": "Demo confirmation",
    },
    quickSearch: {
      triggerLabel: "Search menu",
      shortcutHint: "Ctrl K",
      title: "Quick search",
      placeholder: "Search 64 items — Espresso, Cookie, Lotus…",
      emptyState: "No matching items found. Try Espresso, Cookie, or Lotus.",
      quickLinksHeading: "Jump to page",
      productsHeading: "Popular picks · 3D preview",
      resultsHeading: (count) => `${count} ${count === 1 ? "result" : "results"}`,
      fromPrefix: "From ",
      addCta: "Add",
      customizeCta: "Options",
      addedToast: (name) => `Added ${name} to your bag`,
      cappedToast: "Maximum limit of 99 per selection reached",
      clearLabel: "Clear search",
      closeLabel: "Close search",
      escHint: "ESC",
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
        { route: "mood", label: "مودك" },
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
      visualNote: "صور حقيقية من الكافيه مدمجة مع مجسمات Blender 3D توضيحية",
      coffeeCaption: "إسبريسو ومشروبات باردة ومثلجة",
      cookieCaption: "كوكيز وباقات قهوة مختارة",
      coffeePhotoAlt: "صورة لاتيه آرت دافئة داخل أيوة كافيه",
      cookiePhotoAlt: "تشكيلة كوكيز أيوة بجانب لاتيه آرت",
      coffeeTag: "01 · إسبريسو",
      cookieTag: "02 · كوكيز",
      emblemText: "منذ ٢٠٢٠ · الإسكندرية · ",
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
          imageSrc: "/gallery/focus-laptop.webp",
          imageAlt: "لابتوب وكوب أيوة البرتقالي وكوكي شوكولاتة على ترابيزة رخام",
          floatSrc: "/showcase/badge-focus.webp",
        },
        {
          id: "pickup",
          eyebrow: "تيك أواي والمسافرين",
          title: "Coffee on the Go",
          description:
            "فكرة الطلب المسبق والاستلام السريع ظهرت في محتوى ستانلي، إلى جانب خدمة التيك أواي اليومية للمسافرين داخل محطة سيدي جابر.",
          meta: "خطوات الطلب والاستلام في هذا العرض محاكاة فقط",
          imageSrc: "/gallery/dirty-espresso.webp",
          imageAlt: "كوبين تيك أواي برتقالي من أيوة بمشروب ديرتي إسبريسو",
          floatSrc: "/showcase/latte.webp",
        },
        {
          id: "workshop",
          eyebrow: "الفعاليات والورش",
          title: "ورشة فن الفسيفساء مع Artiva",
          description:
            "فعالية مجتمعية سابقة أقيمت بالتعاون مع Artiva في فرع ستانلي. تُعرض للأرشيف المرجعي فقط — الحجز غير متاح.",
          meta: "٢٢ أكتوبر ٢٠٢٦ · ٥–٩ مساءً · ستانلي",
          imageSrc: "/gallery/artiva-bedazzling.webp",
          imageAlt: "بوستر أرشيفي لورشة أيوة وArtiva",
          floatSrc: "/showcase/badge-mosaic.webp",
          badge: "فعالية سابقة",
          note: "لا توجد فعاليات قادمة مؤكدة.",
        },
      ],
      cta: "اكتشف التجربة",
    },
    reels: {
      eyebrow: "من جوه البار · الإسكندرية",
      title: "أجواء أيوة.",
      subtitle:
        "لقطات حقيقية من استخلاص الإسبريسو، المشروبات المنعشة، ورش العمل، وقعدة الصحاب جوه الكافيه.",
      hoverHint: "مرّر الماوس للتشغيل · اضغط على الموبايل",
      note: "ريلز أصلية مقدمة من البراند للمراجعة الخاصة",
      playLabel: "تشغيل الفيديو",
      pauseLabel: "إيقاف الفيديو",
      muteLabel: "كتم الصوت",
      unmuteLabel: "تشغيل الصوت",
      items: [
        {
          id: "espresso-craft",
          title: "استخلاص الإسبريسو",
          tag: "الباريستا",
          src: "/reels/espresso-craft.mp4",
          poster: "/reels/espresso-craft.webp",
        },
        {
          id: "aiwa-cup-ring",
          title: "اطلب مزاجك",
          tag: "منذ ٢٠٢٠",
          src: "/reels/aiwa-cup-ring.mp4",
          poster: "/reels/aiwa-cup-ring.webp",
        },
        {
          id: "lemon-mint-blend",
          title: "ليمون نعناع فريش",
          tag: "أيوة فريش",
          src: "/reels/lemon-mint-blend.mp4",
          poster: "/reels/lemon-mint-blend.webp",
        },
        {
          id: "focus-roast",
          title: "تركيز وقهوة",
          tag: "Focus Zone",
          src: "/reels/focus-roast.mp4",
          poster: "/reels/focus-roast.webp",
        },
        {
          id: "mojito-share",
          title: "لحظة الموهيتو",
          tag: "موهيتو",
          src: "/reels/mojito-share.mp4",
          poster: "/reels/mojito-share.webp",
        },
        {
          id: "artiva-workshop",
          title: "ورشة الفسيفساء",
          tag: "أرشيف",
          src: "/reels/artiva-workshop.mp4",
          poster: "/reels/artiva-workshop.webp",
        },
        {
          id: "cafe-hangout",
          title: "أجواء الصحاب",
          tag: "ستانلي",
          src: "/reels/cafe-hangout.mp4",
          poster: "/reels/cafe-hangout.webp",
        },
        {
          id: "table-shoot",
          title: "لقطات من الترابيزة",
          tag: "كواليس البار",
          src: "/reels/table-shoot.mp4",
          poster: "/reels/table-shoot.webp",
        },
      ],
    },
    lookbook: {
      eyebrow: "معرض صور فاشون · الإسكندرية",
      title: "أحسن صور في المكان.",
      subtitle:
        "لقطات مختارة بأسلوب المجلات من مشروباتنا، إضاءة الكافيه، الكوكيز، وأركان الإسكندرية. اضغط على أي صورة لعرضها كاملة.",
      marquee:
        "ألبوم أيوة ✦ إسبريسو ✦ كوكيز ✦ مزاج حلو ✦ ستانلي ✦ سيدي جابر ✦ ",
      openLabel: "عرض الصورة",
      closeLabel: "إغلاق العرض",
      prevLabel: "الصورة السابقة",
      nextLabel: "الصورة التالية",
      note: "صور أصلية مقدمة من البراند للمراجعة الخاصة",
      items: [
        {
          id: "lb-dirty",
          src: "/gallery/dirty-espresso.webp",
          title: "ديرتي إسبريسو",
          tag: "Signature",
          caption: "طبقات لبن بارد مع شوت إسبريسو مركز في كوب أيوة البرتقالي.",
          span: "5",
          aspect: "portrait",
          parallax: "up",
        },
        {
          id: "lb-cookies",
          src: "/gallery/cookies-latte.webp",
          title: "القهوة والكوكيز",
          tag: "كوكيز وقهوة",
          caption: "ترابيزة مشمسة تجمع الكوكيز الطازة جنب فنجان لاتيه آرت.",
          span: "4",
          aspect: "tall",
          parallax: "down",
        },
        {
          id: "lb-mojito",
          src: "/gallery/mojito-cherry.webp",
          title: "موهيتو شيري",
          tag: "البار البارد",
          caption: "لون الكريز الأحمر مع الليمون والثلج على خلفية الطوب الدافية.",
          span: "3",
          aspect: "tall",
          parallax: "up",
        },
        {
          id: "lb-wall",
          src: "/gallery/coffee-day-wall.webp",
          title: "ركن أيوة",
          tag: "المكان",
          caption: "لقطة اليوم العالمي للقهوة جنب لوحة «أيوة» المعلقة على الحائط.",
          span: "4",
          aspect: "editorial",
          parallax: "down",
        },
        {
          id: "lb-latte",
          src: "/gallery/latte-story.webp",
          title: "كل فنجان له حكاية",
          tag: "لاتيه آرت",
          caption: "رغوة ناعمة مرسومة طازة على خشب دافي.",
          span: "5",
          aspect: "portrait",
          parallax: "up",
        },
        {
          id: "lb-croissant",
          src: "/gallery/croissant-layers.webp",
          title: "طبقات الكرواسون",
          tag: "مخبوزات",
          caption: "كرواسون طازة مقرمش بحشوة غنية لفطار سريع.",
          span: "3",
          aspect: "portrait",
          parallax: "down",
        },
        {
          id: "lb-mocha",
          src: "/gallery/mocha-frappe.webp",
          title: "موكا فرابيه",
          tag: "مثلّج",
          caption: "مزيج شوكولاتة كريمي مع طبقة كريمة على خلفية صفراء حيوية.",
          span: "3",
          aspect: "tall",
          parallax: "up",
        },
        {
          id: "lb-vibes",
          src: "/gallery/good-drinks-vibes.webp",
          title: "مشروبات وأجواء",
          tag: "أجواء",
          caption: "مشروب فواكه منعش وسط إضاءة الكافيه الذهبية.",
          span: "5",
          aspect: "editorial",
          parallax: "down",
        },
        {
          id: "lb-lemon",
          src: "/gallery/lemon-mint-table.webp",
          title: "ليمون بالنعناع",
          tag: "أيوة فريش",
          caption: "ليمون فريش مع نعناع طازج متقدم ساقع.",
          span: "4",
          aspect: "portrait",
          parallax: "up",
        },
        {
          id: "lb-focus",
          src: "/gallery/focus-laptop.webp",
          title: "أول حاجة قهوة وكوكي",
          tag: "Focus Zone",
          caption: "جلسة لابتوب وتركيز مع كوب أيوة وكوكي شوكولاتة.",
          span: "4",
          aspect: "portrait",
          parallax: "down",
        },
        {
          id: "lb-pull",
          src: "/gallery/espresso-pull.webp",
          title: "استخلاص الإسبريسو",
          tag: "حرفية",
          caption: "كريمة ذهبية نازلة مباشرة من الماكينة.",
          span: "4",
          aspect: "tall",
          parallax: "up",
        },
        {
          id: "lb-refresh",
          src: "/gallery/refresh-mind.webp",
          title: "جدّد مزاجك",
          tag: "حملة",
          caption: "كوب أيوة البرتقالي المميز على خلفية صفراء خاطفة للعين.",
          span: "4",
          aspect: "portrait",
          parallax: "down",
        },
      ],
    },
    branches: {
      eyebrow: "الإسكندرية، مصر",
      title: "اعرف فرعك.",
      subtitle:
        "فرعان موثقان في الإسكندرية. المواعيد وأرقام التواصل المعروضة مأخوذة من مصادر مرجعية وتحتاج لتأكيد الإدارة.",
      disclaimer:
        "توافر المنتجات والأسعار في هذا العرض يعتمد على لقطة مرجعية لفرع سيدي جابر (١٧ أكتوبر ٢٠٢٦). توافر قائمة ستانلي غير مؤكد.",
      selectCta: "اختار الفرع للطلب",
      selectedBadge: "مختار للاستلام التجريبي",
      selectedToast: (name) => `تم اختيار فرع ${name} للاستلام التجريبي`,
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
      mood: "اختار مودك",
      builder: "صمّم كوبك",
      gifts: "كروت هدية",
      about: "عن أيوة",
      branches: "الفروع",
      experience: "التجربة",
      cart: "حقيبتك",
      checkout: "إتمام الطلب",
      "order-confirmation": "تأكيد تجريبي",
    },
    quickSearch: {
      triggerLabel: "ابحث في المنيو",
      shortcutHint: "Ctrl K",
      title: "بحث سريع",
      placeholder: "ابحث في ٦٤ منتج — إسبريسو، كوكي، لوتس…",
      emptyState: "مفيش نتائج مطابقة. جرّب إسبريسو، كوكي، أو لوتس.",
      quickLinksHeading: "انتقال سريع",
      productsHeading: "مختارات سريعة · معاينة 3D",
      resultsHeading: (count) => `${count} ${count === 1 ? "نتيجة" : "نتائج"}`,
      fromPrefix: "من ",
      addCta: "أضف",
      customizeCta: "خيارات",
      addedToast: (name) => `تمت إضافة ${name} للحقيبة`,
      cappedToast: "وصلت للحد الأقصى ٩٩ من الصنف ده",
      clearLabel: "مسح البحث",
      closeLabel: "إغلاق البحث",
      escHint: "ESC",
    },
  },
};
