import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HomeShowcase } from "@/components/home-showcase";
import { HomeStorySections } from "@/components/home-story-sections";
import { Menu } from "@/components/menu";
import { ProductView } from "@/components/product-view";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/data/catalog";
import { siteCopy } from "@/data/site-copy";

const routes = [
  "",
  "menu",
  "about",
  "branches",
  "experience",
  "cart",
  "checkout",
  "order-confirmation",
];

export function generateStaticParams() {
  return ["en", "ar"].flatMap((locale) =>
    routes.map((r) => ({ locale, page: r ? [r] : [] })),
  );
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; page?: string[] }>;
}) {
  const { locale: raw, page = [] } = await params;
  const route = page.join("/");
  if ((raw !== "en" && raw !== "ar") || !routes.includes(route)) notFound();
  const locale = raw as Locale;
  const ar = locale === "ar";
  const copy = siteCopy[locale];
  const url = (r: string) => (r ? `/${locale}/${r}` : `/${locale}`);

  return (
    <div lang={locale} dir={ar ? "rtl" : "ltr"}>
      <div className="demo">{copy.demoBanner}</div>
      <SiteHeader locale={locale} route={route} />
      <main id="main">
        {!route ? (
          <>
            <ProductView ar={ar} />
            <HomeShowcase locale={locale} />
            <HomeStorySections locale={locale} />
          </>
        ) : (
          <section className="content">
            <span className="eyebrow">AIWA / {route.toUpperCase()}</span>
            <h1 className="page-title">
              {copy.routeLabels[route]}
              <span className="dot">.</span>
            </h1>
            {route === "menu" ? (
              <>
                <p>
                  {ar
                    ? "أسعار مرجعية بتاريخ ١٧ أكتوبر ٢٠٢٦. ليست أسعاراً حالية مؤكدة. توافر منتجات ستانلي غير مؤكد."
                    : "Reference prices · 17 October 2026. Current prices and Stanley availability are unconfirmed."}
                </p>
                <Suspense>
                  <Menu locale={locale} />
                </Suspense>
              </>
            ) : route === "branches" ? (
              <div className="products">
                {copy.branches.list.map((branch) => (
                  <article key={branch.id}>
                    <h2>{branch.name}</h2>
                    <p>{branch.address}</p>
                    <p>
                      {branch.hoursLabel} ·{" "}
                      <bdi dir="ltr">{branch.hoursRange}</bdi> ·{" "}
                      {branch.hoursNote}
                    </p>
                    <a href={branch.mapsUrl} target="_blank" rel="noreferrer">
                      {branch.directionsLabel} ↗
                    </a>
                  </article>
                ))}
              </div>
            ) : route === "about" ? (
              <>
                <h2>{copy.story.title}</h2>
                <p>{copy.story.lead}</p>
              </>
            ) : route === "experience" ? (
              <>
                <h2>{copy.more.title}</h2>
                <p>Stanley Focus Zone · Coffee on the Go</p>
                <article>
                  <h3>{copy.more.items[2].title}</h3>
                  <p>{copy.more.items[2].meta}</p>
                  <p>{copy.more.items[2].note}</p>
                </article>
              </>
            ) : (
              <>
                <h2>
                  {ar
                    ? "تجربة الطلب قيد التطوير."
                    : "The ordering experience is in development."}
                </h2>
                <p>
                  {ar
                    ? "هيكل الصفحة فقط — لا يتم إرسال أي طلبات."
                    : "Route foundation only. Cart, checkout, and confirmation are not implemented at this stage."}
                </p>
                <Link className="pill" href={url("menu")}>
                  {ar ? "تصفح القائمة" : "Browse the reference menu"} ↗
                </Link>
              </>
            )}
          </section>
        )}
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
