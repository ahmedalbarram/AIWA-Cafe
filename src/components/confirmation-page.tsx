"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowUpRight, CheckCircle2, Coffee, MapPin, ShieldAlert } from "lucide-react";
import { money, type Locale } from "@/data/catalog";
import { commerceCopy } from "@/data/commerce-copy";
import { siteCopy } from "@/data/site-copy";
import { useDemoOrder } from "@/stores/demo-order";
import { lineKey, lookup, useBag } from "./home-bag";
import { CoffeeTicket3D } from "./coffee-ticket-3d";

export function ConfirmationPage({ locale }: { locale: Locale }) {
  const copy = commerceCopy[locale].confirmation;
  const checkoutCopy = commerceCopy[locale].checkout;
  const branches = siteCopy[locale].branches.list;
  const lastOrder = useDemoOrder((s) => s.lastOrder);
  const clearedRef = useDemoOrder((s) => s.clearedRef);
  const markBagCleared = useDemoOrder((s) => s.markBagCleared);

  // Clear the shopping bag ONLY once confirmation actually renders for this order,
  // avoiding any premature EGP 0 flash on the checkout page during route transition.
  useEffect(() => {
    if (!lastOrder) return;
    if (clearedRef === lastOrder.reference) return;
    useBag.getState().clear();
    markBagCleared(lastOrder.reference);
  }, [lastOrder, clearedRef, markBagCleared]);

  if (!lastOrder) {
    return (
      <div className="cm-page-shell">
        <div className="cm-empty-card">
          <Coffee size={48} aria-hidden />
          <span className="cm-card-eyebrow">{copy.missingEyebrow}</span>
          <h2>{copy.missingTitle}</h2>
          <p>{copy.missingDesc}</p>
          <div className="cm-confirm-actions">
            <Link className="pill yellow" href={`/${locale}/menu`}>
              <span>{copy.startDemo}</span>
              <ArrowUpRight size={17} aria-hidden />
            </Link>
            <Link className="pill cm-outline-btn" href={`/${locale}`}>
              {copy.backHome}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const branch =
    branches.find((b) => b.id === lastOrder.branchId) ?? branches[0];
  const pickup =
    checkoutCopy.pickupSlots.find((s) => s.id === lastOrder.pickupSlot) ??
    checkoutCopy.pickupSlots[0];
  const payment =
    checkoutCopy.paymentMethods.find((m) => m.id === lastOrder.paymentMethod) ??
    checkoutCopy.paymentMethods[0];

  return (
    <div className="cm-page-shell">
      <div className="cm-confirm-card">
        <div className="cm-confirm-hero">
          <img
            className="cm-confirm-3d cm-confirm-3d--left"
            src="/showcase/story-espresso.webp"
            alt=""
            width={180}
            height={180}
            aria-hidden
          />
          <img
            className="cm-confirm-3d cm-confirm-3d--right"
            src="/showcase/story-cookie-break.webp"
            alt=""
            width={180}
            height={180}
            aria-hidden
          />
          <div className="cm-celebrate" aria-hidden>
            <span className="cm-burst-dot cm-burst-1" />
            <span className="cm-burst-dot cm-burst-2" />
            <span className="cm-burst-dot cm-burst-3" />
            <span className="cm-burst-dot cm-burst-4" />
            <CheckCircle2 size={56} className="cm-confirm-icon" />
          </div>

          <div className="cm-demo-badge-lg">
            <ShieldAlert size={18} aria-hidden />
            <span>{copy.badge}</span>
          </div>

          <h2>{copy.title}</h2>
          <p>{copy.subtitle}</p>

          <div className="cm-ref-box">
            <span>{copy.refLabel}</span>
            <strong dir="ltr">{lastOrder.reference}</strong>
          </div>
        </div>

        <CoffeeTicket3D
          locale={locale}
          reference={lastOrder.reference}
          branchName={branch.name}
          branchPlusCode={branch.plusCode}
          pickupLabel={pickup.label}
          itemCount={lastOrder.lines.reduce((s, l) => s + l.qty, 0)}
          totalText={money(lastOrder.subtotalPiastres, locale)}
          guestName={lastOrder.customerName}
          copy={copy.ticket}
        />

        <div className="cm-confirm-details">
          <div className="cm-review-grid">
            <div className="cm-review-block">
              <span className="cm-review-label">{copy.branchLabel}</span>
              <strong>{branch.name}</strong>
              <small>{branch.address}</small>
              <a
                className="cm-maps-inline"
                href={branch.mapsUrl}
                target="_blank"
                rel="noreferrer"
              >
                <MapPin size={14} aria-hidden />
                <span>{copy.directions}</span>
                <ArrowUpRight size={14} aria-hidden />
              </a>
            </div>

            <div className="cm-review-block">
              <span className="cm-review-label">{copy.pickupLabel}</span>
              <strong>{pickup.label}</strong>
              <small>{pickup.desc}</small>
            </div>

            <div className="cm-review-block">
              <span className="cm-review-label">{copy.paymentLabel}</span>
              <strong>{payment.label}</strong>
            </div>

            <div className="cm-review-block">
              <span className="cm-review-label">{copy.guestLabel}</span>
              <strong>{lastOrder.customerName}</strong>
              <small>
                <bdi dir="ltr">{lastOrder.customerPhone}</bdi>
              </small>
              {lastOrder.notes && (
                <small>
                  {copy.notesLabel}: {lastOrder.notes}
                </small>
              )}
            </div>
          </div>

          <div className="cm-confirm-items">
            <h3>{copy.itemsLabel}</h3>
            <ul className="cm-mini-lines">
              {lastOrder.lines.map((line) => {
                const found = lookup(line);
                if (!found) return null;
                return (
                  <li key={lineKey(line)}>
                    <div>
                      <strong>
                        {line.qty}× {found.item.name[locale]}
                      </strong>
                      {(found.variant || found.addons.length > 0) && (
                        <small>
                          {[
                            found.variant?.[locale],
                            ...found.addons.map((a) => a[locale]),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </small>
                      )}
                    </div>
                    <bdi>{money(line.lineTotal, locale)}</bdi>
                  </li>
                );
              })}
            </ul>
            <div className="cm-summary-total cm-confirm-total">
              <span>{copy.totalLabel}</span>
              <bdi>{money(lastOrder.subtotalPiastres, locale)}</bdi>
            </div>
          </div>

          <div className="cm-confirm-actions">
            <Link className="pill yellow" href={`/${locale}`}>
              {copy.backHome}
            </Link>
            <Link className="pill cm-outline-btn" href={`/${locale}/menu`}>
              <span>{copy.browseMenu}</span>
              <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
