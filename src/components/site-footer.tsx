import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/data/catalog";
import { referencePhones, siteCopy } from "@/data/site-copy";

export function SiteFooter({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale];
  const footer = copy.footer;
  const url = (r: string) => (r ? `/${locale}/${r}` : `/${locale}`);

  return (
    <footer className="site-footer">
      <div className="section-inner">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <img
              src="/branding/logo.png"
              alt="AIWA Café"
              width={64}
              height={64}
            />
            <div>
              <h2>{footer.displayTitle}</h2>
              <p className="site-footer__tagline">{footer.brandLine}</p>
            </div>
          </div>
          <Link className="pill yellow site-footer__cta" href={url("menu")}>
            <span>{copy.nav.exploreCta}</span>
            <ArrowUpRight size={18} aria-hidden />
          </Link>
        </div>

        <div className="site-footer__grid">
          <div className="site-footer__col">
            <h3>{footer.navHeading}</h3>
            <ul className="site-footer__list">
              {copy.nav.items.map((item) => (
                <li key={item.route}>
                  <Link href={url(item.route)}>{item.label}</Link>
                </li>
              ))}
              <li>
                <Link href={url("builder")}>{copy.routeLabels.builder}</Link>
              </li>
              <li>
                <Link href={url("gifts")}>{copy.routeLabels.gifts}</Link>
              </li>
              <li>
                <Link href={url("cart")}>{copy.routeLabels.cart}</Link>
              </li>
            </ul>
          </div>

          <div className="site-footer__col">
            <h3>{footer.branchesHeading}</h3>
            <ul className="site-footer__branches">
              {copy.branches.list.map((branch) => (
                <li key={branch.id}>
                  <strong>{branch.name}</strong>
                  <span>
                    {branch.hoursLabel} ·{" "}
                    <bdi dir="ltr">{branch.hoursRange}</bdi>
                  </span>
                  <span className="site-footer__note">
                    {footer.hoursShortNote}
                  </span>
                  <a
                    href={branch.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="site-footer__map-link"
                  >
                    {footer.directionsShort}
                    <ArrowUpRight size={14} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="site-footer__col">
            <h3>{footer.connectHeading}</h3>
            <ul className="site-footer__list">
              {footer.socialLinks.map((social) => (
                <li key={social.href}>
                  <a href={social.href} target="_blank" rel="noreferrer">
                    <span>{social.label}</span>
                    <ArrowUpRight size={14} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>

            <h3 className="site-footer__subhead">{footer.phonesHeading}</h3>
            <ul className="site-footer__phones">
              {referencePhones.map((phone) => (
                <li key={phone}>
                  <bdi dir="ltr">{phone}</bdi>
                </li>
              ))}
            </ul>
            <p className="site-footer__note">{footer.phonesNote}</p>
          </div>

          <div className="site-footer__col site-footer__demo-box">
            <h3>{footer.demoHeading}</h3>
            <p>{footer.demoText}</p>
          </div>
        </div>

        <div className="site-footer__bottom">
          <div id="credits" className="site-footer__credits">
            <span className="site-footer__credits-label">
              {footer.creditsLabel}:
            </span>
            {footer.creditsItems.map((credit, idx) => (
              <span key={credit.href}>
                {idx > 0 && " · "}
                <a href={credit.href} target="_blank" rel="noreferrer">
                  {credit.text}
                </a>{" "}
                (
                <a href={credit.licenseHref} target="_blank" rel="noreferrer">
                  {credit.license}
                </a>
                )
              </span>
            ))}
          </div>
          <p className="site-footer__legal">{footer.demoLegal}</p>
        </div>
      </div>
    </footer>
  );
}
