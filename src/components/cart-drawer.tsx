"use client";

import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowUpRight,
  Coffee,
  Minus,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { money, type Locale } from "@/data/catalog";
import { commerceCopy, getProductVisual } from "@/data/commerce-copy";
import { lineKey, lookup, useBag, type CartLine } from "./home-bag";

interface CartDrawerProps {
  locale: Locale;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEditLine?: (line: CartLine, key: string) => void;
}

export function CartDrawer({
  locale,
  open,
  onOpenChange,
  onEditLine,
}: CartDrawerProps) {
  const ar = locale === "ar";
  const copy = commerceCopy[locale].drawer;
  const { lines, updateQty, remove } = useBag();

  const units = lines.reduce((sum, l) => sum + l.qty, 0);
  const subtotal = lines.reduce(
    (sum, l) => sum + (lookup(l)?.unitPrice ?? 0) * l.qty,
    0,
  );

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="cm-overlay" />
        <Dialog.Content
          className="cm-drawer"
          dir={ar ? "rtl" : "ltr"}
          lang={locale}
        >
          <Dialog.Close className="cm-drawer-close" aria-label={copy.close}>
            <X size={20} aria-hidden />
          </Dialog.Close>

          <Dialog.Title className="cm-drawer-title">
            {copy.bagTitle(units)}
          </Dialog.Title>
          <Dialog.Description className="cm-drawer-desc">
            {copy.bagDesc}
          </Dialog.Description>

          {units === 0 ? (
            <div className="cm-empty-state">
              <ShoppingBag size={42} aria-hidden />
              <h3>{copy.emptyBag}</h3>
              <p>{copy.emptyBagHint}</p>
              <Dialog.Close asChild>
                <Link className="pill yellow" href={`/${locale}/menu`}>
                  <span>{copy.browseMenu}</span>
                  <ArrowUpRight size={16} aria-hidden />
                </Link>
              </Dialog.Close>
            </div>
          ) : (
            <div className="cm-bag-drawer-wrap">
              <ul className="cm-bag-list">
                {lines.map((line) => {
                  const found = lookup(line);
                  if (!found) return null;
                  const { item, variant, addons, unitPrice } = found;
                  const key = lineKey(line);
                  const visual = getProductVisual(item);
                  const canEdit =
                    item.variants.length > 0 ||
                    item.category.en === "AIWA Bundles";

                  return (
                    <li key={key} className="cm-bag-item">
                      <div className="cm-bag-thumb">
                        {visual ? (
                          <img
                            src={visual.src}
                            alt={item.name[locale]}
                            width={64}
                            height={64}
                          />
                        ) : (
                          <Coffee size={22} aria-hidden />
                        )}
                      </div>

                      <div className="cm-bag-info">
                        <strong>{item.name[locale]}</strong>
                        {(variant || addons.length > 0) && (
                          <div className="cm-bag-meta">
                            {variant && <span>{variant[locale]}</span>}
                            {addons.map((a) => (
                              <span key={a.id}>{a[locale]}</span>
                            ))}
                          </div>
                        )}
                        <div className="cm-bag-item-bottom">
                          <div className="cm-qty-control cm-qty-control--sm">
                            <button
                              type="button"
                              aria-label={`${copy.decrease} ${item.name[locale]}`}
                              onClick={() => updateQty(key, line.qty - 1)}
                            >
                              <Minus size={14} aria-hidden />
                            </button>
                            <span className="cm-qty-value">{line.qty}</span>
                            <button
                              type="button"
                              aria-label={`${copy.increase} ${item.name[locale]}`}
                              disabled={line.qty >= 99}
                              onClick={() => updateQty(key, line.qty + 1)}
                            >
                              <Plus size={14} aria-hidden />
                            </button>
                          </div>
                          <bdi className="cm-bag-price">
                            {money(unitPrice * line.qty, locale)}
                          </bdi>
                        </div>
                        <div className="cm-bag-links">
                          {canEdit && onEditLine && (
                            <button
                              type="button"
                              className="cm-inline-btn"
                              onClick={() => {
                                onOpenChange(false);
                                onEditLine(line, key);
                              }}
                            >
                              <Pencil size={13} aria-hidden />
                              {copy.editOptions}
                            </button>
                          )}
                          <button
                            type="button"
                            className="cm-inline-btn cm-inline-btn--danger"
                            onClick={() => remove(key)}
                          >
                            <Trash2 size={13} aria-hidden />
                            {copy.removeLine}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="cm-bag-drawer-foot">
                <div className="cm-subtotal-row">
                  <span>{copy.subtotal}</span>
                  <bdi>{money(subtotal, locale)}</bdi>
                </div>
                <Link
                  className="pill yellow cm-drawer-submit"
                  href={`/${locale}/checkout`}
                  onClick={() => onOpenChange(false)}
                >
                  <span>{copy.proceedCheckout}</span>
                  <ArrowUpRight size={17} aria-hidden />
                </Link>
                <Link
                  className="pill cm-outline-btn"
                  href={`/${locale}/cart`}
                  onClick={() => onOpenChange(false)}
                >
                  {copy.viewFullBag}
                </Link>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
