"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import type { PageHeroVariant } from "./page-3d-choreography";
import { Guard } from "./product-view";

const Page3DStage = dynamic(() => import("./page-3d-stage"), { ssr: false });

const CHAPTER_TARGETS = [0.05, 0.5, 0.94];

interface Page3DHeroProps {
  variant: PageHeroVariant;
  ar: boolean;
  eyebrow: string;
  chapters: ReadonlyArray<readonly [string, string]>;
  subtitle: string;
  posterSrc: string;
  posterAlt: string;
  conceptBadge: string;
  skipLabel: string;
  skipHref: string;
  controlsCopy: {
    rotateLeft: string;
    rotateRight: string;
    reset: string;
    loading3d: string;
    stillPreview: string;
  };
  footerSlot?: ReactNode;
}

export function Page3DHero({
  variant,
  ar,
  eyebrow,
  chapters,
  subtitle,
  posterSrc,
  posterAlt,
  conceptBadge,
  skipLabel,
  skipHref,
  controlsCopy,
  footerSlot,
}: Page3DHeroProps) {
  const [active, setActive] = useState(false);
  const [live, setLive] = useState(false);
  const [angle, setAngle] = useState(0);
  const drag = useRef<number | null>(null);

  const ready = useCallback(() => setLive(true), []);
  const fail = useCallback(() => {
    setActive(false);
    setLive(false);
  }, []);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const check = () => {
      if (motion.matches) {
        setActive(false);
        setLive(false);
      } else if (document.createElement("canvas").getContext("webgl2")) {
        setActive(true);
      } else {
        setActive(false);
      }
    };
    check();
    motion.addEventListener("change", check);
    return () => motion.removeEventListener("change", check);
  }, []);

  return (
    <div className="p3d-film" data-variant={variant} data-active={active}>
      <section className="p3d-hero">
        <div className="p3d-bg p3d-bg--mid" aria-hidden />
        <div className="p3d-bg p3d-bg--end" aria-hidden />
        <div className="p3d-meter" aria-hidden />

        <div className="p3d-chapters" dir="ltr">
          {CHAPTER_TARGETS.map((target, i) => (
            <button
              key={target}
              type="button"
              aria-label={(ar ? "مشهد " : "Scene ") + (i + 1)}
              onClick={(e) => {
                const film = e.currentTarget.closest<HTMLElement>(".p3d-film");
                if (!film) return;
                window.scrollBy({
                  top:
                    film.getBoundingClientRect().top +
                    (film.clientHeight - innerHeight) * target,
                  behavior: "smooth",
                });
              }}
            >
              0{i + 1}
            </button>
          ))}
        </div>

        <div className="section-inner p3d-hero__grid">
          <div className="p3d-hero__copy">
            <span className="p3d-eyebrow">{eyebrow}</span>
            <h1 className="p3d-title">
              {chapters.map(([a, b], i) => (
                <span className="p3d-line" key={i} hidden={i !== 0}>
                  {a}
                  <br />
                  <em>{b}</em>
                </span>
              ))}
            </h1>
            <p className="p3d-subtitle">{subtitle}</p>
            <div className="p3d-badges">
              <span className="p3d-concept-tag">{conceptBadge}</span>
              <a className="p3d-skip" href={skipHref}>
                <span>{skipLabel}</span>
                <ArrowDown size={15} aria-hidden />
              </a>
            </div>
            {footerSlot && <div className="p3d-slot">{footerSlot}</div>}
          </div>

          <div className="p3d-stage-col">
            <div
              className="p3d-stage"
              data-live={live}
              onPointerDown={(e) => {
                drag.current = e.clientX;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (drag.current !== null) {
                  const dx = e.clientX - drag.current;
                  drag.current = e.clientX;
                  setAngle((a) => a + dx * 0.012);
                }
              }}
              onLostPointerCapture={() => {
                drag.current = null;
              }}
            >
              <img
                className="p3d-stage__poster"
                src={posterSrc}
                alt={posterAlt}
                width={480}
                height={480}
                draggable={false}
              />
              {active && (
                <div className="p3d-stage__canvas">
                  <Guard fail={fail}>
                    <Page3DStage
                      variant={variant}
                      angle={angle}
                      ready={ready}
                      fail={fail}
                    />
                  </Guard>
                </div>
              )}
            </div>

            <div className="p3d-controls" dir="ltr">
              {live ? (
                <>
                  <button
                    type="button"
                    aria-label={controlsCopy.rotateLeft}
                    onClick={() => setAngle((a) => a - 0.65)}
                  >
                    <ChevronLeft size={16} aria-hidden />
                  </button>
                  <button type="button" onClick={() => setAngle(0)}>
                    <RotateCcw size={13} aria-hidden />
                    <span>{controlsCopy.reset}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={controlsCopy.rotateRight}
                    onClick={() => setAngle((a) => a + 0.65)}
                  >
                    <ChevronRight size={16} aria-hidden />
                  </button>
                </>
              ) : (
                <span className="p3d-controls__status">
                  {active ? controlsCopy.loading3d : controlsCopy.stillPreview}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
