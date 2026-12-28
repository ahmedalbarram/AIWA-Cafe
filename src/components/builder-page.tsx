"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowUpRight,
  Check,
  Flame,
  RotateCcw,
  ShoppingBag,
  Shuffle,
  Snowflake,
  Sparkles,
} from "lucide-react";
import { money, products, type Locale } from "@/data/catalog";
import {
  BUILDER_BASES,
  BUILDER_COOKIES,
  builderCopy,
  resolveBuilderOrder,
  type BuilderCookieId,
  type CupStyleId,
  type ExtraFlavorChoice,
  type SleeveThemeId,
} from "@/data/builder-copy";
import { useBag } from "./home-bag";
import { Canvas3DGuard } from "./canvas-3d-guard";
import { hasWebGL2 } from "@/lib/webgl";

const BuilderStage3D = dynamic(() => import("./builder-stage-3d"), {
  ssr: false,
});

export function BuilderPage({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const copy = builderCopy[locale];
  const addLine = useBag((s) => s.add);

  const [style, setStyle] = useState<CupStyleId>("hot");
  const [baseId, setBaseId] = useState<string>("aiwa-008"); // Flat White
  const [espressoOption, setEspressoOption] = useState<"single" | "double">("double");
  const [cookieId, setCookieId] = useState<BuilderCookieId>("aiwa-040"); // Chocolate -> unlocks bundle
  const [sleeve, setSleeve] = useState<SleeveThemeId>("kraft");
  const [extraShot, setExtraShot] = useState(false);
  const [extraFlavor, setExtraFlavor] = useState<ExtraFlavorChoice>("");
  const [can3d, setCan3d] = useState(false);
  const [ready3d, setReady3d] = useState(false);
  const [failed3d, setFailed3d] = useState(false);
  const [retrySeed, setRetrySeed] = useState(0);

  const onReady = useCallback(() => setReady3d(true), []);
  const onFail = useCallback(() => {
    setFailed3d(true);
    setReady3d(false);
  }, []);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const check = () => {
      if (motion.matches) {
        setCan3d(false);
        setReady3d(false);
      } else {
        setCan3d(hasWebGL2());
      }
    };
    check();
    motion.addEventListener("change", check);
    return () => motion.removeEventListener("change", check);
  }, []);

  const basesForStyle = useMemo(
    () => BUILDER_BASES.filter((b) => b.style === style),
    [style],
  );

  const activeBase = useMemo(
    () => basesForStyle.find((b) => b.id === baseId) ?? basesForStyle[0],
    [basesForStyle, baseId],
  );

  const resolved = useMemo(
    () =>
      resolveBuilderOrder({
        style,
        baseId: activeBase.id,
        espressoOption,
        cookieId,
        sleeve,
        extraShot,
        extraFlavor,
      }),
    [style, activeBase.id, espressoOption, cookieId, sleeve, extraShot, extraFlavor],
  );

  const cookieDef =
    BUILDER_COOKIES.find((c) => c.id === cookieId) ?? BUILDER_COOKIES[0];

  function handleStyleSwitch(next: CupStyleId) {
    setStyle(next);
    const first = BUILDER_BASES.find((b) => b.style === next)!;
    setBaseId(first.id);
    if (next === "iced") {
      setExtraShot(false);
      setExtraFlavor("");
    }
  }

  function handleRandomize() {
    const nextStyle: CupStyleId = Math.random() > 0.5 ? "hot" : "iced";
    const pool = BUILDER_BASES.filter((b) => b.style === nextStyle);
    const pickBase = pool[Math.floor(Math.random() * pool.length)];
    const pickCookie =
      BUILDER_COOKIES[Math.floor(Math.random() * BUILDER_COOKIES.length)];
    const themes: SleeveThemeId[] = ["kraft", "espresso", "gold"];
    setStyle(nextStyle);
    setBaseId(pickBase.id);
    setCookieId(pickCookie.id);
    setSleeve(themes[Math.floor(Math.random() * themes.length)]);
    setExtraShot(false);
    setExtraFlavor("");
  }

  function handleReset() {
    setStyle("hot");
    setBaseId("aiwa-008");
    setEspressoOption("double");
    setCookieId("aiwa-040");
    setSleeve("kraft");
    setExtraShot(false);
    setExtraFlavor("");
  }

  function handleAddToBag() {
    for (const line of resolved.lines) {
      addLine({
        id: line.id,
        option: line.option,
        addons: line.addons,
        qty: 1,
      });
    }
    const label = resolved.lines.map((l) => l.name[locale]).join(" + ");
    toast.success(copy.addedToast(label));
  }

  const roastPct = Math.min(
    100,
    activeBase.roast + (resolved.isOfficialBundle && extraShot ? 14 : 0),
  );
  const sweetPct = Math.min(
    100,
    activeBase.sweetness +
      (resolved.isOfficialBundle && extraFlavor ? 15 : 0) +
      (cookieId !== "none" ? 10 : 0),
  );
  const chillPct = activeBase.chill;

  const posterSrc = resolved.lines[0]?.image ?? `/menu-3d/${activeBase.id}.webp`;

  return (
    <div className="bld-page" dir={ar ? "rtl" : "ltr"}>
      <section className="bld-hero">
        <div className="section-inner bld-hero__inner">
          <div className="bld-hero__copy">
            <span className="bld-eyebrow">
              <Sparkles size={14} aria-hidden />
              {copy.eyebrow}
            </span>
            <h1 className="bld-title">
              {copy.title} <em>{copy.titleEm}</em>
            </h1>
            <p className="bld-sub">{copy.subtitle}</p>
          </div>
          <div className="bld-hero__actions">
            <button
              type="button"
              className="pill yellow bld-util-btn"
              onClick={handleRandomize}
            >
              <Shuffle size={16} aria-hidden />
              <span>{copy.randomizeBtn}</span>
            </button>
            <button
              type="button"
              className="pill bld-util-outline"
              onClick={handleReset}
            >
              <RotateCcw size={15} aria-hidden />
              <span>{copy.resetBtn}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="bld-studio" aria-label={copy.eyebrow}>
        <div className="section-inner bld-grid">
          {/* Sticky 3D Stage Column */}
          <div className="bld-stage-col">
            <div className="bld-stage-card">
              <div className="bld-stage-top">
                <span className="bld-stage-pill">
                  {style === "hot" ? (
                    <Flame size={14} aria-hidden />
                  ) : (
                    <Snowflake size={14} aria-hidden />
                  )}
                  <span>{activeBase.tag[locale]}</span>
                </span>
                <span className="bld-stage-drag">{copy.dragHint}</span>
              </div>

              <div className="bld-canvas-wrap">
                {(!ready3d || failed3d || !can3d) && (
                  <img
                    className="bld-poster"
                    src={posterSrc}
                    alt={resolved.lines[0]?.name[locale] ?? ""}
                    width={320}
                    height={320}
                  />
                )}
                {can3d && !failed3d && (
                  <div className={`bld-canvas${ready3d ? " is-ready" : ""}`}>
                    <Canvas3DGuard
                      resetKey={`${retrySeed}-${style}`}
                      fail={onFail}
                    >
                      <BuilderStage3D
                        key={`stage-${retrySeed}`}
                        style={style}
                        brewColor={activeBase.brewColor}
                        milkColor={activeBase.milkColor}
                        splashColor={activeBase.splashColor}
                        sleeve={sleeve}
                        cookieIndex={cookieDef.cookieIndex}
                        extraShot={resolved.isOfficialBundle && extraShot}
                        extraFlavor={resolved.isOfficialBundle ? extraFlavor : ""}
                        ready={onReady}
                        fail={onFail}
                      />
                    </Canvas3DGuard>
                  </div>
                )}
                {failed3d && can3d && (
                  <button
                    type="button"
                    className="pill bld-util-outline"
                    style={{ position: "relative", zIndex: 4, marginTop: 8 }}
                    onClick={() => {
                      setFailed3d(false);
                      setReady3d(false);
                      setRetrySeed((s) => s + 1);
                    }}
                  >
                    <RotateCcw size={14} aria-hidden />
                    <span>{ar ? "إعادة تشغيل 3D" : "Retry 3D preview"}</span>
                  </button>
                )}
              </div>

              {resolved.isOfficialBundle && resolved.bundleSavings > 0 && (
                <div className="bld-bundle-banner">
                  <Sparkles size={15} aria-hidden />
                  <span>
                    {copy.bundleUnlocked(money(resolved.bundleSavings, locale))}
                  </span>
                </div>
              )}

              <div className="bld-taste">
                <div className="bld-taste__head">
                  <strong>{copy.tasteHeading}</strong>
                  <small>{copy.tasteNote}</small>
                </div>
                <div className="bld-bars">
                  <div className="bld-bar-row">
                    <span>{copy.tasteRoast}</span>
                    <div className="bld-bar-track">
                      <div
                        className="bld-bar-fill bld-bar-fill--roast"
                        style={{ width: `${roastPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="bld-bar-row">
                    <span>{copy.tasteSweet}</span>
                    <div className="bld-bar-track">
                      <div
                        className="bld-bar-fill bld-bar-fill--sweet"
                        style={{ width: `${sweetPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="bld-bar-row">
                    <span>{copy.tasteChill}</span>
                    <div className="bld-bar-track">
                      <div
                        className="bld-bar-fill bld-bar-fill--chill"
                        style={{ width: `${chillPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bld-summary">
                <div className="bld-summary__lines">
                  {resolved.lines.map((l) => (
                    <div key={`${l.id}-${l.option}`} className="bld-summary__line">
                      <span>{l.name[locale]}</span>
                      <bdi>{money(l.price, locale)}</bdi>
                    </div>
                  ))}
                </div>
                <div className="bld-summary__total">
                  <span>{copy.totalLabel}</span>
                  <strong>
                    <bdi>{money(resolved.totalPrice, locale)}</bdi>
                  </strong>
                </div>
                <button
                  type="button"
                  className="pill yellow bld-add-btn"
                  onClick={handleAddToBag}
                >
                  <ShoppingBag size={18} aria-hidden />
                  <span>{copy.addCta}</span>
                </button>
                <div className="bld-quick-links">
                  <Link href={`/${locale}/cart`}>
                    {copy.viewBag} <ArrowUpRight size={14} aria-hidden />
                  </Link>
                  <Link href={`/${locale}/checkout`}>
                    {copy.checkout} <ArrowUpRight size={14} aria-hidden />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Controls Deck */}
          <div className="bld-controls-col">
            <div className="bld-card">
              <h2 className="bld-card__h">{copy.stepStyle}</h2>
              <div className="bld-style-grid">
                {copy.styles.map((st) => {
                  const active = style === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      className={`bld-choice${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => handleStyleSwitch(st.id)}
                    >
                      <span className="bld-choice__ico">
                        {st.id === "hot" ? (
                          <Flame size={20} aria-hidden />
                        ) : (
                          <Snowflake size={20} aria-hidden />
                        )}
                      </span>
                      <span className="bld-choice__txt">
                        <strong>{st.label}</strong>
                        <small>{st.desc}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bld-card">
              <h2 className="bld-card__h">{copy.stepBase}</h2>
              <div className="bld-base-grid">
                {basesForStyle.map((b) => {
                  const prod = products.find((p) => p.id === b.id)!;
                  const active = activeBase.id === b.id;
                  return (
                    <button
                      key={`${b.style}-${b.id}`}
                      type="button"
                      className={`bld-drink-btn${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setBaseId(b.id)}
                    >
                      <img
                        src={`/menu-3d/${b.id}.webp`}
                        alt=""
                        width={46}
                        height={46}
                        aria-hidden
                      />
                      <span className="bld-drink-btn__meta">
                        <strong>{prod.name[locale]}</strong>
                        <small>
                          <bdi>{money(prod.price, locale)}</bdi> · {b.tag[locale]}
                        </small>
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeBase.id === "aiwa-001" && style === "hot" && (
                <div className="bld-subrow">
                  <span>{copy.stepShot}</span>
                  <div className="bld-seg">
                    <button
                      type="button"
                      className={espressoOption === "single" ? "is-active" : ""}
                      aria-pressed={espressoOption === "single"}
                      onClick={() => setEspressoOption("single")}
                    >
                      {copy.shotSingle}
                    </button>
                    <button
                      type="button"
                      className={espressoOption === "double" ? "is-active" : ""}
                      aria-pressed={espressoOption === "double"}
                      onClick={() => setEspressoOption("double")}
                    >
                      {copy.shotDouble}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="bld-card">
              <h2 className="bld-card__h">{copy.stepCookie}</h2>
              <p className="bld-card__hint">{copy.cookieHint}</p>
              <div className="bld-cookie-grid">
                {BUILDER_COOKIES.map((ck) => {
                  const active = cookieId === ck.id;
                  return (
                    <button
                      key={ck.id}
                      type="button"
                      className={`bld-cookie-btn${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setCookieId(ck.id)}
                    >
                      {ck.id !== "none" && (
                        <img
                          src={`/menu-3d/${ck.id}.webp`}
                          alt=""
                          width={38}
                          height={38}
                          aria-hidden
                        />
                      )}
                      <span>
                        <strong>{ck.label[locale]}</strong>
                        <small>
                          {ck.price > 0 ? (
                            <bdi>+{money(ck.price, locale)}</bdi>
                          ) : (
                            "—"
                          )}
                        </small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bld-card">
              <h2 className="bld-card__h">{copy.stepFinish}</h2>

              <div className="bld-finish-block">
                <span className="bld-mini-label">{copy.sleeveLabel}</span>
                <div className="bld-swatch-row">
                  {copy.sleeves.map((s) => {
                    const active = sleeve === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={`bld-swatch-btn${active ? " is-active" : ""}`}
                        aria-pressed={active}
                        onClick={() => setSleeve(s.id)}
                      >
                        <span
                          className="bld-swatch-dot"
                          style={{ background: s.swatch }}
                          aria-hidden
                        />
                        <span>{s.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bld-finish-block">
                <span className="bld-mini-label">{copy.bundleExtrasTitle}</span>
                {resolved.isOfficialBundle ? (
                  <div className="bld-extras">
                    <button
                      type="button"
                      className={`bld-toggle${extraShot ? " is-active" : ""}`}
                      aria-pressed={extraShot}
                      onClick={() => setExtraShot((v) => !v)}
                    >
                      <span className="bld-check-box" aria-hidden>
                        {extraShot && <Check size={14} />}
                      </span>
                      <span>{copy.extraShotLabel}</span>
                    </button>

                    <div className="bld-flavor-row">
                      <span className="bld-flavor-title">{copy.extraFlavorLabel}</span>
                      <div className="bld-flavor-chips">
                        {copy.flavors.map((fl) => {
                          const active = extraFlavor === fl.id;
                          return (
                            <button
                              key={fl.id || "none"}
                              type="button"
                              className={`bld-flavor-chip${active ? " is-active" : ""}`}
                              aria-pressed={active}
                              onClick={() => setExtraFlavor(fl.id)}
                            >
                              {fl.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="bld-locked-note">{copy.bundleLockedNote}</p>
                )}
              </div>

              <p className="bld-footnote">{copy.demoFootnote}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
