"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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

const TILT_CARD_SELECTOR =
  ".cm-card--3d, .pg-tilt, .reel-card, .look-card, .story-card, .more-card, .branch-card";

function isExcluded(el: HTMLElement): boolean {
  return (
    el.classList.contains("sc-hero-veil") ||
    Boolean(
      el.closest(
        ".cm-overlay, .cm-drawer, .pg-dialog-content, .tray, .cm-cat-rail, .cm-bag-bar, .mw-dialog",
      ),
    )
  );
}

function forceReveal(el: HTMLElement) {
  gsap.killTweensOf(el);
  el.style.removeProperty("opacity");
  el.style.removeProperty("transform");
  el.style.setProperty("--sc-op", "1");
  el.style.setProperty("--sc-y", "0px");
  el.style.setProperty("--sc-scale", "1");
  el.style.setProperty("--sc-rx", "0deg");
  el.style.setProperty("--sc-ry", "0deg");
  el.dataset.scRevealed = "1";
}

export function ScrollCinema({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  void locale;

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    let disposed = false;
    let rafId = 0;
    let obsTimer = 0;
    let failsafeTimer = 0;
    let mutObserver: MutationObserver | null = null;
    let watchObserver: IntersectionObserver | null = null;
    let heroBound: HTMLElement[] = [];
    const boundItems = new Set<HTMLElement>();

    const ctx = gsap.context(() => {});

    const playReveal = (
      el: HTMLElement,
      side: number,
      delay = 0,
      duration = 0.48,
    ) => {
      if (el.dataset.scRevealed === "1") return;
      el.dataset.scRevealed = "1";
      const isTiltCard = el.matches(TILT_CARD_SELECTOR);
      if (isTiltCard) {
        gsap.fromTo(
          el,
          {
            "--sc-y": "24px",
            "--sc-scale": 0.96,
            "--sc-rx": "7deg",
            "--sc-ry": `${side * 0.45}deg`,
            "--sc-op": 0.15,
          },
          {
            "--sc-y": "0px",
            "--sc-scale": 1,
            "--sc-rx": "0deg",
            "--sc-ry": "0deg",
            "--sc-op": 1,
            duration,
            delay,
            ease: "power2.out",
            onComplete: () => {
              el.style.setProperty("--sc-op", "1");
              el.style.setProperty("--sc-y", "0px");
              el.style.setProperty("--sc-scale", "1");
              el.style.setProperty("--sc-rx", "0deg");
              el.style.setProperty("--sc-ry", "0deg");
            },
          },
        );
      } else {
        gsap.fromTo(
          el,
          {
            opacity: 0.15,
            y: 22,
            scale: 0.98,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration,
            delay,
            ease: "power2.out",
            clearProps: "opacity,transform",
          },
        );
      }
    };

    const bindHero = () => {
      const main = document.getElementById("main");
      if (!main) return;
      const heroes = Array.from(
        main.querySelectorAll<HTMLElement>(HERO_SELECTORS),
      ).filter((el) => !isExcluded(el));
      if (!heroes.length) return;
      heroBound = heroes;

      // Never trap above-the-fold hero content at opacity: 0 waiting for scroll.
      // Play an immediate subtle entrance and guarantee opacity: 1 via failsafe.
      ctx.add(() => {
        heroes.forEach((el) => {
          el.classList.add("sc-hero-veil");
          el.style.opacity = "1";
          gsap.fromTo(
            el,
            { y: 14, opacity: 0.92 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: "power3.out",
              clearProps: "transform,opacity",
            },
          );
        });
      });

      window.clearTimeout(failsafeTimer);
      failsafeTimer = window.setTimeout(() => {
        if (disposed) return;
        heroes.forEach((el) => {
          el.style.removeProperty("opacity");
          el.style.removeProperty("transform");
        });
      }, 850);
    };

    const bindElement = (el: HTMLElement, side: number, colIdx = 0) => {
      boundItems.add(el);
      el.dataset.scBound = "1";
      el.classList.add("sc-item");

      const rect = el.getBoundingClientRect();
      // If already in or above the viewport on mount/filter, reveal immediately.
      if (rect.top < window.innerHeight * 0.98) {
        playReveal(el, side, Math.min(colIdx, 3) * 0.04, 0.42);
        return;
      }

      // Prime subtle starting state only for truly off-screen elements
      if (el.matches(TILT_CARD_SELECTOR)) {
        el.style.setProperty("--sc-op", "0");
        el.style.setProperty("--sc-y", "28px");
        el.style.setProperty("--sc-scale", "0.96");
      } else {
        gsap.set(el, { opacity: 0, y: 24 });
      }

      watchObserver?.observe(el);

      ScrollTrigger.create({
        trigger: el,
        start: "top 95%",
        once: true,
        onEnter: () => playReveal(el, side, Math.min(colIdx, 3) * 0.045),
        onEnterBack: () => forceReveal(el),
      });
    };

    const bindItems = () => {
      if (disposed) return;
      const isRtl = document.documentElement.dir === "rtl";
      const docTop = window.scrollY;

      ctx.add(() => {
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
              const side = colIdx % 2 === 0 ? -5 : 5;
              bindElement(el, side, colIdx);
            });
          });
        });

        const standalone = Array.from(
          document.querySelectorAll<HTMLElement>(SECTION_ITEM_SELECTORS),
        ).filter((el) => !boundItems.has(el) && !isExcluded(el));

        standalone.forEach((el, idx) => {
          bindElement(el, idx % 2 === 0 ? -4 : 4, 0);
        });
      });

      ScrollTrigger.refresh();
    };

    // Safety watchdog: if an element enters the viewport via fast jump,
    // resize, or route restoration and ScrollTrigger hasn't fired, reveal it.
    watchObserver = new IntersectionObserver(
      (entries) => {
        if (disposed) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            watchObserver?.unobserve(el);
            if (el.dataset.scRevealed !== "1") {
              playReveal(el, 0, 0, 0.36);
            }
          }
        }
      },
      { threshold: 0.02, rootMargin: "40px 0px" },
    );

    const init = () => {
      if (disposed) return;
      bindHero();
      bindItems();
      ScrollTrigger.refresh();

      const main = document.getElementById("main");
      if (main) {
        mutObserver = new MutationObserver(() => {
          window.clearTimeout(obsTimer);
          obsTimer = window.setTimeout(bindItems, 120);
        });
        mutObserver.observe(main, { childList: true, subtree: true });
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
          delete card.dataset.scRevealed;
          card.classList.add("sc-item");
          gsap.killTweensOf(card);
          if (card.getBoundingClientRect().top < window.innerHeight * 0.98) {
            playReveal(card, idx % 2 === 0 ? -3 : 3, Math.min(idx % 4, 3) * 0.03, 0.32);
          } else {
            forceReveal(card);
          }
        });
      });
      ScrollTrigger.refresh();
    };

    const onMotionChange = () => {
      if (motion.matches) {
        heroBound.forEach(forceReveal);
        boundItems.forEach(forceReveal);
        ctx.revert();
      }
    };

    window.addEventListener("aiwa:grid-filtered", onGridFiltered);
    motion.addEventListener("change", onMotionChange);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(obsTimer);
      window.clearTimeout(failsafeTimer);
      mutObserver?.disconnect();
      watchObserver?.disconnect();
      window.removeEventListener("aiwa:grid-filtered", onGridFiltered);
      motion.removeEventListener("change", onMotionChange);
      heroBound.forEach((el) => {
        el.classList.remove("sc-hero-veil");
        el.style.removeProperty("opacity");
        el.style.removeProperty("transform");
      });
      boundItems.forEach((el) => {
        el.classList.remove("sc-item");
        delete el.dataset.scBound;
        delete el.dataset.scRevealed;
        el.style.removeProperty("--sc-y");
        el.style.removeProperty("--sc-scale");
        el.style.removeProperty("--sc-rx");
        el.style.removeProperty("--sc-ry");
        el.style.removeProperty("--sc-op");
        el.style.removeProperty("opacity");
        el.style.removeProperty("transform");
      });
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
