import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { Locale } from "@/data/catalog";
import { pagesCopy } from "@/data/pages-copy";

export function AboutPage({ locale }: { locale: Locale }) {
  const copy = pagesCopy[locale].about;
  const menuHref = `/${locale}/menu`;
  const branchesHref = `/${locale}/branches`;

  return (
    <div className="pg-shell">
      {/* Dark Cinematic Hero */}
      <section className="pg-hero pg-hero--dark" aria-labelledby="about-hero-h1">
        <div className="section-inner pg-hero__grid">
          <div className="pg-hero__copy">
            <span className="pg-eyebrow pg-eyebrow--yellow">{copy.eyebrow}</span>
            <h1 id="about-hero-h1" className="pg-title">
              {copy.title}
              <br />
              <em>{copy.titleEm}</em>
            </h1>
            <p className="pg-subtitle">{copy.subtitle}</p>
            <span className="pg-badge pg-badge--glass">
              {copy.conceptBadge}
            </span>

            <dl className="pg-stats">
              {copy.stats.map((stat) => (
                <div key={stat.label} className="pg-stat">
                  <dt>{stat.label}</dt>
                  <dd>{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="pg-hero__visuals">
            <figure className="pg-float-card pg-float-card--main">
              <img
                src="/showcase/story-espresso.webp"
                alt={copy.heroEspressoAlt}
                width={640}
                height={640}
              />
            </figure>
            <figure className="pg-float-card pg-float-card--accent">
              <img
                src="/showcase/story-cookie-break.webp"
                alt={copy.heroCookieAlt}
                width={640}
                height={640}
              />
            </figure>
          </div>
        </div>
      </section>

      {/* Block 1: Coffee Story (Cream) */}
      <section className="pg-section pg-section--cream" aria-labelledby="about-coffee-h2">
        <div className="section-inner pg-split">
          <div className="pg-split__copy">
            <span className="pg-eyebrow">{copy.coffeeStory.eyebrow}</span>
            <h2 id="about-coffee-h2" className="pg-h2">
              {copy.coffeeStory.title}
            </h2>
            <p className="pg-body">{copy.coffeeStory.body}</p>
            <p className="pg-note">{copy.coffeeStory.note}</p>
          </div>
          <figure className="pg-media-frame">
            <img
              src={copy.coffeeStory.imageSrc}
              alt={copy.coffeeStory.imageAlt}
              loading="lazy"
            />
            <figcaption>{copy.coffeeStory.imageBadge}</figcaption>
          </figure>
        </div>
      </section>

      {/* Block 2: Cookie Story (Dark) */}
      <section className="pg-section pg-section--dark" aria-labelledby="about-cookie-h2">
        <div className="section-inner pg-split pg-split--reverse">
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
          <figure className="pg-media-frame pg-media-frame--dark">
            <img
              src={copy.cookieStory.imageSrc}
              alt={copy.cookieStory.imageAlt}
              loading="lazy"
            />
            <figcaption>{copy.cookieStory.imageBadge}</figcaption>
          </figure>
        </div>
      </section>

      {/* Block 3: Alexandria Lifestyle (Cream) */}
      <section className="pg-section pg-section--cream" aria-labelledby="about-life-h2">
        <div className="section-inner pg-split">
          <div className="pg-split__copy">
            <span className="pg-eyebrow">{copy.lifestyle.eyebrow}</span>
            <h2 id="about-life-h2" className="pg-h2">
              {copy.lifestyle.title}
            </h2>
            <p className="pg-body">{copy.lifestyle.body}</p>
            <p className="pg-note">{copy.lifestyle.note}</p>
          </div>
          <div className="pg-duo-media">
            <figure className="pg-media-frame">
              <img
                src={copy.lifestyle.primarySrc}
                alt={copy.lifestyle.primaryAlt}
                loading="lazy"
              />
              <figcaption>{copy.lifestyle.primaryCaption}</figcaption>
            </figure>
            <figure className="pg-media-frame">
              <img
                src={copy.lifestyle.secondarySrc}
                alt={copy.lifestyle.secondaryAlt}
                loading="lazy"
              />
              <figcaption>{copy.lifestyle.secondaryCaption}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Public Reference Gallery */}
      <section className="pg-section pg-section--soft" aria-labelledby="about-gallery-h2">
        <div className="section-inner">
          <div className="pg-head">
            <span className="pg-eyebrow">{copy.gallery.eyebrow}</span>
            <h2 id="about-gallery-h2" className="pg-h2">
              {copy.gallery.title}
            </h2>
            <p className="pg-body">{copy.gallery.subtitle}</p>
          </div>

          <div className="pg-gallery">
            {copy.gallery.items.map((item) => (
              <figure key={item.id} className="pg-gallery__card">
                <div className="pg-gallery__img">
                  <img src={item.src} alt={item.alt} loading="lazy" />
                  <span className="pg-gallery__tag">{item.tag}</span>
                </div>
                <figcaption>{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Yellow Menu CTA */}
      <section className="pg-cta-band" aria-labelledby="about-cta-h2">
        <div className="section-inner pg-cta-band__inner">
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
    </div>
  );
}
