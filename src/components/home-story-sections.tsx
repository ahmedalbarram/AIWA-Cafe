"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  CalendarClock,
  Check,
  Clock,
  Coffee,
  Laptop,
  MapPin,
  Play,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import type { Locale } from "@/data/catalog";
import { siteCopy } from "@/data/site-copy";
import { useDemoOrder } from "@/stores/demo-order";
import { HomeReelsSection } from "./home-reels-section";
import { HomeLookbookSection } from "./home-lookbook-section";

gsap.registerPlugin(ScrollTrigger);

const STORY_TARGETS = [2020, 2, 64];

export function HomeStorySections({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale];
  const rootRef = useRef<HTMLDivElement>(null);
  const { preferredBranch, setPreferredBranch } = useDemoOrder();
  const [showStanleyVideo, setShowStanleyVideo] = useState(false);
  const url = (r: string) => (r ? `/${locale}/${r}` : `/${locale}`);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // Counter-parallax on the two Story 3D visual cards
      const coffeeCard = root.querySelector<HTMLElement>(".story-card--coffee");
      const cookieCard = root.querySelector<HTMLElement>(".story-card--cookie");
      if (coffeeCard) {
        gsap.fromTo(
          coffeeCard,
          { "--st-y": "20px" },
          {
            "--st-y": "-20px",
            ease: "none",
            scrollTrigger: {
              trigger: coffeeCard,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          },
        );
      }
      if (cookieCard) {
        gsap.fromTo(
          cookieCard,
          { "--st-y": "-18px" },
          {
            "--st-y": "22px",
            ease: "none",
            scrollTrigger: {
              trigger: cookieCard,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      // Smooth count-up on Story stats once visible
      const statNums = gsap.utils.toArray<HTMLElement>(".story-stat dd", root);
      const statsWrap = root.querySelector<HTMLElement>(".story-stats");
      if (statsWrap && statNums.length) {
        ScrollTrigger.create({
          trigger: statsWrap,
          start: "top 85%",
          once: true,
          onEnter: () => {
            statNums.forEach((el, idx) => {
              const target = STORY_TARGETS[idx];
              const finalText = el.dataset.display ?? el.textContent ?? "";
              if (!target) return;
              const obj = { val: target > 100 ? target - 60 : 0 };
              gsap.to(obj, {
                val: target,
                duration: 1.05,
                delay: idx * 0.12,
                ease: "power2.out",
                onUpdate: () => {
                  const rounded = Math.round(obj.val);
                  el.textContent =
                    locale === "ar"
                      ? rounded.toLocaleString("ar-EG", { useGrouping: false })
                      : String(rounded);
                },
                onComplete: () => {
                  el.textContent = finalText;
                },
              });
            });
          },
        });
      }
    }, root);

    return () => ctx.revert();
  }, [locale]);

  function handleCardMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - py) * 11).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * 12).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--lift", "1");
  }

  function handleCardLeave(e: PointerEvent<HTMLElement>) {
    const el = e.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--lift", "0");
  }

  const experienceIcon = (id: "focus" | "pickup" | "workshop") => {
    if (id === "focus") return <Laptop size={20} aria-hidden />;
    if (id === "pickup") return <Coffee size={20} aria-hidden />;
    return <CalendarClock size={20} aria-hidden />;
  };

  return (
    <div ref={rootRef} className="home-complete">
      {/* Section 6: Coffee & Cookies Story (3D Photo + Blender Props) */}
      <section className="story-section" aria-labelledby="story-heading">
        <div className="section-inner story-grid">
          <div className="story-copy">
            <span className="section-eyebrow story-eyebrow">
              {copy.story.eyebrow}
            </span>
            <h2 id="story-heading" className="section-heading">
              {copy.story.title}
            </h2>
            <p className="story-lead">{copy.story.lead}</p>
            <p className="story-body">{copy.story.body}</p>

            <dl className="story-stats">
              {copy.story.stats.map((stat) => (
                <div key={stat.label} className="story-stat">
                  <dt>{stat.label}</dt>
                  <dd data-display={stat.value}>{stat.value}</dd>
                </div>
              ))}
            </dl>

            <Link className="pill yellow section-cta" href={url("about")}>
              <span>{copy.story.cta}</span>
              <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>

          <div className="story-visuals">
            <div className="story-emblem" aria-hidden>
              <span className="story-emblem__ring" />
              <span className="story-emblem__core">2020</span>
            </div>

            <figure
              className="story-card story-card--coffee"
              onPointerMove={handleCardMove}
              onPointerLeave={handleCardLeave}
            >
              <span className="story-card__rim" aria-hidden />
              <span className="story-card__sheen" aria-hidden />
              <div className="story-card__stage">
                <img
                  className="story-card__backdrop"
                  src="/gallery/latte-story.webp"
                  alt={copy.story.coffeePhotoAlt}
                  width={480}
                  height={600}
                  loading="lazy"
                  draggable={false}
                />
                <span className="story-card__vignette" aria-hidden />
                <span className="story-orbit" aria-hidden />
                <img
                  className="story-card__prop"
                  src="/showcase/story-espresso.webp"
                  alt=""
                  width={420}
                  height={420}
                  loading="lazy"
                  draggable={false}
                />
                <span className="story-card__tag">{copy.story.coffeeTag}</span>
              </div>
              <figcaption>{copy.story.coffeeCaption}</figcaption>
            </figure>

            <figure
              className="story-card story-card--cookie"
              onPointerMove={handleCardMove}
              onPointerLeave={handleCardLeave}
            >
              <span className="story-card__rim" aria-hidden />
              <span className="story-card__sheen" aria-hidden />
              <div className="story-card__stage">
                <img
                  className="story-card__backdrop"
                  src="/gallery/cookies-latte.webp"
                  alt={copy.story.cookiePhotoAlt}
                  width={480}
                  height={600}
                  loading="lazy"
                  draggable={false}
                />
                <span className="story-card__vignette" aria-hidden />
                <span className="story-orbit story-orbit--rev" aria-hidden />
                <img
                  className="story-card__prop story-card__prop--alt"
                  src="/showcase/story-cookie-break.webp"
                  alt=""
                  width={420}
                  height={420}
                  loading="lazy"
                  draggable={false}
                />
                <span className="story-card__tag">{copy.story.cookieTag}</span>
              </div>
              <figcaption>{copy.story.cookieCaption}</figcaption>
            </figure>

            <p className="story-visual-note">{copy.story.visualNote}</p>
          </div>
        </div>
      </section>

      {/* Section 7: More Than Coffee (Photography + Floating 3D Badges) */}
      <section className="more-section" aria-labelledby="more-heading">
        <div className="section-inner">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">{copy.more.eyebrow}</span>
              <h2 id="more-heading" className="section-heading">
                {copy.more.title}
              </h2>
              <p className="section-subtitle">{copy.more.subtitle}</p>
            </div>
            <Link className="section-link" href={url("experience")}>
              <span>{copy.more.cta}</span>
              <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>

          <div className="more-grid">
            {copy.more.items.map((item, idx) => (
              <article
                key={item.id}
                className={`more-card${item.badge ? " more-card--past" : ""}`}
                style={{ ["--more-delay" as string]: `${idx * -0.9}s` }}
                onPointerMove={handleCardMove}
                onPointerLeave={handleCardLeave}
              >
                <span className="more-card__rim" aria-hidden />
                <span className="more-card__sheen" aria-hidden />
                <span className="more-card__float-3d" aria-hidden>
                  <span className="more-card__float-shadow" />
                  <img
                    src={item.floatSrc}
                    alt=""
                    width={92}
                    height={92}
                    loading="lazy"
                    draggable={false}
                  />
                </span>

                <div className="more-card__media">
                  <img
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    width={640}
                    height={400}
                    loading="lazy"
                    draggable={false}
                  />
                  <span className="more-card__media-shade" aria-hidden />
                  {item.badge && (
                    <span className="more-card__badge">{item.badge}</span>
                  )}
                  <span className="more-card__icon">
                    {experienceIcon(item.id)}
                  </span>
                </div>

                <div className="more-card__body">
                  <span className="more-card__eyebrow">{item.eyebrow}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <div className="more-card__meta">
                    <span>{item.meta}</span>
                    {item.note && <strong>{item.note}</strong>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Inside AIWA: Interactive 3D Café Reels */}
      <HomeReelsSection locale={locale} />

      {/* Editorial 3D Fashion Lookbook: Best Shots from AIWA */}
      <HomeLookbookSection locale={locale} />

      {/* Section 8: Find Your AIWA */}
      <section className="branches-section" aria-labelledby="branches-heading">
        <div className="section-inner">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">{copy.branches.eyebrow}</span>
              <h2 id="branches-heading" className="section-heading">
                {copy.branches.title}
              </h2>
              <p className="section-subtitle">{copy.branches.subtitle}</p>
            </div>
            <Link className="section-link" href={url("branches")}>
              <span>{copy.branches.cta}</span>
              <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>

          <div className="branches-grid">
            {copy.branches.list.map((branch, idx) => {
              const selected = preferredBranch === branch.id;
              const showingVideo = Boolean(branch.videoSrc && showStanleyVideo);
              return (
                <article
                  key={branch.id}
                  className={`branch-card${selected ? " is-selected" : ""}`}
                  style={{ ["--branch-delay" as string]: `${idx * -1.1}s` }}
                  onPointerMove={handleCardMove}
                  onPointerLeave={handleCardLeave}
                >
                  <span className="branch-card__rim" aria-hidden />
                  <span className="branch-card__sheen" aria-hidden />
                  <span className="branch-card__float-pin" aria-hidden>
                    <img
                      src="/showcase/badge-pin.webp"
                      alt=""
                      width={76}
                      height={76}
                      loading="lazy"
                      draggable={false}
                    />
                  </span>

                  <div className="branch-card__media">
                    {showingVideo ? (
                      <video
                        src={branch.videoSrc}
                        poster={branch.videoPoster}
                        autoPlay
                        muted
                        loop
                        playsInline
                      />
                    ) : (
                      <img
                        src={branch.mediaSrc}
                        alt={branch.mediaAlt}
                        width={640}
                        height={400}
                        loading="lazy"
                        draggable={false}
                      />
                    )}
                    <span className="branch-card__media-badge">
                      {showingVideo ? branch.videoNote : branch.mediaBadge}
                    </span>
                    {branch.videoSrc && (
                      <button
                        type="button"
                        className="branch-card__video-toggle"
                        aria-pressed={showingVideo}
                        onClick={() => setShowStanleyVideo((prev) => !prev)}
                      >
                        {showingVideo ? (
                          <MapPin size={14} aria-hidden />
                        ) : (
                          <Play size={14} aria-hidden />
                        )}
                        <span>
                          {showingVideo
                            ? branch.videoBackLabel
                            : branch.videoLabel}
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="branch-card__body">
                    <div className="branch-card__head">
                      <span className="branch-card__tag">{branch.areaTag}</span>
                      {selected ? (
                        <span className="branch-card__selected-pill">
                          <Check size={13} strokeWidth={3} aria-hidden />
                          <span>{copy.branches.selectedBadge}</span>
                        </span>
                      ) : (
                        <MapPin
                          size={20}
                          aria-hidden
                          className="branch-card__pin"
                        />
                      )}
                    </div>

                    <h3>{branch.name}</h3>
                    <p className="branch-card__address">{branch.address}</p>
                    <p className="branch-card__plus">
                      <bdi dir="ltr">{branch.plusCode}</bdi> ·{" "}
                      {branch.areaDetail}
                    </p>

                    <div className="branch-card__hours">
                      <Clock size={18} aria-hidden />
                      <div>
                        <strong>
                          {branch.hoursLabel} ·{" "}
                          <bdi dir="ltr">{branch.hoursRange}</bdi>
                        </strong>
                        <span>{branch.hoursNote}</span>
                      </div>
                    </div>

                    <ul className="branch-card__tags">
                      {branch.highlights.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>

                    <div className="branch-card__actions">
                      <button
                        type="button"
                        aria-pressed={selected}
                        className={`pill branch-card__select${selected ? " is-active" : ""}`}
                        onClick={() => {
                          setPreferredBranch(branch.id);
                          toast.success(
                            copy.branches.selectedToast(branch.name),
                          );
                        }}
                      >
                        {selected && <Check size={15} aria-hidden />}
                        <span>
                          {selected
                            ? copy.branches.selectedBadge
                            : copy.branches.selectCta}
                        </span>
                      </button>

                      <a
                        className="pill branch-card__directions"
                        href={branch.mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>{branch.directionsLabel}</span>
                        <ArrowUpRight size={16} aria-hidden />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="branches-disclaimer">{copy.branches.disclaimer}</p>
        </div>
      </section>

      {/* Section 9: Final CTA */}
      <section className="final-cta" aria-labelledby="final-cta-heading">
        <div className="section-inner final-cta__inner">
          <span className="final-cta__eyebrow">
            <Sparkles size={16} aria-hidden />
            {copy.finalCta.eyebrow}
          </span>
          <h2 id="final-cta-heading" className="final-cta__heading">
            {copy.finalCta.title}
          </h2>
          <p className="final-cta__subtitle">{copy.finalCta.subtitle}</p>
          <div className="final-cta__actions">
            <Link className="pill final-cta__primary" href={url("menu")}>
              <span>{copy.finalCta.primary}</span>
              <ArrowUpRight size={18} aria-hidden />
            </Link>
            <Link className="pill final-cta__secondary" href={url("branches")}>
              <span>{copy.finalCta.secondary}</span>
              <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
