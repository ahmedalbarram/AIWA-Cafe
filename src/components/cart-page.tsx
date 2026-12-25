"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Coffee,
  Minus,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { money, products, type Locale } from "@/data/catalog";
import {
  commerceCopy,
  getProductVisual,
  type ProductRecord,
} from "@/data/commerce-copy";
import {
  lineKey,
  lookup,
  useBag,
  type CartLine,
  type CartLineInput,
} from "./home-bag";
import { ProductDrawer } from "./product-drawer";

const emptySubscribe = () => () => {};

export function CartPage({ locale }: { locale: Locale }) {
  const copy = commerceCopy[locale].cart;
  const drawerCopy = commerceCopy[locale].drawer;
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { lines, updateQty, replaceLine, remove, clear } = useBag();

  const [editProduct, setEditProduct] = useState<ProductRecord | null>(null);
  const [editKey, setEditKey] = useState<string | null>(null);
  const [editInitial, setEditInitial] = useState<{
    option: string;
    addons: string[];
    qty: number;
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    void useBag.persist.rehydrate();
  }, []);

  const units = lines.reduce((sum, l) => sum + l.qty, 0);
  const subtotal = lines.reduce(
    (sum, l) => sum + (lookup(l)?.unitPrice ?? 0) * l.qty,
    0,
  );

  function openEdit(line: CartLine, key: string) {
    const product = products.find((p) => p.id === line.id);
    if (!product) return;
    setEditProduct(product);
    setEditKey(key);
    setEditInitial({
      option: line.option,
      addons: line.addons,
      qty: line.qty,
    });
    setDrawerOpen(true);
  }

  function handleSave(next: CartLineInput, existingKey?: string | null) {
    if (!existingKey) return;
    replaceLine(existingKey, next);
    toast.success(drawerCopy.saveChanges);
  }

  if (!mounted) {
    return (
      <div className="cm-page-shell">
        <p className="cm-loading">{copy.loading}</p>
      </div>
    );
  }

  return (
    <div className="cm-page-shell">
      <div className="cm-demo-strip">{copy.demoBanner}</div>

      {units === 0 ? (
        <div className="cm-empty-card">
          <ShoppingBag size={48} aria-hidden />
          <h2>{copy.emptyTitle}</h2>
          <p>{copy.emptyDesc}</p>
          <Link className="pill yellow" href={`/${locale}/menu`}>
            <span>{copy.continueShopping}</span>
            <ArrowUpRight size={17} aria-hidden />
          </Link>
        </div>
      ) : (
        <div className="cm-cart-layout">
          <div className="cm-cart-items-col">
            <ul className="cm-cart-list">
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
                  <li key={key} className="cm-cart-line">
                    <div className="cm-cart-thumb">
                      {visual ? (
                        <img
                          src={visual.src}
                          alt={item.name[locale]}
                          width={88}
                          height={88}
                        />
                      ) : (
                        <Coffee size={28} aria-hidden />
                      )}
                    </div>

                    <div className="cm-cart-line-body">
                      <div className="cm-cart-line-head">
                        <div>
                          <span className="cm-card-eyebrow">
                            {item.category[locale]}
                          </span>
                          <h3>{item.name[locale]}</h3>
                        </div>
                        <div className="cm-cart-line-price">
                          <bdi>{money(unitPrice * line.qty, locale)}</bdi>
                          <small>
                            <bdi>{money(unitPrice, locale)}</bdi> {copy.each}
                          </small>
                        </div>
                      </div>

                      {(variant || addons.length > 0) && (
                        <div className="cm-bag-meta">
                          {variant && <span>{variant[locale]}</span>}
                          {addons.map((a) => (
                            <span key={a.id}>
                              {a[locale]} (+{money(a.price, locale)})
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="cm-cart-line-foot">
                        <div className="cm-qty-control">
                          <button
                            type="button"
                            aria-label={`${drawerCopy.decrease} ${item.name[locale]}`}
                            onClick={() => updateQty(key, line.qty - 1)}
                          >
                            <Minus size={15} aria-hidden />
                          </button>
                          <span className="cm-qty-value">{line.qty}</span>
                          <button
                            type="button"
                            aria-label={`${drawerCopy.increase} ${item.name[locale]}`}
                            disabled={line.qty >= 99}
                            onClick={() => updateQty(key, line.qty + 1)}
                          >
                            <Plus size={15} aria-hidden />
                          </button>
                        </div>

                        <div className="cm-cart-line-actions">
                          {canEdit && (
                            <button
                              type="button"
                              className="cm-inline-btn"
                              onClick={() => openEdit(line, key)}
                            >
                              <Pencil size={14} aria-hidden />
                              {copy.editBtn}
                            </button>
                          )}
                          <button
                            type="button"
                            className="cm-inline-btn cm-inline-btn--danger"
                            onClick={() => remove(key)}
                          >
                            <Trash2 size={14} aria-hidden />
                            {copy.removeBtn}
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="cm-cart-bottom-links">
              <Link className="cm-text-link" href={`/${locale}/menu`}>
                <ArrowLeft size={16} aria-hidden />
                <span>{copy.continueShopping}</span>
              </Link>
              <button
                type="button"
                className="cm-inline-btn cm-inline-btn--danger"
                onClick={clear}
              >
                <Trash2 size={14} aria-hidden />
                {copy.clearBag}
              </button>
            </div>
          </div>

          <aside className="cm-summary-card" aria-label={copy.summaryTitle}>
            <h2>{copy.summaryTitle}</h2>
            <dl className="cm-summary-list">
              <div>
                <dt>{copy.itemsLabel}</dt>
                <dd>{units}</dd>
              </div>
              <div>
                <dt>{copy.subtotalLabel}</dt>
                <dd>
                  <bdi>{money(subtotal, locale)}</bdi>
                </dd>
              </div>
              <div>
                <dt>{copy.feesLabel}</dt>
                <dd className="cm-muted">{copy.feesValue}</dd>
              </div>
              <div className="cm-summary-total">
                <dt>{copy.totalLabel}</dt>
                <dd>
                  <bdi>{money(subtotal, locale)}</bdi>
                </dd>
              </div>
            </dl>
            <p className="cm-summary-note">{copy.totalNote}</p>
            <Link
              className="pill yellow cm-summary-cta"
              href={`/${locale}/checkout`}
            >
              <span>{copy.checkoutCta}</span>
              <ArrowUpRight size={17} aria-hidden />
            </Link>
          </aside>
        </div>
      )}

      <ProductDrawer
        locale={locale}
        product={editProduct}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        editKey={editKey}
        initialLine={editInitial}
        onSubmit={handleSave}
        onRemove={remove}
      />
    </div>
  );
}
