"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";
import { ArrowUpRight, Plus, Search, X } from "lucide-react";
import { money, products, type Locale } from "@/data/catalog";
import { siteCopy } from "@/data/site-copy";
import { isBundleItem, useBag } from "./home-bag";

function normalizeSearch(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, "") // Arabic diacritics
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ");
}

const SPOTLIGHT_IDS = new Set([
  "aiwa-012", // Spanish Latte
  "aiwa-007", // Flat White
  "aiwa-042", // Nutella Cookie
  "aiwa-043", // Lotus Cookie
  "aiwa-041", // Red Velvet Cookie
  "aiwa-029", // Mojito Classic
]);

export function QuickSearchModal({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const copy = siteCopy[locale].quickSearch;
  const navItems = siteCopy[locale].nav.items;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const addLine = useBag((s) => s.add);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) {
      const picks = products.filter((p) => SPOTLIGHT_IDS.has(p.id));
      return picks.length >= 6 ? picks : products.slice(0, 6);
    }
    return products
      .filter((p) => {
        const hay = normalizeSearch(
          `${p.name.en} ${p.name.ar} ${p.category.en} ${p.category.ar}`,
        );
        return hay.includes(q);
      })
      .slice(0, 14);
  }, [query]);

  function handleQuickAdd(product: (typeof products)[number]) {
    const res = addLine({ id: product.id, option: "", qty: 1 });
    if (res.added > 0) {
      toast.success(copy.addedToast(product.name[locale]));
    } else if (res.capped) {
      toast.warning(copy.cappedToast);
    }
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setQuery("");
  }

  const routeUrl = (route: string) => (route ? `/${locale}/${route}` : `/${locale}`);

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="site-header__search"
          aria-label={copy.triggerLabel}
          title={`${copy.triggerLabel} (${copy.shortcutHint})`}
        >
          <Search size={17} aria-hidden />
          <kbd className="site-header__search-kbd" aria-hidden>
            {copy.shortcutHint}
          </kbd>
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="qs-overlay" />
        <Dialog.Content
          className="qs-dialog"
          dir={ar ? "rtl" : "ltr"}
          lang={locale}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
        >
          <Dialog.Title className="sr-only">{copy.title}</Dialog.Title>
          <Dialog.Description className="sr-only">
            {copy.placeholder}
          </Dialog.Description>

          <div className="qs-head">
            <Search size={19} className="qs-head__icon" aria-hidden />
            <input
              ref={inputRef}
              type="search"
              className="qs-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.placeholder}
              aria-label={copy.title}
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button
                type="button"
                className="qs-clear"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label={copy.clearLabel}
              >
                <X size={16} aria-hidden />
              </button>
            )}
            <Dialog.Close className="qs-esc" aria-label={copy.closeLabel}>
              {copy.escHint}
            </Dialog.Close>
          </div>

          <div className="qs-body">
            {!query.trim() && (
              <div className="qs-section">
                <span className="qs-label">{copy.quickLinksHeading}</span>
                <div className="qs-chips">
                  {navItems.map((item) => (
                    <Link
                      key={item.route}
                      href={routeUrl(item.route)}
                      className="qs-chip"
                      onClick={() => handleOpenChange(false)}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight size={14} aria-hidden />
                    </Link>
                  ))}
                  <Link
                    href={routeUrl("builder")}
                    className="qs-chip qs-chip--gold"
                    onClick={() => handleOpenChange(false)}
                  >
                    <span>{siteCopy[locale].routeLabels.builder}</span>
                    <ArrowUpRight size={14} aria-hidden />
                  </Link>
                  <Link
                    href={routeUrl("gifts")}
                    className="qs-chip qs-chip--gold"
                    onClick={() => handleOpenChange(false)}
                  >
                    <span>{siteCopy[locale].routeLabels.gifts}</span>
                    <ArrowUpRight size={14} aria-hidden />
                  </Link>
                  <Link
                    href={routeUrl("cart")}
                    className="qs-chip"
                    onClick={() => handleOpenChange(false)}
                  >
                    <span>{siteCopy[locale].nav.bagLabel}</span>
                    <ArrowUpRight size={14} aria-hidden />
                  </Link>
                </div>
              </div>
            )}

            <div className="qs-section">
              <span className="qs-label">
                {query.trim() ? copy.resultsHeading(filtered.length) : copy.productsHeading}
              </span>

              {filtered.length === 0 ? (
                <div className="qs-empty">
                  <p>{copy.emptyState}</p>
                </div>
              ) : (
                <ul className="qs-list">
                  {filtered.map((product) => {
                    const needsOptions =
                      product.variants.length > 0 || isBundleItem(product);
                    const lowestPrice =
                      product.variants.length > 0
                        ? Math.min(...product.variants.map((v) => v.price))
                        : product.price;
                    const priceText =
                      product.variants.length > 0
                        ? `${copy.fromPrefix}${money(lowestPrice, locale)}`
                        : money(lowestPrice, locale);

                    return (
                      <li key={product.id} className="qs-row">
                        <img
                          className="qs-thumb"
                          src={`/menu-3d/${product.id}.webp`}
                          alt=""
                          width={48}
                          height={48}
                          loading="lazy"
                          aria-hidden
                        />
                        <div className="qs-info">
                          <strong>{product.name[locale]}</strong>
                          <small>
                            {product.name[ar ? "en" : "ar"]} ·{" "}
                            {product.category[locale]}
                          </small>
                        </div>
                        <span className="qs-price">
                          <bdi>{priceText}</bdi>
                        </span>
                        {needsOptions ? (
                          <Link
                            className="qs-action qs-action--link"
                            href={`/${locale}/menu`}
                            onClick={() => handleOpenChange(false)}
                          >
                            <span>{copy.customizeCta}</span>
                            <ArrowUpRight size={14} aria-hidden />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            className="qs-action qs-action--add"
                            onClick={() => handleQuickAdd(product)}
                          >
                            <Plus size={14} aria-hidden />
                            <span>{copy.addCta}</span>
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
