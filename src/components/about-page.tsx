import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { Locale } from "@/data/catalog";
import { pagesCopy } from "@/data/pages-copy";
import { Page3DHero } from "./page-3d-hero";
import { PageMarquee, PageMotion } from "./page-motion";
import { TiltCard3D } from "./tilt-card-3d";

export function AboutPage({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const all = pagesCopy[locale];
  const copy = all.about;
  const menuHref = `/${locale}/menu`;
  const branchesHref = `/${locale}/branches`;
  const statTargets = [2020, 2, 64, 11];

  return (
    <PageMotion className="pg-shell">
      <Page3DHero
        variant="about"
        ar={ar}
        eyebrow={copy.eyebrow}
        chapters={copy.heroChapters}
        subtitle={copy.subtitle}
        posterSrc="/showcase/story-espresso.webp"
        posterAlt={copy.heroEspressoAlt}
        conceptBadge={all.controls3d.concept3dTag}
        skipLabel={copy.skipLabel}
        skipHref="#about-story"
        controlsCopy={all.controls3d}
        footerSlot={
          <dl className="pg-stats pg-stats--hero">
            {copy.stats.map((stat, i) => (
              <div key={stat.label} className="pg-stat">
                <dt>{stat.label}</dt>
                <dd
                  className="pg-stat-num"
                  data-target={statTargets[i]}
                  data-display={stat.value}
                >
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        }
      />

      <PageMarquee items={copy.marqueeItems} />

      {/* Block 1: Coffee Story (Cream) */}
      <section
        id="about-story"
        className="pg-section pg-section--cream"
        aria-labelledby="about-coffee-h2"
      >
        <div className="section-inner pg-split pg-reveal">
          <div className="pg-split__copy">
            <span className="pg-eyebrow">{copy.coffeeStory.eyebrow}</span>
            <h2 id="about-coffee-h2" className="pg-h2">
              {copy.coffeeStory.title}
            </h2>
            <p className="pg-body">{copy.coffeeStory.body}</p>
            <p className="pg-note">{copy.coffeeStory.note}</p>
          </div>
          <TiltCard3D floatSrc="/showcase/story-espresso.webp" floatDelay={0.2}>
            <figure className="pg-media-frame">
              <img
                src={copy.coffeeStory.imageSrc}
                alt={copy.coffeeStory.imageAlt}
                loading="lazy"
              />
              <figcaption>{copy.coffeeStory.imageBadge}</figcaption>
            </figure>
          </TiltCard3D>
        </div>
      </section>

      {/* Block 2: Cookie Story (Dark) */}
      <section className="pg-section pg-section--dark" aria-labelledby="about-cookie-h2">
        <div className="section-inner pg-split pg-split--reverse pg-reveal">
          <div className="pg-split__copy">
            <span className="pg-eyebrow pg-eyebrow--yellow">
              {copy.cookieStory.eyebrow}
            </span>
            <h2 id="about-cookie-h2" className="pg-h2">
              {copy.cookieStory.title}
            </h2>
            <p className="pg-body">{copy.cookieStory.body}</p>
            <p className="pg-note">{copy.cookieStory.note}</p>
            <div className="pg-inline-concept">
              <img
                src="/showcase/story-cookie-break.webp"
                alt={copy.cookieStory.conceptAlt}
                width={120}
                height={120}
                loading="lazy"
              />
              <span>{copy.conceptBadge}</span>
            </div>
          </div>
          <TiltCard3D
            sheenDark
            floatSrc="/showcase/story-cookie-break.webp"
            floatDelay={0.6}
          >
            <figure className="pg-media-frame pg-media-frame--dark">
              <img
                src={copy.cookieStory.imageSrc}
                alt={copy.cookieStory.imageAlt}
                loading="lazy"
              />
              <figcaption>{copy.cookieStory.imageBadge}</figcaption>
            </figure>
          </TiltCard3D>
        </div>
      </section>

      {/* Block 3: Alexandria Lifestyle (Cream) */}
      <section className="pg-section pg-section--cream" aria-labelledby="about-life-h2">
        <div className="section-inner pg-split pg-reveal">
          <div className="pg-split__copy">
            <span className="pg-eyebrow">{copy.lifestyle.eyebrow}</span>
            <h2 id="about-life-h2" className="pg-h2">
              {copy.lifestyle.title}
            </h2>
            <p className="pg-body">{copy.lifestyle.body}</p>
            <p className="pg-note">{copy.lifestyle.note}</p>
          </div>
          <div className="pg-duo-media">
            <TiltCard3D floatDelay={0.1}>
              <figure className="pg-media-frame">
                <img
                  src={copy.lifestyle.primarySrc}
                  alt={copy.lifestyle.primaryAlt}
                  loading="lazy"
                />
                <figcaption>{copy.lifestyle.primaryCaption}</figcaption>
              </figure>
            </TiltCard3D>
            <TiltCard3D floatDelay={0.4}>
              <figure className="pg-media-frame">
                <img
                  src={copy.lifestyle.secondarySrc}
                  alt={copy.lifestyle.secondaryAlt}
                  loading="lazy"
                />
                <figcaption>{copy.lifestyle.secondaryCaption}</figcaption>
              </figure>
            </TiltCard3D>
          </div>
        </div>
      </section>

      {/* Public Reference Gallery */}
      <section className="pg-section pg-section--soft" aria-labelledby="about-gallery-h2">
        <div className="section-inner">
          <div className="pg-head pg-reveal">
            <span className="pg-eyebrow">{copy.gallery.eyebrow}</span>
            <h2 id="about-gallery-h2" className="pg-h2">
              {copy.gallery.title}
            </h2>
            <p className="pg-body">{copy.gallery.subtitle}</p>
          </div>

          <div className="pg-gallery">
            {copy.gallery.items.map((item, idx) => (
              <TiltCard3D key={item.id} className="pg-reveal" floatDelay={idx * 0.15}>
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

      {/* Yellow Menu CTA */}
      <section className="pg-cta-band" aria-labelledby="about-cta-h2">
        <div className="section-inner pg-cta-band__inner pg-reveal">
          <span className="pg-cta-band__eyebrow">
            <Sparkles size={15} aria-hidden />
            {copy.cta.eyebrow}
          </span>
          <h2 id="about-cta-h2">{copy.cta.title}</h2>
          <p>{copy.cta.subtitle}</p>
          <div className="pg-cta-band__actions">
            <Link className="pill pg-btn-dark" href={menuHref}>
              <span>{copy.cta.primary}</span>
              <ArrowUpRight size={18} aria-hidden />
            </Link>
            <Link className="pill pg-btn-outline-dark" href={branchesHref}>
              <span>{copy.cta.secondary}</span>
              <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </PageMotion>
  );
}
