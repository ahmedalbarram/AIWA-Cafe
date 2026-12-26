"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Clapperboard, Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { Locale } from "@/data/catalog";
import { siteCopy } from "@/data/site-copy";

export function HomeReelsSection({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].reels;
  const [activeId, setActiveId] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  useEffect(() => {
    for (const item of copy.items) {
      const video = videoRefs.current[item.id];
      if (!video) continue;
      video.muted = muted;
      if (item.id === activeId) {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            // Browser blocked autoplay (e.g. unmuted without gesture)
          });
        }
      } else {
        video.pause();
      }
    }
  }, [activeId, muted, copy.items]);

  function handlePointerEnter(e: PointerEvent<HTMLElement>, id: string) {
    if (e.pointerType !== "mouse") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setActiveId(id);
  }

  function handlePointerMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const rx = (0.5 - py) * 12;
    const ry = (px - 0.5) * 14;
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--lift", "1");
  }

  function handlePointerLeave(e: PointerEvent<HTMLElement>) {
    const el = e.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--lift", "0");
  }

  function handleToggle(id: string) {
    setActiveId((prev) => (prev === id ? null : id));
  }

  return (
    <section
      id="inside-aiwa"
      className="reels-section"
      aria-labelledby="reels-heading"
    >
      <div className="section-inner">
        <div className="section-head reels-head">
          <div>
            <span className="section-eyebrow reels-eyebrow">
              {copy.eyebrow}
            </span>
            <h2 id="reels-heading" className="section-heading reels-heading">
              {copy.title}
            </h2>
            <p className="section-subtitle reels-subtitle">{copy.subtitle}</p>
          </div>
          <span className="reels-hint">
            <Clapperboard size={16} aria-hidden />
            {copy.hoverHint}
          </span>
        </div>

        <div className={`reels-grid${activeId ? " has-active" : ""}`}>
          {copy.items.map((reel, idx) => {
            const playing = activeId === reel.id;
            return (
              <article
                key={reel.id}
                className={`reel-card${playing ? " is-playing" : ""}`}
                data-reel-id={reel.id}
                style={{ ["--reel-idx" as string]: idx }}
                onPointerEnter={(e) => handlePointerEnter(e, reel.id)}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
              >
                <div className="reel-card__rim" aria-hidden />
                <div className="reel-card__sheen" aria-hidden />

                <video
                  ref={(el) => {
                    videoRefs.current[reel.id] = el;
                  }}
                  className="reel-card__video"
                  src={reel.src}
                  poster={reel.poster}
                  preload="none"
                  playsInline
                  loop
                  muted={muted}
                />

                <div className="reel-card__shade" aria-hidden />

                <button
                  type="button"
                  className="reel-card__trigger"
                  aria-label={`${playing ? copy.pauseLabel : copy.playLabel}: ${reel.title}`}
                  aria-pressed={playing}
                  onClick={() => handleToggle(reel.id)}
                >
                  <span className="reel-card__center-icon" aria-hidden>
                    {playing ? <Pause size={22} /> : <Play size={22} />}
                  </span>
                </button>

                <div className="reel-card__top">
                  <span className="reel-card__tag">{reel.tag}</span>
                  {playing ? (
                    <span className="reel-eq" aria-hidden>
                      <span />
                      <span />
                      <span />
                    </span>
                  ) : (
                    <span className="reel-card__num">0{idx + 1}</span>
                  )}
                </div>

                {playing && (
                  <button
                    type="button"
                    className="reel-card__mute"
                    aria-label={muted ? copy.unmuteLabel : copy.muteLabel}
                    aria-pressed={!muted}
                    onClick={(e) => {
                      e.stopPropagation();
                      setMuted((prev) => !prev);
                    }}
                  >
                    {muted ? (
                      <VolumeX size={16} aria-hidden />
                    ) : (
                      <Volume2 size={16} aria-hidden />
                    )}
                  </button>
                )}

                <div className="reel-card__caption">
                  <h3>{reel.title}</h3>
                </div>
              </article>
            );
          })}
        </div>

        <p className="reels-note">{copy.note}</p>
      </div>
    </section>
  );
}
