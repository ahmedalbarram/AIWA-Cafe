import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CartPage } from "@/components/cart-page";
import { CheckoutPage } from "@/components/checkout-page";
import { ConfirmationPage } from "@/components/confirmation-page";
import { HomeShowcase } from "@/components/home-showcase";
import { HomeStorySections } from "@/components/home-story-sections";
import { Menu } from "@/components/menu";
import { ProductView } from "@/components/product-view";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/data/catalog";
import { commerceCopy } from "@/data/commerce-copy";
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
  const cm = commerceCopy[locale];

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
        ) : route === "menu" ? (
          <>
            <section className="cm-menu-hero">
              <div className="section-inner">
                <span className="cm-menu-hero__eyebrow">{cm.menu.eyebrow}</span>
                <h1 className="cm-menu-hero__title">{cm.menu.title}</h1>
                <p className="cm-menu-hero__subtitle">{cm.menu.subtitle}</p>
                <span className="cm-menu-hero__note">{cm.menu.demoNote}</span>
              </div>
            </section>
            <section className="cm-menu-section">
              <div className="section-inner">
                <Suspense>
                  <Menu locale={locale} />
                </Suspense>
              </div>
            </section>
          </>
        ) : (
          <section className="content">
            <span className="eyebrow">AIWA / {route.toUpperCase()}</span>
            <h1 className="page-title">
              {route === "cart"
                ? cm.cart.title.replace(/\.$/, "")
                : route === "checkout"
                  ? cm.checkout.title.replace(/\.$/, "")
                  : copy.routeLabels[route]}
              <span className="dot">.</span>
            </h1>
            {route === "branches" ? (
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
            ) : route === "cart" ? (
              <CartPage locale={locale} />
            ) : route === "checkout" ? (
              <CheckoutPage locale={locale} />
            ) : (
              <ConfirmationPage locale={locale} />
            )}
          </section>
        )}
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
