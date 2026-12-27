"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Clock,
  MapPin,
  Phone,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import type { Locale } from "@/data/catalog";
import { pagesCopy } from "@/data/pages-copy";
import { siteLinks } from "@/data/site-copy";
import { useDemoOrder } from "@/stores/demo-order";
import { Page3DHero } from "./page-3d-hero";
import { PageMarquee, PageMotion } from "./page-motion";
import { TiltCard3D } from "./tilt-card-3d";
import { BranchLocatorCompare } from "./branch-locator-compare";

export function BranchesPage({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const all = pagesCopy[locale];
  const copy = all.branches;
  const preferredBranch = useDemoOrder((s) => s.preferredBranch);
  const setPreferredBranch = useDemoOrder((s) => s.setPreferredBranch);
  const activeBranchName =
    copy.list.find((b) => b.id === preferredBranch)?.name ?? copy.list[0].name;

  function handleSelect(id: "stanley" | "sidi-gaber", name: string) {
    setPreferredBranch(id);
    toast.success(copy.selectedToast(name));
  }

  return (
    <PageMotion className="pg-shell">
      <Page3DHero
        variant="branches"
        ar={ar}
        eyebrow={copy.eyebrow}
        chapters={copy.heroChapters}
        subtitle={copy.subtitle}
        posterSrc="/showcase/badge-pin.webp"
        posterAlt={copy.title}
        conceptBadge={all.controls3d.concept3dTag}
        skipLabel={copy.skipLabel}
        skipHref="#branches-list"
        controlsCopy={all.controls3d}
        footerSlot={
          <div className="pg-hero-meta">
            <span className="pg-pill-dark">
              <Store size={15} aria-hidden />
              <span>
                {copy.activeLabel}: <strong>{activeBranchName}</strong>
              </span>
            </span>
          </div>
        }
      />

      <PageMarquee items={copy.marqueeItems} />

      {/* Two Branch Feature Cards */}
      <section
        id="branches-list"
        className="pg-section pg-section--cream"
        aria-label={copy.title}
      >
        <div className="section-inner">
          <div className="pg-notice-banner pg-reveal">
            <AlertTriangle size={18} aria-hidden />
            <p>{copy.menuNotice}</p>
          </div>

          <div className="pg-branches-grid">
            {copy.list.map((branch, idx) => {
              const isSelected = preferredBranch === branch.id;
              const mapsUrl =
                branch.id === "stanley"
                  ? siteLinks.mapsStanley
                  : siteLinks.mapsSidiGaber;

              return (
                <TiltCard3D
                  key={branch.id}
                  className="pg-reveal pg-tilt--fill"
                  floatSrc="/showcase/badge-pin.webp"
                  floatDelay={idx * 0.45}
                >
                  <article
                    className={`pg-branch-card${isSelected ? " is-selected" : ""}`}
                  >
                    {branch.mediaKind === "reference" && branch.mediaSrc ? (
                      <figure className="pg-branch-media">
                        <img src={branch.mediaSrc} alt={branch.mediaAlt} />
                        <figcaption>{branch.mediaBadge}</figcaption>
                      </figure>
                    ) : (
                      <div
                        className="pg-branch-placeholder"
                        role="img"
                        aria-label={branch.mediaAlt}
                      >
                        <span className="pg-branch-placeholder__icon">
                          <MapPin size={30} aria-hidden />
                        </span>
                        <strong>{branch.placeholderTitle}</strong>
                        <p>{branch.placeholderSubtitle}</p>
                        <div className="pg-branch-placeholder__coords">
                          <bdi dir="ltr">{branch.plusCode}</bdi>
                          {branch.coordinates && (
                            <>
                              <span> · </span>
                              <bdi dir="ltr">{branch.coordinates}</bdi>
                            </>
                          )}
                        </div>
                        <span className="pg-branch-placeholder__badge">
                          {branch.mediaBadge}
                        </span>
                      </div>
                    )}

                    <div className="pg-branch-body">
                      <div className="pg-branch-head">
                        <span className="pg-branch-tag">{branch.areaTag}</span>
                        {isSelected && (
                          <span className="pg-selected-chip">
                            <Check size={14} aria-hidden />
                            {copy.selectedBadge}
                          </span>
                        )}
                      </div>

                      <h2>{branch.name}</h2>
                      <p className="pg-branch-address">{branch.address}</p>
                      <p className="pg-branch-plus">
                        <bdi dir="ltr">{branch.plusCode}</bdi> · {branch.areaDetail}
                      </p>

                      <div className="pg-branch-hours">
                        <Clock size={18} aria-hidden />
                        <div>
                          <strong>
                            {branch.hoursLabel} ·{" "}
                            <bdi dir="ltr">{branch.hoursRange}</bdi>
                          </strong>
                          <span>{branch.hoursNote}</span>
                        </div>
                      </div>

                      <ul className="pg-service-list">
                        {branch.services.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>

                      <p className="pg-branch-caveat">{branch.caveat}</p>

                      <div className="pg-branch-actions">
                        <button
                          type="button"
                          className={`pill ${isSelected ? "pg-btn-dark" : "pg-btn-yellow"}`}
                          aria-pressed={isSelected}
                          onClick={() => handleSelect(branch.id, branch.name)}
                        >
                          {isSelected && <Check size={16} aria-hidden />}
                          <span>
                            {isSelected ? copy.selectedBadge : copy.selectCta}
                          </span>
                        </button>

                        <a
                          className="pill pg-btn-outline-dark"
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <span>{copy.directionsCta}</span>
                          <ArrowUpRight size={16} aria-hidden />
                        </a>
                      </div>

                      <div className="pg-branch-links">
                        <Link href={`/${locale}/menu`}>
                          {copy.openMenuCta} <ArrowUpRight size={14} aria-hidden />
                        </Link>
                        <Link href={`/${locale}/checkout`}>
                          {copy.goCheckoutCta}{" "}
                          <ArrowUpRight size={14} aria-hidden />
                        </Link>
                      </div>
                    </div>
                  </article>
                </TiltCard3D>
              );
            })}
          </div>
        </div>
      </section>

      {/* Nearest Branch Finder & Stanley vs Sidi Gaber Comparison */}
      <BranchLocatorCompare locale={locale} />

      {/* Dark Reference Contact & Hours Discrepancy Panel */}
      <section className="pg-section pg-section--dark" aria-labelledby="discrepancy-h2">
        <div className="section-inner">
          <div className="pg-head pg-reveal">
            <span className="pg-eyebrow pg-eyebrow--yellow">
              {copy.discrepancy.eyebrow}
            </span>
            <h2 id="discrepancy-h2" className="pg-h2">
              {copy.discrepancy.title}
            </h2>
            <p className="pg-body">{copy.discrepancy.subtitle}</p>
          </div>

          <div className="pg-discrepancy-grid">
            <TiltCard3D sheenDark className="pg-reveal pg-tilt--fill">
              <div className="pg-dark-card pg-card-fill">
                <h3>
                  <Phone size={18} aria-hidden />
                  {copy.discrepancy.phonesHeading}
                </h3>
                <ul className="pg-phone-list">
                  {copy.discrepancy.phones.map((item) => (
                    <li key={item.number}>
                      <bdi dir="ltr" className="pg-phone-num">
                        {item.number}
                      </bdi>
                      <span className="pg-phone-meta">
                        <strong>{item.source}</strong> · {item.note}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </TiltCard3D>

            <TiltCard3D sheenDark className="pg-reveal pg-tilt--fill" floatDelay={0.25}>
              <div className="pg-dark-card pg-card-fill">
                <h3>
                  <Clock size={18} aria-hidden />
                  {copy.discrepancy.hoursHeading}
                </h3>
                <ul className="pg-hours-list">
                  {copy.discrepancy.hoursItems.map((row) => (
                    <li key={row.label}>
                      <span>{row.label}</span>
                      <bdi dir="ltr">{row.value}</bdi>
                    </li>
                  ))}
                </ul>
                <p className="pg-dark-footnote">{copy.discrepancy.hoursFootnote}</p>
              </div>
            </TiltCard3D>
          </div>
        </div>
      </section>
    </PageMotion>
  );
}
