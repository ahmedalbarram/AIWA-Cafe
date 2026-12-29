"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import {
  ArrowUpRight,
  Box,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { products, money, type Locale } from "@/data/catalog";
import { commerceCopy, type ProductRecord } from "@/data/commerce-copy";
import {
  ALL_CATEGORY_THUMB,
  CATEGORY_ENVIRONMENTS,
  buildMenuUrl,
  filterCatalog,
  resolveValidCategory,
  type SortMode,
} from "@/lib/menu-filter";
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
import { Showroom } from "./showroom";
import { ProductDrawer } from "./product-drawer";

const categories = [...new Set(products.map((p) => p.category.en))].map(
  (en) => ({
    en,
    ar: products.find((p) => p.category.en === en)!.category.ar,
    count: products.filter((p) => p.category.en === en).length,
    thumb: CATEGORY_ENVIRONMENTS[en]?.thumb ?? "/menu-3d/aiwa-001.webp",
  }),
);

export function Menu({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const copy = commerceCopy[locale].menu;
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("category");
  const initialProductParam = searchParams.get("product");
  const router = useRouter();
  const view = searchParams.get("view");
  const classic = view === "classic";
  const focused = !classic && view !== "quick";
  const searchOnOpen = searchParams.get("search") === "1";

  useEffect(() => {
    if (classic || focused) return;
    const grid = document.getElementById("quick-menu");
    window.scrollTo({ top: 0, behavior: "instant" });
    (searchOnOpen
      ? grid?.querySelector<HTMLInputElement>(".cm-search-input")
      : grid
    )?.focus({ preventScroll: true });
  }, [classic, focused, searchOnOpen]);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(() =>
    resolveValidCategory(initialParam, products),
  );
  const [sort, setSort] = useState<SortMode>("source");
  const [activeShowroomProductId, setActiveShowroomProductId] = useState<
    string | null
  >(initialProductParam);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // Keep local category in sync with browser back/forward navigation.
  useEffect(() => {
    function onPopState() {
      const sp = new URLSearchParams(window.location.search);
      setCategory(resolveValidCategory(sp.get("category"), products));
      setActiveShowroomProductId(sp.get("product"));
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  function syncCategoryUrl(nextCat: string) {
    setCategory(nextCat);
    setActiveShowroomProductId(null);
    const url = buildMenuUrl(locale, {
      view: classic ? "classic" : focused ? "immersive" : "quick",
      category: nextCat || undefined,
    });
    window.history.replaceState(null, "", url);
  }

  function handleProductFocus(productId: string) {
    setActiveShowroomProductId(productId);
    if (!focused) return;
    const url = buildMenuUrl(locale, {
      view: "immersive",
      category: category || undefined,
      product: productId,
    });
    window.history.replaceState(null, "", url);
  }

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

  const filtered = useMemo(
    () => filterCatalog(products, { category, query, sort }),
    [category, query, sort],
  );

  function openCustomize(product: ProductRecord, quantity=1) {
    if (document.activeElement instanceof HTMLElement) {
      returnFocusRef.current = document.activeElement;
    }
    setEditKey(null);
    setInitialLine(quantity>1 ? {option:"",addons:[],qty:quantity}:null);
    setDrawerProduct(product);
    setProductOpen(true);
  }

  function openEditLine(line: CartLine, key: string) {
    const item = products.find((p) => p.id === line.id);
    if (!item) return;
    if (document.activeElement instanceof HTMLElement) {
      returnFocusRef.current = document.activeElement;
    }
    setEditKey(key);
    setInitialLine({
      option: line.option,
      addons: line.addons,
      qty: line.qty,
    });
    setDrawerProduct(item);
    setProductOpen(true);
  }

  function handleQuickAdd(product: ProductRecord, quantity = 1) {
    if (product.variants.length > 0 || isBundleItem(product)) {
      openCustomize(product,quantity);
      return;
    }
    const res = add({ id: product.id, option: "", addons: [], qty: quantity });
    if (res.capped && res.added === 0) {
      toast.warning(copy.cappedToast);
    } else {
      toast.success(copy.addedToast(product.name[locale]));
    }
    return res.added;
  }

  function handleDrawerSubmit(
    line: CartLineInput,
    existingKey?: string | null,
  ) {
    const item = products.find((p) => p.id === line.id);
    if (existingKey) {
      replaceLine(existingKey, line);
      if (item) toast.success(commerceCopy[locale].drawer.saveChanges);
      window.dispatchEvent(new CustomEvent("aiwa:bag-added"));
    } else {
      const res = add(line);
      if (res.capped && res.added === 0) {
        toast.warning(copy.cappedToast);
      } else if (item) {
        toast.success(copy.addedToast(item.name[locale]));
        if (res.added > 0) {
          window.dispatchEvent(new CustomEvent("aiwa:bag-added"));
        }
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
      {classic && (
        <Menu3DHero
          locale={locale}
          category={category}
          activeCategoryLabel={activeCategoryLabel}
        />
      )}

      <div id="menu-catalog">
        {focused ? (
          <Showroom
            items={filtered}
            locale={locale}
            category={category}
            query={query}
            initialProductId={activeShowroomProductId}
            paused={productOpen}
            categories={categories}
            onCategoryChange={syncCategoryUrl}
            onQueryChange={setQuery}
            onResetFilters={() => {
              setQuery("");
              syncCategoryUrl("");
              setSort("source");
            }}
            onProductFocus={handleProductFocus}
            onInspect={openCustomize}
            onQuickAdd={handleQuickAdd}
            units={units}
            onBag={() => setBagOpen(true)}
            onExit={() => router.push("/" + locale)}
            onQuick={(search, filter) => {
              const nextCat = filter !== undefined ? filter : category;
              if (filter !== undefined) setCategory(filter);
              router.push(
                buildMenuUrl(locale, {
                  view: "quick",
                  category: nextCat || undefined,
                  search,
                }),
                { scroll: false },
              );
            }}
          />
        ) : (
          <section id="quick-menu" tabIndex={-1} className="cm-menu-section">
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
                          src={
                            CATEGORY_ENVIRONMENTS[category]?.thumb ??
                            ALL_CATEGORY_THUMB
                          }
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
                      <button
                        type="button"
                        className="cm-deck-3d"
                        onClick={() =>
                          router.push(
                            buildMenuUrl(locale, {
                              view: "immersive",
                              category: category || undefined,
                              product: activeShowroomProductId || undefined,
                            }),
                          )
                        }
                      >
                        <Box size={14} aria-hidden />
                        <span>{ar ? "العرض ثلاثي الأبعاد" : "Immersive 3D View"}</span>
                      </button>
                      <span className="cm-deck-count" aria-live="polite">
                        {copy.resultsCount(filtered.length)}
                      </span>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          className="cm-deck-reset"
                          onClick={() => {
                            setQuery("");
                            syncCategoryUrl("");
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
                      <Search
                        size={18}
                        aria-hidden
                        className="cm-search-icon"
                      />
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
                        <option value="source">
                          {copy.sortOptions.source}
                        </option>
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
                      onClick={() => syncCategoryUrl("")}
                    >
                      <span className="cm-cat-thumb" aria-hidden>
                        <img
                          src={ALL_CATEGORY_THUMB}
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
                          onClick={() => syncCategoryUrl(cat.en)}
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
              </div>
            </div>
          </section>
        )}
      </div>
      <ProductDrawer
        locale={locale}
        product={drawerProduct}
        open={productOpen}
        onOpenChange={setProductOpen}
        editKey={editKey}
        initialLine={initialLine}
        returnFocusRef={returnFocusRef}
        onSubmit={handleDrawerSubmit}
        onRemove={remove}
      />

      <CartDrawer
        locale={locale}
        open={bagOpen}
        onOpenChange={setBagOpen}
        onEditLine={openEditLine}
      />
    </>
  );
}
