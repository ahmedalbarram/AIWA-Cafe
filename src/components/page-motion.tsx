"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function PageMotion({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const reveals = gsap.utils.toArray<HTMLElement>(".pg-reveal", el);
      reveals.forEach((item) => {
        gsap.fromTo(
          item,
          { y: 28, opacity: 0.15 },
          {
            y: 0,
            opacity: 1,
            duration: 0.58,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: item,
              start: "top 88%",
              once: true,
            },
          },
        );
      });

      const counters = gsap.utils.toArray<HTMLElement>(".pg-stat-num", el);
      counters.forEach((counter) => {
        const target = Number(counter.dataset.target || "0");
        const finalLabel = counter.dataset.display || String(target);
        if (!Number.isFinite(target) || target <= 0) return;
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: counter,
            start: "top 95%",
            once: true,
          },
          onUpdate: () => {
            counter.textContent = String(Math.round(obj.val));
          },
          onComplete: () => {
            counter.textContent = finalLabel;
          },
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function PageMarquee({ items }: { items: readonly string[] }) {
  const strip = [...items, ...items, ...items, ...items];
  return (
    <div className="pg-marquee" aria-hidden="true">
      <div className="pg-marquee__track">
        {strip.map((label, i) => (
          <span key={i} className="pg-marquee__item">
            {label}
            <i className="pg-marquee__dot" />
          </span>
        ))}
      </div>
    </div>
  );
}
