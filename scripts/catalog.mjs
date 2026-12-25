import fs from "node:fs";
const text = fs
  .readFileSync("AIWA-Complete-Master-Prompt.md", "utf8")
  .split("## 3. CANONICAL DEMO MENU DATA")[1]
  .split("Modifiers:")[0];
const arabic = [
  "إسبريسو",
  "إسبريسو ماكياتو",
  "كورتادو",
  "قهوة نوتيلا",
  "أمريكانو",
  "كابتشينو",
  "لاتيه",
  "فلات وايت",
  "موكا",
  "شوكولاتة ساخنة",
  "كراميل ماكياتو",
  "سبانيش لاتيه",
  "قهوة تركي",
  "قهوة تركي دبل",
  "قهوة فرنساوي",
  "قهوة بالبندق",
  "شاي / شاي أخضر",
  "شاي بالحليب",
  "ينسون / نعناع / قرفة / عسل",
  "أعشاب مشكلة",
  "سيدر ساخن (تهجئة المصدر)",
  "مانجو",
  "برتقال",
  "جوافة",
  "فراولة",
  "بينا كولادا",
  "ليمونادة فراولة",
  "ليمون",
  "ليمون نعناع",
  "كلاسيك",
  "رمان",
  "باشن فروت",
  "كرز",
  "سموذي",
  "ميلك شيك",
  "فرابيه كلاسيك",
  "فرابيه نكهات",
  "مياه",
  "صودا V7",
  "دبل شوكولاتة",
  "ريد فيلفت",
  "نوتيلا",
  "لوتس",
  "شوفان وجوز",
  "كراميل",
  "شوكولاتة",
  "نوتيلا",
  "فور سيزونز",
  "مولتن كيك",
  "تشيز كيك",
  "آيس كريم (بولة)",
  "كرواسون زبدة",
  "كرواسون جبنة",
  "كرواسون ديك رومي وجبنة",
  "دجاج مشوي",
  "ساندويتش جبنة",
  "ساندويتش ديك رومي وجبنة",
  "كرافل كلاسيك",
  "كرافل نكهات",
  "فلات وايت + كوكيز شوكولاتة",
  "كابتشينو + كوكيز نوتيلا",
  "لاتيه + كوكيز ريد فيلفت",
  "موكا + كوكيز لوتس",
  "أمريكانو + كوكيز شوفان",
];
const categoriesAr = [
  "قهوة ساخنة",
  "أعشاب",
  "أيوة فريش",
  "موهيتو",
  "مشروبات باردة أخرى",
  "كوكيز وحلويات",
  "وافل",
  "إضافات",
  "وجبات خفيفة",
  "كرافل",
  "باقات أيوة",
];
const categories = [];
const products = text
  .split("\n")
  .filter((l) => l.startsWith("| ") && !l.startsWith("| Category"))
  .map((l, i) => {
    const [category, name, price] = l
      .split("|")
      .slice(1, 4)
      .map((s) => s.trim());
    if (!categories.includes(category)) categories.push(category);
    const numbers = price.match(/\d+/g).map(Number);
    return {
      id: `aiwa-${String(i + 1).padStart(3, "0")}`,
      name: { en: name, ar: arabic[i] },
      category: {
        en: category,
        ar: categoriesAr[categories.indexOf(category)],
      },
      price: numbers[0] * 100,
      variants: price.includes("Single")
        ? [
            { id: "single", en: "Single", ar: "سنجل", price: numbers[0] * 100 },
            { id: "double", en: "Double", ar: "دبل", price: numbers[1] * 100 },
          ]
        : price.includes("Hot/Cold")
          ? [
              { id: "hot", en: "Hot", ar: "ساخن", price: 11000 },
              { id: "cold", en: "Cold", ar: "بارد", price: 11000 },
            ]
          : [],
      source: "https://aklmsr.com/restaurants/sidi-gabir/aiwa-cafe",
      sourceDate: "2026-10-17",
      image: null,
    };
  });
if (products.length !== 64 || categories.length !== 11 || arabic.length !== 64)
  throw Error("Catalog mismatch");
fs.writeFileSync("src/data/catalog.json", JSON.stringify(products, null, 2));
console.log(
  `Generated ${products.length} products / ${categories.length} categories`,
);
