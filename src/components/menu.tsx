"use client";
import { useSearchParams } from "next/navigation";

import { useState } from "react";
import { products, money, type Locale } from "@/data/catalog";
export function Menu({ locale }: { locale: Locale }) {
  const [query, setQuery] = useState("");
  const initial = useSearchParams().get("category");
  const [category, setCategory] = useState(
    products.some((p) => p.category.en === initial) ? initial! : "",
  );
  const [sort, setSort] = useState("source");
  const filtered = products
    .filter(
      (p) =>
        (!category || p.category.en === category) &&
        `${p.name.en} ${p.name.ar} ${p.category.en} ${p.category.ar}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : 0,
    );
  return (
    <>
      <div className="filters">
        <input
          aria-label={locale === "ar" ? "ابحث في القائمة" : "Search menu"}
          placeholder={
            locale === "ar" ? "ابحث عن مزاجك…" : "Find your good mood…"
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label={locale === "ar" ? "القسم" : "Category"}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">
            {locale === "ar" ? "كل الأقسام" : "All categories"}
          </option>
          {[...new Set(products.map((p) => p.category.en))].map((c) => (
            <option key={c} value={c}>
              {products.find((p) => p.category.en === c)!.category[locale]}
            </option>
          ))}
        </select>
        <select
          aria-label={locale === "ar" ? "ترتيب الأسعار" : "Sort by price"}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="source">
            {locale === "ar" ? "ترتيب القائمة" : "Menu order"}
          </option>
          <option value="low">
            {locale === "ar" ? "السعر: تصاعدي" : "Price: low to high"}
          </option>
          <option value="high">
            {locale === "ar" ? "السعر: تنازلي" : "Price: high to low"}
          </option>
        </select>
      </div>
      <p aria-live="polite">
        {filtered.length} {locale === "ar" ? "نتيجة" : "results"}
      </p>
      <div className="products">
        {filtered.map((p) => (
          <article key={p.id}>
            <span className="eyebrow">{p.category[locale]}</span>
            <h3>{p.name[locale]}</h3>
            <p>
              {p.variants.length > 0 ? (locale === "ar" ? "من " : "From ") : ""}
              {money(p.price, locale)}
            </p>
            <small>
              {locale === "ar"
                ? "صورة المنتج غير متاحة"
                : "Product photograph not supplied"}
            </small>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <button
          onClick={() => {
            setQuery("");
            setCategory("");
          }}
        >
          {locale === "ar" ? "مسح الفلاتر" : "Reset filters"}
        </button>
      )}
    </>
  );
}
