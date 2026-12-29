import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AboutPage } from "@/components/about-page";
import { BranchesPage } from "@/components/branches-page";
import { BuilderPage } from "@/components/builder-page";
import { CartPage } from "@/components/cart-page";
import { CheckoutPage } from "@/components/checkout-page";
import { ConfirmationPage } from "@/components/confirmation-page";
import { ExperiencePage } from "@/components/experience-page";
import { GiftsPage } from "@/components/gifts-page";
import { HomeShowcase } from "@/components/home-showcase";
import { HomeStorySections } from "@/components/home-story-sections";
import { Menu } from "@/components/menu";
import { MoodPage } from "@/components/mood-page";
import { ProductView } from "@/components/product-view";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/data/catalog";
import { commerceCopy } from "@/data/commerce-copy";
import { siteCopy } from "@/data/site-copy";

const routes = [
  "",
  "menu",
  "mood",
  "builder",
  "gifts",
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
      <SiteHeader locale={locale} route={route} />
      <main id="main">
        {!route ? (
          <>
            <ProductView ar={ar} />
            <HomeShowcase locale={locale} />
            <HomeStorySections locale={locale} />
          </>
        ) : route === "menu" ? (
          <Suspense
            fallback={
              <div
                className="sr-loading"
                style={{ minHeight: "100svh", background: "#111" }}
                aria-hidden
              />
            }
          >
            <Menu locale={locale} />
          </Suspense>
        ) : route === "mood" ? (
          <MoodPage locale={locale} />
        ) : route === "builder" ? (
          <BuilderPage locale={locale} />
        ) : route === "gifts" ? (
          <GiftsPage locale={locale} />
        ) : route === "about" ? (
          <AboutPage locale={locale} />
        ) : route === "branches" ? (
          <BranchesPage locale={locale} />
        ) : route === "experience" ? (
          <ExperiencePage locale={locale} />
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
            {route === "cart" ? (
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
