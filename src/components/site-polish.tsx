"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Site-wide subtle luxury micro-polish:
 * 1. Thin 2px golden reading progress bar right beneath `.site-header`.
 * 2. Desktop-only soft golden spotlight cursor (disabled on touch & reduced motion).
 * 3. Ultra-light route-change fade settle on `<main>` (zero transform interference).
 */
export function SitePolish() {
  const barRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const prevPath = useRef<string | null>(null);

  // 1. Golden 2px scroll reading progress bar
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / max));
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [pathname]);

  // 2. Desktop-only subtle golden spotlight cursor
  useEffect(() => {
    const dot = cursorRef.current;
    if (!dot || typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reduced.matches) return;

    let targetX = -999;
    let targetY = -999;
    let curX = -999;
    let curY = -999;
    let raf = 0;
    let visible = false;

    const tick = () => {
      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx * 0.16;
      curY += dy * 0.16;
      dot.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
        raf = window.requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        curX = targetX;
        curY = targetY;
        visible = true;
        dot.classList.add("is-visible");
      }
      if (!raf) raf = window.requestAnimationFrame(tick);
    };

    const onLeave = () => {
      visible = false;
      dot.classList.remove("is-visible");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // 3. Smooth subtle route-change fade settle (no transform, safe with ScrollCinema)
  useEffect(() => {
    if (prevPath.current === null) {
      prevPath.current = pathname;
      return;
    }
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const main = document.querySelector("main");
    if (!main) return;
    main.classList.remove("sp-route-enter");
    // force reflow to restart micro-animation cleanly
    void (main as HTMLElement).offsetWidth;
    main.classList.add("sp-route-enter");
    const t = window.setTimeout(() => main.classList.remove("sp-route-enter"), 340);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return (
    <>
      <div className="sp-progress" aria-hidden="true">
        <div ref={barRef} className="sp-progress__bar" />
      </div>
      <div ref={cursorRef} className="sp-cursor" aria-hidden="true" />
    </>
  );
}
