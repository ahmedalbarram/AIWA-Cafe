"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import {
  ArrowUpRight,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { products, money, type Locale } from "@/data/catalog";
import { commerceCopy, type ProductRecord } from "@/data/commerce-copy";
import { CartDrawer } from "./cart-drawer";
import {
  isBundleItem,
  lookup,
  useBag,
  type CartLine,
  type CartLineInput,
} from "./home-bag";
import { Menu3DHero } from "./menu-3d-hero";
import { MenuCard3D } from "./menu-card-3d";
import { ProductDrawer } from "./product-drawer";

const CATEGORY_THUMBS: Record<string, string> = {
  "": "/menu-3d/aiwa-060.webp",
  "Hot Coffee": "/menu-3d/aiwa-001.webp",
  Herbs: "/menu-3d/aiwa-020.webp",
  "AIWA Fresh": "/menu-3d/aiwa-022.webp",
  Mojito: "/menu-3d/aiwa-030.webp",
  "Other Cold Drinks": "/menu-3d/aiwa-037.webp",
  "Cookies & Desserts": "/menu-3d/aiwa-042.webp",
  Waffle: "/menu-3d/aiwa-047.webp",
  Extras: "/menu-3d/aiwa-049.webp",
  "Light Bites": "/menu-3d/aiwa-052.webp",
  Croafel: "/menu-3d/aiwa-058.webp",
  "AIWA Bundles": "/menu-3d/aiwa-062.webp",
};

const categories = [...new Set(products.map((p) => p.category.en))].map(
  (en) => ({
    en,
    ar: products.find((p) => p.category.en === en)!.category.ar,
    count: products.filter((p) => p.category.en === en).length,
    thumb: CATEGORY_THUMBS[en] ?? "/menu-3d/aiwa-001.webp",
  }),
);

export function Menu({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const copy = commerceCopy[locale].menu;
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("category");

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(
    products.some((p) => p.category.en === initialParam) ? initialParam! : "",
  );
  const [sort, setSort] = useState<"source" | "low" | "high">("source");

  const [drawerProduct, setDrawerProduct] = useState<ProductRecord | null>(
    null,
  );
  const [editKey, setEditKey] = useState<string | null>(null);
  const [initialLine, setInitialLine] = useState<{
    option: string;
    addons: string[];
    qty: number;
  } | null>(null);
  const [productOpen, setProductOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);

  const { lines, add, replaceLine, remove } = useBag();

  useEffect(() => {
    void useBag.persist.rehydrate();
  }, []);

  const isFirstFilter = useRef(true);
  const deckRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isFirstFilter.current) {
      isFirstFilter.current = false;
      return;
    }
    const id = requestAnimationFrame(() => {
      window.dispatchEvent(new CustomEvent("aiwa:grid-filtered"));
    });
    return () => cancelAnimationFrame(id);
  }, [category, query, sort]);

  function handleDeckMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const el = deckRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`);
    el.style.setProperty("--px", ((nx - 0.5) * 2).toFixed(3));
    el.style.setProperty("--py", ((ny - 0.5) * 2).toFixed(3));
    el.style.setProperty("--deck-hover", "1");
  }

  function handleDeckLeave() {
    const el = deckRef.current;
    if (!el) return;
    el.style.setProperty("--px", "0");
    el.style.setProperty("--py", "0");
    el.style.setProperty("--deck-hover", "0");
  }

  const units = lines.reduce((sum, l) => sum + l.qty, 0);
  const subtotal = lines.reduce(
    (sum, l) => sum + (lookup(l)?.unitPrice ?? 0) * l.qty,
    0,
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter(
        (p) =>
          (!category || p.category.en === category) &&
          (!q ||
            `${p.name.en} ${p.name.ar} ${p.category.en} ${p.category.ar}`
              .toLowerCase()
              .includes(q)),
      )
      .sort((a, b) =>
        sort === "low"
          ? a.price - b.price
          : sort === "high"
            ? b.price - a.price
            : 0,
      );
  }, [category, query, sort]);

  function openCustomize(product: ProductRecord) {
    setEditKey(null);
    setInitialLine(null);
    setDrawerProduct(product);
    setProductOpen(true);
  }

  function openEditLine(line: CartLine, key: string) {
    const item = products.find((p) => p.id === line.id);
    if (!item) return;
    setEditKey(key);
    setInitialLine({
      option: line.option,
      addons: line.addons,
      qty: line.qty,
    });
    setDrawerProduct(item);
    setProductOpen(true);
  }

  function handleQuickAdd(product: ProductRecord) {
    if (product.variants.length > 0 || isBundleItem(product)) {
      openCustomize(product);
      return;
    }
    const res = add({ id: product.id, option: "", addons: [], qty: 1 });
    if (res.capped && res.added === 0) {
      toast.warning(copy.cappedToast);
    } else {
      toast.success(copy.addedToast(product.name[locale]));
    }
  }

  function handleDrawerSubmit(line: CartLineInput, existingKey?: string | null) {
    const item = products.find((p) => p.id === line.id);
    if (existingKey) {
      replaceLine(existingKey, line);
      if (item) toast.success(commerceCopy[locale].drawer.saveChanges);
    } else {
      const res = add(line);
      if (res.capped && res.added === 0) {
        toast.warning(copy.cappedToast);
      } else if (item) {
        toast.success(copy.addedToast(item.name[locale]));
      }
    }
  }

  const activeCategoryObj = categories.find((c) => c.en === category);
  const activeCategoryLabel = activeCategoryObj
    ? ar
      ? activeCategoryObj.ar
      : activeCategoryObj.en
    : copy.heroSpotAll;
  const hasActiveFilters = Boolean(
    query.trim() || category || sort !== "source",
  );

  return (
    <>
      <Menu3DHero
        locale={locale}
        category={category}
        activeCategoryLabel={activeCategoryLabel}
      />

      <section id="menu-catalog" className="cm-menu-section">
        <div className="section-inner">
          <div className={`cm-menu${units > 0 ? " has-bag-bar" : ""}`}>
            <div
              ref={deckRef}
              className="cm-menu-deck"
              onPointerMove={handleDeckMove}
              onPointerLeave={handleDeckLeave}
            >
              <div className="cm-deck-sheen" aria-hidden />
              <div className="cm-deck-head">
                <div className="cm-deck-intro">
                  <div className="cm-deck-stage" aria-hidden="true">
                    <span className="cm-deck-ring" />
                    <span className="cm-deck-ring cm-deck-ring--inner" />
                    <span className="cm-deck-spark cm-deck-spark--a" />
                    <span className="cm-deck-spark cm-deck-spark--b" />
                    <span className="cm-deck-stage-shadow" />
                    <img
                      key={category || "all"}
                      src={CATEGORY_THUMBS[category] ?? CATEGORY_THUMBS[""]}
                      alt=""
                      width={96}
                      height={96}
                      draggable={false}
                      className="cm-deck-stage-img"
                    />
                  </div>
                  <div className="cm-deck-heading">
                    <span className="cm-deck-eyebrow">
                      {ar ? "القائمة المرجعية" : "AIWA Catalog"}
                    </span>
                    <h2 className="cm-deck-title">
                      {activeCategoryObj
                        ? ar
                          ? activeCategoryObj.ar
                          : activeCategoryObj.en
                        : copy.allCategories}
                    </h2>
                  </div>
                </div>
                <div className="cm-deck-meta">
                  <span className="cm-deck-count" aria-live="polite">
                    {copy.resultsCount(filtered.length)}
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="cm-deck-reset"
                      onClick={() => {
                        setQuery("");
                        setCategory("");
                        setSort("source");
                      }}
                    >
                      <RotateCcw size={14} aria-hidden />
                      <span>{copy.resetFilters}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="cm-menu-controls">
                <div className="cm-search-wrap">
                  <Search size={18} aria-hidden className="cm-search-icon" />
                  <input
                    type="text"
                    role="textbox"
                    className="cm-search-input"
                    aria-label={copy.searchLabel}
                    placeholder={copy.searchPlaceholder}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  {query && (
                    <button
                      type="button"
                      className="cm-search-clear"
                      aria-label={copy.resetFilters}
                      onClick={() => setQuery("")}
                    >
                      <X size={16} aria-hidden />
                    </button>
                  )}
                </div>

                <label className="cm-sort-wrap">
                  <SlidersHorizontal size={16} aria-hidden />
                  <select
                    aria-label={copy.sortLabel}
                    value={sort}
                    onChange={(e) =>
                      setSort(e.target.value as "source" | "low" | "high")
                    }
                  >
                    <option value="source">{copy.sortOptions.source}</option>
                    <option value="low">{copy.sortOptions.low}</option>
                    <option value="high">{copy.sortOptions.high}</option>
                  </select>
                </label>
              </div>

              <div
                className="cm-cat-rail"
                role="tablist"
                aria-label={copy.categoryAria}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={category === ""}
                  className={`cm-cat-pill${category === "" ? " is-active" : ""}`}
                  onClick={() => setCategory("")}
                >
                  <span className="cm-cat-thumb" aria-hidden>
                    <img
                      src={CATEGORY_THUMBS[""]}
                      alt=""
                      width={28}
                      height={28}
                      loading="eager"
                    />
                  </span>
                  <span>{copy.allCategories}</span>
                  <span className="cm-cat-count">{products.length}</span>
                </button>
                {categories.map((cat) => {
                  const active = category === cat.en;
                  return (
                    <button
                      key={cat.en}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`cm-cat-pill${active ? " is-active" : ""}`}
                      onClick={() => setCategory(cat.en)}
                    >
                      <span className="cm-cat-thumb" aria-hidden>
                        <img
                          src={cat.thumb}
                          alt=""
                          width={28}
                          height={28}
                          loading="lazy"
                        />
                      </span>
                      <span>{ar ? cat.ar : cat.en}</span>
                      <span className="cm-cat-count">{cat.count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="products cm-products-grid">
              {filtered.map((p, idx) => (
                <MenuCard3D
                  key={p.id}
                  product={p}
                  locale={locale}
                  index={idx}
                  onInspect={openCustomize}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>

            {!filtered.length && (
              <div className="cm-empty-state">
                <Search size={36} aria-hidden />
                <h3>{copy.emptyTitle}</h3>
                <p>{copy.emptyDesc}</p>
                <button
                  type="button"
                  className="pill yellow"
                  onClick={() => {
                    setQuery("");
                    setCategory("");
                    setSort("source");
                  }}
                >
                  {copy.resetFilters}
                </button>
              </div>
            )}

            {units > 0 && (
              <div
                className="cm-bag-bar"
                role="region"
                aria-label={copy.openBag}
              >
                <div className="cm-bag-bar__inner">
                  <button
                    type="button"
                    className="cm-bag-bar__summary"
                    onClick={() => setBagOpen(true)}
                  >
                    <ShoppingBag size={20} aria-hidden />
                    <span>{copy.bagBarCount(units)}</span>
                    <bdi className="cm-bag-bar__total">
                      {money(subtotal, locale)}
                    </bdi>
                  </button>
                  <div className="cm-bag-bar__actions">
                    <button
                      type="button"
                      className="pill cm-bag-bar__btn-outline"
                      onClick={() => setBagOpen(true)}
                    >
                      {copy.openBag}
                    </button>
                    <Link
                      className="pill yellow cm-bag-bar__btn"
                      href={`/${locale}/checkout`}
                    >
                      <span>{copy.checkoutShort}</span>
                      <ArrowUpRight size={16} aria-hidden />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            <ProductDrawer
              locale={locale}
              product={drawerProduct}
              open={productOpen}
              onOpenChange={setProductOpen}
              editKey={editKey}
              initialLine={initialLine}
              onSubmit={handleDrawerSubmit}
              onRemove={remove}
            />

            <CartDrawer
              locale={locale}
              open={bagOpen}
              onOpenChange={setBagOpen}
              onEditLine={openEditLine}
            />
          </div>
        </div>
      </section>
    </>
  );
}
