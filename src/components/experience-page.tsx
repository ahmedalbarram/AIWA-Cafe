"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowDown,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Coffee,
  Laptop,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { Locale } from "@/data/catalog";
import { pagesCopy } from "@/data/pages-copy";
import { generateDemoReference } from "@/stores/demo-order";
import { Page3DHero } from "./page-3d-hero";
import { PageMarquee, PageMotion } from "./page-motion";
import { RewardsFlipCard } from "./rewards-flip-card";
import { TiltCard3D } from "./tilt-card-3d";

interface ExpReelProps {
  src: string;
  poster: string;
  badge: string;
  title: string;
  caption: string;
  playLabel: string;
  pauseLabel: string;
  muteLabel: string;
  unmuteLabel: string;
  compact?: boolean;
}

function ExpReelCard({
  src,
  poster,
  badge,
  title,
  caption,
  playLabel,
  pauseLabel,
  muteLabel,
  unmuteLabel,
  compact = false,
}: ExpReelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  function startPlay() {
    const v = videoRef.current;
    if (!v) return;
    const p = v.play();
    if (p && typeof p.then === "function") {
      p.then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      setPlaying(true);
    }
  }

  function stopPlay() {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    setPlaying(false);
  }

  function togglePlay() {
    if (playing) stopPlay();
    else startPlay();
  }

  function toggleMute(e: React.MouseEvent) {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    setMuted(next);
  }

  return (
    <div
      className={`pg-exp-reel${compact ? " pg-exp-reel--compact" : ""}${playing ? " is-playing" : ""}`}
      onMouseEnter={startPlay}
      onMouseLeave={stopPlay}
    >
      <div className="pg-exp-reel__frame">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted={muted}
          loop
          playsInline
          preload="none"
          aria-label={title}
        />
        <span className="pg-exp-reel__badge">{badge}</span>
        <div className="pg-exp-reel__controls">
          <button
            type="button"
            className="pg-exp-reel__btn"
            aria-label={playing ? pauseLabel : playLabel}
            aria-pressed={playing}
            onClick={togglePlay}
          >
            {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
          </button>
          <button
            type="button"
            className="pg-exp-reel__btn"
            aria-label={muted ? unmuteLabel : muteLabel}
            aria-pressed={!muted}
            onClick={toggleMute}
          >
            {muted ? <VolumeX size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />}
          </button>
        </div>
        <div className="pg-exp-reel__cap">
          <strong>{title}</strong>
          <span>{caption}</span>
        </div>
      </div>
    </div>
  );
}

interface CardMediaPreviewProps {
  src: string;
  poster: string;
  badge: string;
  title: string;
  playLabel: string;
  pauseLabel: string;
  muteLabel: string;
  unmuteLabel: string;
}

function CardMediaPreview({
  src,
  poster,
  badge,
  title,
  playLabel,
  pauseLabel,
  muteLabel,
  unmuteLabel,
}: CardMediaPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  function startPlay(isHover = false) {
    if (
      isHover &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const v = videoRef.current;
    if (!v) return;
    const p = v.play();
    if (p && typeof p.then === "function") {
      p.then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      setPlaying(true);
    }
  }

  function stopPlay() {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    setPlaying(false);
  }

  function togglePlay() {
    if (playing) stopPlay();
    else startPlay(false);
  }

  function toggleMute(e: React.MouseEvent) {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    setMuted(next);
  }

  return (
    <div
      className={`pg-card-media${playing ? " is-playing" : ""}`}
      onMouseEnter={() => startPlay(true)}
      onMouseLeave={stopPlay}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted={muted}
        loop
        playsInline
        preload="none"
        aria-label={title}
      />
      <span className="pg-card-media__badge">{badge}</span>
      <div className="pg-card-media__controls">
        <button
          type="button"
          className="pg-card-media__btn"
          aria-label={playing ? pauseLabel : playLabel}
          aria-pressed={playing}
          onClick={togglePlay}
        >
          {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        </button>
        <button
          type="button"
          className="pg-card-media__btn"
          aria-label={muted ? unmuteLabel : muteLabel}
          aria-pressed={!muted}
          onClick={toggleMute}
        >
          {muted ? <VolumeX size={16} aria-hidden /> : <Volume2 size={16} aria-hidden />}
        </button>
      </div>
    </div>
  );
}

interface BookingFormValues {
  experienceType: "workshop" | "focus";
  seats: number;
  slot: "morning" | "afternoon" | "evening";
  guestName: string;
  guestPhone: string;
  notes: string;
}

interface BookingPreviewReceipt extends BookingFormValues {
  reference: string;
}

export function ExperiencePage({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const all = pagesCopy[locale];
  const copy = all.experience;

  const [archiveOpen, setArchiveOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // Strictly local React state — NEVER persisted to localStorage or sessionStorage
  const [receipt, setReceipt] = useState<BookingPreviewReceipt | null>(null);

  const schema = useMemo(
    () =>
      z.object({
        experienceType: z.enum(["workshop", "focus"]),
        seats: z
          .number()
          .int()
          .min(1, copy.booking.errors.seatsInvalid)
          .max(4, copy.booking.errors.seatsInvalid),
        slot: z.enum(["morning", "afternoon", "evening"]),
        guestName: z
          .string()
          .trim()
          .min(2, copy.booking.errors.nameRequired)
          .max(60),
        guestPhone: z
          .string()
          .trim()
          .regex(/^01[0125]\d{8}$/, copy.booking.errors.phoneInvalid),
        notes: z.string().max(200, copy.booking.errors.notesTooLong),
      }),
    [copy.booking.errors],
  );

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      experienceType: "workshop",
      seats: 2,
      slot: "afternoon",
      guestName: "",
      guestPhone: "",
      notes: "",
    },
    mode: "onTouched",
  });

  const watched = useWatch({ control });

  function fillSample() {
    setValue("guestName", ar ? "ضيف تجريبي" : "Demo Guest", {
      shouldValidate: true,
    });
    setValue("guestPhone", "01000000000", { shouldValidate: true });
    setValue(
      "notes",
      ar ? "تجربة واجهة الحجز الوهمي" : "Testing simulated booking preview",
      { shouldValidate: true },
    );
  }

  function onSubmit(values: BookingFormValues) {
    if (submitting) return;
    setSubmitting(true);
    setReceipt({
      ...values,
      reference: generateDemoReference("DEMO-EXP"),
    });
    setSubmitting(false);
  }

  function handleResetPreview() {
    setReceipt(null);
    reset();
  }

  const experienceLabel = (id: "workshop" | "focus") =>
    copy.booking.types.find((t) => t.id === id)?.label ?? id;
  const slotLabel = (id: "morning" | "afternoon" | "evening") =>
    copy.booking.slots.find((s) => s.id === id)?.label ?? id;

  return (
    <PageMotion className="pg-shell">
      <Page3DHero
        variant="experience"
        ar={ar}
        eyebrow={copy.eyebrow}
        chapters={copy.heroChapters}
        subtitle={copy.subtitle}
        posterSrc="/showcase/badge-mosaic.webp"
        posterAlt={copy.heroImageAlt}
        conceptBadge={all.controls3d.concept3dTag}
        skipLabel={copy.skipLabel}
        skipHref="#exp-highlights"
        controlsCopy={all.controls3d}
        footerSlot={
          <div className="pg-cta-band__actions">
            <a className="pill pg-btn-hero-primary" href="#demo-booking">
              <span>{copy.heroCta}</span>
              <ArrowDown size={17} aria-hidden />
            </a>
            <Link className="pill pg-btn-hero-secondary" href={`/${locale}/menu`}>
              <span>{copy.heroSecondary}</span>
              <ArrowUpRight size={17} aria-hidden />
            </Link>
          </div>
        }
      />

      <PageMarquee items={copy.marqueeItems} />

      {/* Focus Zone & Coffee on the Go (Cream) */}
      <section
        id="exp-highlights"
        className="pg-section pg-section--cream"
        aria-label="Spaces and pickup"
      >
        <div className="section-inner pg-highlights-grid">
          {copy.highlights.map((item, idx) => (
            <TiltCard3D
              key={item.id}
              className="pg-reveal pg-tilt--fill"
              floatSrc={
                item.id === "focus"
                  ? "/showcase/badge-focus.webp"
                  : "/showcase/latte.webp"
              }
              floatDelay={idx * 0.4}
            >
              <article className="pg-highlight-card pg-card-fill">
                <figure className="pg-highlight-media">
                  <img
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    loading="lazy"
                  />
                  <figcaption>{item.imageBadge}</figcaption>
                </figure>
                <div className="pg-highlight-body">
                  <span className="pg-eyebrow">
                    {item.id === "focus" ? (
                      <Laptop size={14} aria-hidden />
                    ) : (
                      <Coffee size={14} aria-hidden />
                    )}{" "}
                    {item.eyebrow}
                  </span>
                  <h2>{item.title}</h2>
                  <p>{item.description}</p>
                  <span className="pg-highlight-meta">{item.meta}</span>
                </div>
              </article>
            </TiltCard3D>
          ))}
        </div>
      </section>

      {/* AIWA Rewards & Night Spot — 3D Holographic Flip Card + Real Reel */}
      <section
        id="exp-rewards"
        className="pg-section pg-section--rewards"
        aria-labelledby="exp-rewards-h2"
      >
        <div className="section-inner pg-rewards-grid">
          <div className="pg-rewards-copy pg-reveal">
            <span className="pg-eyebrow pg-eyebrow--yellow">
              <Sparkles size={14} aria-hidden />
              {copy.rewards.eyebrow}
            </span>
            <h2 id="exp-rewards-h2" className="pg-h2 pg-rewards-title">
              {copy.rewards.title}{" "}
              <em>{copy.rewards.titleEm}</em>
            </h2>
            <p className="pg-body pg-rewards-sub">{copy.rewards.subtitle}</p>
            <p className="pg-rewards-pill">
              <ShieldAlert size={15} aria-hidden />
              <span>{copy.rewards.disclosure}</span>
            </p>
            <RewardsFlipCard ar={ar} copy={copy.rewards.card} />
            <Link
              href={`/${locale}/gifts`}
              className="pill yellow pg-rewards-cta-link"
            >
              <span>{ar ? "صمّم كارت هدية 3D" : "Design a 3D Gift Card"}</span>
              <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>

          <div className="pg-rewards-media pg-reveal">
            <ExpReelCard
              src={copy.rewards.video.src}
              poster={copy.rewards.video.poster}
              badge={copy.rewards.video.tag}
              title={copy.rewards.video.title}
              caption={copy.rewards.video.note}
              playLabel={copy.rewards.video.playLabel}
              pauseLabel={copy.rewards.video.pauseLabel}
              muteLabel={copy.rewards.video.muteLabel}
              unmuteLabel={copy.rewards.video.unmuteLabel}
            />
          </div>
        </div>
      </section>

      {/* Events & Workshops Archive (Dark) */}
      <section className="pg-section pg-section--dark" aria-labelledby="exp-events-h2">
        <div className="section-inner">
          <div className="pg-head pg-reveal">
            <span className="pg-eyebrow pg-eyebrow--yellow">
              {copy.events.eyebrow}
            </span>
            <h2 id="exp-events-h2" className="pg-h2">
              {copy.events.title}
            </h2>
            <p className="pg-body">{copy.events.subtitle}</p>
          </div>

          <div className="pg-events-grid pg-events-grid--three">
            {/* Calm Upcoming Status Card */}
            <TiltCard3D sheenDark className="pg-reveal pg-tilt--fill">
              <article className="pg-dark-card pg-upcoming-card pg-card-fill">
                <CardMediaPreview {...copy.events.upcomingClip} />
                <div className="pg-upcoming-head">
                  <span className="pg-status-icon">
                    <CalendarClock size={22} aria-hidden />
                  </span>
                  <h3>{copy.events.upcomingTitle}</h3>
                </div>
                <p>{copy.events.upcomingBody}</p>
                <a className="pill pg-btn-outline-light" href="#demo-booking">
                  <span>{copy.events.upcomingCta}</span>
                  <ArrowDown size={16} aria-hidden />
                </a>
              </article>
            </TiltCard3D>

            {/* Archived Past Event Card */}
            <TiltCard3D
              sheenDark
              className="pg-reveal pg-tilt--fill"
              floatSrc="/showcase/badge-mosaic.webp"
              floatDelay={0.35}
            >
              <article className="pg-dark-card pg-archive-card pg-card-fill">
                <CardMediaPreview {...copy.events.workshopClip} />
                <div className="pg-archive-card__top">
                  <span className="pg-past-badge">{copy.events.archiveBadge}</span>
                  <span className="pg-archive-date">{copy.events.archiveMeta}</span>
                </div>
                <h3>{copy.events.archiveTitle}</h3>
                <p>{copy.events.archiveSummary}</p>
                <Dialog.Root open={archiveOpen} onOpenChange={setArchiveOpen}>
                  <Dialog.Trigger asChild>
                    <button type="button" className="pill yellow">
                      <span>{copy.events.archiveCta}</span>
                      <ArrowUpRight size={16} aria-hidden />
                    </button>
                  </Dialog.Trigger>
                  <Dialog.Portal>
                    <Dialog.Overlay className="pg-dialog-overlay" />
                    <Dialog.Content className="pg-dialog-content">
                      <div className="pg-dialog-head">
                        <span className="pg-eyebrow">
                          {copy.events.dialogEyebrow}
                        </span>
                        <Dialog.Close asChild>
                          <button
                            type="button"
                            className="pg-dialog-close"
                            aria-label={copy.events.dialogClose}
                          >
                            <X size={20} aria-hidden />
                          </button>
                        </Dialog.Close>
                      </div>
                      <Dialog.Title className="pg-dialog-title">
                        {copy.events.archiveTitle}
                      </Dialog.Title>
                      <Dialog.Description className="pg-dialog-desc">
                        {copy.events.dialogDisclaimer}
                      </Dialog.Description>
                      <dl className="pg-dialog-dl">
                        {copy.events.dialogDetails.map((row) => (
                          <div key={row.label}>
                            <dt>{row.label}</dt>
                            <dd>{row.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </Dialog.Content>
                  </Dialog.Portal>
                </Dialog.Root>
              </article>
            </TiltCard3D>

            {/* Real Mosaic Workshop Guests Archive Clip */}
            <div className="pg-reveal pg-archive-reel-wrap">
              <ExpReelCard
                compact
                src={copy.events.mosaicClip.src}
                poster={copy.events.mosaicClip.poster}
                badge={copy.events.mosaicClip.badge}
                title={copy.events.mosaicClip.title}
                caption={copy.events.mosaicClip.caption}
                playLabel={copy.events.mosaicClip.playLabel}
                pauseLabel={copy.events.mosaicClip.pauseLabel}
                muteLabel={copy.events.mosaicClip.muteLabel}
                unmuteLabel={copy.events.mosaicClip.unmuteLabel}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Simulated Booking Preview (Cream) */}
      <section
        id="demo-booking"
        className="pg-section pg-section--cream"
        aria-labelledby="exp-booking-h2"
      >
        <div className="section-inner pg-booking-wrap pg-reveal">
          <div className="pg-booking-head">
            <span className="pg-eyebrow">{copy.booking.eyebrow}</span>
            <h2 id="exp-booking-h2" className="pg-h2">
              {copy.booking.title}
            </h2>
            <p className="pg-demo-pill">
              <ShieldAlert size={16} aria-hidden />
              <span>{copy.booking.badge}</span>
            </p>
            <p className="pg-body">{copy.booking.subtitle}</p>
          </div>

          {receipt ? (
            <div className="pg-booking-result" role="status" aria-live="polite">
              <div className="pg-result-badge">
                <CheckCircle2 size={18} aria-hidden />
                <span>{copy.booking.result.badge}</span>
              </div>
              <h3>{copy.booking.result.title}</h3>
              <p>{copy.booking.result.subtitle}</p>

              <div className="pg-result-ref">
                <span>{copy.booking.result.refLabel}</span>
                <strong>{receipt.reference}</strong>
              </div>

              <dl className="pg-result-dl">
                <div>
                  <dt>{copy.booking.result.typeLabel}</dt>
                  <dd>{experienceLabel(receipt.experienceType)}</dd>
                </div>
                <div>
                  <dt>{copy.booking.result.seatsLabel}</dt>
                  <dd>{receipt.seats}</dd>
                </div>
                <div>
                  <dt>{copy.booking.result.slotLabel}</dt>
                  <dd>{slotLabel(receipt.slot)}</dd>
                </div>
                <div>
                  <dt>{copy.booking.result.guestLabel}</dt>
                  <dd>
                    {receipt.guestName} ·{" "}
                    <bdi dir="ltr">{receipt.guestPhone}</bdi>
                  </dd>
                </div>
                {receipt.notes && (
                  <div>
                    <dt>{copy.booking.result.notesLabel}</dt>
                    <dd>{receipt.notes}</dd>
                  </div>
                )}
              </dl>

              <button
                type="button"
                className="pill pg-btn-dark"
                onClick={handleResetPreview}
              >
                <RotateCcw size={16} aria-hidden />
                <span>{copy.booking.result.resetBtn}</span>
              </button>
            </div>
          ) : (
            <form
              className="pg-booking-form"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              <div className="pg-form-top">
                <button
                  type="button"
                  className="pill pg-btn-outline-dark pg-sample-btn"
                  onClick={fillSample}
                >
                  <Sparkles size={15} aria-hidden />
                  <span>{copy.booking.fillSample}</span>
                </button>
              </div>

              <fieldset className="pg-fieldset">
                <legend>{copy.booking.typeLabel}</legend>
                <div className="pg-radio-grid">
                  {copy.booking.types.map((t) => {
                    const selected = watched.experienceType === t.id;
                    return (
                      <label
                        key={t.id}
                        className={`pg-radio-card${selected ? " is-selected" : ""}`}
                      >
                        <input
                          type="radio"
                          value={t.id}
                          {...register("experienceType")}
                        />
                        <span>
                          <strong>{t.label}</strong>
                          <small>{t.desc}</small>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="pg-form-row">
                <fieldset className="pg-fieldset">
                  <legend>{copy.booking.seatsLabel}</legend>
                  <div className="pg-seats-row">
                    {[1, 2, 3, 4].map((num) => {
                      const active = watched.seats === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          className={`pg-seat-btn${active ? " is-active" : ""}`}
                          aria-pressed={active}
                          onClick={() =>
                            setValue("seats", num, { shouldValidate: true })
                          }
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                  {errors.seats && (
                    <span className="pg-field-error" role="alert">
                      {errors.seats.message}
                    </span>
                  )}
                </fieldset>

                <div className="pg-field">
                  <label htmlFor="exp-slot">{copy.booking.slotLabel}</label>
                  <select id="exp-slot" {...register("slot")}>
                    {copy.booking.slots.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pg-form-row">
                <div className="pg-field">
                  <label htmlFor="exp-name">{copy.booking.nameLabel}</label>
                  <input
                    id="exp-name"
                    type="text"
                    placeholder={copy.booking.namePlaceholder}
                    autoComplete="off"
                    {...register("guestName")}
                  />
                  {errors.guestName && (
                    <span className="pg-field-error" role="alert">
                      {errors.guestName.message}
                    </span>
                  )}
                </div>

                <div className="pg-field">
                  <label htmlFor="exp-phone">{copy.booking.phoneLabel}</label>
                  <input
                    id="exp-phone"
                    type="tel"
                    dir="ltr"
                    placeholder={copy.booking.phonePlaceholder}
                    autoComplete="off"
                    {...register("guestPhone")}
                  />
                  <small className="pg-field-hint">
                    {copy.booking.phoneHint}
                  </small>
                  {errors.guestPhone && (
                    <span className="pg-field-error" role="alert">
                      {errors.guestPhone.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="pg-field">
                <label htmlFor="exp-notes">{copy.booking.notesLabel}</label>
                <textarea
                  id="exp-notes"
                  rows={2}
                  placeholder={copy.booking.notesPlaceholder}
                  {...register("notes")}
                />
                {errors.notes && (
                  <span className="pg-field-error" role="alert">
                    {errors.notes.message}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="pill pg-btn-dark pg-submit-btn"
                disabled={submitting}
              >
                {submitting
                  ? copy.booking.submittingBtn
                  : copy.booking.submitBtn}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Historic Reference Moments */}
      <section className="pg-section pg-section--soft" aria-labelledby="exp-moments-h2">
        <div className="section-inner">
          <div className="pg-head pg-reveal">
            <span className="pg-eyebrow">{copy.moments.eyebrow}</span>
            <h2 id="exp-moments-h2" className="pg-h2">
              {copy.moments.title}
            </h2>
            <p className="pg-body">{copy.moments.subtitle}</p>
          </div>
          <div className="pg-gallery pg-gallery--3">
            {copy.moments.items.map((item, idx) => (
              <TiltCard3D key={item.id} className="pg-reveal" floatDelay={idx * 0.25}>
                <figure className="pg-gallery__card">
                  <div className="pg-gallery__img">
                    <img src={item.src} alt={item.alt} loading="lazy" />
                    <span className="pg-gallery__tag">{item.tag}</span>
                  </div>
                  <figcaption>{item.caption}</figcaption>
                </figure>
              </TiltCard3D>
            ))}
          </div>
        </div>
      </section>
    </PageMotion>
  );
}
