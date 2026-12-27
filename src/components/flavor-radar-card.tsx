"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeftRight, Sparkles, X } from "lucide-react";
import { money, type Locale } from "@/data/catalog";
import type { ProductRecord } from "@/data/commerce-copy";
import {
  getCompareCandidates,
  getFlavorProfile,
  type FlavorProfile,
} from "@/lib/flavor-profile";

interface FlavorRadarCardProps {
  locale: Locale;
  product: ProductRecord;
  option?: string;
  hasShot?: boolean;
  hasFlavor?: boolean;
}

const AXES: readonly {
  key: keyof FlavorProfile;
  label: Record<Locale, string>;
  dx: number;
  dy: number;
}[] = [
  { key: "roast", label: { en: "Roast", ar: "التحميص" }, dx: 0, dy: -1 },
  { key: "sweetness", label: { en: "Sweet", ar: "الحلاوة" }, dx: 1, dy: 0 },
  { key: "chill", label: { en: "Chill", ar: "البرودة" }, dx: 0, dy: 1 },
  { key: "richness", label: { en: "Rich", ar: "القوام" }, dx: -1, dy: 0 },
];

const CX = 110;
const CY = 110;
const R = 68;

function polyPoints(profile: FlavorProfile): string {
  return AXES.map(({ key, dx, dy }) => {
    const frac = Math.max(0.1, profile[key] / 100);
    return `${(CX + dx * R * frac).toFixed(1)},${(CY + dy * R * frac).toFixed(1)}`;
  }).join(" ");
}

function ringPoints(scale: number): string {
  return AXES.map(
    ({ dx, dy }) =>
      `${(CX + dx * R * scale).toFixed(1)},${(CY + dy * R * scale).toFixed(1)}`,
  ).join(" ");
}

export function FlavorRadarCard({
  locale,
  product,
  option,
  hasShot,
  hasFlavor,
}: FlavorRadarCardProps) {
  const ar = locale === "ar";
  const cardRef = useRef<HTMLDivElement>(null);
  const [compareId, setCompareId] = useState<string>("");

  const profile = useMemo(
    () => getFlavorProfile(product, { option, hasShot, hasFlavor }),
    [product, option, hasShot, hasFlavor],
  );

  const candidates = useMemo(() => getCompareCandidates(product), [product]);
  const quickPeers = useMemo(() => candidates.slice(0, 3), [candidates]);
  const compareProduct = useMemo(
    () => candidates.find((c) => c.id === compareId) ?? null,
    [candidates, compareId],
  );
  const compareProfile = useMemo(
    () =>
      compareProduct
        ? getFlavorProfile(compareProduct, {
            option: compareProduct.id === "aiwa-012" ? "cold" : "",
          })
        : null,
    [compareProduct],
  );

  function handleMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    el.style.setProperty("--fr-rx", `${((0.5 - py) * 6).toFixed(2)}deg`);
    el.style.setProperty("--fr-ry", `${((px - 0.5) * 8).toFixed(2)}deg`);
    el.style.setProperty("--fr-gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--fr-gy", `${(py * 100).toFixed(1)}%`);
  }

  function handleLeave() {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--fr-rx", "0deg");
    el.style.setProperty("--fr-ry", "0deg");
    el.style.setProperty("--fr-gx", "50%");
    el.style.setProperty("--fr-gy", "25%");
  }

  const primaryPoints = polyPoints(profile);
  const comparePoints = compareProfile ? polyPoints(compareProfile) : "";

  return (
    <div className="fr-scene">
      <div
        ref={cardRef}
        className="fr-card"
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        <span className="fr-sheen" aria-hidden />

        {/* Row 1: Title + Clear pill */}
        <div className="fr-top">
          <div className="fr-heading">
            <span className="fr-heading-ico" aria-hidden>
              <Sparkles size={14} />
            </span>
            <strong>{ar ? "رادار الطعم والمقارنة" : "Flavor Radar & Compare"}</strong>
          </div>

          {compareId && (
            <button
              type="button"
              className="fr-clear-pill"
              aria-label={ar ? "إلغاء المقارنة" : "Clear comparison"}
              onClick={() => setCompareId("")}
            >
              <X size={13} aria-hidden />
              <span>{ar ? "إلغاء المقارنة" : "Clear"}</span>
            </button>
          )}
        </div>

        {/* Row 2: Full-width spacious Compare selector + 3 quick-compare chips */}
        <div className="fr-compare-panel">
          <label className="fr-compare-bar">
            <ArrowLeftRight size={15} className="fr-compare-ico" aria-hidden />
            <select
              className="fr-compare-select"
              aria-label={ar ? "قارن مع منتج آخر" : "Compare with another item"}
              value={compareId}
              onChange={(e) => setCompareId(e.target.value)}
            >
              <option value="">
                {ar ? "اختار منتج للمقارنة…" : "Compare with another item…"}
              </option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name[locale]} — {money(c.price, locale)}
                </option>
              ))}
            </select>
          </label>

          <div className="fr-quick-chips" role="group" aria-label={ar ? "مقارنة سريعة" : "Quick compare"}>
            {quickPeers.map((peer) => {
              const active = compareId === peer.id;
              return (
                <button
                  key={peer.id}
                  type="button"
                  className={`fr-quick-chip${active ? " is-active" : ""}`}
                  aria-pressed={active}
                  onClick={() => setCompareId(active ? "" : peer.id)}
                >
                  {peer.name[locale]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 3: Radar + Live Bars */}
        <div className="fr-body">
          <div className="fr-stage">
            <svg
              className="fr-svg"
              viewBox="-16 0 252 220"
              role="img"
              aria-label={
                ar
                  ? `رادار طعم تقريبي لـ ${product.name.ar}`
                  : `Illustrative flavor radar for ${product.name.en}`
              }
            >
              <circle
                className="fr-scan-ring"
                cx={CX}
                cy={CY}
                r={R + 10}
                fill="none"
                stroke="rgba(130, 82, 22, 0.24)"
                strokeWidth="1"
                strokeDasharray="6 8"
              />

              {[0.25, 0.5, 0.75, 1].map((s) => (
                <polygon
                  key={s}
                  points={ringPoints(s)}
                  fill={s === 1 ? "rgba(255, 250, 240, 0.45)" : "none"}
                  stroke="rgba(75, 46, 35, 0.2)"
                  strokeWidth={s === 1 ? "1.3" : "0.85"}
                />
              ))}

              <line
                x1={CX}
                y1={CY - R}
                x2={CX}
                y2={CY + R}
                stroke="rgba(75, 46, 35, 0.2)"
                strokeWidth="1"
              />
              <line
                x1={CX - R}
                y1={CY}
                x2={CX + R}
                y2={CY}
                stroke="rgba(75, 46, 35, 0.2)"
                strokeWidth="1"
              />

              {compareProfile && (
                <polygon
                  className="fr-poly fr-poly--compare"
                  points={comparePoints}
                />
              )}

              <polygon
                className="fr-poly fr-poly--primary"
                points={primaryPoints}
              />

              {AXES.map(({ key, dx, dy }) => {
                const frac = Math.max(0.1, profile[key] / 100);
                return (
                  <circle
                    key={key}
                    className="fr-dot"
                    cx={CX + dx * R * frac}
                    cy={CY + dy * R * frac}
                    r="4.2"
                  />
                );
              })}

              {AXES.map(({ key, label, dx, dy }) => {
                const lx = CX + dx * (R + 25);
                const ly = CY + dy * (R + 21) + (dy === 0 ? 4 : dy > 0 ? 4 : 0);
                return (
                  <text
                    key={key}
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    className="fr-axis-label"
                  >
                    {label[locale]}
                  </text>
                );
              })}
            </svg>
          </div>

          <div className="fr-bars">
            {AXES.map(({ key, label }) => {
              const val = profile[key];
              const cmpVal = compareProfile ? compareProfile[key] : null;
              return (
                <div key={key} className="fr-bar-item">
                  <div className="fr-bar-meta">
                    <span className="fr-bar-name">{label[locale]}</span>
                    <span className="fr-bar-vals" dir="ltr">
                      <strong>{val}</strong>
                      {cmpVal !== null && (
                        <>
                          <span className="fr-vs">/</span>
                          <em className="fr-cmp-num">{cmpVal}</em>
                        </>
                      )}
                    </span>
                  </div>
                  <div className="fr-track">
                    <div
                      className={`fr-fill fr-fill--${key}`}
                      style={{ width: `${val}%` }}
                    />
                  </div>
                  {cmpVal !== null && (
                    <div className="fr-track fr-track--cmp">
                      <div
                        className="fr-fill fr-fill--compare"
                        style={{ width: `${cmpVal}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Row 4: Clean side-by-side comparison legend */}
        {compareProduct && (
          <div className="fr-legend">
            <span className="fr-legend-pill">
              <i className="fr-swatch fr-swatch--primary" />
              <strong>{product.name[locale]}</strong>
              <bdi>{money(product.price, locale)}</bdi>
            </span>
            <span className="fr-legend-pill fr-legend-pill--compare">
              <i className="fr-swatch fr-swatch--compare" />
              <strong>{compareProduct.name[locale]}</strong>
              <bdi>{money(compareProduct.price, locale)}</bdi>
            </span>
          </div>
        )}

        <p className="fr-note">
          {ar
            ? "مؤشر طعم تقريبي للعرض فقط — مش مواصفة غذائية أو وصفة رسمية."
            : "Illustrative flavor indicator for demo preview only — not official nutrition specs."}
        </p>
      </div>
    </div>
  );
}
