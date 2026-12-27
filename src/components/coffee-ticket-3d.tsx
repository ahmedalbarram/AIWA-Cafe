"use client";

import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Download, ShieldAlert, Ticket } from "lucide-react";
import type { Locale } from "@/data/catalog";

interface CoffeeTicket3DProps {
  locale: Locale;
  reference: string;
  branchName: string;
  branchPlusCode: string;
  pickupLabel: string;
  itemCount: number;
  totalText: string;
  guestName: string;
  copy: {
    headerTag: string;
    tiltHint: string;
    branchLabel: string;
    pickupLabel: string;
    itemsLabel: string;
    totalLabel: string;
    guestLabel: string;
    qrLabel: string;
    qrCaption: string;
    watermark: string;
    downloadCta: string;
    downloading: string;
    downloadedToast: string;
  };
}

const QR_SIZE = 21;

function fnv1a(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Deterministic pure-JS 21x21 QR-style matrix generated strictly locally
 * (zero external API calls, zero extra packages). Includes authentic corner
 * finder patterns, quiet separators, timing patterns, and seeded data modules.
 */
function buildQrMatrix(seed: string): boolean[][] {
  const m: (boolean | null)[][] = Array.from({ length: QR_SIZE }, () =>
    Array.from({ length: QR_SIZE }, () => null),
  );

  const placeFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= QR_SIZE || cc < 0 || cc >= QR_SIZE) continue;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          m[rr][cc] = false;
        } else {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          m[rr][cc] = border || center;
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, QR_SIZE - 7);
  placeFinder(QR_SIZE - 7, 0);

  for (let i = 8; i < QR_SIZE - 8; i++) {
    m[6][i] = i % 2 === 0;
    m[i][6] = i % 2 === 0;
  }

  let state = fnv1a(seed) || 0x9e3779b9;
  const nextBit = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return (state & 1) === 1;
  };

  for (let r = 0; r < QR_SIZE; r++) {
    for (let c = 0; c < QR_SIZE; c++) {
      if (m[r][c] === null) {
        m[r][c] = nextBit();
      }
    }
  }

  return m.map((row) => row.map((cell) => Boolean(cell)));
}

export function CoffeeTicket3D({
  locale,
  reference,
  branchName,
  branchPlusCode,
  pickupLabel,
  itemCount,
  totalText,
  guestName,
  copy,
}: CoffeeTicket3DProps) {
  const ar = locale === "ar";
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const matrix = useMemo(
    () => buildQrMatrix(`AIWA-DEMO|${reference}|${branchPlusCode}|${totalText}`),
    [reference, branchPlusCode, totalText],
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
    el.style.setProperty("--tk-rx", `${((0.5 - py) * 12).toFixed(2)}deg`);
    el.style.setProperty("--tk-ry", `${((px - 0.5) * 14).toFixed(2)}deg`);
    el.style.setProperty("--tk-gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--tk-gy", `${(py * 100).toFixed(1)}%`);
  }

  function handleLeave() {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--tk-rx", "0deg");
    el.style.setProperty("--tk-ry", "0deg");
    el.style.setProperty("--tk-gx", "50%");
    el.style.setProperty("--tk-gy", "30%");
  }

  async function handleDownloadPng() {
    if (downloading) return;
    setDownloading(true);
    try {
      const W = 960;
      const H = 520;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Outer background
      ctx.fillStyle = "#16110e";
      ctx.fillRect(0, 0, W, H);

      // Subtle warm glow
      const glow = ctx.createRadialGradient(220, 120, 20, 220, 120, 480);
      glow.addColorStop(0, "rgba(255, 196, 0, 0.24)");
      glow.addColorStop(1, "rgba(255, 196, 0, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Golden border frame
      ctx.strokeStyle = "rgba(255, 196, 0, 0.65)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(18, 18, W - 36, H - 36, 26);
      ctx.stroke();

      // Header band
      ctx.fillStyle = "#FFC400";
      ctx.beginPath();
      ctx.roundRect(18, 18, W - 36, 74, [26, 26, 0, 0]);
      ctx.fill();

      ctx.direction = ar ? "rtl" : "ltr";
      ctx.fillStyle = "#14100d";
      ctx.font = "800 22px system-ui, sans-serif";
      ctx.textBaseline = "middle";
      ctx.textAlign = ar ? "right" : "left";
      ctx.fillText(copy.headerTag, ar ? W - 46 : 46, 55);

      ctx.textAlign = ar ? "left" : "right";
      ctx.font = "700 18px ui-monospace, monospace";
      ctx.fillText(reference, ar ? 46 : W - 46, 55);

      // Perforation divider between main & QR stub
      const divX = 640;
      ctx.save();
      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = "rgba(255, 196, 0, 0.4)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(divX, 110);
      ctx.lineTo(divX, H - 78);
      ctx.stroke();
      ctx.restore();

      // Main details (always left side for balanced layout in exported pass)
      ctx.direction = "ltr";
      ctx.textAlign = "left";
      ctx.fillStyle = "#d4b25c";
      ctx.font = "700 15px system-ui, sans-serif";
      ctx.fillText("REFERENCE", 52, 134);

      ctx.fillStyle = "#FFC400";
      ctx.font = "800 38px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(reference, 52, 178);

      ctx.direction = ar ? "rtl" : "ltr";
      ctx.textAlign = ar ? "right" : "left";
      const infoX = ar ? divX - 36 : 52;

      const drawField = (label: string, val: string, y: number) => {
        ctx.fillStyle = "#b7aa9b";
        ctx.font = "700 14px system-ui, sans-serif";
        ctx.fillText(label, infoX, y);
        ctx.fillStyle = "#FFF5E4";
        ctx.font = "700 22px system-ui, sans-serif";
        ctx.fillText(val, infoX, y + 30);
      };

      drawField(copy.branchLabel, `${branchName} (${branchPlusCode})`, 236);
      drawField(copy.pickupLabel, pickupLabel, 310);
      drawField(`${copy.guestLabel} · ${itemCount}`, `${guestName} · ${totalText}`, 384);

      // QR quiet zone box
      const qrBox = 216;
      const qrX = 702;
      const qrY = 148;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(qrX, qrY, qrBox, qrBox, 16);
      ctx.fill();

      const cell = Math.floor((qrBox - 24) / QR_SIZE);
      const offset = Math.floor((qrBox - cell * QR_SIZE) / 2);
      ctx.fillStyle = "#14100d";
      for (let r = 0; r < QR_SIZE; r++) {
        for (let c = 0; c < QR_SIZE; c++) {
          if (matrix[r][c]) {
            ctx.fillRect(qrX + offset + c * cell, qrY + offset + r * cell, cell, cell);
          }
        }
      }

      ctx.direction = ar ? "rtl" : "ltr";
      ctx.textAlign = "center";
      ctx.fillStyle = "#d6c8b6";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText(copy.qrCaption, qrX + qrBox / 2, qrY + qrBox + 28);

      // Bottom watermark ribbon
      ctx.fillStyle = "rgba(255, 196, 0, 0.14)";
      ctx.fillRect(18, H - 64, W - 36, 46);
      ctx.fillStyle = "#ffe388";
      ctx.font = "800 16px system-ui, sans-serif";
      ctx.fillText(copy.watermark, W / 2, H - 40);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `aiwa-ticket-${reference}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success(copy.downloadedToast);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="tk-wrap">
      <div className="tk-scene">
        <div
          ref={cardRef}
          className="tk-card"
          onPointerMove={handleMove}
          onPointerLeave={handleLeave}
        >
          <span className="tk-sheen" aria-hidden />
          <span className="tk-notch tk-notch--top" aria-hidden />
          <span className="tk-notch tk-notch--bottom" aria-hidden />

          <div className="tk-topband">
            <span className="tk-brand">
              <img src="/branding/logo.png" alt="AIWA Café" width={34} height={34} />
              <strong>{copy.headerTag}</strong>
            </span>
            <span className="tk-hint">
              <Ticket size={14} aria-hidden />
              <span>{copy.tiltHint}</span>
            </span>
          </div>

          <div className="tk-body">
            <div className="tk-main">
              <div className="tk-ref">
                <span>{ar ? "مرجع الطلب" : "ORDER REFERENCE"}</span>
                <strong dir="ltr">{reference}</strong>
              </div>

              <div className="tk-grid">
                <div>
                  <span>{copy.branchLabel}</span>
                  <strong>{branchName}</strong>
                  <small dir="ltr">{branchPlusCode}</small>
                </div>
                <div>
                  <span>{copy.pickupLabel}</span>
                  <strong>{pickupLabel}</strong>
                </div>
                <div>
                  <span>{copy.guestLabel}</span>
                  <strong>{guestName}</strong>
                </div>
                <div>
                  <span>{copy.totalLabel}</span>
                  <strong className="tk-total">
                    <bdi>{totalText}</bdi>
                  </strong>
                  <small>
                    {ar
                      ? `${itemCount} ${itemCount === 1 ? "صنف" : "أصناف"}`
                      : `${itemCount} ${itemCount === 1 ? "item" : "items"}`}
                  </small>
                </div>
              </div>
            </div>

            <div className="tk-stub">
              <div className="tk-qr-box">
                <svg
                  className="tk-qr"
                  viewBox={`0 0 ${QR_SIZE + 2} ${QR_SIZE + 2}`}
                  role="img"
                  aria-label={copy.qrLabel}
                >
                  <rect width={QR_SIZE + 2} height={QR_SIZE + 2} fill="#FFFFFF" />
                  {matrix.map((row, r) =>
                    row.map((on, c) =>
                      on ? (
                        <rect
                          key={`${r}-${c}`}
                          x={c + 1}
                          y={r + 1}
                          width={1}
                          height={1}
                          fill="#14100d"
                        />
                      ) : null,
                    ),
                  )}
                </svg>
              </div>
              <span className="tk-qr-cap">{copy.qrCaption}</span>
            </div>
          </div>

          <div className="tk-watermark">
            <ShieldAlert size={14} aria-hidden />
            <span>{copy.watermark}</span>
          </div>
        </div>
      </div>

      <div className="tk-actions">
        <button
          type="button"
          className="pill yellow tk-download-btn"
          onClick={handleDownloadPng}
          disabled={downloading}
        >
          <Download size={17} aria-hidden />
          <span>{downloading ? copy.downloading : copy.downloadCta}</span>
        </button>
      </div>
    </div>
  );
}
