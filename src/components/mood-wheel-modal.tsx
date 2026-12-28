"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, RotateCw, ShoppingBag, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { useBag } from "@/components/home-bag";
import { money, type Locale } from "@/data/catalog";
import {
  MOOD_WHEEL_SLICES,
  computeLandingRotation,
  moodWheelCopy,
  shouldShowMoodWheelFab,
  type MoodWheelSlice,
} from "@/data/mood-wheel";

const WHEEL_SIZE = 360;
const WHEEL_CENTER = WHEEL_SIZE / 2;
const WHEEL_RADIUS = 172;
const SLICE_COUNT = MOOD_WHEEL_SLICES.length;
const SLICE_STEP = 360 / SLICE_COUNT;
const SPIN_MS = 4150;
const STUD_COUNT = 16;

function polar(cx: number, cy: number, r: number, clockDeg: number) {
  const rad = ((clockDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function wedgePath(index: number): string {
  const start = index * SLICE_STEP;
  const end = start + SLICE_STEP;
  const p1 = polar(WHEEL_CENTER, WHEEL_CENTER, WHEEL_RADIUS, start);
  const p2 = polar(WHEEL_CENTER, WHEEL_CENTER, WHEEL_RADIUS, end);
  return [
    `M ${WHEEL_CENTER} ${WHEEL_CENTER}`,
    `L ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${WHEEL_RADIUS} ${WHEEL_RADIUS} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rot: number;
  vr: number;
  alpha: number;
  round: boolean;
}

const CONFETTI_COLORS = [
  "#ffd54a",
  "#ffc400",
  "#fff2be",
  "#e6a100",
  "#d99b4e",
  "#ffffff",
];

function MiniWheelIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="13" fill="#18100a" stroke="#ffd24c" strokeWidth="1.5" />
      <path d="M14 14 L14 2 A12 12 0 0 1 22.5 5.5 Z" fill="#ffc400" />
      <path d="M14 14 L22.5 5.5 A12 12 0 0 1 26 14 Z" fill="#5d3622" />
      <path d="M14 14 L26 14 A12 12 0 0 1 22.5 22.5 Z" fill="#ebd3ac" />
      <path d="M14 14 L22.5 22.5 A12 12 0 0 1 14 26 Z" fill="#2b1b12" />
      <path d="M14 14 L14 26 A12 12 0 0 1 5.5 22.5 Z" fill="#ffc400" />
      <path d="M14 14 L5.5 22.5 A12 12 0 0 1 2 14 Z" fill="#5d3622" />
      <path d="M14 14 L2 14 A12 12 0 0 1 5.5 5.5 Z" fill="#ebd3ac" />
      <path d="M14 14 L5.5 5.5 A12 12 0 0 1 14 2 Z" fill="#2b1b12" />
      <circle cx="14" cy="14" r="3.4" fill="#18100a" stroke="#ffd24c" strokeWidth="1.4" />
    </svg>
  );
}

export function MoodWheelModal({ locale }: { locale: Locale }) {
  const pathname = usePathname() || "";
  const copy = moodWheelCopy[locale];
  const isAr = locale === "ar";
  const addToBag = useBag((s) => s.add);
  const bagCount = useBag((s) => s.lines.reduce((sum, l) => sum + l.qty, 0));

  const showForRoute = shouldShowMoodWheelFab(pathname);
  const isMenuRoute = pathname.endsWith("/menu") || pathname.endsWith("/menu/");
  const [footerInView, setFooterInView] = useState(false);

  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!showForRoute) return;
    const footer = document.querySelector("footer.site-footer");
    if (!footer) return;
    const obs = new IntersectionObserver(
      ([entry]) => setFooterInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.05 },
    );
    obs.observe(footer);
    return () => {
      obs.disconnect();
      setFooterInView(false);
    };
  }, [pathname, showForRoute]);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<MoodWheelSlice | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [spinNonce, setSpinNonce] = useState(0);

  const spinTimerRef = useRef<number | null>(null);
  const addedTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const studs = useMemo(
    () =>
      Array.from({ length: STUD_COUNT }, (_, i) => {
        const angleRad = ((i * (360 / STUD_COUNT)) * Math.PI) / 180;
        const left = 50 + Math.sin(angleRad) * 48.2;
        const top = 50 - Math.cos(angleRad) * 48.2;
        return {
          key: i,
          left: `${left.toFixed(2)}%`,
          top: `${top.toFixed(2)}%`,
          delay: `${(i * 0.14).toFixed(2)}s`,
        };
      }),
    [],
  );

  const clearTimers = useCallback(() => {
    if (spinTimerRef.current !== null) {
      window.clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
      addedTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const launchConfetti = useCallback(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const originX = rect.width * (isAr ? 0.68 : 0.32);
    const originY = rect.height * 0.45;
    const pieces: ConfettiPiece[] = Array.from({ length: 68 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3.5 + Math.random() * 8.5;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.6,
        w: 5 + Math.random() * 7,
        h: 4 + Math.random() * 5,
        color:
          CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.24,
        alpha: 1,
        round: Math.random() > 0.65,
      };
    });

    const startTime = performance.now();
    const duration = 1850;

    const frame = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, rect.width, rect.height);
      const fadeFactor = Math.max(0, 1 - elapsed / duration);

      for (const p of pieces) {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.22;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.alpha = fadeFactor;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      if (elapsed < duration) {
        rafRef.current = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
        rafRef.current = null;
      }
    };

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = window.requestAnimationFrame(frame);
  }, [isAr]);

  const handleSpin = useCallback(() => {
    if (spinning) return;
    clearTimers();
    setJustAdded(false);

    const nextIdx = Math.floor(Math.random() * SLICE_COUNT);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nextAngle = computeLandingRotation(
      rotation,
      nextIdx,
      SLICE_COUNT,
      reduced ? 1 : 5,
    );

    setSpinning(true);
    setRotation(nextAngle);

    spinTimerRef.current = window.setTimeout(
      () => {
        setSpinning(false);
        setWinner(MOOD_WHEEL_SLICES[nextIdx]);
        setSpinNonce((n) => n + 1);
        launchConfetti();
        spinTimerRef.current = null;
      },
      reduced ? 80 : SPIN_MS,
    );
  }, [clearTimers, launchConfetti, rotation, spinning]);

  const handleAddWinner = useCallback(() => {
    if (!winner) return;
    for (const line of winner.lines) {
      addToBag({
        id: line.id,
        option: line.option,
        addons: line.addons ? [...line.addons] : [],
        qty: 1,
      });
    }
    setJustAdded(true);
    toast.success(`${copy.addedToast}: ${winner.title[locale]}`);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
      addedTimerRef.current = null;
    }, 1800);
  }, [addToBag, copy.addedToast, locale, winner]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        clearTimers();
        setSpinning(false);
      }
      setOpen(nextOpen);
    },
    [clearTimers],
  );

  if (!showForRoute) return null;

  const fabClasses = [
    "mw-fab",
    isMenuRoute && bagCount > 0 ? "mw-fab--lifted" : "",
    footerInView && !open ? "mw-fab--hidden" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className={fabClasses}
          aria-label={copy.fabAria}
          aria-hidden={footerInView && !open ? true : undefined}
          tabIndex={footerInView && !open ? -1 : undefined}
        >
          <span className="mw-fab__icon" aria-hidden="true">
            <MiniWheelIcon />
          </span>
          <span className="mw-fab__label">{copy.fabLabel}</span>
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="mw-overlay" />
        <Dialog.Content className="mw-dialog" aria-describedby="mw-desc">
          <canvas
            ref={canvasRef}
            className="mw-confetti"
            aria-hidden="true"
          />

          <Dialog.Close asChild>
            <button
              type="button"
              className="mw-close"
              aria-label={copy.closeAria}
            >
              <X size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </Dialog.Close>

          <div className="mw-header">
            <p className="mw-eyebrow">
              <Sparkles size={14} aria-hidden="true" />
              <span>{copy.eyebrow}</span>
            </p>
            <Dialog.Title className="mw-title">{copy.title}</Dialog.Title>
            <Dialog.Description id="mw-desc" className="mw-subtitle">
              {copy.subtitle}
            </Dialog.Description>
          </div>

          <div className="mw-grid">
            {/* 3D Spinning Wheel Stage */}
            <div className="mw-stage">
              <div className="mw-stage__glow" aria-hidden="true" />
              <div className="mw-wheel-tilt">
                <svg
                  className={
                    spinning ? "mw-pointer mw-pointer--ticking" : "mw-pointer"
                  }
                  viewBox="0 0 34 40"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="mw-pin-grad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#fff4bf" />
                      <stop offset="50%" stopColor="#ffc400" />
                      <stop offset="100%" stopColor="#9e6a00" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M17 38 L4 12 C2 6 8 2 17 2 C26 2 32 6 30 12 Z"
                    fill="url(#mw-pin-grad)"
                    stroke="#1b120c"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  <circle cx="17" cy="11" r="4" fill="#1b120c" />
                </svg>

                <div className="mw-bezel">
                  {studs.map((stud) => (
                    <span
                      key={stud.key}
                      className="mw-stud"
                      style={{
                        left: stud.left,
                        top: stud.top,
                        transform: "translate(-50%, -50%)",
                        animationDelay: stud.delay,
                      }}
                      aria-hidden="true"
                    />
                  ))}

                  <div
                    className="mw-rotor"
                    style={{ transform: `rotate(${rotation}deg)` }}
                  >
                    <svg
                      viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
                      role="img"
                      aria-label={copy.title}
                    >
                      <defs>
                        <radialGradient id="mw-sheen" cx="38%" cy="30%" r="72%">
                          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                          <stop offset="58%" stopColor="rgba(255,255,255,0)" />
                          <stop offset="100%" stopColor="rgba(0,0,0,0.22)" />
                        </radialGradient>
                      </defs>

                      {MOOD_WHEEL_SLICES.map((slice, idx) => {
                        const centerAngle = idx * SLICE_STEP + SLICE_STEP / 2;
                        const labelPos = polar(
                          WHEEL_CENTER,
                          WHEEL_CENTER,
                          112,
                          centerAngle,
                        );
                        return (
                          <g key={slice.id}>
                            <path
                              d={wedgePath(idx)}
                              fill={slice.bgColor}
                              stroke="rgba(255, 224, 140, 0.55)"
                              strokeWidth="1.8"
                            />
                            <text
                              x={labelPos.x.toFixed(1)}
                              y={labelPos.y.toFixed(1)}
                              fill={slice.textColor}
                              className="mw-wedge-text"
                              textAnchor="middle"
                              dominantBaseline="middle"
                              direction={isAr ? "rtl" : "ltr"}
                              transform={`rotate(${centerAngle - 90} ${labelPos.x.toFixed(1)} ${labelPos.y.toFixed(1)})`}
                            >
                              {slice.wedgeLabel[locale]}
                            </text>
                          </g>
                        );
                      })}

                      <circle
                        cx={WHEEL_CENTER}
                        cy={WHEEL_CENTER}
                        r={WHEEL_RADIUS}
                        fill="url(#mw-sheen)"
                        pointerEvents="none"
                      />
                    </svg>
                  </div>

                  <button
                    type="button"
                    className="mw-hub"
                    onClick={handleSpin}
                    disabled={spinning}
                    aria-label={spinning ? copy.spinning : copy.spinCta}
                  >
                    <span>{spinning ? "•••" : copy.hubLabel}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Result / Controls Panel */}
            <div
              key={winner ? `win-${spinNonce}` : "idle"}
              className={winner ? "mw-result mw-result--won" : "mw-result"}
              aria-live="polite"
            >
              {!winner ? (
                <>
                  <h3 className="mw-idle-title">{copy.idleTitle}</h3>
                  <ul className="mw-idle-list">
                    {copy.idlePoints.map((point) => (
                      <li key={point}>
                        <span className="mw-idle-dot" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="mw-btn mw-btn--primary"
                    onClick={handleSpin}
                    disabled={spinning}
                  >
                    <RotateCw size={18} aria-hidden="true" />
                    <span>{spinning ? copy.spinning : copy.spinCta}</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="mw-win-top">
                    <span className="mw-badge">
                      <Sparkles size={13} aria-hidden="true" />
                      <span>{copy.resultBadge}</span>
                    </span>
                    <span className="mw-badge mw-badge--mood">
                      {winner.moodTag[locale]}
                    </span>
                    {winner.isOfficialBundle && winner.savingsPiastres ? (
                      <span className="mw-badge mw-badge--save">
                        {copy.officialBundleTag}{" "}
                        {money(winner.savingsPiastres, locale)}
                      </span>
                    ) : (
                      <span className="mw-badge mw-badge--mood">
                        {copy.customPairingTag}
                      </span>
                    )}
                  </div>

                  <div className="mw-media">
                    <img
                      src={winner.image}
                      alt={winner.title[locale]}
                      className="mw-media__primary"
                    />
                    {winner.secondaryImage && (
                      <img
                        src={winner.secondaryImage}
                        alt=""
                        aria-hidden="true"
                        className="mw-media__secondary"
                      />
                    )}
                  </div>

                  <h3 className="mw-win-title">{winner.title[locale]}</h3>
                  <p className="mw-win-price">
                    {money(winner.totalPiastres, locale)}
                  </p>

                  <div className="mw-actions">
                    <button
                      type="button"
                      className={
                        justAdded
                          ? "mw-btn mw-btn--bag mw-btn--bag-done"
                          : "mw-btn mw-btn--bag"
                      }
                      onClick={handleAddWinner}
                      disabled={spinning}
                    >
                      {justAdded ? (
                        <Check size={18} aria-hidden="true" />
                      ) : (
                        <ShoppingBag size={18} aria-hidden="true" />
                      )}
                      <span>
                        {justAdded ? copy.addedToBag : copy.addToBag}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="mw-btn mw-btn--ghost"
                      onClick={handleSpin}
                      disabled={spinning}
                    >
                      <RotateCw size={17} aria-hidden="true" />
                      <span>{spinning ? copy.spinning : copy.spinAgain}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <p className="mw-demo-note">{copy.demoNote}</p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
