"use client";
import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  Check,
  ChevronDown,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
  ShoppingBag,
  Shuffle,
  Rotate3D,
  X,
} from "lucide-react";
import { products, money, type Locale } from "@/data/catalog";
import { visualById } from "@/data/product-visuals";
import { getProductVisual, type ProductRecord } from "@/data/commerce-copy";
import {
  ALL_CATEGORY_THUMB,
  CATEGORY_ENVIRONMENTS,
  getCategoryEnvironment,
  interleaveCatalog,
  shuffleCatalog,
} from "@/lib/menu-filter";
import { hasWebGL2 } from "@/lib/webgl";
import { Canvas3DGuard } from "./canvas-3d-guard";
import "./showroom.css";

const Scene = dynamic(() => import("./showroom-scene"), { ssr: false });

const stage2Captions = new Map<string, { en: string; ar: string }>([
  [
    "aiwa-007",
    {
      en: "A ribbon of milk meets a dark pour.",
      ar: "خيط حليب يلتقي بالقهوة الداكنة.",
    },
  ],
  [
    "aiwa-036",
    {
      en: "Ice tumbles through layers of coffee.",
      ar: "مكعبات ثلج وسط طبقات القهوة.",
    },
  ],
  [
    "aiwa-040",
    {
      en: "A crisp break. A closer look at the crumb.",
      ar: "لحظة انقسام تكشف قوام الكوكيز.",
    },
  ],
]);

export function Showroom({
  items,
  locale,
  category,
  query,
  initialProductId,
  categories,
  onCategoryChange,
  onQueryChange,
  onResetFilters,
  onProductFocus,
  onInspect,
  onQuickAdd,
  onQuick,
  onExit,
  onBag,
  units,
  paused = false,
}: {
  items: ProductRecord[];
  locale: Locale;
  category: string;
  query: string;
  initialProductId?: string | null;
  categories: { en: string; ar: string; count: number; thumb: string }[];
  onCategoryChange: (cat: string) => void;
  onQueryChange: (q: string) => void;
  onResetFilters: () => void;
  onProductFocus?: (productId: string) => void;
  onInspect: (p: ProductRecord, qty?: number) => void;
  onQuickAdd: (p: ProductRecord, n: number) => number | undefined;
  onQuick: (search: boolean, filter?: string) => void;
  onExit: () => void;
  onBag: () => void;
  units: number;
  paused?: boolean;
}) {
  const ar = locale === "ar";
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const pickerBtnRef = useRef<HTMLButtonElement>(null);
  const flight = useRef<HTMLImageElement>(null);
  const gesture = useRef<number | null>(null);
  const draw = useRef<(() => void) | null>(null);
  const progress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const pointerTarget = useRef({ x: 0, y: 0 });
  const targetNorm = useRef(0);
  const smoothNorm = useRef(0);
  const kickTicker = useRef<(() => void) | null>(null);
  const initialJumpDone = useRef(false);

  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const canFullscreen = useSyncExternalStore(
    () => () => {},
    () =>
      Boolean(
        document.fullscreenEnabled &&
          document.documentElement.requestFullscreen,
      ),
    () => false,
  );
  const isFullscreen = useSyncExternalStore(
    (onStoreChange) => {
      document.addEventListener("fullscreenchange", onStoreChange);
      return () =>
        document.removeEventListener("fullscreenchange", onStoreChange);
    },
    () => Boolean(document.fullscreenElement),
    () => false,
  );

  const displayItems = useMemo(() => {
    if (category || query.trim()) return items;
    if (shuffledOrder && shuffledOrder.length === items.length) {
      const byId = new Map(items.map((p) => [p.id, p]));
      const ordered = shuffledOrder
        .map((id) => byId.get(id))
        .filter((p): p is ProductRecord => Boolean(p));
      if (ordered.length === items.length) return ordered;
    }
    return interleaveCatalog(items);
  }, [items, category, query, shuffledOrder]);

  const [selected, select] = useState(() => {
    if (!initialProductId) return 0;
    const baseList =
      !category && !query.trim() ? interleaveCatalog(items) : items;
    const idx = baseList.findIndex((p) => p.id === initialProductId);
    return idx >= 0 ? idx : 0;
  });
  const lastIndexRef = useRef(selected);
  const [active, setActive] = useState(false);
  const [live, setLive] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [turn, setTurn] = useState(0);
  const [qty, setQty] = useState(1);
  const [searchOpen, setSearchOpen] = useState(Boolean(query.trim()));
  const [transitionKey, setTransitionKey] = useState(0);

  const safeIndex = displayItems.length
    ? Math.min(selected, displayItems.length - 1)
    : 0;
  const item = displayItems[safeIndex] ?? null;
  const activeVisual = item ? visualById.get(item.id) : undefined;
  const env = getCategoryEnvironment(
    category || item?.category.en || "",
    activeVisual?.preset,
  );
  const activeCatObj = categories.find((c) => c.en === category);

  // Preload ONLY immediate neighboring product GLBs (±1 window).
  const preloadModels = useMemo(() => {
    if (displayItems.length <= 1) return [];
    const set = new Set<string>();
    for (const offset of [-1, 1]) {
      const neighbor =
        displayItems[
          (safeIndex + offset + displayItems.length) % displayItems.length
        ];
      const nv = neighbor ? visualById.get(neighbor.id) : undefined;
      if (!nv) continue;
      for (const model of nv.models) {
        if (!activeVisual?.models.includes(model)) set.add(model);
      }
    }
    return [...set];
  }, [displayItems, safeIndex, activeVisual]);

  const prevItem =
    displayItems.length > 1
      ? displayItems[(safeIndex - 1 + displayItems.length) % displayItems.length]
      : null;
  const nextItem =
    displayItems.length > 1
      ? displayItems[(safeIndex + 1) % displayItems.length]
      : null;

  const ready = useCallback(() => setLive(true), []);
  const fail = useCallback(() => {
    setFallback(true);
    setLive(false);
  }, []);

  // Close category picker popover on outside click or Escape.
  useEffect(() => {
    if (!pickerOpen) return;
    function onDocDown(e: MouseEvent) {
      if (!pickerRef.current?.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setPickerOpen(false);
        pickerBtnRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onDocDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [pickerOpen]);

  // Scroll to initial deep-linked product once on mount.
  useEffect(() => {
    if (initialJumpDone.current) return;
    initialJumpDone.current = true;
    if (!initialProductId || displayItems.length <= 1) return;
    const idx = displayItems.findIndex((p) => p.id === initialProductId);
    if (idx <= 0) return;
    const el = track.current;
    if (!el || fallback) return;
    const norm = (idx + 0.36) / displayItems.length;
    const applyJump = () => {
      const maxScroll = Math.max(1, el.offsetHeight - innerHeight);
      targetNorm.current = norm;
      smoothNorm.current = norm;
      lastIndexRef.current = idx;
      select(idx);
      window.scrollTo({ top: norm * maxScroll, behavior: "instant" });
      kickTicker.current?.();
    };
    applyJump();
    requestAnimationFrame(applyJump);
  }, [initialProductId, displayItems, fallback]);

  // Keep active category pill scrolled into view on rail.
  useEffect(() => {
    const activeTab = railRef.current?.querySelector<HTMLElement>(
      '[aria-selected="true"]',
    );
    activeTab?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
  }, [category]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  // Track WebGL2 availability, reduced motion, visibility, tab hidden & Focus Mode pause state.
  useEffect(() => {
    const el = track.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function check() {
      setFallback(motion.matches || !hasWebGL2());
    }
    check();
    motion.addEventListener("change", check);
    let visible = false;
    function sync() {
      const enabled = visible && !document.hidden && !paused;
      setActive(enabled);
      if (!enabled) setLive(false);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", check);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [paused]);

  // Pulse bag badge when Focus Mode confirms a store addition/update.
  useEffect(() => {
    function onBagAdded() {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const icon = document.querySelector<HTMLElement>(".sr-count");
      icon?.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.38)" },
          { transform: "scale(1)" },
        ],
        { duration: 260, easing: "ease-out" },
      );
    }
    window.addEventListener("aiwa:bag-added", onBagAdded);
    return () => window.removeEventListener("aiwa:bag-added", onBagAdded);
  }, []);

  // Clean exit from fullscreen if unmounting Showroom while active.
  useEffect(() => {
    return () => {
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  async function toggleFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
    } else {
      await document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  // Reset scroll & trigger cancellable categoryTransition when filters change.
  const prevFilterSig = useRef(`${category}::${query}`);
  useEffect(() => {
    const sig = `${category}::${query}`;
    if (sig === prevFilterSig.current) return;
    prevFilterSig.current = sig;
    select(0);
    setTurn(0);
    setQty(1);
    setTransitionKey((k) => k + 1);
    progress.current = 0;
    targetNorm.current = 0;
    smoothNorm.current = 0;
    lastIndexRef.current = 0;
    window.scrollTo({ top: 0, behavior: "instant" });
    draw.current?.();
  }, [category, query]);

  // Continuous, frame-rate-independent damped scroll choreography across all active items.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let rafId = 0;
    let prevTime = 0;

    function readNorm() {
      if (!el || fallback || displayItems.length <= 1) return 0;
      const maxScroll = Math.max(1, el.offsetHeight - innerHeight);
      return Math.max(
        0,
        Math.min(1, -el.getBoundingClientRect().top / maxScroll),
      );
    }

    function applyNorm(norm: number) {
      if (!el || fallback || displayItems.length === 0) return;
      if (displayItems.length === 1) {
        const v0 = visualById.get(displayItems[0].id);
        progress.current = v0 && v0.prototype >= 0 ? v0.prototype + 0.36 : 0.36;
        el.style.setProperty("--read", "1");
        draw.current?.();
        return;
      }
      const raw = norm * displayItems.length;
      const idx = Math.min(displayItems.length - 1, Math.floor(raw));
      const localT = Math.min(0.999, Math.max(0, raw - idx));
      if (idx !== lastIndexRef.current) {
        lastIndexRef.current = idx;
        select(idx);
        setQty(1);
        setTurn(0);
        const focusedId = displayItems[idx]?.id;
        if (focusedId) onProductFocus?.(focusedId);
      }
      const curVisual = visualById.get(displayItems[idx].id);
      progress.current =
        curVisual && curVisual.prototype >= 0
          ? curVisual.prototype + localT * 0.84
          : localT;
      el.style.setProperty("--read", String(norm));
      el.style.setProperty(
        "--lift",
        Math.max(0, 1 - Math.abs(localT - 0.5) * 3.2) * 6 + "px",
      );
      draw.current?.();
    }

    function step(now: number) {
      const dt = prevTime ? Math.min(0.05, (now - prevTime) / 1000) : 1 / 60;
      prevTime = now;

      const sAlpha = 1 - Math.exp(-6.5 * dt);
      smoothNorm.current += (targetNorm.current - smoothNorm.current) * sAlpha;

      const pAlpha = 1 - Math.exp(-8.0 * dt);
      pointer.current.x +=
        (pointerTarget.current.x - pointer.current.x) * pAlpha;
      pointer.current.y +=
        (pointerTarget.current.y - pointer.current.y) * pAlpha;

      const scrollSettled =
        Math.abs(targetNorm.current - smoothNorm.current) < 0.000015;
      const pointerSettled =
        Math.hypot(
          pointerTarget.current.x - pointer.current.x,
          pointerTarget.current.y - pointer.current.y,
        ) < 0.0005;

      if (scrollSettled && pointerSettled) {
        smoothNorm.current = targetNorm.current;
        pointer.current.x = pointerTarget.current.x;
        pointer.current.y = pointerTarget.current.y;
        applyNorm(smoothNorm.current);
        rafId = 0;
        prevTime = 0;
        return;
      }

      applyNorm(smoothNorm.current);
      rafId = requestAnimationFrame(step);
    }

    function kick() {
      if (rafId === 0) {
        prevTime = 0;
        rafId = requestAnimationFrame(step);
      }
    }

    function onScrollOrResize() {
      targetNorm.current = readNorm();
      kick();
    }

    kickTicker.current = kick;
    const initial = readNorm();
    targetNorm.current = initial;
    smoothNorm.current = initial;
    applyNorm(initial);

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      cancelAnimationFrame(rafId);
      kickTicker.current = null;
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [fallback, displayItems, onProductFocus]);

  function jump(targetIdx: number, instant = false) {
    if (!displayItems.length) return;
    const index = (targetIdx + displayItems.length) % displayItems.length;
    setQty(1);
    setTurn(0);
    if (fallback || displayItems.length === 1) {
      lastIndexRef.current = index;
      select(index);
      const id = displayItems[index]?.id;
      if (id) onProductFocus?.(id);
      return;
    }
    const el = track.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.offsetHeight - innerHeight);
    const norm = (index + 0.36) / displayItems.length;
    const targetTop = norm * maxScroll;
    const useInstant = instant || Math.abs(index - safeIndex) > 4;
    if (useInstant) {
      targetNorm.current = norm;
      smoothNorm.current = norm;
      lastIndexRef.current = index;
      select(index);
      const id = displayItems[index]?.id;
      if (id) onProductFocus?.(id);
      window.scrollTo({ top: targetTop, behavior: "instant" });
      kickTicker.current?.();
    } else {
      window.scrollTo({ top: targetTop, behavior: "smooth" });
    }
  }

  function handleShuffle() {
    const nextOrder = shuffleCatalog(items).map((p) => p.id);
    setShuffledOrder(nextOrder);
    select(0);
    setQty(1);
    setTurn(0);
    setTransitionKey((k) => k + 1);
    progress.current = 0;
    targetNorm.current = 0;
    smoothNorm.current = 0;
    lastIndexRef.current = 0;
    window.scrollTo({ top: 0, behavior: "instant" });
    if (nextOrder[0]) onProductFocus?.(nextOrder[0]);
  }

  function buy() {
    if (
      !item ||
      !onQuickAdd(item, qty) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const icon = document.querySelector<HTMLElement>(".sr-count");
    const ghost = flight.current;
    if (!icon || !ghost) return;
    const target = icon.getBoundingClientRect();
    const origin = ghost.getBoundingClientRect();
    const x = target.x - origin.x;
    const y = target.y - origin.y;
    ghost.animate(
      [
        { opacity: 1, transform: "scale(1)" },
        {
          opacity: 0.9,
          transform: `translate(${x * 0.52}px, ${y * 0.5 - 54}px) scale(.7)`,
        },
        {
          opacity: 0,
          transform: `translate(${x}px, ${y}px) scale(.12)`,
        },
      ],
      { duration: 420, easing: "ease-in" },
    );
    icon.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.38)" },
        { transform: "scale(1)" },
      ],
      { duration: 260, delay: 240 },
    );
  }

  const perItemVh = displayItems.length > 12 ? 175 : 195;
  const perItemMinPx = displayItems.length > 12 ? 1150 : 1300;
  const trackHeight =
    fallback || displayItems.length <= 1
      ? "auto"
      : `calc(${displayItems.length} * max(${perItemVh}svh, ${perItemMinPx}px) + 100dvh)`;

  const caption =
    (item && stage2Captions.get(item.id)?.[locale]) ||
    (ar ? "عرض تصوّري • أسعار مرجعية" : "Illustrative preview · Reference prices");

  const hasFilters = Boolean(category || query.trim());

  return (
    <div
      className="sr-track"
      id="aiwa-showroom"
      data-review={item?.id}
      ref={track}
      data-fallback={fallback}
      style={{ height: trackHeight }}
    >
      <div
        className="sr-film"
        data-env={env.preset}
        data-preset={env.preset}
        role="region"
        aria-label={ar ? "عرض المنتجات التفاعلي" : "Interactive 3D product showroom"}
        data-item={safeIndex}
        data-live={live && Boolean(item)}
        style={
          {
            "--sr-bg": env.bg,
            "--sr-glow": env.glow,
          } as React.CSSProperties
        }
        onKeyDown={(e) => {
          if (
            e.target instanceof HTMLSelectElement ||
            e.target instanceof HTMLInputElement
          ) {
            if (e.key === "Escape" && e.target instanceof HTMLInputElement) {
              setSearchOpen(false);
            }
            return;
          }
          if (e.key === "Escape") {
            if (pickerOpen) {
              e.stopPropagation();
              setPickerOpen(false);
              pickerBtnRef.current?.focus();
              return;
            }
            if (searchOpen) {
              e.stopPropagation();
              setSearchOpen(false);
              return;
            }
            if (document.fullscreenElement) {
              e.stopPropagation();
              void document.exitFullscreen().catch(() => {});
              return;
            }
            onQuick(false);
          }
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            jump(safeIndex + ((e.key === "ArrowRight") !== ar ? 1 : -1));
          }
        }}
      >
        <div className="sr-chrome">
          <div className="sr-toolbar">
            <div ref={pickerRef} className="sr-cat-picker">
              <button
                ref={pickerBtnRef}
                type="button"
                className={`sr-picker-btn${pickerOpen ? " is-open" : ""}`}
                aria-haspopup="listbox"
                aria-expanded={pickerOpen}
                aria-label={ar ? "اختر القسم" : "Choose category"}
                onClick={() => setPickerOpen((o) => !o)}
              >
                <img
                  src={activeCatObj?.thumb ?? ALL_CATEGORY_THUMB}
                  alt=""
                  width={24}
                  height={24}
                />
                <span className="sr-picker-label">
                  {activeCatObj ? activeCatObj[locale] : ar ? "الكل" : "All"}
                </span>
                <span className="sr-picker-count">
                  {activeCatObj ? activeCatObj.count : products.length}
                </span>
                <ChevronDown
                  size={15}
                  className="sr-picker-chev"
                  aria-hidden
                />
              </button>

              {pickerOpen && (
                <div
                  className="sr-picker-panel"
                  role="listbox"
                  aria-label={ar ? "الأقسام" : "Categories"}
                >
                  <div className="sr-picker-head">
                    <span>
                      {ar ? "تصفّح أقسام أيوة" : "Explore AIWA Collections"}
                    </span>
                    <small>{ar ? "١١ قسم · ٦٤ منتج" : "11 collections · 64 items"}</small>
                  </div>
                  <div className="sr-picker-grid">
                    <button
                      type="button"
                      role="option"
                      aria-selected={category === ""}
                      className={`sr-picker-opt${category === "" ? " is-active" : ""}`}
                      style={{ "--opt-glow": "#ffc40066" } as React.CSSProperties}
                      onClick={() => {
                        onCategoryChange("");
                        setPickerOpen(false);
                      }}
                    >
                      <span className="sr-picker-thumb">
                        <img
                          src={ALL_CATEGORY_THUMB}
                          alt=""
                          width={34}
                          height={34}
                        />
                      </span>
                      <span className="sr-picker-meta">
                        <strong>{ar ? "كل المنتجات" : "All Products"}</strong>
                        <small>{ar ? "ترتيب متنوع" : "Mixed discovery"}</small>
                      </span>
                      <span className="sr-picker-badge">
                        {category === "" ? (
                          <Check size={13} aria-hidden />
                        ) : (
                          products.length
                        )}
                      </span>
                    </button>

                    {categories.map((cat) => {
                      const activeOpt = category === cat.en;
                      const catEnv = CATEGORY_ENVIRONMENTS[cat.en];
                      return (
                        <button
                          key={cat.en}
                          type="button"
                          role="option"
                          aria-selected={activeOpt}
                          className={`sr-picker-opt${activeOpt ? " is-active" : ""}`}
                          style={
                            {
                              "--opt-glow": catEnv?.glow ?? "#ffc40044",
                            } as React.CSSProperties
                          }
                          onClick={() => {
                            onCategoryChange(cat.en);
                            setPickerOpen(false);
                          }}
                        >
                          <span className="sr-picker-thumb">
                            <img
                              src={cat.thumb}
                              alt=""
                              width={34}
                              height={34}
                              loading="lazy"
                            />
                          </span>
                          <span className="sr-picker-meta">
                            <strong>{cat[locale]}</strong>
                            <small>
                              {cat.count} {ar ? "صنف" : cat.count === 1 ? "item" : "items"}
                            </small>
                          </span>
                          <span className="sr-picker-badge">
                            {activeOpt ? (
                              <Check size={13} aria-hidden />
                            ) : (
                              cat.count
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {!category && !query.trim() && (
              <button
                type="button"
                className="sr-shuffle-btn"
                aria-label={ar ? "ترتيب عشوائي جديد" : "Shuffle order"}
                title={ar ? "ترتيب عشوائي جديد" : "Shuffle order"}
                onClick={handleShuffle}
              >
                <Shuffle size={17} />
              </button>
            )}

            <button
              type="button"
              aria-label={ar ? "البحث" : "Search menu"}
              aria-expanded={searchOpen}
              className={searchOpen ? "is-on" : undefined}
              onClick={() => setSearchOpen((o) => !o)}
            >
              <Search size={18} />
            </button>

            {canFullscreen && (
              <button
                type="button"
                className={`sr-fs-btn${isFullscreen ? " is-on" : ""}`}
                aria-pressed={isFullscreen}
                aria-label={
                  isFullscreen
                    ? ar
                      ? "إنهاء ملء الشاشة"
                      : "Exit fullscreen"
                    : ar
                      ? "ملء الشاشة"
                      : "Fullscreen"
                }
                title={
                  isFullscreen
                    ? ar
                      ? "إنهاء ملء الشاشة"
                      : "Exit fullscreen"
                    : ar
                      ? "ملء الشاشة"
                      : "Fullscreen"
                }
                onClick={toggleFullscreen}
              >
                {isFullscreen ? (
                  <Minimize2 size={16} aria-hidden />
                ) : (
                  <Maximize2 size={16} aria-hidden />
                )}
                <span className="sr-fs-label">
                  {isFullscreen
                    ? ar
                      ? "إنهاء ملء الشاشة"
                      : "Exit fullscreen"
                    : ar
                      ? "ملء الشاشة"
                      : "Fullscreen"}
                </span>
              </button>
            )}

            <button
              type="button"
              className="sr-quick-btn"
              onClick={() => onQuick(false)}
            >
              {ar ? "القائمة السريعة" : "Quick Menu"}
              <ArrowDown size={16} />
            </button>

            <button
              type="button"
              className="sr-bag"
              aria-label={ar ? `الحقيبة ${units}` : `Bag ${units}`}
              onClick={onBag}
            >
              <ShoppingBag size={18} />
              <span className="sr-count">{units}</span>
            </button>

            <button
              type="button"
              aria-label={ar ? "الخروج للرئيسية" : "Exit to home"}
              onClick={onExit}
            >
              <X size={19} />
            </button>
          </div>

          <div
            ref={railRef}
            className="sr-cat-rail"
            role="tablist"
            aria-label={ar ? "أقسام القائمة" : "Menu categories"}
          >
            <button
              type="button"
              role="tab"
              aria-selected={category === ""}
              className={`sr-cat-pill${category === "" ? " is-active" : ""}`}
              onClick={() => onCategoryChange("")}
            >
              <img src={ALL_CATEGORY_THUMB} alt="" width={22} height={22} />
              <span>{ar ? "الكل" : "All"}</span>
              <small>{products.length}</small>
            </button>
            {categories.map((cat) => {
              const isSelected = category === cat.en;
              return (
                <button
                  key={cat.en}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`sr-cat-pill${isSelected ? " is-active" : ""}`}
                  onClick={() => onCategoryChange(cat.en)}
                >
                  <img src={cat.thumb} alt="" width={22} height={22} loading="lazy" />
                  <span>{ar ? cat.ar : cat.en}</span>
                  <small>{cat.count}</small>
                </button>
              );
            })}
          </div>

          {searchOpen && (
            <div className="sr-search-bar" role="search">
              <Search size={16} aria-hidden />
              <input
                ref={searchInputRef}
                type="search"
                aria-label={ar ? "ابحث في المعرض" : "Search showroom"}
                placeholder={
                  ar
                    ? "ابحث بالعربي أو الإنجليزي (مثل لوتس، سبانيش)..."
                    : "Search coffee, cookies, Arabic or English..."
                }
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
              />
              <span className="sr-search-count" aria-live="polite">
                {ar ? `${displayItems.length} صنف` : `${displayItems.length} items`}
              </span>
              {query && (
                <button
                  type="button"
                  aria-label={ar ? "مسح البحث" : "Clear search"}
                  onClick={() => onQueryChange("")}
                >
                  <X size={15} />
                </button>
              )}
              <button
                type="button"
                aria-label={ar ? "إغلاق البحث" : "Close search"}
                onClick={() => setSearchOpen(false)}
              >
                {ar ? "تم" : "Done"}
              </button>
            </div>
          )}
        </div>

        {item && activeVisual ? (
          <>
            <div
              ref={stage}
              className="sr-stage"
              dir="ltr"
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                const box = e.currentTarget.getBoundingClientRect();
                pointerTarget.current.x = (e.clientX - box.left) / box.width - 0.5;
                pointerTarget.current.y = (e.clientY - box.top) / box.height - 0.5;
                kickTicker.current?.();
              }}
              onPointerLeave={() => {
                pointerTarget.current.x = pointerTarget.current.y = 0;
                kickTicker.current?.();
              }}
              onPointerDown={(e) => {
                gesture.current = e.clientX;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerCancel={() => (gesture.current = null)}
              onPointerUp={(e) => {
                if (gesture.current === null) return;
                const dx = e.clientX - gesture.current;
                gesture.current = null;
                if (Math.abs(dx) > 44) jump(safeIndex + ((dx < 0) !== ar ? 1 : -1));
                else if (Math.abs(dx) < 6) onInspect(item, qty);
              }}
            >
              {(!live || fallback) && (
                <img src={getProductVisual(item).src} alt="" draggable={false} />
              )}
              {active && !fallback && (
                <Canvas3DGuard fail={fail}>
                  <Scene
                    visual={activeVisual}
                    preloadModels={preloadModels}
                    hasNext={safeIndex < displayItems.length - 1}
                    isFirst={safeIndex === 0}
                    transitionKey={transitionKey}
                    pointer={pointer}
                    draw={draw}
                    progress={progress}
                    selected={
                      activeVisual.prototype >= 0
                        ? activeVisual.prototype
                        : safeIndex
                    }
                    ar={ar}
                    turn={turn}
                    ready={ready}
                    fail={fail}
                  />
                </Canvas3DGuard>
              )}
            </div>

            <div className="sr-copy">
              <div key={item.id} className="sr-copy-head" aria-live="polite" aria-atomic="true">
                <small>
                  {item.category[locale]} &nbsp; / &nbsp;{" "}
                  {ar ? "تصوّر فني" : "Concept film"}
                </small>
                <h1>{item.name[locale]}</h1>
                <p>{caption}</p>
              </div>
              <div className="sr-detail">
                <bdi>{money(item.price, locale)}</bdi>
                <button type="button" onClick={() => onInspect(item, qty)}>
                  {ar ? "التفاصيل" : "Details"}
                </button>
                {live && !fallback && (
                  <button
                    type="button"
                    aria-label={ar ? "تدوير" : "Rotate"}
                    onClick={() => setTurn((t) => t + 1)}
                  >
                    <Rotate3D size={20} />
                  </button>
                )}
              </div>
              <img
                ref={flight}
                className="sr-flight"
                src={getProductVisual(item).src}
                alt=""
              />
              <div className="sr-actions">
                <div>
                  <button
                    type="button"
                    aria-label={ar ? "تقليل" : "Decrease"}
                    disabled={qty === 1}
                    onClick={() => setQty(qty - 1)}
                  >
                    −
                  </button>
                  {qty}
                  <button
                    type="button"
                    aria-label={ar ? "زيادة" : "Increase"}
                    disabled={qty === 99}
                    onClick={() => setQty(qty + 1)}
                  >
                    +
                  </button>
                </div>
                <button type="button" onClick={buy}>
                  <ShoppingBag size={17} />
                  {ar ? "أضف للحقيبة" : "Add to bag"}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="sr-empty" role="status">
            <Search size={40} aria-hidden />
            <h1>{ar ? "لا توجد منتجات مطابقة" : "No matching products"}</h1>
            <p>
              {ar
                ? "جرّب كلمة بحث أخرى أو امسح التصفية لعرض جميع الـ 64 منتجًا."
                : "Try another search term or reset filters to explore all 64 products."}
            </p>
            {hasFilters && (
              <button
                type="button"
                className="sr-empty-btn"
                onClick={() => {
                  onResetFilters();
                  setSearchOpen(false);
                }}
              >
                <RotateCcw size={16} aria-hidden />
                <span>{ar ? "إعادة ضبط الفلاتر" : "Reset filters"}</span>
              </button>
            )}
          </div>
        )}

        <div className="sr-nav">
          {displayItems.length > 0 && (
            <>
              <button
                type="button"
                aria-label={ar ? "السابق" : "Previous"}
                disabled={displayItems.length <= 1}
                onClick={() => jump(safeIndex - 1)}
              >
                {ar ? <ArrowRight /> : <ArrowLeft />}
              </button>
              <select
                aria-label={ar ? "المنتج" : "Product"}
                value={safeIndex}
                onChange={(e) => jump(+e.target.value, true)}
              >
                {displayItems.map((p, i) => (
                  <option key={p.id} value={i}>
                    {String(i + 1).padStart(2, "0")} /{" "}
                    {String(displayItems.length).padStart(2, "0")} ·{" "}
                    {p.name[locale]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-label={ar ? "التالي" : "Next"}
                disabled={displayItems.length <= 1}
                onClick={() => jump(safeIndex + 1)}
              >
                {ar ? <ArrowLeft /> : <ArrowRight />}
              </button>
              {displayItems.length >= 2 && (
                <div className="sr-peeks">
                  {prevItem && displayItems.length >= 3 && (
                    <button
                      type="button"
                      className="sr-peek"
                      onClick={() => jump(safeIndex - 1)}
                    >
                      <img
                        src={getProductVisual(prevItem).src}
                        alt=""
                        width={26}
                        height={26}
                      />
                      <span>{prevItem.name[locale]}</span>
                    </button>
                  )}
                  {nextItem && (
                    <button
                      type="button"
                      className="sr-peek"
                      onClick={() => jump(safeIndex + 1)}
                    >
                      <img
                        src={getProductVisual(nextItem).src}
                        alt=""
                        width={26}
                        height={26}
                      />
                      <span>{nextItem.name[locale]}</span>
                    </button>
                  )}
                </div>
              )}
            </>
          )}
          {!fallback && displayItems.length > 1 && (
            <span className="sr-scroll-hint">
              {safeIndex === displayItems.length - 1
                ? ar
                  ? "مرّر للرجوع ↑"
                  : "Scroll back ↑"
                : ar
                  ? "مرّر لاستكشاف المزيد ↓"
                  : "Scroll to explore ↓"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
