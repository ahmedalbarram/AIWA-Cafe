"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, CupSoda, Gift, Menu, ShoppingBag, X } from "lucide-react";
import type { Locale } from "@/data/catalog";
import { siteCopy } from "@/data/site-copy";
import { useBag } from "./home-bag";
import { AmbientSoundStudio } from "./ambient-sound-studio";
import { QuickSearchModal } from "./quick-search-modal";

interface SiteHeaderProps {
  locale: Locale;
  route: string;
}

export function SiteHeader({ locale, route }: SiteHeaderProps) {
  const ar = locale === "ar";
  const copy = siteCopy[locale].nav;
  const [open, setOpen] = useState(false);
  const { lines } = useBag();

  useEffect(() => {
    void useBag.persist.rehydrate();
  }, []);

  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const url = (r: string) => (r ? `/${locale}/${r}` : `/${locale}`);
  const switchHref = route
    ? `/${copy.switchLangCode}/${route}`
    : `/${copy.switchLangCode}`;

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link
          className="site-header__brand"
          href={url("")}
          aria-label={copy.homeLabel}
        >
          <img
            src="/branding/logo.png"
            alt="AIWA Café"
            width={44}
            height={44}
          />
        </Link>

        <nav className="site-header__nav" aria-label={copy.ariaMain}>
          {copy.items.map((item) => (
            <Link
              key={item.route}
              href={url(item.route)}
              aria-current={route === item.route ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="site-header__actions">
          <Link
            className="site-header__icon-link"
            href={url("builder")}
            aria-label={siteCopy[locale].routeLabels.builder}
            title={siteCopy[locale].routeLabels.builder}
            aria-current={route === "builder" ? "page" : undefined}
          >
            <CupSoda size={17} aria-hidden />
            <span className="site-header__icon-tip">{ar ? "كوبك" : "Cup"}</span>
          </Link>

          <Link
            className="site-header__icon-link site-header__icon-link--gift"
            href={url("gifts")}
            aria-label={siteCopy[locale].routeLabels.gifts}
            title={siteCopy[locale].routeLabels.gifts}
            aria-current={route === "gifts" ? "page" : undefined}
          >
            <Gift size={17} aria-hidden />
            <span className="site-header__icon-tip">{ar ? "هدايا" : "Gifts"}</span>
          </Link>

          <AmbientSoundStudio locale={locale} />

          <QuickSearchModal locale={locale} />

          <Link
            className="site-header__lang"
            href={switchHref}
            lang={copy.switchLangCode}
          >
            {copy.switchLang}
          </Link>

          <Link
            className="site-header__bag"
            href={url("cart")}
            aria-label={copy.bagAria(count)}
            aria-current={route === "cart" ? "page" : undefined}
          >
            <ShoppingBag size={18} aria-hidden />
            <span className="site-header__bag-text">{copy.bagLabel}</span>
            <span className="site-header__bag-count" aria-hidden>
              {count}
            </span>
          </Link>

          <Link className="pill yellow site-header__cta" href={url("menu")}>
            <span>{copy.exploreCta}</span>
            <ArrowUpRight size={16} aria-hidden />
          </Link>

          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                className="site-header__menu-btn"
                aria-label={copy.openMenu}
              >
                <Menu size={22} aria-hidden />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="mobile-nav__overlay" />
              <Dialog.Content
                className="mobile-nav__drawer"
                dir={ar ? "rtl" : "ltr"}
                lang={locale}
              >
                <div className="mobile-nav__head">
                  <img
                    src="/branding/logo.png"
                    alt="AIWA Café"
                    width={42}
                    height={42}
                  />
                  <Dialog.Close
                    className="mobile-nav__close"
                    aria-label={copy.closeMenu}
                  >
                    <X size={22} aria-hidden />
                  </Dialog.Close>
                </div>

                <Dialog.Title className="mobile-nav__title">
                  {copy.mobileMenuTitle}
                </Dialog.Title>
                <Dialog.Description className="mobile-nav__desc">
                  {copy.mobileMenuDesc}
                </Dialog.Description>

                <nav className="mobile-nav__links" aria-label={copy.ariaMain}>
                  {copy.items.map((item) => (
                    <Link
                      key={item.route}
                      href={url(item.route)}
                      aria-current={route === item.route ? "page" : undefined}
                      onClick={() => setOpen(false)}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight size={18} aria-hidden />
                    </Link>
                  ))}
                  <Link
                    href={url("builder")}
                    aria-current={route === "builder" ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <span>{siteCopy[locale].routeLabels.builder}</span>
                    <ArrowUpRight size={18} aria-hidden />
                  </Link>
                  <Link
                    href={url("gifts")}
                    aria-current={route === "gifts" ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <span>{siteCopy[locale].routeLabels.gifts}</span>
                    <ArrowUpRight size={18} aria-hidden />
                  </Link>
                  <Link
                    href={url("cart")}
                    aria-current={route === "cart" ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <span>
                      {copy.bagLabel} ({count})
                    </span>
                    <ShoppingBag size={18} aria-hidden />
                  </Link>
                </nav>

                <div className="mobile-nav__foot">
                  <Link
                    className="pill yellow mobile-nav__cta"
                    href={url("menu")}
                    onClick={() => setOpen(false)}
                  >
                    {copy.exploreCta}
                    <ArrowUpRight size={18} aria-hidden />
                  </Link>
                  <Link
                    className="mobile-nav__lang"
                    href={switchHref}
                    lang={copy.switchLangCode}
                    onClick={() => setOpen(false)}
                  >
                    {copy.switchLang}
                  </Link>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
