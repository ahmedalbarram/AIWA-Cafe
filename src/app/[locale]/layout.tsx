import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/bricolage-grotesque/index.css";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource-variable/alexandria/index.css";
import "../globals.css";
import "../product.css";
import "../showcase.css";
import "../home-complete.css";
import "../commerce.css";
import "../pages.css";
import "../mood.css";
import "../builder.css";
import "../gifts.css";
import "../mood-wheel.css";
import "../scroll-cinema.css";
import { MoodWheelModal } from "@/components/mood-wheel-modal";
import { ScrollCinema } from "@/components/scroll-cinema";
import { SitePolish } from "@/components/site-polish";
import { ToastProvider } from "@/components/toast-provider";
import type { Locale } from "@/data/catalog";
import { siteCopy } from "@/data/site-copy";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "ar" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = raw === "ar" ? "ar" : "en";
  const copy = siteCopy[locale].meta;
  return {
    title: copy.title,
    description: copy.description,
    icons: { icon: "/branding/logo.png" },
    robots: { index: false, follow: false },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (raw !== "en" && raw !== "ar") notFound();
  const locale = raw as Locale;
  const dir = locale === "ar" ? "rtl" : "ltr";
  return (
    <html lang={locale} dir={dir}>
      <body>
        {children}
        <ScrollCinema locale={locale} />
        <MoodWheelModal locale={locale} />
        <SitePolish />
        <ToastProvider dir={dir} />
      </body>
    </html>
  );
}
