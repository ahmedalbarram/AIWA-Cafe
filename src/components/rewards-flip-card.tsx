"use client";

import { useRef, useState } from "react";
import { RotateCw, Sparkles } from "lucide-react";

interface RewardsFlipCardProps {
  ar: boolean;
  copy: {
    memberTier: string;
    frontTitle: string;
    frontSub: string;
    frontMeta: string;
    flipHint: string;
    flipBackHint: string;
    backHeading: string;
    stampsLabel: string;
    gamesTag: string;
    conceptBadge: string;
  };
}

const STAMP_TOTAL = 8;
const STAMP_FILLED = 5;

export function RewardsFlipCard({ ar, copy }: RewardsFlipCardProps) {
  const [flipped, setFlipped] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);

  function handleMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = sceneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const ry = (px - 0.5) * 20;
    const rx = (0.5 - py) * 16;
    el.style.setProperty("--rw-rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--rw-ry", `${ry.toFixed(2)}deg`);
    el.style.setProperty("--rw-gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--rw-gy", `${(py * 100).toFixed(1)}%`);
  }

  function handleLeave() {
    const el = sceneRef.current;
    if (!el) return;
    el.style.setProperty("--rw-rx", "0deg");
    el.style.setProperty("--rw-ry", "0deg");
    el.style.setProperty("--rw-gx", "50%");
    el.style.setProperty("--rw-gy", "30%");
  }

  return (
    <div
      ref={sceneRef}
      className="rw-scene"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <button
        type="button"
        className={`rw-btn${flipped ? " is-flipped" : ""}`}
        aria-pressed={flipped}
        aria-label={flipped ? copy.flipBackHint : copy.flipHint}
        onClick={() => setFlipped((f) => !f)}
      >
        <span className="rw-tilt">
          <span className="rw-card">
            {/* FRONT FACE */}
            <span className="rw-face rw-face--front" dir={ar ? "rtl" : "ltr"}>
              <span className="rw-holo" aria-hidden />
              <span className="rw-foil-lines" aria-hidden />

              <span className="rw-top">
                <span className="rw-brand">
                  <img
                    src="/branding/logo.png"
                    alt="AIWA Café"
                    width={46}
                    height={46}
                  />
                  <span>
                    <strong className="rw-tier">{copy.memberTier}</strong>
                    <small>{copy.frontSub}</small>
                  </span>
                </span>

                <span className="rw-chip" aria-hidden>
                  <svg viewBox="0 0 46 34" fill="none">
                    <rect
                      x="1"
                      y="1"
                      width="44"
                      height="32"
                      rx="6"
                      fill="url(#aiwaChip)"
                      stroke="#5b3e00"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M16 1v32M30 1v32M1 12h15M30 12h15M1 22h15M30 22h15M16 17h14"
                      stroke="#5b3e00"
                      strokeOpacity="0.6"
                      strokeWidth="1.2"
                    />
                    <defs>
                      <linearGradient id="aiwaChip" x1="0" y1="0" x2="46" y2="34">
                        <stop offset="0%" stopColor="#ffe799" />
                        <stop offset="50%" stopColor="#ffc400" />
                        <stop offset="100%" stopColor="#b87e00" />
                      </linearGradient>
                    </defs>
                  </svg>
                </span>
              </span>

              <span className="rw-center">
                <span className="rw-title">{copy.frontTitle}</span>
                <span className="rw-meta" dir="ltr">
                  {copy.frontMeta}
                </span>
              </span>

              <span className="rw-foot">
                <span className="rw-concept-tag">
                  <Sparkles size={13} aria-hidden />
                  <span>{copy.conceptBadge}</span>
                </span>
                <span className="rw-flip-pill">
                  <RotateCw size={13} aria-hidden />
                  <span>{copy.flipHint}</span>
                </span>
              </span>
            </span>

            {/* BACK FACE */}
            <span className="rw-face rw-face--back" dir={ar ? "rtl" : "ltr"}>
              <span className="rw-holo rw-holo--back" aria-hidden />
              <span className="rw-magstripe" aria-hidden />

              <span className="rw-back-body">
                <span className="rw-back-head">
                  <strong>{copy.backHeading}</strong>
                  <span className="rw-back-count" dir="ltr">
                    {STAMP_FILLED} / {STAMP_TOTAL}
                  </span>
                </span>

                <span className="rw-stamps" aria-hidden>
                  {Array.from({ length: STAMP_TOTAL }).map((_, idx) => {
                    const filled = idx < STAMP_FILLED;
                    return (
                      <span
                        key={idx}
                        className={`rw-stamp${filled ? " is-filled" : ""}`}
                      >
                        {filled ? (
                          <img
                            src="/branding/logo.png"
                            alt=""
                            width={22}
                            height={22}
                          />
                        ) : (
                          <span>{idx + 1}</span>
                        )}
                      </span>
                    );
                  })}
                </span>

                <span className="rw-stamps-label">{copy.stampsLabel}</span>
                <span className="rw-games-tag">{copy.gamesTag}</span>

                <span className="rw-back-foot">
                  <span className="rw-back-note">{copy.conceptBadge}</span>
                  <span className="rw-flip-pill rw-flip-pill--dark">
                    <RotateCw size={13} aria-hidden />
                    <span>{copy.flipBackHint}</span>
                  </span>
                </span>
              </span>
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}
