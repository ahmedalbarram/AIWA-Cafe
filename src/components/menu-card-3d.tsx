"use client";

import { useRef, type PointerEvent } from "react";
import { Plus } from "lucide-react";
import { money, type Locale } from "@/data/catalog";
import {
  commerceCopy,
  getProductVisual,
  type ProductRecord,
} from "@/data/commerce-copy";
import { isBundleItem } from "./home-bag";

interface MenuCard3DProps {
  product: ProductRecord;
  locale: Locale;
  index: number;
  onInspect: (product: ProductRecord) => void;
  onQuickAdd: (product: ProductRecord) => void;
}

function getCardTone(
  categoryEn: string,
): "coffee" | "fresh" | "sweet" | "bakery" {
  switch (categoryEn) {
    case "AIWA Fresh":
    case "Mojito":
    case "Other Cold Drinks":
      return "fresh";
    case "Cookies & Desserts":
    case "Waffle":
    case "Extras":
      return "sweet";
    case "Light Bites":
    case "Croafel":
      return "bakery";
    default:
      return "coffee";
  }
}

export function MenuCard3D({
  product,
  locale,
  index,
  onInspect,
  onQuickAdd,
}: MenuCard3DProps) {
  const cardRef = useRef<HTMLElement>(null);
  const copy = commerceCopy[locale].menu;
  const visual = getProductVisual(product);
  const tone = getCardTone(product.category.en);
  const hasVariants = product.variants.length > 0;
  const bundle = isBundleItem(product);
  const needsDrawer = hasVariants || bundle;

  function handlePointerMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const rx = (0.5 - py) * 14;
    const ry = (px - 0.5) * 16;
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--lift", "1");
  }

  function handlePointerLeave() {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--lift", "0");
  }

  return (
    <article
      ref={cardRef}
      className="cm-card cm-card--3d"
      data-tone={tone}
      style={{ ["--float-delay" as string]: `${(index % 7) * -0.55}s` }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="cm-card-rim" aria-hidden />
      <div className="cm-card-sheen" aria-hidden />
      <button
        type="button"
        className="cm-card-hit"
        onClick={() => onInspect(product)}
      >
        <div className="cm-card-media cm-card-media--3d">
          <div className="cm-card-orbit" aria-hidden />
          <div className="cm-card-shadow" aria-hidden />
          <img
            className="cm-card-float-img"
            src={visual.src}
            alt={product.name[locale]}
            width={400}
            height={400}
            loading={index < 8 ? "eager" : "lazy"}
            draggable={false}
          />
          <span className="cm-visual-badge">{copy.conceptLabel}</span>
        </div>

        <span className="cm-card-eyebrow">{product.category[locale]}</span>
        <h3 className="cm-card-title">{product.name[locale]}</h3>
      </button>

      <div className="cm-card-foot">
        <span className="cm-card-price">
          {hasVariants ? copy.fromPrefix : ""}
          <bdi>{money(product.price, locale)}</bdi>
        </span>
        <button
          type="button"
          className={`cm-card-add${needsDrawer ? " is-options" : ""}`}
          aria-label={`${needsDrawer ? copy.customize : copy.quickAdd} ${product.name[locale]}`}
          onClick={() => onQuickAdd(product)}
        >
          {needsDrawer ? (
            <span>{copy.customize}</span>
          ) : (
            <>
              <Plus size={16} aria-hidden />
              <span className="cm-add-label">{copy.quickAdd}</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
