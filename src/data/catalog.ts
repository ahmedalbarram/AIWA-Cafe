import records from "./catalog.json";
export type Locale = "en" | "ar";
export const products = records;
export const money = (piastres: number, locale: Locale = "en") =>
  new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  }).format(piastres / 100);
