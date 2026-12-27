"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Coffee, Minus, Plus, Rotate3D, X } from "lucide-react";
import { money, type Locale } from "@/data/catalog";
import {
  commerceCopy,
  getProduct3DMode,
  getProductVisual,
  type ProductRecord,
} from "@/data/commerce-copy";
import {
  BUNDLE_ADDONS,
  isBundleItem,
  type CartLineInput,
} from "./home-bag";
import { FlavorRadarCard } from "./flavor-radar-card";
import { Guard } from "./product-view";

const Drawer3DPreview = dynamic(() => import("./drawer-3d-preview"), {
  ssr: false,
});

interface ProductDrawerProps {
  locale: Locale;
  product: ProductRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editKey?: string | null;
  initialLine?: { option: string; addons: string[]; qty: number } | null;
  onSubmit: (line: CartLineInput, editKey?: string | null) => void;
  onRemove?: (editKey: string) => void;
}

const FLAVOR_ADDONS = BUNDLE_ADDONS.filter((a) => a.group === "flavor");
const SHOT_ADDON = BUNDLE_ADDONS.find((a) => a.id === "extra-shot")!;

function ProductDrawerInner({
  locale,
  product,
  editKey,
  initialLine,
  onSubmit,
  onRemove,
  onClose,
}: {
  locale: Locale;
  product: ProductRecord;
  editKey?: string | null;
  initialLine?: { option: string; addons: string[]; qty: number } | null;
  onSubmit: (line: CartLineInput, editKey?: string | null) => void;
  onRemove?: (editKey: string) => void;
  onClose: () => void;
}) {
  const ar = locale === "ar";
  const copy = commerceCopy[locale].drawer;
  const menuCopy = commerceCopy[locale].menu;
  const visual = getProductVisual(product);
  const bundle = isBundleItem(product);

  const initialFlavor =
    initialLine?.addons.find((a) => a.startsWith("extra-flavor:")) ??
    "extra-flavor:caramel";

  const [option, setOption] = useState<string>(initialLine?.option ?? "");
  const [hasShot, setHasShot] = useState<boolean>(
    initialLine?.addons.includes("extra-shot") ?? false,
  );
  const [hasFlavor, setHasFlavor] = useState<boolean>(
    initialLine?.addons.some((a) => a.startsWith("extra-flavor:")) ?? false,
  );
  const [flavorId, setFlavorId] = useState<string>(initialFlavor);
  const [qty, setQty] = useState<number>(initialLine?.qty ?? 1);

  const [can3D, setCan3D] = useState(false);
  const [show3D, setShow3D] = useState(false);
  const [live3D, setLive3D] = useState(false);

  const mode3D = getProduct3DMode(product, option);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const check = () => {
      if (motion.matches) {
        setCan3D(false);
        setShow3D(false);
        setLive3D(false);
      } else {
        const ok = Boolean(
          document.createElement("canvas").getContext("webgl2"),
        );
        setCan3D(ok);
        if (ok && mode3D) setShow3D(true);
      }
    };
    check();
    motion.addEventListener("change", check);
    return () => motion.removeEventListener("change", check);
  }, [mode3D]);

  const ready = useCallback(() => setLive3D(true), []);
  const fail = useCallback(() => {
    setShow3D(false);
    setLive3D(false);
    setCan3D(false);
  }, []);

  const needsVariant = product.variants.length > 0;
  const canSubmit = !needsVariant || Boolean(option);

  const selectedAddons: string[] = [];
  if (bundle) {
    if (hasShot) selectedAddons.push("extra-shot");
    if (hasFlavor) selectedAddons.push(flavorId);
  }

  const basePrice =
    product.variants.find((v) => v.id === option)?.price ?? product.price;
  const addonsTotal = selectedAddons.length * 2500;
  const lineTotal = (basePrice + addonsTotal) * qty;

  const displayName =
    product.name[locale] +
    (product.category.en === "Cookies & Desserts"
      ? ar
        ? " كوكيز"
        : " Cookie"
      : "");

  function handleSave() {
    if (!canSubmit) return;
    onSubmit(
      {
        id: product.id,
        option: needsVariant ? option : "",
        addons: selectedAddons,
        qty,
      },
      editKey,
    );
    onClose();
  }

  return (
    <div className="cm-drawer-body">
      <div className={`cm-drawer-media${show3D && mode3D ? " is-3d" : ""}`}>
        {visual && (
          <img
            src={visual.src}
            alt={displayName}
            width={400}
            height={400}
            loading="eager"
            style={{ opacity: show3D && live3D ? 0 : 1 }}
          />
        )}
        {!visual && (
          <div className="cm-media-placeholder">
            <Coffee size={40} aria-hidden />
            <span>{menuCopy.noPhotoLabel}</span>
          </div>
        )}
        {show3D && mode3D && (
          <>
            <div className="cm-drawer-canvas" style={{ opacity: live3D ? 1 : 0 }}>
              <Guard fail={fail}>
                <Drawer3DPreview
                  mode={mode3D}
                  productId={product.id}
                  categoryEn={product.category.en}
                  ready={ready}
                  fail={fail}
                />
              </Guard>
            </div>
            <span className="cm-drag-hint">
              <Rotate3D size={14} aria-hidden />
              {live3D ? copy.dragHint : copy.loading3d}
            </span>
          </>
        )}
        {!(show3D && mode3D) && visual && (
          <span className="cm-visual-badge">{menuCopy.conceptLabel}</span>
        )}

        {can3D && mode3D && (
          <button
            type="button"
            className="cm-3d-toggle"
            aria-pressed={show3D}
            onClick={() => {
              const next = !show3D;
              if (!next) setLive3D(false);
              setShow3D(next);
            }}
          >
            <Rotate3D size={14} aria-hidden />
            <span>{show3D ? copy.viewStill : copy.view3d}</span>
          </button>
        )}
      </div>

      <span className="cm-drawer-eyebrow">
        {product.category[locale]}
        {bundle ? ` · ${copy.bundleBadge}` : ""}
      </span>
      <Dialog.Title className="cm-drawer-title">{displayName}</Dialog.Title>
      <Dialog.Description className="cm-drawer-desc">
        {copy.referenceNotice}
      </Dialog.Description>

      <FlavorRadarCard
        locale={locale}
        product={product}
        option={option}
        hasShot={bundle && hasShot}
        hasFlavor={bundle && hasFlavor}
      />

      {needsVariant && (
        <fieldset className="cm-fieldset">
          <legend>{copy.variantLegend}</legend>
          <div className="cm-choice-grid">
            {product.variants.map((v) => {
              const checked = option === v.id;
              return (
                <label
                  key={v.id}
                  className={`cm-choice${checked ? " is-selected" : ""}`}
                >
                  <input
                    type="radio"
                    name={`variant-${product.id}`}
                    value={v.id}
                    checked={checked}
                    onChange={() => setOption(v.id)}
                  />
                  <span>{v[locale]}</span>
                  <bdi className="cm-choice-price">
                    {money(v.price, locale)}
                  </bdi>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {bundle && (
        <fieldset className="cm-fieldset">
          <legend>{copy.addonsLegend}</legend>
          <p className="cm-fieldset-hint">{copy.addonsHint}</p>

          <label className={`cm-choice${hasShot ? " is-selected" : ""}`}>
            <input
              type="checkbox"
              checked={hasShot}
              onChange={(e) => setHasShot(e.target.checked)}
            />
            <span>{copy.extraShot}</span>
            <bdi className="cm-choice-price">
              +{money(SHOT_ADDON.price, locale)}
            </bdi>
          </label>

          <label className={`cm-choice${hasFlavor ? " is-selected" : ""}`}>
            <input
              type="checkbox"
              checked={hasFlavor}
              onChange={(e) => setHasFlavor(e.target.checked)}
            />
            <span>{copy.extraFlavor}</span>
            <bdi className="cm-choice-price">+{money(2500, locale)}</bdi>
          </label>

          {hasFlavor && (
            <div
              className="cm-sub-flavors"
              role="radiogroup"
              aria-label={copy.flavorLegend}
            >
              {FLAVOR_ADDONS.map((fl) => {
                const selected = flavorId === fl.id;
                return (
                  <label
                    key={fl.id}
                    className={`cm-flavor-pill${selected ? " is-selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name={`flavor-${product.id}`}
                      value={fl.id}
                      checked={selected}
                      onChange={() => setFlavorId(fl.id)}
                    />
                    <span>{ar ? fl.flavorAr : fl.flavorEn}</span>
                  </label>
                );
              })}
            </div>
          )}
        </fieldset>
      )}

      <div className="cm-drawer-qty-row">
        <span className="cm-qty-label">{copy.quantityLabel}</span>
        <div className="cm-qty-control">
          <button
            type="button"
            aria-label={copy.decrease}
            disabled={qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
          >
            <Minus size={16} aria-hidden />
          </button>
          <span className="cm-qty-value" aria-live="polite">
            {qty}
          </span>
          <button
            type="button"
            aria-label={copy.increase}
            disabled={qty >= 99}
            onClick={() => setQty((q) => Math.min(99, q + 1))}
          >
            <Plus size={16} aria-hidden />
          </button>
        </div>
      </div>

      <div className="cm-drawer-actions">
        <button
          type="button"
          className="pill yellow cm-drawer-submit"
          disabled={!canSubmit}
          onClick={handleSave}
        >
          <span>
            {canSubmit
              ? editKey
                ? copy.saveChanges
                : copy.addToBag
              : copy.variantPlaceholder}
          </span>
          <bdi>{money(lineTotal, locale)}</bdi>
        </button>

        {editKey && onRemove && (
          <button
            type="button"
            className="cm-drawer-remove"
            onClick={() => {
              onRemove(editKey);
              onClose();
            }}
          >
            {copy.removeLine}
          </button>
        )}
      </div>
    </div>
  );
}

export function ProductDrawer({
  locale,
  product,
  open,
  onOpenChange,
  editKey,
  initialLine,
  onSubmit,
  onRemove,
}: ProductDrawerProps) {
  const ar = locale === "ar";
  const copy = commerceCopy[locale].drawer;

  return (
    <Dialog.Root open={open && Boolean(product)} onOpenChange={onOpenChange}>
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
          {product && (
            <ProductDrawerInner
              key={`${product.id}-${editKey ?? "new"}-${initialLine?.option ?? ""}-${(initialLine?.addons ?? []).join(",")}`}
              locale={locale}
              product={product}
              editKey={editKey}
              initialLine={initialLine}
              onSubmit={onSubmit}
              onRemove={onRemove}
              onClose={() => onOpenChange(false)}
            />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
