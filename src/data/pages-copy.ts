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
        imageSrc: "/gallery/latte-story.webp",
        imageAlt: "Warm latte art pour at AIWA Café",
        imageBadge: "Supplied brand photo · private demo",
      },
      cookieStory: {
        eyebrow: "02 · The Cookie Side",
        title: "Signature cookies paired right alongside the cup.",
        body: "Double Chocolate, Red Velvet, Nutella, Lotus, and Oatmeal & Walnuts sit at the heart of AIWA's identity — available on their own or paired inside five coffee-and-cookie bundles, with optional espresso shot or flavor additions (+25 EGP each in public menu notes).",
        note: "Official recipes, allergens, and current pricing require confirmation from management.",
        imageSrc: "/gallery/cookies-latte.webp",
        imageAlt: "Assorted AIWA cookies beside fresh latte art",
        imageBadge: "Supplied brand photo · private demo",
        conceptAlt: "Blender 3D concept render of cracked chocolate chip cookie",
      },
      lifestyle: {
        eyebrow: "03 · Alexandria Rhythm",
        title: "Corniche hangouts & railway station speed.",
        body: "AIWA connects two distinct Alexandria moods: the Stanley Corniche branch (where brand content promoted a Focus Zone, message-ahead pickup, and community workshops) and Sidi Gaber Railway Station (serving daily commuters and travelers near the ticket desk).",
        note: "Historical promo imagery may display older pricing or hours — never treat promotional overlays as active offers.",
        primarySrc: "/gallery/good-drinks-vibes.webp",
        primaryAlt: "Iced berry drink glowing inside AIWA Café",
        primaryCaption: "Supplied brand photo · private demo",
        secondarySrc: "/gallery/focus-laptop.webp",
        secondaryAlt: "Guest working on a laptop beside an AIWA cup and chocolate cookie",
        secondaryCaption: "Focus Zone mood · supplied brand photo",
      },
      gallery: {
        eyebrow: "Public Research Pack",
        title: "Reference Gallery.",
        subtitle:
          "Untouched directory reference copies included strictly for private concept review. Original high-resolution photography and brand permission are required before any public release.",
        items: [
          {
            id: "g-dirty",
            src: "/gallery/dirty-espresso.webp",
            alt: "Dirty Espresso poured in the signature orange AIWA cup",
            caption: "Dirty Espresso · signature cup",
            tag: "Signature",
          },
          {
            id: "g-pull",
            src: "/gallery/espresso-pull.webp",
            alt: "Espresso extraction with golden crema",
            caption: "Espresso pull · bar craft",
            tag: "Barista",
          },
          {
            id: "g-pour",
            src: "/gallery/latte-pour.webp",
            alt: "Barista pouring steamed milk into espresso",
            caption: "Coffee Time · latte pour",
            tag: "Hot Bar",
          },
          {
            id: "g-croissant",
            src: "/gallery/croissant-layers.webp",
            alt: "Layered croissant sandwich held at AIWA",
            caption: "Crafted in Layers · croissant",
            tag: "Bakery",
          },
          {
            id: "g-mocha",
            src: "/gallery/mocha-frappe.webp",
            alt: "Mocha Frappe topped with whipped cream",
            caption: "Mocha Frappe · chilled blend",
            tag: "Cold Bar",
          },
          {
            id: "g-cherry",
            src: "/gallery/mojito-cherry.webp",
            alt: "Mojito Cherry cup inside AIWA",
            caption: "Mojito Cherry · iced cup",
            tag: "Mojito",
          },
          {
            id: "g-classic",
            src: "/gallery/mojito-classic.webp",
            alt: "Classic Mojito cup inside AIWA",
            caption: "Mojito Classic · lime & mint",
            tag: "Mojito",
          },
          {
            id: "g-lemon",
            src: "/gallery/lemon-mint-table.webp",
            alt: "Fresh Lemon Mint juice on wooden table",
            caption: "Lemon Mint · AIWA Fresh",
            tag: "Fresh",
          },
          {
            id: "g-wall",
            src: "/gallery/coffee-day-wall.webp",
            alt: "International Coffee Day snapshot with Arabic AIWA sign",
            caption: "AIWA wall · Alexandria",
            tag: "Interior",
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
          mediaKind: "reference",
          mediaSrc: "/showcase/sidi-gaber-map-cup.webp",
          mediaAlt:
            "Concept map graphic showing Sidi Gaber Railway Station layout and an AIWA hot cup",
          mediaBadge: "Concept map graphic · not an official storefront photo",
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
          imageSrc: "/gallery/focus-laptop.webp",
          imageAlt: "Laptop, orange AIWA cup, and cookie on a marble café table",
          imageBadge: "Supplied brand photo · Focus Zone mood",
        },
        {
          id: "pickup",
          eyebrow: "Takeaway & Commuters",
          title: "Coffee on the Go",
          description:
            "Message-ahead pickup was featured for Stanley Corniche alongside fast daily takeaway inside Sidi Gaber Railway Station. This demo simulates pickup purely in your browser.",
          meta: "Simulated pickup flow · no live orders sent",
          imageSrc: "/gallery/dirty-espresso.webp",
          imageAlt: "Two signature orange AIWA takeaway cups featuring Dirty Espresso",
          imageBadge: "Supplied brand photo · takeaway cups",
        },
      ],
      rewards: {
        eyebrow: "AIWA REWARDS · NIGHT SPOT CONCEPT",
        title: "Your Night Spot,",
        titleEm: "Now with Rewards.",
        subtitle:
          "Inspired by the real AIWA Night Spot reel featuring the yellow rewards card and tabletop card games. Tilt and flip the metallic 3D concept card — purely visual preview, zero login or live points.",
        disclosure:
          "Interactive concept preview only · no account, login, or live points balance",
        card: {
          memberTier: "AIWA REWARDS",
          frontTitle: "NIGHT SPOT",
          frontSub: "Alexandria · Est. 2020",
          frontMeta: "CONCEPT · 0000  2020  AIWA  DEMO",
          flipHint: "Tap to flip 180°",
          flipBackHint: "Flip to front",
          backHeading: "Coffee & Cookies Stamps",
          stampsLabel: "Illustrative preview · 5 of 8 sample stamps",
          gamesTag: "Tabletop nights · قعدة · أتوبيس كومبليت",
          conceptBadge: "Concept preview · no live points",
        },
        video: {
          src: "/reels/rewards-night.mp4",
          poster: "/reels/rewards-night.webp",
          tag: "Real café reel",
          title: "Rewards Card & Tabletop Nights",
          note: "Hover or tap to play · archived text inside clip is from AIWA's reel",
          playLabel: "Play rewards reel",
          pauseLabel: "Pause rewards reel",
          muteLabel: "Mute audio",
          unmuteLabel: "Unmute audio",
        },
      },
      events: {
        eyebrow: "Events & Workshops",
        title: "Workshop Archive.",
        subtitle:
          "Only verified historical activity is listed here. No upcoming schedule is invented.",
        upcomingTitle: "No confirmed upcoming events",
        upcomingBody:
          "We do not display fabricated workshop dates, seats, or promotions. Confirm future events directly with AIWA's official social channels — or test the simulated booking preview below.",
        upcomingCta: "Open simulated preview",
        upcomingClip: {
          src: "/reels/cafe-hangout.mp4",
          poster: "/reels/cafe-hangout.webp",
          badge: "Stanley Community",
          title: "AIWA Stanley Hangout",
          playLabel: "Play community preview",
          pauseLabel: "Pause community preview",
          muteLabel: "Mute audio",
          unmuteLabel: "Unmute audio",
        },
        archiveBadge: "Past Event",
        archiveTitle: "Mosaic Art Workshop with Artiva",
        archiveMeta: "22 October 2026 · 5–9 pm · Stanley Branch",
        archiveSummary:
          "Archived community workshop advertised on 17 October 2026 with Artiva at the Stanley branch. Historical post noted materials and one drink included via DM reservations. Bookings are closed.",
        archiveCta: "View Archive Details",
        workshopClip: {
          src: "/reels/artiva-workshop.mp4",
          poster: "/reels/artiva-workshop.webp",
          badge: "Past Event · Artiva",
          title: "Mosaic Table & Tiles",
          playLabel: "Play mosaic workshop clip",
          pauseLabel: "Pause mosaic workshop clip",
          muteLabel: "Mute audio",
          unmuteLabel: "Unmute audio",
        },
        mosaicClip: {
          src: "/reels/mosaic-guests.mp4",
          poster: "/reels/mosaic-guests.webp",
          badge: "Past Event · Archive Clip",
          title: "Guests & Finished Mosaic",
          caption:
            "Real user-supplied clip from the Artiva workshop inside AIWA. Bookings are closed.",
          playLabel: "Play archive clip",
          pauseLabel: "Pause archive clip",
          muteLabel: "Mute audio",
          unmuteLabel: "Unmute audio",
        },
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
            id: "m-artiva",
            src: "/gallery/artiva-bedazzling.webp",
            alt: "Poster for archived Aiwa & Artiva bedazzling workshop",
            caption: "Aiwa & Artiva · workshop poster",
            tag: "Archived workshop",
          },
          {
            id: "m-morning",
            src: "/gallery/glimpse-morning.webp",
            alt: "Morning croissant, latte, and laptop promo snapshot",
            caption: "Morning ritual · archived 120 EGP overlay",
            tag: "Historical promo",
          },
          {
            id: "m-vibes",
            src: "/gallery/good-drinks-vibes.webp",
            alt: "Berry iced drink inside warm AIWA interior",
            caption: "Good Drinks · Better Vibes",
            tag: "Atmosphere",
          },
          {
            id: "m-cherry",
            src: "/gallery/mojito-cherry.webp",
            alt: "Mojito Cherry cup photo",
            caption: "Mojito Cherry snapshot",
            tag: "Cold Bar",
          },
          {
            id: "m-lemon",
            src: "/gallery/lemon-mint-glass.webp",
            alt: "Lemon Mint drink photo in glass",
            caption: "Lemon Mint · AIWA Fresh",
            tag: "Fresh",
          },
          {
            id: "m-routine",
            src: "/gallery/morning-routine.webp",
            alt: "Espresso extraction close-up from the morning bar",
            caption: "Morning Routine · espresso",
            tag: "Barista",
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
        imageSrc: "/gallery/latte-story.webp",
        imageAlt: "صورة لاتيه آرت دافئة داخل أيوة كافيه",
        imageBadge: "صورة أصلية من البراند · عرض خاص",
      },
      cookieStory: {
        eyebrow: "٠٢ · حكاية الكوكيز",
        title: "كوكيز مميزة معمولة تكمّل الفنجان.",
        body: "دبل شوكولاتة، ريد فيلفيت، نوتيلا، لوتس، وشوفان بعين الجمل هما قلب هوية أيوة — لوحدهم أو جوه ٥ باقات قهوة وكوكيز مع إمكانية إضافة شوت إسبريسو أو نكهة (+٢٥ ج.م لكل إضافة حسب القوائم العامة).",
        note: "الوصفات الرسمية، مسببات الحساسية، والأسعار الحالية تحتاج تأكيد الإدارة.",
        imageSrc: "/gallery/cookies-latte.webp",
        imageAlt: "تشكيلة كوكيز أيوة بجانب لاتيه آرت",
        imageBadge: "صورة أصلية من البراند · عرض خاص",
        conceptAlt: "مجسم 3D توضيحي لكوكي مكسورة",
      },
      lifestyle: {
        eyebrow: "٠٣ · إيقاع الإسكندرية",
        title: "أجواء الكورنيش وسرعة محطة القطار.",
        body: "أيوة بيجمع بين حالتين مختلفتين في الإسكندرية: فرع ستانلي على الكورنيش (اللي اتروج فيه لـ Focus Zone واستلام Coffee on the Go وورش مجتمعية)، ومحطة سيدي جابر لخدمة المسافرين والركاب جنب شباك التذاكر.",
        note: "صور الحملات القديمة ممكن يظهر عليها أسعار أو مواعيد أرشيفية — ليست عروضاً سارية.",
        primarySrc: "/gallery/good-drinks-vibes.webp",
        primaryAlt: "صورة مشروب فواكه مثلج بإضاءة أيوة الدافئة",
        primaryCaption: "صورة أصلية من البراند · عرض خاص",
        secondarySrc: "/gallery/focus-laptop.webp",
        secondaryAlt: "لابتوب وكوب أيوة البرتقالي وكوكي شوكولاتة",
        secondaryCaption: "أجواء Focus Zone · صورة من البراند",
      },
      gallery: {
        eyebrow: "ملف البحث المرجعي",
        title: "معرض المراجع.",
        subtitle:
          "نسخ مرجعية عامة غير معدّلة للمراجعة الخاصة فقط. لازم الحصول على الصور الأصلية عالية الدقة وموافقة البراند قبل أي نشر عام.",
        items: [
          {
            id: "g-dirty",
            src: "/gallery/dirty-espresso.webp",
            alt: "ديرتي إسبريسو في كوب أيوة البرتقالي",
            caption: "ديرتي إسبريسو · الكوب المميز",
            tag: "Signature",
          },
          {
            id: "g-pull",
            src: "/gallery/espresso-pull.webp",
            alt: "استخلاص إسبريسو بكريمة ذهبية",
            caption: "استخلاص إسبريسو · حرفية البار",
            tag: "الباريستا",
          },
          {
            id: "g-pour",
            src: "/gallery/latte-pour.webp",
            alt: "صب اللبن المبخر في الإسبريسو",
            caption: "وقت القهوة · صب اللاتيه",
            tag: "البار الساخن",
          },
          {
            id: "g-croissant",
            src: "/gallery/croissant-layers.webp",
            alt: "ساندويتش كرواسون بطبقات مقرمشة",
            caption: "طبقات الكرواسون الطازة",
            tag: "مخبوزات",
          },
          {
            id: "g-mocha",
            src: "/gallery/mocha-frappe.webp",
            alt: "موكا فرابيه بطبقة كريمة",
            caption: "موكا فرابيه · مشروب مثلج",
            tag: "البار البارد",
          },
          {
            id: "g-cherry",
            src: "/gallery/mojito-cherry.webp",
            alt: "صورة كوب موهيتو شيري",
            caption: "موهيتو شيري · بارد ومنعش",
            tag: "موهيتو",
          },
          {
            id: "g-classic",
            src: "/gallery/mojito-classic.webp",
            alt: "صورة كوب موهيتو كلاسيك",
            caption: "موهيتو كلاسيك · ليمون ونعناع",
            tag: "موهيتو",
          },
          {
            id: "g-lemon",
            src: "/gallery/lemon-mint-table.webp",
            alt: "عصير ليمون بالنعناع على طاولة خشب",
            caption: "ليمون بالنعناع · أيوة فريش",
            tag: "فريش",
          },
          {
            id: "g-wall",
            src: "/gallery/coffee-day-wall.webp",
            alt: "لقطة اليوم العالمي للقهوة جنب لوحة أيوة",
            caption: "جدار أيوة · الإسكندرية",
            tag: "المكان",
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
          mediaKind: "reference",
          mediaSrc: "/showcase/sidi-gaber-map-cup.webp",
          mediaAlt:
            "جرافيك خريطة توضيحي يوضح موقع محطة سيدي جابر وكوب قهوة أيوة",
          mediaBadge: "جرافيك خريطة توضيحي · مش صورة واجهة رسمية",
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
          imageSrc: "/gallery/focus-laptop.webp",
          imageAlt: "لابتوب وكوب أيوة البرتقالي وكوكي شوكولاتة على ترابيزة رخام",
          imageBadge: "صورة أصلية من البراند · أجواء Focus Zone",
        },
        {
          id: "pickup",
          eyebrow: "تيك أواي والمسافرين",
          title: "Coffee on the Go",
          description:
            "فكرة الطلب المسبق والاستلام السريع اتقدمت لفرع ستانلي، مع خدمة التيك أواي اليومية داخل محطة سيدي جابر. العرض ده بيحاكي الاستلام في المتصفح بس.",
          meta: "محاكاة استلام فقط · لا توجد طلبات حقيقية",
          imageSrc: "/gallery/dirty-espresso.webp",
          imageAlt: "كوبين تيك أواي برتقالي من أيوة بمشروب ديرتي إسبريسو",
          imageBadge: "صورة أصلية من البراند · أكواب تيك أواي",
        },
      ],
      rewards: {
        eyebrow: "مكافآت أيوة · سهرة الليل",
        title: "مكان سهرتك،",
        titleEm: "ودلوقتي بمكافآت.",
        subtitle:
          "مستوحى من ريل أيوة الحقيقي للكارت الأصفر وألعاب الكوتشينة والسهرة. حرّك الماوس عشان اللمعة الـ 3D واضغط على الكارت عشان يتقلب ١٨٠° — تصور تفاعلي للعرض فقط بدون تسجيل دخول أو نقاط حقيقية.",
        disclosure:
          "تصور تجريبي تفاعلي فقط · بدون تسجيل دخول أو حساب أو نقاط حقيقية",
        card: {
          memberTier: "AIWA REWARDS",
          frontTitle: "سهرة أيوة",
          frontSub: "الإسكندرية · منذ ٢٠٢٠",
          frontMeta: "CONCEPT · 0000  2020  AIWA  DEMO",
          flipHint: "اضغط لقلب الكارت ١٨٠°",
          flipBackHint: "رجوع للوجه الأمامي",
          backHeading: "كارت أختام القهوة والكوكيز",
          stampsLabel: "معاينة توضيحية · ٥ من ٨ أختام تجريبية",
          gamesTag: "ألعاب سهرة · قعدة · أتوبيس كومبليت",
          conceptBadge: "تصور تجريبي · بدون نقاط حقيقية",
        },
        video: {
          src: "/reels/rewards-night.mp4",
          poster: "/reels/rewards-night.webp",
          tag: "ريل حقيقي من الكافيه",
          title: "كارت المكافآت وألعاب السهرة",
          note: "مرر أو اضغط للتشغيل · النص الموجود في الفيديو أرشيفي من ريل أيوة",
          playLabel: "تشغيل فيديو المكافآت",
          pauseLabel: "إيقاف فيديو المكافآت",
          muteLabel: "كتم الصوت",
          unmuteLabel: "تشغيل الصوت",
        },
      },
      events: {
        eyebrow: "الفعاليات والورش",
        title: "أرشيف الورش.",
        subtitle:
          "بنعرض الفعاليات التاريخية الموثقة فقط بدون تأليف أي جدول قادم.",
        upcomingTitle: "لا توجد فعاليات قادمة مؤكدة",
        upcomingBody:
          "مش بنعرض أي تواريخ ورش أو مقاعد أو عروض متألّفة. تابع الحسابات الرسمية لأيوة لأي فعاليات جاية — أو جرّب نموذج معاينة الحجز التجريبي تحت.",
        upcomingCta: "افتح المعاينة التجريبية",
        upcomingClip: {
          src: "/reels/cafe-hangout.mp4",
          poster: "/reels/cafe-hangout.webp",
          badge: "مجتمع أيوة · ستانلي",
          title: "أجواء فرع ستانلي",
          playLabel: "تشغيل معاينة الأجواء",
          pauseLabel: "إيقاف معاينة الأجواء",
          muteLabel: "كتم الصوت",
          unmuteLabel: "تشغيل الصوت",
        },
        archiveBadge: "فعالية سابقة",
        archiveTitle: "ورشة فن الفسيفساء مع Artiva",
        archiveMeta: "٢٢ أكتوبر ٢٠٢٦ · ٥–٩ مساءً · فرع ستانلي",
        archiveSummary:
          "ورشة مجتمعية أرشيفية أُعلن عنها يوم ١٧ أكتوبر ٢٠٢٦ بالتعاون مع Artiva في ستانلي. البوست الأصلي ذكر إن الخامات ومشروب واحد شاملين مع الحجز عبر DM. الحجز مغلق.",
        archiveCta: "عرض تفاصيل الأرشيف",
        workshopClip: {
          src: "/reels/artiva-workshop.mp4",
          poster: "/reels/artiva-workshop.webp",
          badge: "فعالية سابقة · Artiva",
          title: "ترابيزة وقطع الفسيفساء",
          playLabel: "تشغيل فيديو ورشة الفسيفساء",
          pauseLabel: "إيقاف فيديو ورشة الفسيفساء",
          muteLabel: "كتم الصوت",
          unmuteLabel: "تشغيل الصوت",
        },
        mosaicClip: {
          src: "/reels/mosaic-guests.mp4",
          poster: "/reels/mosaic-guests.webp",
          badge: "فعالية سابقة · فيديو أرشيفي",
          title: "ضيوف الورشة واللوحة اليدوية",
          caption:
            "فيديو حقيقي لضيوف ورشة الفسيفساء مع Artiva داخل أيوة. الحجز مغلق.",
          playLabel: "تشغيل الفيديو الأرشيفي",
          pauseLabel: "إيقاف الفيديو الأرشيفي",
          muteLabel: "كتم الصوت",
          unmuteLabel: "تشغيل الصوت",
        },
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
            id: "m-artiva",
            src: "/gallery/artiva-bedazzling.webp",
            alt: "بوستر ورشة أيوة وArtiva",
            caption: "ورشة أيوة وArtiva · بوستر أرشيفي",
            tag: "ورشة أرشيفية",
          },
          {
            id: "m-morning",
            src: "/gallery/glimpse-morning.webp",
            alt: "صورة صباحية لكرواسون ولاتيه ولابتوب",
            caption: "لحظة صباحية · سعر ١٢٠ ج.م أرشيفي",
            tag: "حملة قديمة",
          },
          {
            id: "m-vibes",
            src: "/gallery/good-drinks-vibes.webp",
            alt: "مشروب فواكه مثلج داخل أيوة",
            caption: "مشروبات وأجواء حلوة",
            tag: "أجواء",
          },
          {
            id: "m-cherry",
            src: "/gallery/mojito-cherry.webp",
            alt: "صورة كوب موهيتو شيري",
            caption: "لقطة موهيتو شيري",
            tag: "البار البارد",
          },
          {
            id: "m-lemon",
            src: "/gallery/lemon-mint-glass.webp",
            alt: "صورة مشروب ليمون بالنعناع في كوب زجاج",
            caption: "ليمون بالنعناع · أيوة فريش",
            tag: "فريش",
          },
          {
            id: "m-routine",
            src: "/gallery/morning-routine.webp",
            alt: "استخلاص إسبريسو صباحي من البار",
            caption: "روتين الصباح · إسبريسو",
            tag: "الباريستا",
          },
        ] as GalleryItem[],
      },
    },
  },
} as const;
