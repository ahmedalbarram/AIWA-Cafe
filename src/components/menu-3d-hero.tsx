"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Rotate3D,
  ArrowDown,
} from "lucide-react";
import type { Locale } from "@/data/catalog";
import { commerceCopy } from "@/data/commerce-copy";
import { Guard } from "./product-view";

const Menu3DStage = dynamic(() => import("./menu-3d-stage"), { ssr: false });

const CHAPTER_TARGETS = [0.04, 0.34, 0.62, 0.92];

interface Menu3DHeroProps {
  locale: Locale;
  category: string;
  activeCategoryLabel: string;
}

export function Menu3DHero({
  locale,
  category,
  activeCategoryLabel,
}: Menu3DHeroProps) {
  const copy = commerceCopy[locale].menu;
  const ar = locale === "ar";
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
    <div className="m3d-film" data-active={active}>
      <section className="m3d-hero">
        <div className="m3d-bg m3d-bg--yellow" aria-hidden />
        <div className="m3d-bg m3d-bg--brown" aria-hidden />
        <div className="m3d-bg m3d-bg--cream" aria-hidden />
        <div className="m3d-meter" aria-hidden />

        <div className="m3d-chapters" dir="ltr">
          {CHAPTER_TARGETS.map((target, i) => (
            <button
              key={target}
              type="button"
              aria-label={(ar ? "مشهد " : "Scene ") + (i + 1)}
              onClick={(e) => {
                const film = e.currentTarget.closest<HTMLElement>(".m3d-film");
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

        <div className="section-inner m3d-hero__grid">
          <div className="m3d-hero__copy">
            <span className="cm-menu-hero__eyebrow">{copy.eyebrow}</span>
            <h1 className="cm-menu-hero__title">
              {copy.heroChapters.map(([a, b], i) => (
                <span className="m3d-line" key={i} hidden={i !== 0}>
                  {a}
                  <br />
                  <em>{b}</em>
                </span>
              ))}
            </h1>
            <p className="cm-menu-hero__subtitle">{copy.subtitle}</p>
            <div className="m3d-hero__badges">
              <span className="cm-menu-hero__note">{copy.demoNote}</span>
              <span className="m3d-hero__spot" aria-live="polite">
                <Rotate3D size={14} aria-hidden />
                {category ? activeCategoryLabel : copy.heroSpotAll}
              </span>
            </div>
            <a className="m3d-hero__cue" href="#menu-catalog">
              <span>{copy.skipToMenu}</span>
              <ArrowDown size={15} aria-hidden />
            </a>
          </div>

          <div className="m3d-hero__stage-col">
            <div
              className="m3d-stage"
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
                className="m3d-stage__poster"
                src="/product/poster.webp"
                alt=""
                width={480}
                height={480}
                draggable={false}
              />
              {active && (
                <div className="m3d-stage__canvas">
                  <Guard fail={fail}>
                    <Menu3DStage angle={angle} ready={ready} fail={fail} />
                  </Guard>
                </div>
              )}
            </div>

            <div className="m3d-controls" dir="ltr">
              {live ? (
                <>
                  <button
                    type="button"
                    aria-label={copy.heroRotateLeft}
                    onClick={() => setAngle((a) => a - 0.65)}
                  >
                    <ChevronLeft size={16} aria-hidden />
                  </button>
                  <button type="button" onClick={() => setAngle(0)}>
                    <RotateCcw size={13} aria-hidden />
                    <span>{copy.heroReset}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={copy.heroRotateRight}
                    onClick={() => setAngle((a) => a + 0.65)}
                  >
                    <ChevronRight size={16} aria-hidden />
                  </button>
                </>
              ) : (
                <span className="m3d-controls__status">
                  {active ? copy.heroLoading : copy.heroStill}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
