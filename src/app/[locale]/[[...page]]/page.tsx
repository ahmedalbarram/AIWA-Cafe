import { HomeShowcase } from "@/components/home-showcase";
import { ProductView } from "@/components/product-view";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Menu } from "@/components/menu";
import type { Locale } from "@/data/catalog";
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
const labels = {
  en: [
    "Home",
    "Menu",
    "About",
    "Branches",
    "Experience",
    "Your bag",
    "Checkout",
    "Demo confirmation",
  ],
  ar: [
    "الرئيسية",
    "القائمة",
    "عن أيوة",
    "الفروع",
    "التجربة",
    "حقيبتك",
    "إتمام الطلب",
    "تأكيد تجريبي",
  ],
};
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
  if (!["en", "ar"].includes(raw) || !routes.includes(route)) notFound();
  const locale = raw as Locale;
  const ar = locale === "ar";
  const url = (r: string) => `/${locale}/${r}`;
  return (
    <div lang={locale} dir={ar ? "rtl" : "ltr"}>
      <div className="demo">
        {ar
          ? "تصور تفاعلي غير رسمي • عرض خاص • لا توجد طلبات حقيقية"
          : "UNOFFICIAL INTERACTIVE CONCEPT · PRIVATE DEMO · NO LIVE ORDERS"}
      </div>
      <header>
        <Link href={url("")} aria-label="AIWA home">
          <img
            src="/branding/logo.png"
            alt="AIWA Café"
            width="62"
            height="62"
          />
        </Link>
        <nav aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}>
          {routes.slice(0, 5).map((r, i) => (
            <Link
              aria-current={route === r ? "page" : undefined}
              href={url(r)}
              key={r}
            >
              {labels[locale][i]}
            </Link>
          ))}
        </nav>
        <Link href={`/${ar ? "en" : "ar"}/${route}`} lang={ar ? "en" : "ar"}>
          {ar ? "EN" : "العربية"}
        </Link>
        <Link className="pill" href={url("menu")}>
          {ar ? "اكتشف القائمة" : "Explore menu"} ↗
        </Link>
      </header>
      <main id="main">
        {!route ? (
          <>
            <ProductView ar={ar} />
            <HomeShowcase locale={locale} />
          </>
        ) : (
          <section className="content">
            <span className="eyebrow">AIWA / {route.toUpperCase()}</span>
            <h1 className="page-title">
              {labels[locale][routes.indexOf(route)]}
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
                {["Stanley", "Sidi Gaber Railway Station"].map((b, i) => (
                  <article key={b}>
                    <h2>{ar ? ["ستانلي", "محطة سيدي جابر"][i] : b}</h2>
                    <p>
                      {i
                        ? "First floor, near air-conditioned class ticket desk."
                        : "First Tower, next to Fathallah Stanley, Alexandria."}
                    </p>
                    <p>
                      {i ? "07:00–23:00" : "08:00–01:00"} ·{" "}
                      {ar
                        ? "مواعيد مرجعية تحتاج لتأكيد"
                        : "Listed hours, confirmation required"}
                    </p>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=AIWA+Cafe+${i ? "Sidi+Gaber+Railway+Station" : "Stanley+Alexandria"}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {ar ? "الاتجاهات" : "Get directions"} ↗
                    </a>
                  </article>
                ))}
              </div>
            ) : route === "about" ? (
              <>
                <h2>
                  {ar
                    ? "قهوة وكوكيز منذ ٢٠٢٠."
                    : "Coffee & cookies since 2020."}
                </h2>
                <p>
                  {ar
                    ? "أيوة كافيه في الإسكندرية، بفرعين في ستانلي ومحطة سيدي جابر."
                    : "An Alexandria coffee-and-cookies brand, with locations in Stanley and Sidi Gaber Railway Station."}
                </p>
              </>
            ) : route === "experience" ? (
              <>
                <h2>{ar ? "أكثر من قهوة." : "More than coffee."}</h2>
                <p>Stanley Focus Zone · Coffee on the Go</p>
                <article>
                  <h3>Mosaic Art Workshop with Artiva</h3>
                  <p>22 October 2026 · Stanley · Historical event</p>
                  <p>
                    {ar
                      ? "لا توجد فعاليات قادمة مؤكدة."
                      : "No confirmed upcoming events."}
                  </p>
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
      <footer>
        {!route && (
          <div id="credits">
            {ar ? "تعديل وضغط المجسمات" : "Adapted meshes & textures"} ·{" "}
            <a href="https://sketchfab.com/3d-models/coffee-bean-pbr-ac5f051f20fa4912bfe100d6ae98ef82">
              Coffee bean – Fervinas
            </a>{" "}
            ·{" "}
            <a href="https://sketchfab.com/3d-models/cookie-with-chocolate-chips-e1d57f68aa7941889cc4afdb3f24a5d8">
              Cookie – texturecan
            </a>{" "}
            ·{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
          </div>
        )}
        <img src="/branding/logo.png" alt="AIWA Café" width="72" height="72" />
        <h2>
          GOOD THINGS
          <br />
          ARE BREWING.
        </h2>
        <Link href={url("menu")}>{ar ? "القائمة" : "Explore menu"} ↗</Link>
        <p>
          {ar
            ? "عرض تصوري غير رسمي. لا مدفوعات ولا طلبات حقيقية."
            : "Unofficial private concept. No payments or real order processing."}
        </p>
        <small>
          Reference identity & imagery supplied for private research.
          Publication rights require confirmation.
        </small>
      </footer>
    </div>
  );
}
