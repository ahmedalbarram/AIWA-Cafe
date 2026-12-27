import type { products } from "./catalog";

export type ProductRecord = (typeof products)[number];

export interface ProductVisual {
  src: string;
  kind: "concept";
}

export function getProductVisual(product: ProductRecord): ProductVisual {
  return { src: `/menu-3d/${product.id}.webp`, kind: "concept" };
}

export function getProduct3DMode(
  product: ProductRecord,
  selectedOption = "",
): "hot" | "iced" | "cookie" | "bundle" | "pastry" | "cake" | null {
  if (product.category.en === "AIWA Bundles") return "bundle";
  if (product.category.en === "Cookies & Desserts") return "cookie";
  if (product.id === "aiwa-012") {
    return selectedOption === "cold" ? "iced" : "hot";
  }
  if (
    product.category.en === "Hot Coffee" &&
    product.id !== "aiwa-017" &&
    product.id !== "aiwa-018"
  ) {
    return "hot";
  }
  if (
    product.category.en === "AIWA Fresh" ||
    product.category.en === "Mojito" ||
    (product.category.en === "Other Cold Drinks" &&
      product.name.en !== "Water" &&
      product.name.en !== "V7 Soda")
  ) {
    return "iced";
  }
  if (
    product.category.en === "Croafel" ||
    product.id === "aiwa-052" ||
    product.id === "aiwa-053" ||
    product.id === "aiwa-054"
  ) {
    return "pastry";
  }
  if (
    product.category.en === "Extras" ||
    product.category.en === "Waffle"
  ) {
    return "cake";
  }
  return null;
}

export const commerceCopy = {
  en: {
    menu: {
      eyebrow: "Reference catalog · 17 October 2026",
      title: "Explore the Menu.",
      subtitle:
        "All 64 reference items across 11 categories from the Sidi Gaber snapshot. Current prices and Stanley branch availability require management confirmation.",
      demoNote: "Unofficial demo · Simulated bag & checkout · No live orders",
      searchLabel: "Search menu",
      searchPlaceholder: "Search coffee, cookies, Arabic or English…",
      allCategories: "All",
      categoryAria: "Filter by category",
      sortLabel: "Sort by price",
      sortOptions: {
        source: "Menu order",
        low: "Price: low to high",
        high: "Price: high to low",
      },
      resultsCount: (n: number) => `${n} ${n === 1 ? "item" : "items"}`,
      fromPrefix: "From ",
      conceptLabel: "3D Concept",
      noPhotoLabel: "Photo not supplied",
      quickAdd: "Add",
      customize: "Options",
      emptyTitle: "No matching items",
      emptyDesc: "Try clearing your search or choosing another category.",
      resetFilters: "Reset filters",
      openBag: "View bag",
      checkoutShort: "Checkout",
      bagBarCount: (n: number) => `${n} ${n === 1 ? "item" : "items"} in bag`,
      addedToast: (name: string) => `Added ${name} to your bag`,
      cappedToast: "Maximum limit of 99 per selection reached",
      heroScrollCue: "Scroll to explore 64 unique 3D items",
      heroDragHint: "Drag to rotate 3D stage",
      heroLoading: "Loading 3D showcase…",
      heroStill: "3D concept preview",
      heroReset: "Reset",
      heroRotateLeft: "Rotate stage left",
      heroRotateRight: "Rotate stage right",
      heroSpotAll: "All 64 items · Orbiting 3D stage",
      skipToMenu: "Skip to 64 items",
      heroChapters: [
        ["Signature", "Coffee."],
        ["Iced &", "Fresh."],
        ["Baked &", "Sweet."],
        ["Explore the", "Menu."],
      ],
    },
    drawer: {
      close: "Close",
      referenceNotice:
        "Reference price from 17 Oct 2026 snapshot. Simulated ordering only — nothing is sent to AIWA.",
      variantLegend: "Choose an option (required)",
      variantPlaceholder: "Select an option to continue",
      addonsLegend: "Optional bundle additions",
      addonsHint:
        "Listed with bundles in public menu snapshots (+25 EGP each). Flavor list uses reference examples.",
      extraShot: "Extra espresso shot",
      extraFlavor: "Extra flavor",
      flavorLegend: "Choose reference flavor example",
      quantityLabel: "Quantity",
      decrease: "Decrease quantity",
      increase: "Increase quantity",
      addToBag: "Add to bag",
      saveChanges: "Save changes",
      removeLine: "Remove item",
      editOptions: "Edit options",
      subtotal: "Subtotal",
      emptyBag: "Your bag is empty.",
      emptyBagHint: "Explore the 64-item reference menu to add drinks and cookies.",
      browseMenu: "Browse menu",
      viewFullBag: "View full bag",
      proceedCheckout: "Checkout",
      bagTitle: (n: number) => `Your bag (${n})`,
      bagDesc: "Stored locally in your browser. Reference prices only.",
      bundleBadge: "Bundle",
      variantBadge: "Options",
      view3d: "Interactive 3D",
      viewStill: "Studio render",
      dragHint: "Drag to spin 360°",
      loading3d: "Loading 3D model…",
    },
    cart: {
      eyebrow: "AIWA / YOUR BAG",
      title: "Your bag.",
      subtitle:
        "Review your reference items, edit variants or bundle additions, and continue to our simulated pickup checkout.",
      demoBanner:
        "Cart items are stored locally in your browser (aiwa-bag v2). No personal data is saved. Reference prices only.",
      emptyTitle: "Your bag is empty.",
      emptyDesc:
        "Add espresso drinks, cookies, fresh juices, or one of the five AIWA bundles to test the simulated ordering flow.",
      continueShopping: "Continue shopping",
      clearBag: "Clear bag",
      summaryTitle: "Order summary",
      itemsLabel: "Items",
      subtotalLabel: "Reference subtotal",
      feesLabel: "Taxes / delivery fees",
      feesValue: "Not included (demo)",
      totalLabel: "Simulated total",
      totalNote: "Demo prices from 17 Oct 2026 Sidi Gaber snapshot. No real payment.",
      checkoutCta: "Proceed to simulated checkout",
      editBtn: "Edit options",
      removeBtn: "Remove",
      lineTotal: "Line total",
      each: "each",
      loading: "Loading your bag…",
    },
    checkout: {
      eyebrow: "AIWA / SIMULATED CHECKOUT",
      title: "Simulated checkout.",
      bannerTitle: "Demo only — fictitious test data only",
      bannerBody:
        "This checkout does NOT send orders, charge cards, or store personal data. Use fake test details or click the button below.",
      fillSample: "Fill sample test data",
      backToCart: "Back to bag",
      emptyTitle: "Your bag is empty.",
      emptyDesc: "Add at least one reference item before testing the checkout flow.",
      browseMenu: "Explore menu",
      steps: [
        "Branch & Pickup",
        "Test Details",
        "Payment (Simulated)",
        "Review & Submit",
      ],
      stepIndicator: (cur: number, total: number) => `Step ${cur} of ${total}`,
      branchLegend: "Select pickup branch",
      branchNote:
        "This demo uses the same Sidi Gaber reference menu (17 Oct 2026) for both branches. Stanley availability is unconfirmed.",
      pickupLegend: "Simulated pickup window",
      pickupNote: "Estimation options for demonstration only — not a live commitment.",
      pickupSlots: [
        { id: "asap", label: "ASAP (simulated)", desc: "Demo preview · ~15–20 min" },
        { id: "30min", label: "In 30 minutes", desc: "Simulated later pickup" },
        { id: "60min", label: "In 60 minutes", desc: "Simulated scheduled pickup" },
      ],
      detailsHeading: "Fictitious contact details",
      detailsNote:
        "Held strictly in memory for the confirmation screen. Never saved to localStorage or sent anywhere.",
      nameLabel: "Test name",
      namePlaceholder: "e.g. Demo Guest",
      phoneLabel: "Test mobile number",
      phonePlaceholder: "01000000000",
      phoneHint: "Use a fictitious 11-digit Egyptian format (starts with 01).",
      notesLabel: "Optional pickup notes",
      notesPlaceholder: "e.g. Less ice (simulated note)",
      paymentHeading: "Simulated payment preference",
      paymentNote:
        "No card numbers, CVVs, or real payment gateways exist in this demo.",
      paymentMethods: [
        {
          id: "counter",
          label: "Pay at counter (simulated)",
          desc: "Demo preference — no real transaction.",
        },
        {
          id: "card-on-pickup",
          label: "Card on pickup (simulated)",
          desc: "Demo preference — no card details requested.",
        },
      ],
      reviewHeading: "Review your simulated order",
      reviewBranch: "Pickup branch",
      reviewPickup: "Simulated pickup",
      reviewCustomer: "Test guest",
      reviewPayment: "Payment preference",
      reviewItems: "Selected items",
      editStep: "Edit",
      prevBtn: "Back",
      nextBtn: "Continue",
      submitBtn: "Place simulated demo order",
      submittingBtn: "Preparing preview…",
      errors: {
        branchRequired: "Please select a branch.",
        nameRequired: "Please enter a test name (at least 2 characters).",
        phoneInvalid: "Enter a fictitious 11-digit Egyptian mobile starting with 01.",
        notesTooLong: "Notes must be 200 characters or fewer.",
      },
      summaryTitle: "Bag summary",
      subtotal: "Reference subtotal",
      simulatedTotal: "Simulated total",
    },
    confirmation: {
      eyebrow: "AIWA / ORDER PREVIEW",
      badge: "Demo order — not sent to AIWA",
      title: "Good Things Are Brewing!",
      subtitle:
        "Your simulated pickup preview is ready. No order was placed, no payment was taken, and no personal data was stored.",
      refLabel: "Simulated reference",
      branchLabel: "Branch",
      pickupLabel: "Pickup preference",
      paymentLabel: "Payment preference",
      guestLabel: "Test guest",
      notesLabel: "Notes",
      itemsLabel: "Order summary",
      totalLabel: "Simulated total",
      directions: "Open Google Maps",
      backHome: "Back to home",
      browseMenu: "Explore menu",
      missingEyebrow: "No active demo order",
      missingTitle: "No simulated order in this session.",
      missingDesc:
        "Because this private demo never stores personal checkout data or sends orders to a server, simulated receipts clear on page refresh.",
      startDemo: "Browse menu to try again",
      ticket: {
        headerTag: "AIWA PICKUP PASS · DEMO",
        tiltHint: "3D Tilt Pass",
        branchLabel: "Branch",
        pickupLabel: "Pickup window",
        itemsLabel: "items",
        totalLabel: "Simulated total",
        guestLabel: "Guest",
        qrLabel: "Local demo QR pattern — not scannable for real orders",
        qrCaption: "Local SVG QR · Demo only",
        watermark: "DEMO ORDER ONLY · NOT SENT TO AIWA",
        downloadCta: "Download ticket PNG",
        downloading: "Rendering PNG…",
        downloadedToast: "Demo ticket saved as PNG",
      },
    },
  },
  ar: {
    menu: {
      eyebrow: "القائمة المرجعية · ١٧ أكتوبر ٢٠٢٦",
      title: "اكتشف القائمة.",
      subtitle:
        "كل الـ ٦٤ منتج مرجعي ضمن ١١ قسم من لقطة فرع سيدي جابر. الأسعار الحالية وتوافر منتجات ستانلي يحتاجان لتأكيد الإدارة.",
      demoNote: "عرض تجريبي غير رسمي • سلة وطلب محاكاة فقط • لا طلبات حقيقية",
      searchLabel: "ابحث في القائمة",
      searchPlaceholder: "ابحث عن قهوة، كوكيز، بالعربي أو الإنجليزي…",
      allCategories: "الكل",
      categoryAria: "تصفية حسب القسم",
      sortLabel: "ترتيب الأسعار",
      sortOptions: {
        source: "ترتيب القائمة",
        low: "السعر: تصاعدي",
        high: "السعر: تنازلي",
      },
      resultsCount: (n: number) => `${n} منتج`,
      fromPrefix: "من ",
      conceptLabel: "مجسم 3D توضيحي",
      noPhotoLabel: "صورة المنتج غير متاحة",
      quickAdd: "أضف",
      customize: "خيارات",
      emptyTitle: "مفيش نتائج مطابقة",
      emptyDesc: "جرّب تمسح البحث أو تختار قسم تاني.",
      resetFilters: "مسح الفلاتر",
      openBag: "عرض الحقيبة",
      checkoutShort: "إتمام الطلب",
      bagBarCount: (n: number) => `${n} منتج في الحقيبة`,
      addedToast: (name: string) => `تمت إضافة ${name} للحقيبة`,
      cappedToast: "الحد الأقصى ٩٩ قطعة لكل اختيار",
      heroScrollCue: "انزل لتكتشف ٦٤ منتج ثلاثي الأبعاد مختلف",
      heroDragHint: "اسحب لتدوير المنصة 3D",
      heroLoading: "جاري تحميل منصة 3D…",
      heroStill: "معاينة 3D ثابتة",
      heroReset: "إعادة",
      heroRotateLeft: "تدوير لليسار",
      heroRotateRight: "تدوير لليمين",
      heroSpotAll: "٦٤ منتج مختلف · منصة 3D تفاعلية",
      skipToMenu: "تخطّي للـ ٦٤ منتج",
      heroChapters: [
        ["قهوتك", "المظبوطة."],
        ["بارد", "وفريش."],
        ["مخبوزات", "وكوكيز."],
        ["اكتشف", "القائمة."],
      ],
    },
    drawer: {
      close: "إغلاق",
      referenceNotice:
        "سعر مرجعي من لقطة ١٧ أكتوبر ٢٠٢٦. الطلب محاكاة فقط — لا يُرسل أي شيء إلى أيوة.",
      variantLegend: "اختار النوع أو الحجم (مطلوب)",
      variantPlaceholder: "اختار خيار عشان تكمّل",
      addonsLegend: "إضافات الباقات الاختيارية",
      addonsHint:
        "مذكورة مع الباقات في القوائم العامة (+٢٥ ج.م لكل إضافة). أمثلة النكهات مرجعية.",
      extraShot: "شوت إسبريسو إضافي",
      extraFlavor: "نكهة إضافية",
      flavorLegend: "اختار مثال النكهة المرجعية",
      quantityLabel: "الكمية",
      decrease: "تقليل الكمية",
      increase: "زيادة الكمية",
      addToBag: "أضف للحقيبة",
      saveChanges: "حفظ التعديلات",
      removeLine: "حذف المنتج",
      editOptions: "تعديل الخيارات",
      subtotal: "الإجمالي",
      emptyBag: "الحقيبة فاضية.",
      emptyBagHint: "تصفح القائمة المرجعية لإضافة قهوة أو كوكيز.",
      browseMenu: "تصفح القائمة",
      viewFullBag: "عرض الحقيبة كاملة",
      proceedCheckout: "إتمام الطلب",
      bagTitle: (n: number) => `حقيبتك (${n})`,
      bagDesc: "محفوظة محلياً في المتصفح. أسعار مرجعية فقط.",
      bundleBadge: "باقة",
      variantBadge: "خيارات",
      view3d: "عرض 3D تفاعلي",
      viewStill: "صورة استوديو",
      dragHint: "اسحب للتدوير 360°",
      loading3d: "جاري تحميل المجسم…",
    },
    cart: {
      eyebrow: "أيوة / حقيبتك",
      title: "حقيبتك.",
      subtitle:
        "راجع اختياراتك، عدّل الأحجام أو إضافات الباقات، وكمّل لمحاكاة إتمام الطلب.",
      demoBanner:
        "بيتم حفظ المنتجات محلياً في المتصفح فقط (aiwa-bag v2). بدون حفظ أي بيانات شخصية. أسعار مرجعية فقط.",
      emptyTitle: "الحقيبة فاضية.",
      emptyDesc:
        "أضف مشروبات قهوة، كوكيز، عصاير فريش، أو أي باقة من باقات أيوة الخمسة لتجربة الطلب التفاعلي.",
      continueShopping: "كمّل التصفح",
      clearBag: "تفريغ الحقيبة",
      summaryTitle: "ملخص الطلب",
      itemsLabel: "عدد القطع",
      subtotalLabel: "الإجمالي المرجعي",
      feesLabel: "ضرائب / رسوم توصيل",
      feesValue: "غير مشمولة (عرض تجريبي)",
      totalLabel: "الإجمالي التجريبي",
      totalNote: "أسعار مرجعية من لقطة سيدي جابر ١٧ أكتوبر ٢٠٢٦. لا دفع حقيقي.",
      checkoutCta: "كمّل لمحاكاة إتمام الطلب",
      editBtn: "تعديل الخيارات",
      removeBtn: "حذف",
      lineTotal: "إجمالي السطر",
      each: "للواحدة",
      loading: "جاري تحميل الحقيبة…",
    },
    checkout: {
      eyebrow: "أيوة / محاكاة إتمام الطلب",
      title: "إتمام الطلب التجريبي.",
      bannerTitle: "عرض تجريبي فقط — بيانات وهمية للاختبار",
      bannerBody:
        "الصفحة دي مش بتبعت طلبات ولا بتخصم أي فلوس ولا بتحفظ بيانات شخصية. استخدم بيانات وهمية أو اضغط زر البيانات التجريبية.",
      fillSample: "تعبئة بيانات تجريبية",
      backToCart: "العودة للحقيبة",
      emptyTitle: "الحقيبة فاضية.",
      emptyDesc: "أضف منتج واحد على الأقل قبل تجربة خطوات إتمام الطلب.",
      browseMenu: "اكتشف القائمة",
      steps: [
        "الفرع والاستلام",
        "بيانات الاختبار",
        "الدفع (محاكاة)",
        "المراجعة والتأكيد",
      ],
      stepIndicator: (cur: number, total: number) => `الخطوة ${cur} من ${total}`,
      branchLegend: "اختار فرع الاستلام",
      branchNote:
        "العرض التجريبي بيستخدم نفس القائمة المرجعية لسيدي جابر (١٧ أكتوبر ٢٠٢٦) للفرعين. توافر ستانلي غير مؤكد.",
      pickupLegend: "موعد الاستلام التجريبي",
      pickupNote: "خيارات تقديرية للعرض فقط — ليست التزاماً فعلياً.",
      pickupSlots: [
        { id: "asap", label: "في أقرب وقت (محاكاة)", desc: "معاينة تجريبية · ~١٥–٢٠ دقيقة" },
        { id: "30min", label: "بعد ٣٠ دقيقة", desc: "استلام مجدول تجريبي" },
        { id: "60min", label: "بعد ٦٠ دقيقة", desc: "استلام مجدول تجريبي" },
      ],
      detailsHeading: "بيانات تواصل وهمية للاختبار",
      detailsNote:
        "تُحفظ مؤقتاً في الذاكرة لعرض صفحة التأكيد فقط. لا تُكتب في المتصفح ولا تُرسل لأي جهة.",
      nameLabel: "اسم تجريبي",
      namePlaceholder: "مثال: ضيف تجريبي",
      phoneLabel: "رقم موبايل تجريبي",
      phonePlaceholder: "01000000000",
      phoneHint: "استخدم رقم وهمي من ١١ رقم يبدأ بـ 01.",
      notesLabel: "ملاحظات استلام (اختياري)",
      notesPlaceholder: "مثال: ثلج أقل (ملاحظة تجريبية)",
      paymentHeading: "طريقة الدفع التجريبية",
      paymentNote:
        "مفيش حقول كروت بنكية ولا CVV ولا بوابات دفع حقيقية في هذا العرض.",
      paymentMethods: [
        {
          id: "counter",
          label: "الدفع عند الكاشير (محاكاة)",
          desc: "تفضيل تجريبي — لا معاملة مالية حقيقية.",
        },
        {
          id: "card-on-pickup",
          label: "بالكارت عند الاستلام (محاكاة)",
          desc: "تفضيل تجريبي — بدون طلب أي بيانات بطاقة.",
        },
      ],
      reviewHeading: "راجع طلبك التجريبي",
      reviewBranch: "فرع الاستلام",
      reviewPickup: "موعد الاستلام",
      reviewCustomer: "الاسم التجريبي",
      reviewPayment: "طريقة الدفع",
      reviewItems: "المنتجات المختارة",
      editStep: "تعديل",
      prevBtn: "رجوع",
      nextBtn: "متابعة",
      submitBtn: "تأكيد الطلب التجريبي",
      submittingBtn: "جاري تجهيز المعاينة…",
      errors: {
        branchRequired: "اختار فرع الاستلام.",
        nameRequired: "اكتب اسم تجريبي (حرفين على الأقل).",
        phoneInvalid: "اكتب رقم وهمي مصري من ١١ رقم يبدأ بـ 01.",
        notesTooLong: "الملاحظات لازم تكون ٢٠٠ حرف أو أقل.",
      },
      summaryTitle: "ملخص الحقيبة",
      subtotal: "الإجمالي المرجعي",
      simulatedTotal: "الإجمالي التجريبي",
    },
    confirmation: {
      eyebrow: "أيوة / معاينة الطلب",
      badge: "طلب تجريبي — لم يُرسل إلى أيوة",
      title: "أحلى مزاج بيجهز!",
      subtitle:
        "معاينة طلب الاستلام التجريبي جاهزة. لم يتم إرسال أي طلب، ولا خصم أي مبلغ، ولا حفظ أي بيانات شخصية.",
      refLabel: "الرقم المرجعي التجريبي",
      branchLabel: "الفرع",
      pickupLabel: "موعد الاستلام",
      paymentLabel: "طريقة الدفع",
      guestLabel: "الاسم التجريبي",
      notesLabel: "الملاحظات",
      itemsLabel: "ملخص الطلب",
      totalLabel: "الإجمالي التجريبي",
      directions: "افتح Google Maps",
      backHome: "العودة للرئيسية",
      browseMenu: "تصفح القائمة",
      missingEyebrow: "لا يوجد طلب تجريبي نشط",
      missingTitle: "مفيش طلب تجريبي في الجلسة دي.",
      missingDesc:
        "لأن العرض الخاص ده مش بيحفظ أي بيانات شخصية أو يبعت طلبات لسيرفر، معاينة الإيصال بتتمسح لما تعمل Refresh للصفحة.",
      startDemo: "تصفح القائمة وجرّب تاني",
      ticket: {
        headerTag: "تذكرة استلام أيوة · تجريبي",
        tiltHint: "تذكرة 3D تفاعلية",
        branchLabel: "الفرع",
        pickupLabel: "موعد الاستلام",
        itemsLabel: "أصناف",
        totalLabel: "الإجمالي التجريبي",
        guestLabel: "الضيف",
        qrLabel: "رمز QR تجريبي مولّد محلياً — غير صالح للاستخدام الفعلي",
        qrCaption: "QR محلي · للعرض فقط",
        watermark: "طلب تجريبي فقط · لم يُرسل إلى أيوة",
        downloadCta: "حفظ التذكرة كصورة PNG",
        downloading: "جاري تجهيز الصورة…",
        downloadedToast: "تم حفظ تذكرة العرض كصورة PNG",
      },
    },
  },
} as const;
