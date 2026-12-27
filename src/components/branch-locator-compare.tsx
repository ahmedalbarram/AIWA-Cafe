"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowUpRight,
  Car,
  Check,
  Footprints,
  LocateFixed,
  MapPin,
  Navigation,
  ShieldCheck,
} from "lucide-react";
import type { Locale } from "@/data/catalog";
import { siteLinks } from "@/data/site-copy";
import {
  ALEX_LANDMARKS,
  rankBranches,
  type RankedBranch,
} from "@/lib/branch-distance";
import { useDemoOrder } from "@/stores/demo-order";

interface BranchLocatorCompareProps {
  locale: Locale;
}

const copyByLocale = {
  en: {
    locEyebrow: "Smart Branch Finder",
    locTitle: "Find Your Nearest AIWA.",
    locSub:
      "Calculate approximate straight-line distance & ETA to Stanley and Sidi Gaber directly in your browser — zero coordinates are saved or sent to any server.",
    gpsBtn: "Use my location",
    gpsLoading: "Checking location…",
    gpsPrivacy: "Runs strictly locally in your browser. Prompted only when you click.",
    gpsDenied:
      "Location access was denied or unavailable. Try any Alexandria landmark below instead.",
    gpsUnsupported:
      "Geolocation isn't supported in this browser. Pick an Alexandria landmark below.",
    testLabel: "Or test from an Alexandria landmark:",
    fromLabel: "Calculated from:",
    yourGps: "Your current device location",
    nearestBadge: "Nearest Branch",
    walkLabel: "min walk",
    driveLabel: "min drive",
    kmUnit: "km",
    etaNote: "Straight-line estimate — check Google Maps for live traffic.",
    selectBtn: "Select for pickup",
    selectedBtn: "Selected for pickup",
    mapsBtn: "Directions",
    selectedToast: (name: string) => `${name} selected for simulated pickup`,
    names: {
      stanley: "Stanley",
      "sidi-gaber": "Sidi Gaber Railway Station",
    },
    cmpEyebrow: "Side-by-Side Comparison",
    cmpTitle: "Stanley vs Sidi Gaber.",
    cmpSub:
      "Choose the right stop based on verified directory details and public AIWA references.",
    cmpColFeature: "Feature",
    cmpRows: [
      {
        label: "Best For",
        stanley: "Corniche hangout, remote work & studying",
        sidi: "Fast commuter & traveler coffee stop",
      },
      {
        label: "Listed Hours",
        stanley: "08:00–01:00 (confirm with management)",
        sidi: "07:00–23:00 (confirm with management)",
      },
      {
        label: "Focus Zone",
        stanley: "Promoted in public brand content",
        sidi: "Not confirmed at railway station",
      },
      {
        label: "Workshops",
        stanley: "Hosted archived Artiva Mosaic Workshop",
        sidi: "Not listed",
      },
      {
        label: "Menu Snapshot",
        stanley: "Unconfirmed (demo reuses Sidi Gaber menu)",
        sidi: "Source of 17 Oct 2026 reference snapshot",
      },
      {
        label: "Plus Code",
        stanley: "6XJ3+XGM · Fleming / Stanley",
        sidi: "6W9V+P68 · Sidi Gaber Station",
      },
    ],
  },
  ar: {
    locEyebrow: "محدّد أقرب فرع",
    locTitle: "اعرف أقرب فرع أيوة ليك.",
    locSub:
      "احسب المسافة والوقت التقريبي بينك وبين ستانلي وسيدي جابر مباشرة جوه متصفحك — مفيش أي موقع أو إحداثيات بتتبعت أو تتحفظ في أي مكان.",
    gpsBtn: "استخدم موقعي الحالي",
    gpsLoading: "جاري تحديد الموقع…",
    gpsPrivacy: "بيشتغل محليًا في متصفحك فقط، ومش بيطلب الإذن غير لما تضغط.",
    gpsDenied:
      "تعذّر الوصول للموقع أو تم رفض الإذن. جرّب أي معلم من معالم إسكندرية تحت.",
    gpsUnsupported:
      "المتصفح مش بيدعم تحديد الموقع. اختار أي معلم من معالم إسكندرية تحت.",
    testLabel: "أو جرّب فورًا من معلم مشهور في إسكندرية:",
    fromLabel: "الحساب من:",
    yourGps: "موقع جهازك الحالي",
    nearestBadge: "الأقرب ليك",
    walkLabel: "دقيقة مشي",
    driveLabel: "دقيقة عربية",
    kmUnit: "كم",
    etaNote: "تقدير تقريبي بخط مستقيم — افتح Google Maps للزحمة والطريق الفعلي.",
    selectBtn: "اختار للاستلام",
    selectedBtn: "مختار للاستلام",
    mapsBtn: "الاتجاهات",
    selectedToast: (name: string) => `تم اختيار فرع ${name} للاستلام التجريبي`,
    names: {
      stanley: "ستانلي",
      "sidi-gaber": "محطة سيدي جابر",
    },
    cmpEyebrow: "مقارنة سريعة",
    cmpTitle: "ستانلي vs سيدي جابر.",
    cmpSub:
      "اعرف أنسب فرع لمشوارك بناءً على البيانات المرجعية المتاحة للفرعين.",
    cmpColFeature: "المقارنة",
    cmpRows: [
      {
        label: "الأنسب لـ",
        stanley: "قعدة الكورنيش، المذاكرة والشغل",
        sidi: "وقفة قهوة سريعة للمسافرين والقطر",
      },
      {
        label: "المواعيد المرجعية",
        stanley: "08:00–01:00 (تحتاج تأكيد الإدارة)",
        sidi: "07:00–23:00 (تحتاج تأكيد الإدارة)",
      },
      {
        label: "Focus Zone",
        stanley: "اتروّجت في محتوى البراند العام",
        sidi: "غير مؤكدة داخل المحطة",
      },
      {
        label: "الورش والفعاليات",
        stanley: "استضافت ورشة Artiva الأرشيفية",
        sidi: "غير مذكورة",
      },
      {
        label: "مصدر المنيو",
        stanley: "غير مؤكد (الديمو يستخدم سيدي جابر)",
        sidi: "مصدر لقطة ١٧ أكتوبر ٢٠٢٦ المرجعية",
      },
      {
        label: "Plus Code",
        stanley: "6XJ3+XGM · فلمنج / ستانلي",
        sidi: "6W9V+P68 · محطة سيدي جابر",
      },
    ],
  },
} as const;

export function BranchLocatorCompare({ locale }: BranchLocatorCompareProps) {
  const ar = locale === "ar";
  const copy = copyByLocale[locale];
  const preferredBranch = useDemoOrder((s) => s.preferredBranch);
  const setPreferredBranch = useDemoOrder((s) => s.setPreferredBranch);

  const [loadingGps, setLoadingGps] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [originLabel, setOriginLabel] = useState("");
  const [activeLandmark, setActiveLandmark] = useState<string | null>(null);
  const [ranked, setRanked] = useState<RankedBranch[] | null>(null);

  function handleLandmark(id: string) {
    const lm = ALEX_LANDMARKS.find((l) => l.id === id);
    if (!lm) return;
    setErrorMsg("");
    setActiveLandmark(id);
    setOriginLabel(lm.label[locale]);
    setRanked(rankBranches(lm.lat, lm.lng));
  }

  function handleUseGps() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErrorMsg(copy.gpsUnsupported);
      return;
    }
    setLoadingGps(true);
    setErrorMsg("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLoadingGps(false);
        setActiveLandmark("gps");
        setOriginLabel(copy.yourGps);
        setRanked(rankBranches(pos.coords.latitude, pos.coords.longitude));
      },
      () => {
        setLoadingGps(false);
        setErrorMsg(copy.gpsDenied);
      },
      { timeout: 10000, maximumAge: 60000 },
    );
  }

  function handleSelect(id: "stanley" | "sidi-gaber") {
    setPreferredBranch(id);
    toast.success(copy.selectedToast(copy.names[id]));
  }

  return (
    <section
      id="nearest-branch"
      className="pg-section pg-section--locator"
      aria-labelledby="locator-h2"
      dir={ar ? "rtl" : "ltr"}
    >
      <div className="section-inner">
        {/* Nearest Branch Finder */}
        <div className="bl-finder pg-reveal">
          <div className="bl-head">
            <span className="pg-eyebrow">
              <Navigation size={14} aria-hidden />
              {copy.locEyebrow}
            </span>
            <h2 id="locator-h2" className="pg-h2">
              {copy.locTitle}
            </h2>
            <p className="pg-body">{copy.locSub}</p>
          </div>

          <div className="bl-controls">
            <button
              type="button"
              className="pill pg-btn-yellow bl-gps-btn"
              onClick={handleUseGps}
              disabled={loadingGps}
            >
              <LocateFixed size={17} aria-hidden />
              <span>{loadingGps ? copy.gpsLoading : copy.gpsBtn}</span>
            </button>
            <span className="bl-privacy">
              <ShieldCheck size={14} aria-hidden />
              <span>{copy.gpsPrivacy}</span>
            </span>
          </div>

          <div className="bl-landmarks">
            <span className="bl-landmarks__label">{copy.testLabel}</span>
            <div className="bl-landmarks__row">
              {ALEX_LANDMARKS.map((lm) => {
                const active = activeLandmark === lm.id;
                return (
                  <button
                    key={lm.id}
                    type="button"
                    className={`bl-chip${active ? " is-active" : ""}`}
                    aria-pressed={active}
                    onClick={() => handleLandmark(lm.id)}
                  >
                    <MapPin size={14} aria-hidden />
                    <span>{lm.label[locale]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <p className="bl-error" role="alert">
              {errorMsg}
            </p>
          )}

          {ranked && (
            <div className="bl-results">
              <p className="bl-origin">
                {copy.fromLabel} <strong>{originLabel}</strong>
              </p>
              <div className="bl-result-grid">
                {ranked.map((r) => {
                  const isSel = preferredBranch === r.id;
                  const mapsUrl =
                    r.id === "stanley"
                      ? siteLinks.mapsStanley
                      : siteLinks.mapsSidiGaber;
                  return (
                    <article
                      key={r.id}
                      className={`bl-card${r.isNearest ? " is-nearest" : ""}`}
                    >
                      <div className="bl-card__top">
                        <h3>{copy.names[r.id]}</h3>
                        {r.isNearest && (
                          <span className="bl-nearest-badge">
                            {copy.nearestBadge}
                          </span>
                        )}
                      </div>

                      <div className="bl-metrics">
                        <strong className="bl-km">
                          <bdi dir="ltr">{r.distanceKm}</bdi> {copy.kmUnit}
                        </strong>
                        <span className="bl-eta">
                          <Car size={15} aria-hidden />
                          <span>
                            ~{r.driveMin} {copy.driveLabel}
                          </span>
                        </span>
                        <span className="bl-eta">
                          <Footprints size={15} aria-hidden />
                          <span>
                            ~{r.walkMin} {copy.walkLabel}
                          </span>
                        </span>
                      </div>

                      <div className="bl-card__actions">
                        <button
                          type="button"
                          className={`pill ${isSel ? "pg-btn-dark" : "pg-btn-yellow"}`}
                          aria-pressed={isSel}
                          onClick={() => handleSelect(r.id)}
                        >
                          {isSel && <Check size={15} aria-hidden />}
                          <span>{isSel ? copy.selectedBtn : copy.selectBtn}</span>
                        </button>
                        <a
                          className="pill pg-btn-outline-dark"
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <span>{copy.mapsBtn}</span>
                          <ArrowUpRight size={15} aria-hidden />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
              <p className="bl-eta-note">{copy.etaNote}</p>
            </div>
          )}
        </div>

        {/* Stanley vs Sidi Gaber Comparison Matrix */}
        <div className="bl-compare pg-reveal">
          <div className="bl-head">
            <span className="pg-eyebrow">{copy.cmpEyebrow}</span>
            <h2 className="pg-h2">{copy.cmpTitle}</h2>
            <p className="pg-body">{copy.cmpSub}</p>
          </div>

          <div className="bl-table-wrap">
            <table className="bl-table">
              <thead>
                <tr>
                  <th scope="col">{copy.cmpColFeature}</th>
                  <th scope="col">{copy.names.stanley}</th>
                  <th scope="col">{copy.names["sidi-gaber"]}</th>
                </tr>
              </thead>
              <tbody>
                {copy.cmpRows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    <td>{row.stanley}</td>
                    <td>{row.sidi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
