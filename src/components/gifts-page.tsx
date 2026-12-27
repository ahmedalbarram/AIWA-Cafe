"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ArrowUpRight,
  Download,
  Gift,
  RotateCw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { money, type Locale } from "@/data/catalog";
import {
  GIFT_AMOUNTS,
  GIFT_THEMES,
  giftsCopy,
  type GiftThemeId,
} from "@/data/gifts-copy";

const QR_SIZE = 21;

function fnv1a(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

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
        if (r === -1 || r === 7 || c === -1 || c === 7) m[rr][cc] = false;
        else {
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
      if (m[r][c] === null) m[r][c] = nextBit();
    }
  }
  return m.map((row) => row.map(Boolean));
}

export function GiftsPage({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const copy = giftsCopy[locale];
  const sceneRef = useRef<HTMLDivElement>(null);

  // Strictly transient React memory — zero persistence
  const [theme, setTheme] = useState<GiftThemeId>("night-spot");
  const [amount, setAmount] = useState<number>(25000);
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [message, setMessage] = useState("");
  const [flipped, setFlipped] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const demoCode = useMemo(() => {
    const h = fnv1a(`${theme}|${amount}|${recipient}|${sender}`);
    return `DEMO-GIFT-${String((h % 9000) + 1000)}`;
  }, [theme, amount, recipient, sender]);

  const matrix = useMemo(
    () => buildQrMatrix(`AIWA-GIFT-DEMO|${demoCode}|${amount}`),
    [demoCode, amount],
  );

  const activeTheme =
    GIFT_THEMES.find((t) => t.id === theme) ?? GIFT_THEMES[0];
  const displayRecipient = recipient.trim() || copy.frontDefaultRecipient;
  const displaySender = sender.trim() || copy.backDefaultSender;
  const displayMessage = message.trim() || copy.backDefaultMessage;
  const amountText = money(amount, locale);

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
    el.style.setProperty("--gf-rx", `${((0.5 - py) * 14).toFixed(2)}deg`);
    el.style.setProperty("--gf-ry", `${((px - 0.5) * 16).toFixed(2)}deg`);
    el.style.setProperty("--gf-gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gf-gy", `${(py * 100).toFixed(1)}%`);
  }

  function handleLeave() {
    const el = sceneRef.current;
    if (!el) return;
    el.style.setProperty("--gf-rx", "0deg");
    el.style.setProperty("--gf-ry", "0deg");
    el.style.setProperty("--gf-gx", "50%");
    el.style.setProperty("--gf-gy", "28%");
  }

  function fillSample() {
    setRecipient(copy.sampleRecipient);
    setSender(copy.sampleSender);
    setMessage(copy.sampleMessage);
    setAmount(50000);
  }

  async function handleDownloadPng() {
    if (downloading) return;
    setDownloading(true);
    try {
      const W = 960;
      const H = 560;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Satin collector's metal gradient
      const grad = ctx.createLinearGradient(0, 0, W, H);
      if (theme === "stanley-sunset") {
        grad.addColorStop(0, "#f7e094");
        grad.addColorStop(0.42, "#d89e2e");
        grad.addColorStop(1, "#7c4e16");
      } else if (theme === "night-spot") {
        grad.addColorStop(0, "#241d18");
        grad.addColorStop(0.46, "#0b0908");
        grad.addColorStop(1, "#20170f");
      } else {
        grad.addColorStop(0, "#502e1f");
        grad.addColorStop(0.5, "#1f110b");
        grad.addColorStop(1, "#623c27");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Ambient specular sheen
      const sheen = ctx.createRadialGradient(W * 0.72, H * 0.24, 18, W * 0.72, H * 0.24, 420);
      sheen.addColorStop(0, "rgba(255, 224, 130, 0.22)");
      sheen.addColorStop(1, "rgba(255, 224, 130, 0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, W, H);

      // Outer & inner etched hairline frames
      const frameColor =
        theme === "stanley-sunset"
          ? "rgba(28, 16, 8, 0.34)"
          : "rgba(255, 206, 72, 0.56)";
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(22, 22, W - 44, H - 44, 28);
      ctx.stroke();

      ctx.strokeStyle =
        theme === "stanley-sunset"
          ? "rgba(255, 248, 220, 0.45)"
          : "rgba(255, 220, 118, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(38, 38, W - 76, H - 96, 18);
      ctx.stroke();

      const fg = theme === "stanley-sunset" ? "#1c120b" : "#FFF5E4";
      const accent = theme === "stanley-sunset" ? "#1c120b" : "#F3C84B";
      const muted =
        theme === "stanley-sunset"
          ? "rgba(28, 18, 11, 0.74)"
          : "rgba(255, 245, 228, 0.72)";

      ctx.direction = ar ? "rtl" : "ltr";
      ctx.textAlign = ar ? "right" : "left";
      ctx.textBaseline = "middle";
      const edgeX = ar ? W - 68 : 68;

      // Brand header
      ctx.fillStyle = accent;
      ctx.font = "800 22px system-ui, sans-serif";
      ctx.fillText(`AIWA CAFÉ · ${activeTheme.label[locale]}`, edgeX, 86);

      // Brushed gold EMV chip
      const chipX = ar ? W - 68 - 64 : 68;
      const chipY = 124;
      const chipGrad = ctx.createLinearGradient(chipX, chipY, chipX + 64, chipY + 46);
      chipGrad.addColorStop(0, "#ffeaa0");
      chipGrad.addColorStop(0.5, "#e6b437");
      chipGrad.addColorStop(1, "#9a6b11");
      ctx.fillStyle = chipGrad;
      ctx.beginPath();
      ctx.roundRect(chipX, chipY, 64, 46, 9);
      ctx.fill();
      ctx.strokeStyle = "rgba(40, 24, 6, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(chipX + 21, chipY);
      ctx.lineTo(chipX + 21, chipY + 46);
      ctx.moveTo(chipX + 43, chipY);
      ctx.lineTo(chipX + 43, chipY + 46);
      ctx.moveTo(chipX, chipY + 23);
      ctx.lineTo(chipX + 64, chipY + 23);
      ctx.stroke();

      ctx.fillStyle = muted;
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText(
        ar ? "إهداء إلى" : "PRESENTED TO",
        edgeX,
        204,
      );

      ctx.fillStyle = fg;
      ctx.font = "800 44px system-ui, sans-serif";
      ctx.fillText(displayRecipient, edgeX, 248);

      // Wrapped personal message
      ctx.fillStyle = muted;
      ctx.font = "600 21px system-ui, sans-serif";
      const msgWords = displayMessage.split(/\s+/);
      let line = "";
      let my = 304;
      const maxWidth = 530;
      for (const word of msgWords) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          ctx.fillText(line, edgeX, my);
          line = word;
          my += 30;
          if (my > 366) break;
        } else {
          line = test;
        }
      }
      if (line && my <= 372) ctx.fillText(line, edgeX, my);

      // Amount & From
      ctx.fillStyle = accent;
      ctx.font = "800 50px system-ui, sans-serif";
      ctx.fillText(amountText, edgeX, 422);

      ctx.fillStyle = fg;
      ctx.font = "700 17px system-ui, sans-serif";
      ctx.fillText(`${copy.backFromLabel}: ${displaySender}`, edgeX, 466);

      // Framed QR box on opposite side
      const qrBox = 186;
      const qrX = ar ? 74 : W - 74 - qrBox;
      const qrY = 178;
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

      ctx.direction = "ltr";
      ctx.textAlign = "center";
      ctx.fillStyle = muted;
      ctx.font = "700 13px ui-monospace, monospace";
      ctx.fillText(demoCode, qrX + qrBox / 2, qrY + qrBox + 28);

      // Bottom watermark ribbon
      ctx.fillStyle = "rgba(11, 9, 8, 0.78)";
      ctx.fillRect(22, H - 56, W - 44, 34);
      ctx.direction = ar ? "rtl" : "ltr";
      ctx.fillStyle = "#F3C84B";
      ctx.font = "800 13px system-ui, sans-serif";
      ctx.fillText(copy.frontWatermark, W / 2, H - 39);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `aiwa-gift-${demoCode}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success(copy.downloadedToast);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="gf-page" dir={ar ? "rtl" : "ltr"}>
      <section className="gf-hero">
        <div className="section-inner gf-hero__inner">
          <span className="gf-eyebrow">
            <Gift size={14} aria-hidden />
            {copy.eyebrow}
          </span>
          <h1 className="gf-title">
            {copy.title} <em>{copy.titleEm}</em>
          </h1>
          <p className="gf-sub">{copy.subtitle}</p>
          <p className="gf-demo-pill">
            <ShieldAlert size={15} aria-hidden />
            <span>{copy.demoBadge}</span>
          </p>
        </div>
      </section>

      <section className="gf-studio" aria-label={copy.eyebrow}>
        <div className="section-inner gf-grid">
          {/* Collector's Velvet Showcase Plinth */}
          <div className="gf-stage-col">
            <div className="gf-stage-plinth">
              <div className="gf-stage-glow" aria-hidden />
              <div className="gf-stage-label">
                <span>
                  {ar ? "إصدار معدني · تصور عرض" : "COLLECTOR'S EDITION · CONCEPT"}
                </span>
                <span dir="ltr">EST. 2020</span>
              </div>

              <div
                ref={sceneRef}
                className="gf-scene"
                onPointerMove={handleMove}
                onPointerLeave={handleLeave}
              >
                <button
                  type="button"
                  className={`gf-btn${flipped ? " is-flipped" : ""}`}
                  aria-pressed={flipped}
                  aria-label={flipped ? copy.flipBackBtn : copy.flipBtn}
                  onClick={() => setFlipped((f) => !f)}
                >
                  <span className="gf-tilt">
                    <span className="gf-card">
                      {/* FRONT FACE */}
                      <span
                        className={`gf-face gf-face--front gf-theme--${theme}`}
                        dir={ar ? "rtl" : "ltr"}
                      >
                        <span className="gf-inner-frame" aria-hidden />
                        <span className="gf-brushed" aria-hidden />
                        <span className="gf-holo" aria-hidden />

                        <span className="gf-top">
                          <span className="gf-brand">
                            <span className="gf-seal">
                              <img
                                src="/branding/logo.png"
                                alt="AIWA Café"
                                width={42}
                                height={42}
                              />
                            </span>
                            <span>
                              <strong>AIWA CAFÉ</strong>
                              <small>{activeTheme.label[locale]}</small>
                            </span>
                          </span>
                          <span className="gf-amount">
                            <bdi>{amountText}</bdi>
                          </span>
                        </span>

                        <span className="gf-hardware" aria-hidden>
                          <span className="gf-chip">
                            <svg viewBox="0 0 46 34" fill="none">
                              <rect
                                x="1"
                                y="1"
                                width="44"
                                height="32"
                                rx="6"
                                fill="url(#giftEmvChip)"
                                stroke="rgba(48,28,6,0.52)"
                                strokeWidth="1.2"
                              />
                              <path
                                d="M16 1v32M30 1v32M1 12h15M30 12h15M1 22h15M30 22h15M16 17h14"
                                stroke="rgba(48,28,6,0.5)"
                                strokeWidth="1.1"
                              />
                              <defs>
                                <linearGradient id="giftEmvChip" x1="0" y1="0" x2="46" y2="34">
                                  <stop offset="0%" stopColor="#fff0b5" />
                                  <stop offset="50%" stopColor="#e2b034" />
                                  <stop offset="100%" stopColor="#946510" />
                                </linearGradient>
                              </defs>
                            </svg>
                          </span>
                          <svg
                            className="gf-nfc"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          >
                            <path d="M8.5 16.5a5 5 0 0 1 0-9" />
                            <path d="M12 19a8.5 8.5 0 0 1 0-14" />
                            <path d="M15.5 21.5a12 12 0 0 1 0-19" />
                          </svg>
                          <span className="gf-engraved" dir="ltr">
                            ALEXANDRIA · EST. 2020
                          </span>
                        </span>

                        <span className="gf-center">
                          <span className="gf-label">
                            {ar ? "إهداء إلى" : "PRESENTED TO"}
                          </span>
                          <strong className="gf-recipient">
                            {displayRecipient}
                          </strong>
                        </span>

                        <span className="gf-foot">
                          <span className="gf-serial" dir="ltr">
                            {demoCode}
                          </span>
                          <span className="gf-flip-pill">
                            <RotateCw size={12} aria-hidden />
                            <span>{copy.frontTapHint}</span>
                          </span>
                        </span>
                      </span>

                      {/* BACK FACE */}
                      <span
                        className={`gf-face gf-face--back gf-theme--${theme}`}
                        dir={ar ? "rtl" : "ltr"}
                      >
                        <span className="gf-inner-frame gf-inner-frame--back" aria-hidden />
                        <span className="gf-brushed" aria-hidden />
                        <span className="gf-holo gf-holo--back" aria-hidden />
                        <span className="gf-magstripe" aria-hidden />

                        <span className="gf-back-layout">
                          <span className="gf-back-copy">
                            <span className="gf-label">
                              {copy.backMessageLabel}
                            </span>
                            <p className="gf-msg">“{displayMessage}”</p>
                            <span className="gf-from">
                              <span>{copy.backFromLabel}:</span>{" "}
                              <strong>{displaySender}</strong>
                            </span>
                            <span className="gf-back-wm">
                              {copy.frontWatermark}
                            </span>
                          </span>

                          <span className="gf-qr-col">
                            <span className="gf-qr-box">
                              <svg
                                className="gf-qr"
                                viewBox={`0 0 ${QR_SIZE + 2} ${QR_SIZE + 2}`}
                                role="img"
                                aria-label={copy.qrLabel}
                              >
                                <rect
                                  width={QR_SIZE + 2}
                                  height={QR_SIZE + 2}
                                  fill="#FFFFFF"
                                />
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
                            </span>
                            <small className="gf-qr-cap">{copy.qrCaption}</small>
                          </span>
                        </span>
                      </span>
                    </span>
                  </span>
                </button>
              </div>

              <div className="gf-plinth-shadow" aria-hidden />

              <div className="gf-stage-actions">
                <button
                  type="button"
                  className="pill yellow gf-dl-btn"
                  onClick={handleDownloadPng}
                  disabled={downloading}
                >
                  <Download size={17} aria-hidden />
                  <span>{downloading ? copy.downloading : copy.downloadBtn}</span>
                </button>
                <button
                  type="button"
                  className="pill gf-flip-action"
                  onClick={() => setFlipped((f) => !f)}
                >
                  <RotateCw size={16} aria-hidden />
                  <span>{flipped ? copy.flipBackBtn : copy.flipBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Form Controls */}
          <div className="gf-form-col">
            <div className="gf-panel">
              <div className="gf-panel__head">
                <h2>{copy.stepTheme}</h2>
                <button
                  type="button"
                  className="gf-sample-btn"
                  onClick={fillSample}
                >
                  <Sparkles size={14} aria-hidden />
                  <span>{copy.sampleBtn}</span>
                </button>
              </div>
              <div className="gf-theme-grid">
                {GIFT_THEMES.map((t) => {
                  const active = theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={`gf-theme-btn${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setTheme(t.id)}
                    >
                      <span
                        className="gf-theme-swatch"
                        style={{ background: t.swatch }}
                        aria-hidden
                      />
                      <span>
                        <strong>{t.label[locale]}</strong>
                        <small>{t.tag[locale]}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="gf-panel">
              <h2>{copy.stepAmount}</h2>
              <div className="gf-amount-grid">
                {GIFT_AMOUNTS.map((val) => {
                  const active = amount === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      className={`gf-amt-btn${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setAmount(val)}
                    >
                      <bdi>{money(val, locale)}</bdi>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="gf-panel">
              <h2>{copy.stepDetails}</h2>
              <div className="gf-fields">
                <label className="gf-field">
                  <span>{copy.recipientLabel}</span>
                  <input
                    type="text"
                    maxLength={32}
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder={copy.recipientPlaceholder}
                  />
                </label>
                <label className="gf-field">
                  <span>{copy.senderLabel}</span>
                  <input
                    type="text"
                    maxLength={32}
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder={copy.senderPlaceholder}
                  />
                </label>
                <label className="gf-field">
                  <span>{copy.messageLabel}</span>
                  <textarea
                    rows={3}
                    maxLength={110}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={copy.messagePlaceholder}
                  />
                </label>
              </div>
              <p className="gf-privacy">{copy.privacyNote}</p>
              <Link className="gf-exp-link" href={`/${locale}/experience`}>
                <span>{copy.exploreExp}</span>
                <ArrowUpRight size={15} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
