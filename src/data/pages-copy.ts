export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  tag: string;
}

export interface BranchDetailCopy {
  id: "stanley" | "sidi-gaber";
  name: string;
  areaTag: string;
  address: string;
  plusCode: string;
  areaDetail: string;
  coordinates?: string;
  hoursLabel: string;
  hoursRange: string;
  hoursNote: string;
  services: string[];
  caveat: string;
  mediaKind: "reference" | "placeholder";
  mediaSrc?: string;
  mediaAlt: string;
  mediaBadge: string;
  placeholderTitle?: string;
  placeholderSubtitle?: string;
}

export interface ReferencePhoneEntry {
  number: string;
  source: string;
  note: string;
}

export const pagesCopy = {
  en: {
    controls3d: {
      rotateLeft: "Rotate left",
      rotateRight: "Rotate right",
      reset: "Reset",
      loading3d: "Loading 3D…",
      stillPreview: "3D concept preview",
      concept3dTag: "3D Concept · interactive stage",
    },
    about: {
      eyebrow: "AIWA / ABOUT · PRIVATE DEMO",
      title: "Coffee & Cookies",
      titleEm: "Since 2020.",
      heroChapters: [
        ["Coffee & Cookies", "Since 2020."],
        ["Crafted for", "Alexandria."],
        ["Espresso Meets", "Crunch."],
      ] as ReadonlyArray<readonly [string, string]>,
      skipLabel: "Skip to story",
      marqueeItems: [
        "Since 2020",
        "Alexandria",
        "Coffee & Cookies",
        "Stanley",
        "Sidi Gaber",
      ] as readonly string[],
      subtitle:
        "An upbeat coffee-and-cookies concept rooted in Alexandria, Egypt — built around everyday espresso rituals, iced drinks, fresh juices, and warm cookies across two city locations.",
      conceptBadge: "3D Concept · illustrative packaging",
      heroEspressoAlt: "Blender 3D concept render of AIWA cup and coffee beans",
      heroCookieAlt: "Blender 3D concept render of broken chocolate chip cookie",
      stats: [
        { value: "2020", label: "Public est. statement" },
        { value: "2", label: "Alexandria branches" },
        { value: "64", label: "Reference menu items" },
        { value: "11", label: "Catalog categories" },
      ],
      coffeeStory: {
        eyebrow: "01 · The Coffee Side",
        title: "Built for quick stops and slow mornings.",
        body: "From single and double Espresso, Cortado, and Flat White to Spanish Latte (hot or cold), Turkish coffee, fresh juices, and mojitos — the Sidi Gaber reference menu (17 October 2026) balances daily classics with playful cold drinks.",
        note: "Public reference snapshot only. No unverified bean origin, roasting claim, or founder narrative is invented here.",
        imageSrc: "/reference/espresso-morning.jpg",
        imageAlt: "Public directory reference photo of espresso pouring at AIWA",
        imageBadge: "Public reference photo · directory copy",
      },
      cookieStory: {
        eyebrow: "02 · The Cookie Side",
        title: "Signature cookies paired right alongside the cup.",
        body: "Double Chocolate, Red Velvet, Nutella, Lotus, and Oatmeal & Walnuts sit at the heart of AIWA's identity — available on their own or paired inside five coffee-and-cookie bundles, with optional espresso shot or flavor additions (+25 EGP each in public menu notes).",
        note: "Official recipes, allergens, and current pricing require confirmation from management.",
        imageSrc: "/reference/cookies-stack.jpg",
        imageAlt: "Public directory reference photo of stacked AIWA cookies",
        imageBadge: "Public reference photo · directory copy",
        conceptAlt: "Blender 3D concept render of cracked chocolate chip cookie",
      },
      lifestyle: {
        eyebrow: "03 · Alexandria Rhythm",
        title: "Corniche hangouts & railway station speed.",
        body: "AIWA connects two distinct Alexandria moods: the Stanley Corniche branch (where brand content promoted a Focus Zone, message-ahead pickup, and community workshops) and Sidi Gaber Railway Station (serving daily commuters and travelers near the ticket desk).",
        note: "Historical promo imagery may display older pricing or hours — never treat promotional overlays as active offers.",
        primarySrc: "/reference/lifestyle-vibes.jpg",
        primaryAlt: "Public reference image of an iced fruit drink inside AIWA",
        primaryCaption: "Public reference graphic · directory copy",
        secondarySrc: "/reference/lifestyle-morning.jpg",
        secondaryAlt:
          "Historical October promotional image showing croissant, latte, and laptop",
        secondaryCaption:
          "Historical promo image (120 EGP overlay is archived, not an active offer)",
      },
      gallery: {
        eyebrow: "Public Research Pack",
        title: "Reference Gallery.",
        subtitle:
          "Untouched directory reference copies included strictly for private concept review. Original high-resolution photography and brand permission are required before any public release.",
        items: [
          {
            id: "g-open",
            src: "/reference/espresso-open.jpg",
            alt: "Espresso extraction reference image with 7 AM–11 PM overlay",
            caption: "Espresso pull · archived hours overlay",
            tag: "Historical promo",
          },
          {
            id: "g-crunch",
            src: "/reference/cookie-crunch.jpg",
            alt: "Cookie promotional artwork reading Unlock the Crunch",
            caption: "Cookie artwork · Unlock the Crunch",
            tag: "Reference graphic",
          },
          {
            id: "g-drinks",
            src: "/reference/drinks-mood.jpg",
            alt: "Iced Long Black and Iced Latte comparison artwork",
            caption: "Iced Long Black & Iced Latte",
            tag: "Reference graphic",
          },
          {
            id: "g-cherry",
            src: "/reference/mojito-cherry.jpg",
            alt: "Mojito Cherry reference photo",
            caption: "Mojito Cherry · iced cup mark",
            tag: "Reference photo",
          },
          {
            id: "g-lemon",
            src: "/reference/lemon-mint.jpg",
            alt: "Lemon Mint fresh juice reference photo",
            caption: "Lemon Mint · AIWA Fresh",
            tag: "Reference photo",
          },
          {
            id: "g-morning",
            src: "/reference/lifestyle-morning.jpg",
            alt: "Morning croissant and coffee laptop reference photo",
            caption: "Croissant & coffee · Focus Zone mood",
            tag: "Historical promo",
          },
        ] as GalleryItem[],
      },
      cta: {
        eyebrow: "Ready to explore?",
        title: "Taste the full 64-item reference menu.",
        subtitle:
          "Try bilingual search, interactive 3D concept previews, and our simulated pickup bag.",
        primary: "Explore menu",
        secondary: "Find a branch",
      },
    },
    branches: {
      eyebrow: "AIWA / BRANCHES · ALEXANDRIA",
      title: "Two Alexandria",
      titleEm: "Locations.",
      heroChapters: [
        ["Two Alexandria", "Locations."],
        ["Stanley", "Corniche."],
        ["Sidi Gaber", "Station."],
      ] as ReadonlyArray<readonly [string, string]>,
      skipLabel: "Skip to branches",
      marqueeItems: [
        "Stanley Corniche",
        "Sidi Gaber Station",
        "Alexandria",
        "Takeaway & Pickup",
        "Good Mood",
      ] as readonly string[],
      subtitle:
        "Listed branch details gathered from public directory snapshots. Opening hours, phone allocation, and Stanley menu availability require management confirmation.",
      activeLabel: "Active simulated pickup branch",
      menuNotice:
        "This demo uses the Sidi Gaber reference menu (17 October 2026) for both branches in simulated checkout. Stanley availability is unconfirmed.",
      selectCta: "Select for simulated pickup",
      selectedBadge: "Selected for simulated pickup",
      selectedToast: (name: string) =>
        `${name} selected for simulated pickup (session memory only)`,
      openMenuCta: "Order demo from menu",
      goCheckoutCta: "Go to checkout",
      directionsCta: "Open Google Maps",
      list: [
        {
          id: "stanley",
          name: "Stanley",
          areaTag: "Corniche · Branch 01",
          address: "First Tower, next to Fathallah Stanley, Alexandria",
          plusCode: "6XJ3+XGM",
          areaDetail: "Abd El-Rahman Shokry, Fleming, El Raml 1",
          hoursLabel: "Daily (listed)",
          hoursRange: "08:00–01:00",
          hoursNote: "Requires management confirmation",
          services: [
            "Focus Zone (promoted in public content)",
            "Coffee on the Go pickup",
            "Past community workshops",
          ],
          caveat:
            "Stanley menu availability and pricing are unconfirmed; simulated checkout reuses the Sidi Gaber reference catalog.",
          mediaKind: "reference",
          mediaSrc: "/reference/stanley-map-cup.jpg",
          mediaAlt: "Public promotional graphic showing AIWA Stanley map and iced cup",
          mediaBadge: "Public reference graphic · not an official storefront photo",
        },
        {
          id: "sidi-gaber",
          name: "Sidi Gaber Railway Station",
          areaTag: "Station · Branch 02",
          address:
            "First floor, near air-conditioned class ticket desk, railway station, Alexandria",
          plusCode: "6W9V+P68",
          areaDetail: "Abou Quer, Sidi Gaber",
          coordinates: "31.2192797, 29.943078",
          hoursLabel: "Daily (listed)",
          hoursRange: "07:00–23:00",
          hoursNote: "Requires management confirmation",
          services: [
            "Commuter & traveler takeaway",
            "Quick coffee stop",
            "Source of 17 Oct 2026 menu snapshot",
          ],
          caveat:
            "Do not assume Stanley Focus Zone or workshop space is available at the railway station branch.",
          mediaKind: "placeholder",
          mediaAlt: "No verified storefront photograph supplied for Sidi Gaber",
          mediaBadge: "Honest placeholder · no fake storefront",
          placeholderTitle: "Storefront photo not supplied",
          placeholderSubtitle:
            "Verified railway station coordinates from research pack — awaiting official branch photography.",
        },
      ] as BranchDetailCopy[],
      discrepancy: {
        eyebrow: "Data transparency & discrepancies",
        title: "Reference contact numbers & hours variance.",
        subtitle:
          "Public sources list three different phone numbers and overlapping hours. Listed strictly for reference — no live calls, orders, or WhatsApp messages are transmitted from this demo.",
        phonesHeading: "Reference phone candidates (unconfirmed)",
        phones: [
          {
            number: "01112290266",
            source: "Social mirror",
            note: "Branch assignment unconfirmed",
          },
          {
            number: "01122290266",
            source: "Elmenus listing",
            note: "Differs by one digit from social mirror",
          },
          {
            number: "01100333285",
            source: "Station directories",
            note: "Listed alongside a WhatsApp directory link",
          },
        ] as ReferencePhoneEntry[],
        hoursHeading: "Opening hours discrepancy",
        hoursItems: [
          { label: "Stanley (Elmenus)", value: "08:00–01:00" },
          { label: "Sidi Gaber (directory)", value: "07:00–23:00" },
          { label: "Social mirror (unassigned)", value: "07:00–01:00" },
        ],
        hoursFootnote:
          "Confirm official opening hours, WhatsApp link, and exact pin locations with AIWA management before launch.",
      },
    },
    experience: {
      eyebrow: "AIWA / EXPERIENCE & EVENTS",
      title: "More Than",
      titleEm: "Coffee.",
      heroChapters: [
        ["More Than", "Coffee."],
        ["Work, Sip &", "Unwind."],
        ["Community", "Archive."],
      ] as ReadonlyArray<readonly [string, string]>,
      skipLabel: "Skip to experience",
      marqueeItems: [
        "Focus Zone",
        "Coffee on the Go",
        "Workshop Archive",
        "Artiva Mosaic",
        "Alexandria",
      ] as readonly string[],
      subtitle:
        "Spaces, quick takeaway rituals, and archived workshops drawn strictly from public AIWA content — zero fabricated upcoming events or active promos.",
      heroImageAlt: "Public reference image of AIWA iced drink atmosphere",
      heroBadge: "Public reference image · private demo",
      heroCta: "Try simulated booking preview",
      heroSecondary: "Explore menu",
      highlights: [
        {
          id: "focus",
          eyebrow: "Stanley · Corniche",
          title: "Stanley Focus Zone",
          description:
            "Public October posts promoted a Focus Zone at Stanley for studying, remote work, and relaxed laptop sessions over coffee and cookies. Not verified at Sidi Gaber Railway Station.",
          meta: "Stanley branch · historical promotional context",
          imageSrc: "/reference/lifestyle-morning.jpg",
          imageAlt: "Historical promo showing croissant, coffee, and laptop",
          imageBadge: "Historical promo (archived 120 EGP overlay)",
        },
        {
          id: "pickup",
          eyebrow: "Takeaway & Commuters",
          title: "Coffee on the Go",
          description:
            "Message-ahead pickup was featured for Stanley Corniche alongside fast daily takeaway inside Sidi Gaber Railway Station. This demo simulates pickup purely in your browser.",
          meta: "Simulated pickup flow · no live orders sent",
          imageSrc: "/showcase/latte.webp",
          imageAlt: "Blender 3D concept render of AIWA iced latte tumbler",
          imageBadge: "3D Concept · illustrative packaging",
        },
      ],
      events: {
        eyebrow: "Events & Workshops",
        title: "Workshop Archive.",
        subtitle:
          "Only verified historical activity is listed here. No upcoming schedule is invented.",
        upcomingTitle: "No confirmed upcoming events",
        upcomingBody:
          "We do not display fabricated workshop dates, seats, or promotions. Confirm future events directly with AIWA's official social channels — or test the simulated booking preview below.",
        upcomingCta: "Open simulated preview",
        archiveBadge: "Past Event",
        archiveTitle: "Mosaic Art Workshop with Artiva",
        archiveMeta: "22 October 2026 · 5–9 pm · Stanley Branch",
        archiveSummary:
          "Archived community workshop advertised on 17 October 2026 with Artiva at the Stanley branch. Historical post noted materials and one drink included via DM reservations. Bookings are closed.",
        archiveCta: "View Archive Details",
        dialogEyebrow: "Archived Event Record · Past",
        dialogClose: "Close",
        dialogDetails: [
          { label: "Status", value: "Past Event — bookings closed" },
          { label: "Date & Time", value: "22 October 2026 · 5–9 pm" },
          { label: "Location", value: "Stanley Branch (Corniche)" },
          { label: "Partner", value: "Artiva" },
          {
            label: "Historical note",
            value: "Original post mentioned materials & a drink included; DM reservation.",
          },
          {
            label: "Source record",
            value: "Public social mirror snapshot dated 17 October 2026",
          },
        ],
        dialogDisclaimer:
          "Displayed strictly as historical proof of community programming. No live tickets or reservations exist.",
      },
      booking: {
        eyebrow: "Interactive Demo Only",
        title: "Simulated Booking Preview.",
        badge: "Demo preview only — fictitious test data · not sent or saved",
        subtitle:
          "Preview how a future workshop or Focus Zone reservation flow could work. Inputs stay solely in temporary page memory and vanish on refresh.",
        fillSample: "Fill sample test data",
        typeLabel: "Preview experience type",
        types: [
          {
            id: "workshop",
            label: "Demo Workshop Preview",
            desc: "Sample creative session flow (not a live event)",
          },
          {
            id: "focus",
            label: "Stanley Focus Zone Preview",
            desc: "Sample desk/seat request (not live availability)",
          },
        ],
        seatsLabel: "Simulated seats (1–4)",
        slotLabel: "Simulated time slot",
        slots: [
          { id: "morning", label: "Morning demo (10:00–12:00)" },
          { id: "afternoon", label: "Afternoon demo (14:00–16:00)" },
          { id: "evening", label: "Evening demo (18:00–20:00)" },
        ],
        nameLabel: "Test guest name",
        namePlaceholder: "e.g. Demo Guest",
        phoneLabel: "Test mobile number",
        phonePlaceholder: "01000000000",
        phoneHint: "Fictitious 11-digit Egyptian format starting with 01.",
        notesLabel: "Optional demo note",
        notesPlaceholder: "e.g. Testing simulated booking UX",
        submitBtn: "Preview simulated booking",
        submittingBtn: "Preparing preview…",
        errors: {
          nameRequired: "Please enter a test name (at least 2 characters).",
          phoneInvalid: "Enter a fictitious 11-digit Egyptian number starting with 01.",
          notesTooLong: "Notes must be 200 characters or fewer.",
          seatsInvalid: "Choose between 1 and 4 simulated seats.",
        },
        result: {
          badge: "Simulated preview — not sent to AIWA",
          title: "Preview Created!",
          subtitle:
            "This fictitious booking preview exists only in memory on this screen. Nothing was transmitted or saved to browser storage.",
          refLabel: "Simulated reference",
          typeLabel: "Experience",
          seatsLabel: "Seats",
          slotLabel: "Slot",
          guestLabel: "Test guest",
          notesLabel: "Notes",
          resetBtn: "Reset preview",
        },
      },
      moments: {
        eyebrow: "Historic Reference Moments",
        title: "From public snapshots.",
        subtitle:
          "Archived directory imagery showing drink styles and seasonal posts. Not active offers.",
        items: [
          {
            id: "m-drinks",
            src: "/reference/drinks-mood.jpg",
            alt: "Iced Long Black and Iced Latte comparison",
            caption: "Iced Long Black & Iced Latte",
            tag: "Archive graphic",
          },
          {
            id: "m-cherry",
            src: "/reference/mojito-cherry.jpg",
            alt: "Mojito Cherry cup photo",
            caption: "Mojito Cherry snapshot",
            tag: "Directory photo",
          },
          {
            id: "m-lemon",
            src: "/reference/lemon-mint.jpg",
            alt: "Lemon Mint drink photo",
            caption: "Lemon Mint · AIWA Fresh",
            tag: "Directory photo",
          },
        ] as GalleryItem[],
      },
    },
  },
  ar: {
    controls3d: {
      rotateLeft: "تدوير لليسار",
      rotateRight: "تدوير لليمين",
      reset: "إعادة",
      loading3d: "جاري تحميل 3D…",
      stillPreview: "معاينة 3D ثابتة",
      concept3dTag: "مجسم 3D توضيحي · منصة تفاعلية",
    },
    about: {
      eyebrow: "أيوة / عن البراند · عرض خاص",
      title: "قهوة وكوكيز",
      titleEm: "منذ ٢٠٢٠.",
      heroChapters: [
        ["قهوة وكوكيز", "منذ ٢٠٢٠."],
        ["من قلب", "الإسكندرية."],
        ["الإسبريسو", "مع القرمشة."],
      ] as ReadonlyArray<readonly [string, string]>,
      skipLabel: "تخطّي للقصة",
      marqueeItems: [
        "منذ ٢٠٢٠",
        "الإسكندرية",
        "قهوة وكوكيز",
        "ستانلي",
        "سيدي جابر",
      ] as readonly string[],
      subtitle:
        "تجربة قهوة وكوكيز حيوية من قلب الإسكندرية — معمولة لطقوس الإسبريسو اليومية، المشروبات المثلجة، العصاير الفريش، والكوكيز الدافئة في فرعين بالمدينة.",
      conceptBadge: "مجسم 3D توضيحي · تغليف تخيلي",
      heroEspressoAlt: "مجسم 3D توضيحي لكوب أيوة وحبوب القهوة",
      heroCookieAlt: "مجسم 3D توضيحي لكوكي شوكولاتة مكسورة",
      stats: [
        { value: "٢٠٢٠", label: "سنة البداية المعلنة" },
        { value: "٢", label: "فرع في الإسكندرية" },
        { value: "٦٤", label: "منتج في القائمة المرجعية" },
        { value: "١١", label: "قسم في المنيو" },
      ],
      coffeeStory: {
        eyebrow: "٠١ · حكاية القهوة",
        title: "معمولة للوقفات السريعة والصباح الهادي.",
        body: "من الإسبريسو سنجل ودبل، والكورتادو، والفلات وايت، لحد السبانيش لاتيه (سخن أو بارد)، والقهوة التركي، والعصاير الفريش، والموهيتو — قائمة سيدي جابر المرجعية (١٧ أكتوبر ٢٠٢٦) بتجمع بين الكلاسيكيات والمشروبات المنعشة.",
        note: "بيانات مرجعية عامة فقط. مفيش أي قصص مؤسسين أو مصادر بن غير موثقة متألّفة هنا.",
        imageSrc: "/reference/espresso-morning.jpg",
        imageAlt: "صورة مرجعية لاستخلاص الإسبريسو في أيوة",
        imageBadge: "صورة مرجعية عامة · نسخة دليل",
      },
      cookieStory: {
        eyebrow: "٠٢ · حكاية الكوكيز",
        title: "كوكيز مميزة معمولة تكمّل الفنجان.",
        body: "دبل شوكولاتة، ريد فيلفيت، نوتيلا، لوتس، وشوفان بعين الجمل هما قلب هوية أيوة — لوحدهم أو جوه ٥ باقات قهوة وكوكيز مع إمكانية إضافة شوت إسبريسو أو نكهة (+٢٥ ج.م لكل إضافة حسب القوائم العامة).",
        note: "الوصفات الرسمية، مسببات الحساسية، والأسعار الحالية تحتاج تأكيد الإدارة.",
        imageSrc: "/reference/cookies-stack.jpg",
        imageAlt: "صورة مرجعية لرصّة كوكيز أيوة",
        imageBadge: "صورة مرجعية عامة · نسخة دليل",
        conceptAlt: "مجسم 3D توضيحي لكوكي مكسورة",
      },
      lifestyle: {
        eyebrow: "٠٣ · إيقاع الإسكندرية",
        title: "أجواء الكورنيش وسرعة محطة القطار.",
        body: "أيوة بيجمع بين حالتين مختلفتين في الإسكندرية: فرع ستانلي على الكورنيش (اللي اتروج فيه لـ Focus Zone واستلام Coffee on the Go وورش مجتمعية)، ومحطة سيدي جابر لخدمة المسافرين والركاب جنب شباك التذاكر.",
        note: "صور الحملات القديمة ممكن يظهر عليها أسعار أو مواعيد أرشيفية — ليست عروضاً سارية.",
        primarySrc: "/reference/lifestyle-vibes.jpg",
        primaryAlt: "صورة مرجعية لمشروب بارد داخل أيوة",
        primaryCaption: "جرافيك مرجعي عام · نسخة دليل",
        secondarySrc: "/reference/lifestyle-morning.jpg",
        secondaryAlt: "صورة ترويجية قديمة من أكتوبر لكرواسون ولاتيه ولابتوب",
        secondaryCaption:
          "صورة حملة أرشيفية (سعر ١٢٠ ج.م المكتوب قديم ومش عرض حالي)",
      },
      gallery: {
        eyebrow: "ملف البحث المرجعي",
        title: "معرض المراجع.",
        subtitle:
          "نسخ مرجعية عامة غير معدّلة للمراجعة الخاصة فقط. لازم الحصول على الصور الأصلية عالية الدقة وموافقة البراند قبل أي نشر عام.",
        items: [
          {
            id: "g-open",
            src: "/reference/espresso-open.jpg",
            alt: "صورة استخلاص إسبريسو بمواعيد مرجعية",
            caption: "إسبريسو · مواعيد أرشيفية على الصورة",
            tag: "حملة قديمة",
          },
          {
            id: "g-crunch",
            src: "/reference/cookie-crunch.jpg",
            alt: "تصميم ترويجي لكوكي Unlock the Crunch",
            caption: "تصميم كوكي · Unlock the Crunch",
            tag: "جرافيك مرجعي",
          },
          {
            id: "g-drinks",
            src: "/reference/drinks-mood.jpg",
            alt: "مقارنة آيس لونج بلاك وآيس لاتيه",
            caption: "آيس لونج بلاك وآيس لاتيه",
            tag: "جرافيك مرجعي",
          },
          {
            id: "g-cherry",
            src: "/reference/mojito-cherry.jpg",
            alt: "صورة مرجعية لموهيتو شيري",
            caption: "موهيتو شيري · كوب بارد",
            tag: "صورة مرجعية",
          },
          {
            id: "g-lemon",
            src: "/reference/lemon-mint.jpg",
            alt: "صورة مرجعية لليمون بالنعناع",
            caption: "ليمون بالنعناع · أيوة فريش",
            tag: "صورة مرجعية",
          },
          {
            id: "g-morning",
            src: "/reference/lifestyle-morning.jpg",
            alt: "صورة كرواسون وقهوة مع لابتوب",
            caption: "كرواسون وقهوة · أجواء Focus Zone",
            tag: "حملة قديمة",
          },
        ] as GalleryItem[],
      },
      cta: {
        eyebrow: "جاهز تستكشف؟",
        title: "شوف القائمة المرجعية الكاملة (٦٤ منتج).",
        subtitle:
          "جرّب البحث بالعربي والإنجليزي، معاينة الـ 3D التفاعلية، ومحاكاة السلة والطلب.",
        primary: "اكتشف القائمة",
        secondary: "اعرف الفرع",
      },
    },
    branches: {
      eyebrow: "أيوة / الفروع · الإسكندرية",
      title: "فرعين في",
      titleEm: "الإسكندرية.",
      heroChapters: [
        ["فرعين في", "الإسكندرية."],
        ["كورنيش", "ستانلي."],
        ["محطة", "سيدي جابر."],
      ] as ReadonlyArray<readonly [string, string]>,
      skipLabel: "تخطّي للفروع",
      marqueeItems: [
        "كورنيش ستانلي",
        "محطة سيدي جابر",
        "الإسكندرية",
        "استلام سريع",
        "مزاج حلو",
      ] as readonly string[],
      subtitle:
        "بيانات الفروع من لقطات دلائل عامة. المواعيد وتخصيص أرقام التواصل وتوافر قائمة ستانلي تحتاج تأكيد الإدارة.",
      activeLabel: "فرع الاستلام التجريبي الحالي",
      menuNotice:
        "العرض التجريبي بيستخدم القائمة المرجعية لفرع سيدي جابر (١٧ أكتوبر ٢٠٢٦) للفرعين في محاكاة الدفع. توافر قائمة ستانلي غير مؤكد.",
      selectCta: "اختار للاستلام التجريبي",
      selectedBadge: "مختار للاستلام التجريبي",
      selectedToast: (name: string) =>
        `تم اختيار ${name} للاستلام التجريبي (في الذاكرة فقط)`,
      openMenuCta: "تصفح المنيو",
      goCheckoutCta: "اذهب لإتمام الطلب",
      directionsCta: "افتح Google Maps",
      list: [
        {
          id: "stanley",
          name: "ستانلي",
          areaTag: "الكورنيش · فرع ٠١",
          address: "فيرست تاور، بجوار فتح الله ستانلي، الإسكندرية",
          plusCode: "6XJ3+XGM",
          areaDetail: "عبد الرحمن شكري، فلمنج، الرمل ١",
          hoursLabel: "يومياً (مرجعي)",
          hoursRange: "08:00–01:00",
          hoursNote: "تحتاج تأكيد الإدارة",
          services: [
            "Focus Zone (ظهر في محتوى البراند)",
            "استلام Coffee on the Go",
            "ورش مجتمعية سابقة",
          ],
          caveat:
            "توافر منتجات وأسعار ستانلي غير مؤكد؛ محاكاة الدفع بتستخدم قائمة سيدي جابر المرجعية.",
          mediaKind: "reference",
          mediaSrc: "/reference/stanley-map-cup.jpg",
          mediaAlt: "جرافيك ترويجي مرجعي لخريطة أيوة ستانلي مع كوب بارد",
          mediaBadge: "جرافيك مرجعي عام · مش صورة واجهة رسمية",
        },
        {
          id: "sidi-gaber",
          name: "محطة سيدي جابر",
          areaTag: "المحطة · فرع ٠٢",
          address:
            "الدور الأول، بالقرب من شباك تذاكر الدرجات المكيفة، محطة القطار، الإسكندرية",
          plusCode: "6W9V+P68",
          areaDetail: "أبو قير، سيدي جابر",
          coordinates: "31.2192797, 29.943078",
          hoursLabel: "يومياً (مرجعي)",
          hoursRange: "07:00–23:00",
          hoursNote: "تحتاج تأكيد الإدارة",
          services: [
            "تيك أواي سريع للمسافرين",
            "وقفة قهوة داخل المحطة",
            "مصدر لقطة منيو ١٧ أكتوبر ٢٠٢٦",
          ],
          caveat:
            "لا يُفترض وجود Focus Zone أو مساحة ورش في فرع محطة القطار.",
          mediaKind: "placeholder",
          mediaAlt: "لم تتوفر صورة واجهة رسمية لفرع سيدي جابر",
          mediaBadge: "عنصر نائب صادق · بدون صورة واجهة مزيفة",
          placeholderTitle: "صورة الواجهة غير متوفرة",
          placeholderSubtitle:
            "إحداثيات محطة القطار الموثقة من ملف البحث — في انتظار الصور الرسمية من الإدارة.",
        },
      ] as BranchDetailCopy[],
      discrepancy: {
        eyebrow: "شفافية البيانات والاختلافات",
        title: "أرقام التواصل المرجعية وتضارب المواعيد.",
        subtitle:
          "المصادر العامة بتعرض ٣ أرقام مختلفة ومواعيد متداخلة. معروضة كمرجع فقط — مفيش أي مكالمات أو طلبات أو رسائل واتساب بتتبعت من الموقع ده.",
        phonesHeading: "أرقام تواصل مرجعية (غير مؤكدة)",
        phones: [
          {
            number: "01112290266",
            source: "مرآة سوشيال",
            note: "تخصيص الفرع غير مؤكد",
          },
          {
            number: "01122290266",
            source: "إدراج Elmenus",
            note: "مختلف برقم واحد عن مرآة السوشيال",
          },
          {
            number: "01100333285",
            source: "دلائل المحطة",
            note: "مذكور مع رابط واتساب في الدليل",
          },
        ] as ReferencePhoneEntry[],
        hoursHeading: "اختلاف مواعيد العمل بين المصادر",
        hoursItems: [
          { label: "ستانلي (Elmenus)", value: "08:00–01:00" },
          { label: "سيدي جابر (دليل عام)", value: "07:00–23:00" },
          { label: "مرآة السوشيال (بدون تحديد فرع)", value: "07:00–01:00" },
        ],
        hoursFootnote:
          "يجب تأكيد المواعيد الرسمية، ورابط الواتساب، ودبوس الخريطة النهائي مع إدارة أيوة قبل أي إطلاق.",
      },
    },
    experience: {
      eyebrow: "أيوة / التجربة والفعاليات",
      title: "أكثر من",
      titleEm: "قهوة.",
      heroChapters: [
        ["أكثر من", "قهوة."],
        ["شغل ومزاج", "وانطلاق."],
        ["أرشيف", "الفعاليات."],
      ] as ReadonlyArray<readonly [string, string]>,
      skipLabel: "تخطّي للتجربة",
      marqueeItems: [
        "Focus Zone",
        "Coffee on the Go",
        "أرشيف الورش",
        "ورشة الفسيفساء",
        "الإسكندرية",
      ] as readonly string[],
      subtitle:
        "المساحات، تجربة التيك أواي السريعة، وأرشيف الورش من محتوى أيوة العام فقط — بدون أي فعاليات قادمة مختلقة أو عروض مزيفة.",
      heroImageAlt: "صورة مرجعية لأجواء أيوة ومشروباتها",
      heroBadge: "صورة مرجعية عامة · عرض خاص",
      heroCta: "جرّب معاينة الحجز التجريبي",
      heroSecondary: "اكتشف القائمة",
      highlights: [
        {
          id: "focus",
          eyebrow: "ستانلي · الكورنيش",
          title: "Stanley Focus Zone",
          description:
            "منشورات أكتوبر العامة روّجت لـ Focus Zone في فرع ستانلي للمذاكرة، الشغل، أو جلسات اللابتوب مع قهوة وكوكيز. غير مؤكدة في فرع محطة سيدي جابر.",
          meta: "فرع ستانلي · سياق حملة أرشيفية",
          imageSrc: "/reference/lifestyle-morning.jpg",
          imageAlt: "صورة حملة قديمة لكرواسون وقهوة ولابتوب",
          imageBadge: "حملة قديمة (سعر ١٢٠ ج.م أرشيفي)",
        },
        {
          id: "pickup",
          eyebrow: "تيك أواي والمسافرين",
          title: "Coffee on the Go",
          description:
            "فكرة الطلب المسبق والاستلام السريع اتقدمت لفرع ستانلي، مع خدمة التيك أواي اليومية داخل محطة سيدي جابر. العرض ده بيحاكي الاستلام في المتصفح بس.",
          meta: "محاكاة استلام فقط · لا توجد طلبات حقيقية",
          imageSrc: "/showcase/latte.webp",
          imageAlt: "مجسم 3D توضيحي لكوب آيس لاتيه",
          imageBadge: "مجسم 3D توضيحي · تغليف تخيلي",
        },
      ],
      events: {
        eyebrow: "الفعاليات والورش",
        title: "أرشيف الورش.",
        subtitle:
          "بنعرض الفعاليات التاريخية الموثقة فقط بدون تأليف أي جدول قادم.",
        upcomingTitle: "لا توجد فعاليات قادمة مؤكدة",
        upcomingBody:
          "مش بنعرض أي تواريخ ورش أو مقاعد أو عروض متألّفة. تابع الحسابات الرسمية لأيوة لأي فعاليات جاية — أو جرّب نموذج معاينة الحجز التجريبي تحت.",
        upcomingCta: "افتح المعاينة التجريبية",
        archiveBadge: "فعالية سابقة",
        archiveTitle: "ورشة فن الفسيفساء مع Artiva",
        archiveMeta: "٢٢ أكتوبر ٢٠٢٦ · ٥–٩ مساءً · فرع ستانلي",
        archiveSummary:
          "ورشة مجتمعية أرشيفية أُعلن عنها يوم ١٧ أكتوبر ٢٠٢٦ بالتعاون مع Artiva في ستانلي. البوست الأصلي ذكر إن الخامات ومشروب واحد شاملين مع الحجز عبر DM. الحجز مغلق.",
        archiveCta: "عرض تفاصيل الأرشيف",
        dialogEyebrow: "سجل فعالية أرشيفي · منتهية",
        dialogClose: "إغلاق",
        dialogDetails: [
          { label: "الحالة", value: "فعالية سابقة — الحجز مغلق" },
          { label: "التاريخ والوقت", value: "٢٢ أكتوبر ٢٠٢٦ · ٥–٩ مساءً" },
          { label: "المكان", value: "فرع ستانلي (الكورنيش)" },
          { label: "الشريك", value: "Artiva" },
          {
            label: "ملاحظة تاريخية",
            value: "البوست ذكر إن الخامات ومشروب شاملين والحجز كان عبر DM.",
          },
          {
            label: "مصدر السجل",
            value: "لقطة مرآة سوشيال عامة بتاريخ ١٧ أكتوبر ٢٠٢٦",
          },
        ],
        dialogDisclaimer:
          "تُعرض فقط كدليل أرشيفي على الأنشطة المجتمعية. مفيش تذاكر أو حجوزات حقيقية.",
      },
      booking: {
        eyebrow: "عرض تفاعلي تجريبي فقط",
        title: "معاينة الحجز التجريبي.",
        badge: "معاينة تجريبية فقط — بيانات وهمية · لا تُرسل ولا تُحفظ",
        subtitle:
          "جرّب إزاي ممكن يشتغل حجز ورشة أو Focus Zone مستقبلاً. البيانات بتفضل في ذاكرة الصفحة بس وبتتمسح مع Refresh.",
        fillSample: "تعبئة بيانات تجريبية",
        typeLabel: "نوع المعاينة",
        types: [
          {
            id: "workshop",
            label: "معاينة ورشة تجريبية",
            desc: "نموذج جلسة إبداعية (ليست فعالية حقيقية)",
          },
          {
            id: "focus",
            label: "معاينة Stanley Focus Zone",
            desc: "نموذج طلب مقعد (ليس توافراً فعلياً)",
          },
        ],
        seatsLabel: "عدد المقاعد التجريبية (١–٤)",
        slotLabel: "الفترة التجريبية",
        slots: [
          { id: "morning", label: "فترة صباحية تجريبية (10:00–12:00)" },
          { id: "afternoon", label: "فترة الظهيرة تجريبية (14:00–16:00)" },
          { id: "evening", label: "فترة مسائية تجريبية (18:00–20:00)" },
        ],
        nameLabel: "اسم تجريبي",
        namePlaceholder: "مثال: ضيف تجريبي",
        phoneLabel: "رقم موبايل تجريبي",
        phonePlaceholder: "01000000000",
        phoneHint: "رقم مصري وهمي من ١١ رقم يبدأ بـ 01.",
        notesLabel: "ملاحظة تجريبية (اختياري)",
        notesPlaceholder: "مثال: تجربة واجهة الحجز",
        submitBtn: "معاينة الحجز التجريبي",
        submittingBtn: "جاري تجهيز المعاينة…",
        errors: {
          nameRequired: "اكتب اسم تجريبي (حرفين على الأقل).",
          phoneInvalid: "اكتب رقم وهمي مصري من ١١ رقم يبدأ بـ 01.",
          notesTooLong: "الملاحظات لازم تكون ٢٠٠ حرف أو أقل.",
          seatsInvalid: "اختار من ١ لـ ٤ مقاعد تجريبية.",
        },
        result: {
          badge: "معاينة تجريبية — لم تُرسل إلى أيوة",
          title: "تم إنشاء المعاينة!",
          subtitle:
            "المعاينة الوهمية دي موجودة في ذاكرة الشاشة دي بس. مفيش أي بيانات اتبعتت أو اتحفظت في المتصفح.",
          refLabel: "الرقم المرجعي التجريبي",
          typeLabel: "التجربة",
          seatsLabel: "المقاعد",
          slotLabel: "الفترة",
          guestLabel: "الاسم التجريبي",
          notesLabel: "الملاحظات",
          resetBtn: "إعادة المعاينة",
        },
      },
      moments: {
        eyebrow: "لحظات مرجعية أرشيفية",
        title: "من لقطات عامة.",
        subtitle:
          "صور دليل أرشيفية بتوضّح أشكال المشروبات والمنشورات الموسمية. ليست عروضاً سارية.",
        items: [
          {
            id: "m-drinks",
            src: "/reference/drinks-mood.jpg",
            alt: "مقارنة آيس لونج بلاك وآيس لاتيه",
            caption: "آيس لونج بلاك وآيس لاتيه",
            tag: "جرافيك أرشيفي",
          },
          {
            id: "m-cherry",
            src: "/reference/mojito-cherry.jpg",
            alt: "صورة كوب موهيتو شيري",
            caption: "لقطة موهيتو شيري",
            tag: "صورة دليل",
          },
          {
            id: "m-lemon",
            src: "/reference/lemon-mint.jpg",
            alt: "صورة مشروب ليمون بالنعناع",
            caption: "ليمون بالنعناع · أيوة فريش",
            tag: "صورة دليل",
          },
        ] as GalleryItem[],
      },
    },
  },
} as const;
