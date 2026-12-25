import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  Clock,
  Coffee,
  Laptop,
  MapPin,
  Sparkles,
} from "lucide-react";
import type { Locale } from "@/data/catalog";
import { siteCopy } from "@/data/site-copy";

export function HomeStorySections({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale];
  const url = (r: string) => (r ? `/${locale}/${r}` : `/${locale}`);

  const experienceIcon = (id: "focus" | "pickup" | "workshop") => {
    if (id === "focus") return <Laptop size={22} aria-hidden />;
    if (id === "pickup") return <Coffee size={22} aria-hidden />;
    return <CalendarClock size={22} aria-hidden />;
  };

  return (
    <div className="home-complete">
      {/* Section 6: Coffee & Cookies Story */}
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
                  <dd>{stat.value}</dd>
                </div>
              ))}
            </dl>

            <Link className="pill yellow section-cta" href={url("about")}>
              <span>{copy.story.cta}</span>
              <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>

          <div className="story-visuals">
            <figure className="story-card story-card--coffee">
              <img
                src="/showcase/story-espresso.webp"
                alt={copy.story.coffeeCaption}
                width={640}
                height={640}
                loading="lazy"
              />
              <figcaption>{copy.story.coffeeCaption}</figcaption>
            </figure>
            <figure className="story-card story-card--cookie">
              <img
                src="/showcase/story-cookie-break.webp"
                alt={copy.story.cookieCaption}
                width={640}
                height={640}
                loading="lazy"
              />
              <figcaption>{copy.story.cookieCaption}</figcaption>
            </figure>
            <p className="story-visual-note">{copy.story.visualNote}</p>
          </div>
        </div>
      </section>

      {/* Section 7: More Than Coffee */}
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
            {copy.more.items.map((item) => (
              <article
                key={item.id}
                className={`more-card${item.badge ? " more-card--past" : ""}`}
              >
                <div className="more-card__top">
                  <span className="more-card__icon">
                    {experienceIcon(item.id)}
                  </span>
                  {item.badge && (
                    <span className="more-card__badge">{item.badge}</span>
                  )}
                </div>
                <span className="more-card__eyebrow">{item.eyebrow}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="more-card__meta">
                  <span>{item.meta}</span>
                  {item.note && <strong>{item.note}</strong>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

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
            {copy.branches.list.map((branch) => (
              <article key={branch.id} className="branch-card">
                <div className="branch-card__head">
                  <span className="branch-card__tag">{branch.areaTag}</span>
                  <MapPin size={22} aria-hidden className="branch-card__pin" />
                </div>

                <h3>{branch.name}</h3>
                <p className="branch-card__address">{branch.address}</p>
                <p className="branch-card__plus">
                  <bdi dir="ltr">{branch.plusCode}</bdi> · {branch.areaDetail}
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

                <a
                  className="pill branch-card__directions"
                  href={branch.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{branch.directionsLabel}</span>
                  <ArrowUpRight size={16} aria-hidden />
                </a>
              </article>
            ))}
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
