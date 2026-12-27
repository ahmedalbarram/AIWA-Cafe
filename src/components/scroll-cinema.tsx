"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";
import type { Locale } from "@/data/catalog";

gsap.registerPlugin(ScrollTrigger);

const HERO_SELECTORS = [
  ".film .product > .copy",
  ".film .product > .display",
  ".film .product > .chapters",
  ".film .product > small",
  ".m3d-hero__grid",
  ".m3d-chapters",
  ".p3d-hero__grid",
  ".p3d-chapters",
  ".content > .eyebrow",
  ".content > .page-title",
].join(",");

const GRID_SELECTORS = [
  ".cm-products-grid",
  ".discoverGrid .four",
  ".featured .four",
  ".more-grid",
  ".reels-grid",
  ".lookbook-grid",
  ".branches-grid",
  ".pg-branches-grid",
  ".pg-discrepancy-grid",
  ".pg-highlights-grid",
  ".pg-events-grid",
  ".pg-gallery",
  ".pg-duo-media",
  ".site-footer__cols",
].join(",");

const SECTION_ITEM_SELECTORS = [
  // Home
  ".marquee",
  ".discoverGrid .shelfHead",
  ".featured .shelfHead",
  ".featured .reference",
  ".story-copy",
  ".story-card",
  ".more-section .section-head",
  ".reels-section .section-head",
  ".lookbook-section .section-head",
  ".branches-section .section-head",
  ".branches-disclaimer",
  ".final-cta__inner",
  // Menu
  ".cm-menu-controls",
  ".cm-results-bar",
  ".cm-empty-card",
  // About, Branches, Experience
  ".pg-marquee",
  ".pg-split__copy",
  ".pg-split .pg-tilt",
  ".pg-head",
  ".pg-notice-banner",
  ".pg-booking-head",
  ".pg-booking-form",
  ".pg-booking-result",
  ".pg-cta-band__inner",
  // Cart, Checkout, Confirmation
  ".cm-demo-banner",
  ".cm-cart-line",
  ".cm-checkout-card",
  ".cm-confirm-card",
  ".cm-confirm-actions",
  // Footer
  ".site-footer__top",
  ".site-footer__bottom",
].join(",");

const LIGHT_OPENING_ROUTES = [
  "/branches",
  "/cart",
  "/checkout",
  "/order-confirmation",
];

function isExcluded(el: HTMLElement): boolean {
  return (
    el.classList.contains("sc-hero-veil") ||
    Boolean(
      el.closest(
        ".cm-overlay, .cm-drawer, .pg-dialog-content, .tray, .cm-cat-rail, .cm-bag-bar",
      ),
    )
  );
}

export function ScrollCinema({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const ar = locale === "ar";
  const [showArrow, setShowArrow] = useState(false);

  const isLightOpening = LIGHT_OPENING_ROUTES.some((suffix) =>
    pathname.endsWith(suffix),
  );

  useEffect(() => {
    if (!showArrow) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const arrow = document.querySelector<HTMLElement>(".sc-arrow");
    if (!arrow) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        arrow,
        { opacity: 0.45, y: 0 },
        {
          opacity: 0,
          y: -12,
          ease: "power1.out",
          scrollTrigger: {
            trigger: document.documentElement,
            start: 0,
            end: 90,
            scrub: 0.25,
            invalidateOnRefresh: true,
          },
        },
      );
    });
    return () => ctx.revert();
  }, [showArrow, pathname]);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    let disposed = false;
    let rafId = 0;
    let obsTimer = 0;
    let observer: MutationObserver | null = null;
    let isInitialBind = true;
    let heroBound: HTMLElement[] = [];
    const boundItems = new Set<HTMLElement>();

    const onFocusIn = (e: FocusEvent) => {
      if (
        window.scrollY < 130 &&
        (e.target as HTMLElement | null)?.closest?.("#main")
      ) {
        const maxScroll =
          document.documentElement.scrollHeight - window.innerHeight;
        if (maxScroll >= 180) {
          window.scrollTo({ top: 165, behavior: "smooth" });
        }
      }
    };

    const ctx = gsap.context(() => {});

    const animateElement = (
      el: HTMLElement,
      side: number,
      startPct: number,
      endPct: number,
      colIdx = 0,
    ) => {
      boundItems.add(el);
      el.dataset.scBound = "1";
      el.classList.add("sc-item");

      const isTiltCard = el.matches(".cm-card--3d, .pg-tilt, .reel-card, .look-card, .story-card, .more-card, .branch-card");
      const inViewOnFilter =
        !isInitialBind && el.getBoundingClientRect().top < window.innerHeight * 0.96;

      if (inViewOnFilter) {
        if (isTiltCard) {
          gsap.fromTo(
            el,
            {
              "--sc-y": "26px",
              "--sc-scale": 0.94,
              "--sc-rx": "9deg",
              "--sc-ry": `${side * 0.6}deg`,
              "--sc-op": 0,
            },
            {
              "--sc-y": "0px",
              "--sc-scale": 1,
              "--sc-rx": "0deg",
              "--sc-ry": "0deg",
              "--sc-op": 1,
              duration: 0.36,
              delay: Math.min(colIdx, 3) * 0.05,
              ease: "power2.out",
            },
          );
        } else {
          gsap.fromTo(
            el,
            { opacity: 0, y: 24, scale: 0.96 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.32,
              ease: "power2.out",
            },
          );
        }
        return;
      }

      const scrollTrigger = {
        trigger: el,
        start: `top ${startPct}%`,
        end: `clamp(top ${endPct}%)`,
        scrub: 0.4,
        invalidateOnRefresh: true,
      };

      if (isTiltCard) {
        gsap.fromTo(
          el,
          {
            "--sc-y": "50px",
            "--sc-scale": 0.93,
            "--sc-rx": "14deg",
            "--sc-ry": `${side}deg`,
            "--sc-op": 0,
          },
          {
            "--sc-y": "0px",
            "--sc-scale": 1,
            "--sc-rx": "0deg",
            "--sc-ry": "0deg",
            "--sc-op": 1,
            ease: "power2.out",
            scrollTrigger,
          },
        );
      } else {
        gsap.fromTo(
          el,
          {
            opacity: 0,
            y: 48,
            scale: 0.94,
            rotateX: 13,
            rotateY: side * 0.65,
            transformPerspective: 1100,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotateX: 0,
            rotateY: 0,
            ease: "power2.out",
            scrollTrigger,
          },
        );
      }
    };

    const bindHero = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll < 180) {
        setShowArrow(false);
        return;
      }

      const main = document.getElementById("main");
      if (!main) return;

      const heroes = Array.from(
        main.querySelectorAll<HTMLElement>(HERO_SELECTORS),
      ).filter(
        (el) => !el.closest(".cm-overlay, .cm-drawer, .pg-dialog-content, .tray"),
      );

      if (!heroes.length) {
        setShowArrow(false);
        return;
      }

      setShowArrow(true);
      heroBound = heroes;

      ctx.add(() => {
        heroes.forEach((el) => el.classList.add("sc-hero-veil"));
        gsap.fromTo(
          heroes,
          {
            opacity: 0,
            y: 46,
            scale: 0.94,
            rotateX: 8,
            transformPerspective: 1200,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotateX: 0,
            ease: "power2.out",
            scrollTrigger: {
              trigger: document.documentElement,
              start: 0,
              end: 130,
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    };

    const bindItems = () => {
      if (disposed) return;
      const isRtl = document.documentElement.dir === "rtl";
      const docTop = window.scrollY;

      ctx.add(() => {
        // 1. Sequential row-by-row reveal for every grid container
        const grids = Array.from(
          document.querySelectorAll<HTMLElement>(GRID_SELECTORS),
        );
        grids.forEach((grid) => {
          const children = Array.from(grid.children).filter(
            (node): node is HTMLElement =>
              node instanceof HTMLElement &&
              !boundItems.has(node) &&
              !isExcluded(node),
          );
          if (!children.length) return;

          // Group by actual rendered visual row (24px bucket)
          const rows = new Map<number, { el: HTMLElement; x: number }[]>();
          children.forEach((child) => {
            const rect = child.getBoundingClientRect();
            const rowKey = Math.round((rect.top + docTop) / 24);
            const list = rows.get(rowKey) ?? [];
            list.push({ el: child, x: isRtl ? -rect.left : rect.left });
            rows.set(rowKey, list);
          });

          const sortedRows = Array.from(rows.entries()).sort(
            (a, b) => a[0] - b[0],
          );

          sortedRows.forEach(([, items]) => {
            items.sort((a, b) => a.x - b.x);
            items.forEach(({ el }, colIdx) => {
              // Sequential stagger across columns inside each row (capped so bottom rows finish cleanly)
              const colOffset = Math.min(colIdx, 3) * 4;
              const startPct = 88 - colOffset;
              const endPct = 64 - colOffset;
              const side = colIdx % 2 === 0 ? -5 : 5;
              animateElement(el, side, startPct, endPct, colIdx);
            });
          });
        });

        // 2. Section-by-section sequential reveal for headings, splits, banners, and footer blocks
        const standalone = Array.from(
          document.querySelectorAll<HTMLElement>(SECTION_ITEM_SELECTORS),
        ).filter((el) => !boundItems.has(el) && !isExcluded(el));

        standalone.forEach((el, idx) => {
          const side = idx % 2 === 0 ? -4 : 4;
          animateElement(el, side, 86, 64);
        });
      });

      ScrollTrigger.refresh();
    };

    const init = () => {
      if (disposed) return;
      bindHero();
      bindItems();
      isInitialBind = false;
      ScrollTrigger.refresh();

      const main = document.getElementById("main");
      if (main) {
        observer = new MutationObserver(() => {
          window.clearTimeout(obsTimer);
          obsTimer = window.setTimeout(bindItems, 120);
        });
        observer.observe(main, { childList: true, subtree: true });
      }
    };

    rafId = requestAnimationFrame(() => {
      rafId = requestAnimationFrame(init);
    });

    const onGridFiltered = () => {
      if (disposed) return;
      const cards = Array.from(
        document.querySelectorAll<HTMLElement>(".cm-products-grid > article"),
      );
      if (!cards.length) {
        ScrollTrigger.refresh();
        return;
      }
      // Kill old ScrollTriggers tied to any card in the filtered grid
      ScrollTrigger.getAll().forEach((st) => {
        const trig = st.trigger;
        if (trig instanceof HTMLElement && trig.closest(".cm-products-grid")) {
          st.kill();
        }
      });
      ctx.add(() => {
        cards.forEach((card, idx) => {
          boundItems.add(card);
          card.dataset.scBound = "1";
          card.classList.add("sc-item");
          gsap.killTweensOf(card);
          const rect = card.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.98) {
            gsap.fromTo(
              card,
              {
                "--sc-y": "24px",
                "--sc-scale": 0.95,
                "--sc-rx": "8deg",
                "--sc-ry": idx % 2 === 0 ? "-3deg" : "3deg",
                "--sc-op": 0,
              },
              {
                "--sc-y": "0px",
                "--sc-scale": 1,
                "--sc-rx": "0deg",
                "--sc-ry": "0deg",
                "--sc-op": 1,
                duration: 0.34,
                delay: Math.min(idx % 4, 3) * 0.04,
                ease: "power2.out",
              },
            );
          } else {
            gsap.fromTo(
              card,
              {
                "--sc-y": "44px",
                "--sc-scale": 0.94,
                "--sc-rx": "12deg",
                "--sc-ry": idx % 2 === 0 ? "-4deg" : "4deg",
                "--sc-op": 0,
              },
              {
                "--sc-y": "0px",
                "--sc-scale": 1,
                "--sc-rx": "0deg",
                "--sc-ry": "0deg",
                "--sc-op": 1,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: card,
                  start: "top 90%",
                  end: "clamp(top 68%)",
                  scrub: 0.35,
                  invalidateOnRefresh: true,
                },
              },
            );
          }
        });
      });
      ScrollTrigger.refresh();
    };

    document.addEventListener("focusin", onFocusIn);
    window.addEventListener("aiwa:grid-filtered", onGridFiltered);

    const onMotionChange = () => {
      if (motion.matches) {
        setShowArrow(false);
        ctx.revert();
      }
    };
    motion.addEventListener("change", onMotionChange);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(obsTimer);
      observer?.disconnect();
      document.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("aiwa:grid-filtered", onGridFiltered);
      motion.removeEventListener("change", onMotionChange);
      heroBound.forEach((el) => {
        el.classList.remove("sc-hero-veil");
        el.removeAttribute("style");
      });
      boundItems.forEach((el) => {
        el.classList.remove("sc-item");
        delete el.dataset.scBound;
        el.style.removeProperty("--sc-y");
        el.style.removeProperty("--sc-scale");
        el.style.removeProperty("--sc-rx");
        el.style.removeProperty("--sc-ry");
        el.style.removeProperty("--sc-op");
      });
      ctx.revert();
    };
  }, [pathname]);

  if (!showArrow) return null;

  return (
    <button
      type="button"
      className={`sc-arrow${isLightOpening ? " sc-arrow--ink" : ""}`}
      aria-label={ar ? "انزل بالسكرول" : "Scroll down"}
      onClick={() => window.scrollTo({ top: 185, behavior: "smooth" })}
    >
      <ChevronDown size={22} strokeWidth={1.6} aria-hidden />
    </button>
  );
}
