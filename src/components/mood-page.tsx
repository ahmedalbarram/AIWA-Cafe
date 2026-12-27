"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import {
  ArrowUpRight,
  Check,
  Rotate3D,
  RotateCcw,
  ShoppingBag,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { money, type Locale } from "@/data/catalog";
import {
  matchMoodPairing,
  moodCopy,
  type DrinkStyleId,
  type MoodId,
  type TreatId,
} from "@/data/mood-copy";
import { useBag } from "./home-bag";
import { Guard } from "./product-view";

const MoodStage3D = dynamic(() => import("./mood-stage-3d"), { ssr: false });

export function MoodPage({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const copy = moodCopy[locale];
  const { add } = useBag();

  const [mood, setMood] = useState<MoodId>("focus");
  const [drink, setDrink] = useState<DrinkStyleId>("hot");
  const [treat, setTreat] = useState<TreatId>("chocolate");
  const [addedKey, setAddedKey] = useState<string | null>(null);

  const [mount3d, setMount3d] = useState(false);
  const [live3d, setLive3d] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const step2Ref = useRef<HTMLElement>(null);
  const step3Ref = useRef<HTMLElement>(null);
  const resultRef = useRef<HTMLElement>(null);

  const onReady = useCallback(() => setLive3d(true), []);
  const onFail = useCallback(() => {
    setMount3d(false);
    setLive3d(false);
  }, []);

  useEffect(() => {
    void useBag.persist.rehydrate();
  }, []);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          !motion.matches &&
          document.createElement("canvas").getContext("webgl2")
        ) {
          setMount3d(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    const check = () => {
      if (motion.matches) onFail();
      else if (stageRef.current) observer.observe(stageRef.current);
    };
    check();
    motion.addEventListener("change", check);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", check);
    };
  }, [onFail]);

  const result = useMemo(
    () => matchMoodPairing(mood, drink, treat),
    [mood, drink, treat],
  );

  function tiltMove(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== "mouse") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - py) * 11).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * 13).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--lift", "1");
  }

  function tiltLeave(e: PointerEvent<HTMLButtonElement>) {
    const el = e.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--lift", "0");
  }

  function scrollToRef(el: HTMLElement | null) {
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function handleSurprise() {
    const m = copy.moods[Math.floor(Math.random() * copy.moods.length)].id;
    const d = copy.drinks[Math.floor(Math.random() * copy.drinks.length)].id;
    const t = copy.treats[Math.floor(Math.random() * copy.treats.length)].id;
    setMood(m);
    setDrink(d);
    setTreat(t);
    setAddedKey(null);
    requestAnimationFrame(() => scrollToRef(resultRef.current));
  }

  function handleReset() {
    setMood("focus");
    setDrink("hot");
    setTreat("chocolate");
    setAddedKey(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAddPairing() {
    let anyAdded = false;
    for (const line of result.lines) {
      const res = add({
        id: line.id,
        option: line.option,
        addons: [],
        qty: 1,
      });
      if (res.added > 0) anyAdded = true;
    }
    if (anyAdded) {
      setAddedKey(result.key);
      toast.success(copy.addedToast(result.title[locale]));
    } else {
      toast.warning(copy.cappedToast);
    }
  }

  const justAdded = addedKey === result.key;

  return (
    <div className="mood-shell" dir={ar ? "rtl" : "ltr"} lang={locale}>
      {/* Studio Hero Header */}
      <section className="mood-hero" aria-labelledby="mood-title">
        <div className="section-inner mood-hero__inner">
          <div className="mood-hero__copy">
            <span className="mood-eyebrow">
              <Sparkles size={14} aria-hidden />
              {copy.eyebrow}
            </span>
            <h1 id="mood-title" className="mood-title">
              {copy.title}
            </h1>
            <p className="mood-subtitle">{copy.subtitle}</p>
            <div className="mood-hero__actions">
              <button
                type="button"
                className="pill yellow mood-surprise-btn"
                onClick={handleSurprise}
              >
                <Shuffle size={16} aria-hidden />
                <span>{copy.surpriseBtn}</span>
              </button>
              <button
                type="button"
                className="pill mood-reset-btn"
                onClick={handleReset}
              >
                <RotateCcw size={15} aria-hidden />
                <span>{copy.resetBtn}</span>
              </button>
            </div>
          </div>

          <div className="mood-hero__stepper" aria-label="Studio steps">
            {copy.steps.map((s, idx) => (
              <div
                key={s.num}
                className={`mood-step-chip${idx < 3 ? " is-done" : " is-active"}`}
              >
                <span className="mood-step-chip__num">{s.num}</span>
                <span className="mood-step-chip__label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Step 1: Mood */}
      <section className="mood-section mood-section--cream" aria-labelledby="mood-s1">
        <div className="section-inner">
          <div className="mood-step-head">
            <span className="mood-step-num">01</span>
            <div>
              <h2 id="mood-s1">{copy.step1Title}</h2>
              <p>{copy.step1Sub}</p>
            </div>
          </div>

          <div className="mood-grid mood-grid--4">
            {copy.moods.map((opt) => {
              const selected = mood === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  className={`mood-card${selected ? " is-selected" : ""}`}
                  onPointerMove={tiltMove}
                  onPointerLeave={tiltLeave}
                  onClick={() => {
                    setMood(opt.id);
                    setAddedKey(null);
                    scrollToRef(step2Ref.current);
                  }}
                >
                  <span className="mood-card__rim" aria-hidden />
                  <span className="mood-card__sheen" aria-hidden />
                  <span className="mood-card__top">
                    <span className="mood-card__tag">{opt.tag}</span>
                    {selected && (
                      <span className="mood-card__check" aria-hidden>
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                  </span>
                  <span className="mood-card__media">
                    <span className="mood-card__orbit" aria-hidden />
                    <img
                      src={opt.image}
                      alt=""
                      width={220}
                      height={220}
                      loading="eager"
                      draggable={false}
                    />
                  </span>
                  <span className="mood-card__text">
                    <strong>{opt.label}</strong>
                    <small>{opt.desc}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Step 2: Drink Style */}
      <section
        ref={step2Ref}
        className="mood-section mood-section--sand"
        aria-labelledby="mood-s2"
      >
        <div className="section-inner">
          <div className="mood-step-head">
            <span className="mood-step-num">02</span>
            <div>
              <h2 id="mood-s2">{copy.step2Title}</h2>
              <p>{copy.step2Sub}</p>
            </div>
          </div>

          <div className="mood-grid mood-grid--3">
            {copy.drinks.map((opt) => {
              const selected = drink === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  className={`mood-card${selected ? " is-selected" : ""}`}
                  onPointerMove={tiltMove}
                  onPointerLeave={tiltLeave}
                  onClick={() => {
                    setDrink(opt.id);
                    setAddedKey(null);
                    scrollToRef(step3Ref.current);
                  }}
                >
                  <span className="mood-card__rim" aria-hidden />
                  <span className="mood-card__sheen" aria-hidden />
                  <span className="mood-card__top">
                    <span className="mood-card__tag">{opt.tag}</span>
                    {selected && (
                      <span className="mood-card__check" aria-hidden>
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                  </span>
                  <span className="mood-card__media">
                    <span className="mood-card__orbit" aria-hidden />
                    <img
                      src={opt.image}
                      alt=""
                      width={220}
                      height={220}
                      loading="lazy"
                      draggable={false}
                    />
                  </span>
                  <span className="mood-card__text">
                    <strong>{opt.label}</strong>
                    <small>{opt.desc}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Step 3: Treat */}
      <section
        ref={step3Ref}
        className="mood-section mood-section--cream"
        aria-labelledby="mood-s3"
      >
        <div className="section-inner">
          <div className="mood-step-head">
            <span className="mood-step-num">03</span>
            <div>
              <h2 id="mood-s3">{copy.step3Title}</h2>
              <p>{copy.step3Sub}</p>
            </div>
          </div>

          <div className="mood-grid mood-grid--5">
            {copy.treats.map((opt) => {
              const selected = treat === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  className={`mood-card mood-card--compact${selected ? " is-selected" : ""}`}
                  onPointerMove={tiltMove}
                  onPointerLeave={tiltLeave}
                  onClick={() => {
                    setTreat(opt.id);
                    setAddedKey(null);
                    scrollToRef(resultRef.current);
                  }}
                >
                  <span className="mood-card__rim" aria-hidden />
                  <span className="mood-card__sheen" aria-hidden />
                  <span className="mood-card__top">
                    <span className="mood-card__tag">{opt.tag}</span>
                    {selected && (
                      <span className="mood-card__check" aria-hidden>
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                  </span>
                  <span className="mood-card__media">
                    <span className="mood-card__orbit" aria-hidden />
                    <img
                      src={opt.image}
                      alt=""
                      width={200}
                      height={200}
                      loading="lazy"
                      draggable={false}
                    />
                  </span>
                  <span className="mood-card__text">
                    <strong>{opt.label}</strong>
                    <small>{opt.desc}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live 3D Pairing Result Stage */}
      <section
        ref={resultRef}
        id="mood-result"
        className="mood-result-section"
        aria-labelledby="mood-result-title"
      >
        <div className="section-inner">
          <div className="mood-result-card">
            <div className="mood-result-stage" ref={stageRef}>
              <span className="mood-stage-halo" aria-hidden />
              <div className="mood-stage-poster" hidden={live3d}>
                <img
                  src={result.posterSrc}
                  alt={result.title[locale]}
                  width={420}
                  height={420}
                  draggable={false}
                />
              </div>
              {mount3d && (
                <Guard fail={onFail}>
                  <MoodStage3D
                    stageMode={result.stageMode}
                    cookieIndex={result.cookieIndex}
                    ready={onReady}
                    fail={onFail}
                  />
                </Guard>
              )}
              {live3d && (
                <span className="mood-drag-hint">
                  <Rotate3D size={16} aria-hidden />
                  <span>{copy.dragHint}</span>
                </span>
              )}
            </div>

            <div className="mood-result-info">
              <div className="mood-result-badges">
                <span className="mood-result-eyebrow">
                  {copy.resultEyebrow}
                </span>
                <span className="mood-result-kind">
                  {result.isOfficialBundle
                    ? copy.bundleBadge
                    : copy.customBadge}
                </span>
                {result.bundleSavings && (
                  <span className="mood-result-save">
                    {copy.savingsLabel(money(result.bundleSavings, locale))}
                  </span>
                )}
              </div>

              <h2 id="mood-result-title" className="mood-result-title">
                {result.title[locale]}
              </h2>
              <p className="mood-result-reason">{result.reason[locale]}</p>

              <ul className="mood-lines">
                {result.lines.map((line) => (
                  <li key={`${line.id}-${line.option}`} className="mood-line">
                    <img
                      src={line.image}
                      alt=""
                      width={56}
                      height={56}
                      loading="lazy"
                    />
                    <div className="mood-line__text">
                      <strong>{line.name[locale]}</strong>
                      <span>{line.note?.[locale] ?? line.category[locale]}</span>
                    </div>
                    <bdi className="mood-line__price">
                      {money(line.price, locale)}
                    </bdi>
                  </li>
                ))}
              </ul>

              <div className="mood-result-total">
                <span>{copy.totalLabel}</span>
                <strong>
                  <bdi>{money(result.totalPrice, locale)}</bdi>
                </strong>
              </div>

              <div className="mood-result-actions">
                <button
                  type="button"
                  className="pill yellow mood-add-btn"
                  onClick={handleAddPairing}
                >
                  {justAdded ? (
                    <Check size={18} aria-hidden />
                  ) : (
                    <ShoppingBag size={18} aria-hidden />
                  )}
                  <span>
                    {copy.addBtn} · <bdi>{money(result.totalPrice, locale)}</bdi>
                  </span>
                </button>

                {justAdded && (
                  <div className="mood-after-links">
                    <Link
                      className="pill mood-link-outline"
                      href={`/${locale}/cart`}
                    >
                      {copy.viewBagBtn}
                    </Link>
                    <Link
                      className="pill mood-link-cream"
                      href={`/${locale}/checkout`}
                    >
                      <span>{copy.checkoutBtn}</span>
                      <ArrowUpRight size={16} aria-hidden />
                    </Link>
                  </div>
                )}
              </div>

              <p className="mood-disclosure">{copy.disclosure}</p>
              <Link
                href={`/${locale}/builder`}
                className="pill mood-link-outline"
                style={{ alignSelf: "flex-start", marginTop: 6 }}
              >
                <span>
                  {ar
                    ? "عايز تعدّل الكوب 3D بنفسك؟ صمّم كوبك"
                    : "Want full 3D control? Build Your Own Cup"}
                </span>
                <ArrowUpRight size={15} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
