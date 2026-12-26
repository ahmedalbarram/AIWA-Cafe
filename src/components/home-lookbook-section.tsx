"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from "lucide-react";
import type { Locale } from "@/data/catalog";
import { siteCopy } from "@/data/site-copy";

gsap.registerPlugin(ScrollTrigger);

export function HomeLookbookSection({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const copy = siteCopy[locale].lookbook;
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".look-card", section);
      cards.forEach((card) => {
        const dir = card.dataset.parallax;
        if (dir === "none") return;
        const fromY = dir === "up" ? 30 : -26;
        const toY = dir === "up" ? -30 : 26;
        gsap.fromTo(
          card,
          { "--lb-y": `${fromY}px` },
          {
            "--lb-y": `${toY}px`,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setSelectedIdx((prev) =>
          prev === null
            ? null
            : ar
              ? (prev - 1 + copy.items.length) % copy.items.length
              : (prev + 1) % copy.items.length,
        );
      } else if (e.key === "ArrowLeft") {
        setSelectedIdx((prev) =>
          prev === null
            ? null
            : ar
              ? (prev + 1) % copy.items.length
              : (prev - 1 + copy.items.length) % copy.items.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIdx, ar, copy.items.length]);

  function handleMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - py) * 11).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * 13).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--lift", "1");
  }

  function handleLeave(e: PointerEvent<HTMLElement>) {
    const el = e.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--lift", "0");
  }

  const active = selectedIdx !== null ? copy.items[selectedIdx] : null;
  const goPrev = () =>
    setSelectedIdx((prev) =>
      prev === null ? null : (prev - 1 + copy.items.length) % copy.items.length,
    );
  const goNext = () =>
    setSelectedIdx((prev) =>
      prev === null ? null : (prev + 1) % copy.items.length,
    );

  return (
    <section
      ref={sectionRef}
      id="best-shots"
      className="lookbook-section"
      aria-labelledby="lookbook-heading"
    >
      <div className="look-ticker" aria-hidden>
        <div className="look-ticker__track">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i}>{copy.marquee}</span>
          ))}
        </div>
      </div>

      <div className="section-inner">
        <div className="section-head lookbook-head">
          <div>
            <span className="section-eyebrow lookbook-eyebrow">
              {copy.eyebrow}
            </span>
            <h2 id="lookbook-heading" className="section-heading lookbook-title">
              {copy.title}
            </h2>
            <p className="section-subtitle lookbook-subtitle">
              {copy.subtitle}
            </p>
          </div>
          <span className="lookbook-count-pill">
            <bdi dir="ltr">01 — {String(copy.items.length).padStart(2, "0")}</bdi>
          </span>
        </div>

        <div className="lookbook-grid">
          {copy.items.map((item, idx) => (
            <figure
              key={item.id}
              className={`look-card look-card--span-${item.span} look-card--${item.aspect}`}
              data-parallax={item.parallax}
              onPointerMove={handleMove}
              onPointerLeave={handleLeave}
            >
              <div className="look-card__rim" aria-hidden />
              <div className="look-card__sheen" aria-hidden />
              <button
                type="button"
                className="look-card__btn"
                aria-label={`${copy.openLabel}: ${item.title}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  width={720}
                  height={900}
                  loading={idx < 3 ? "eager" : "lazy"}
                  draggable={false}
                />
                <span className="look-card__shade" aria-hidden />
                <span className="look-card__top" aria-hidden>
                  <span className="look-card__tag">{item.tag}</span>
                  <span className="look-card__num">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </span>
                <span className="look-card__expand" aria-hidden>
                  <Expand size={16} />
                </span>
                <figcaption className="look-card__caption">
                  <strong>{item.title}</strong>
                  <span>{item.caption}</span>
                </figcaption>
              </button>
            </figure>
          ))}
        </div>

        <p className="lookbook-note">{copy.note}</p>
      </div>

      <Dialog.Root
        open={selectedIdx !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedIdx(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="look-lb-overlay" />
          <Dialog.Content
            className="look-lightbox"
            dir={ar ? "rtl" : "ltr"}
            lang={locale}
          >
            <Dialog.Close asChild>
              <button
                type="button"
                className="look-lb-close"
                aria-label={copy.closeLabel}
              >
                <X size={20} aria-hidden />
              </button>
            </Dialog.Close>

            {active && (
              <div className="look-lb-layout">
                <div className="look-lb-media">
                  <img src={active.src} alt={active.title} />
                </div>
                <div className="look-lb-info">
                  <span className="look-lb-index">
                    <bdi dir="ltr">
                      {String((selectedIdx ?? 0) + 1).padStart(2, "0")} /{" "}
                      {String(copy.items.length).padStart(2, "0")}
                    </bdi>
                  </span>
                  <span className="look-lb-tag">{active.tag}</span>
                  <Dialog.Title className="look-lb-title">
                    {active.title}
                  </Dialog.Title>
                  <Dialog.Description className="look-lb-desc">
                    {active.caption}
                  </Dialog.Description>
                  <div className="look-lb-nav">
                    <button
                      type="button"
                      className="look-lb-btn"
                      aria-label={copy.prevLabel}
                      onClick={goPrev}
                    >
                      {ar ? (
                        <ChevronRight size={20} aria-hidden />
                      ) : (
                        <ChevronLeft size={20} aria-hidden />
                      )}
                      <span>{copy.prevLabel}</span>
                    </button>
                    <button
                      type="button"
                      className="look-lb-btn look-lb-btn--primary"
                      aria-label={copy.nextLabel}
                      onClick={goNext}
                    >
                      <span>{copy.nextLabel}</span>
                      {ar ? (
                        <ChevronLeft size={20} aria-hidden />
                      ) : (
                        <ChevronRight size={20} aria-hidden />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
