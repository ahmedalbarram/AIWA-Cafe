"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  MapPin,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Store,
} from "lucide-react";
import { money, type Locale } from "@/data/catalog";
import { commerceCopy } from "@/data/commerce-copy";
import { siteCopy } from "@/data/site-copy";
import {
  generateDemoReference,
  useDemoOrder,
  type DemoReceipt,
  type PaymentMethod,
  type PickupSlot,
} from "@/stores/demo-order";
import { lineKey, lookup, useBag } from "./home-bag";

const emptySubscribe = () => () => {};

interface CheckoutValues {
  branchId: "stanley" | "sidi-gaber";
  pickupSlot: PickupSlot;
  customerName: string;
  customerPhone: string;
  notes: string;
  paymentMethod: PaymentMethod;
}

export function CheckoutPage({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const copy = commerceCopy[locale].checkout;
  const branches = siteCopy[locale].branches.list;
  const router = useRouter();

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { lines } = useBag();
  const preferredBranch = useDemoOrder((s) => s.preferredBranch);
  const setLastOrder = useDemoOrder((s) => s.setLastOrder);

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<DemoReceipt | null>(null);

  useEffect(() => {
    void useBag.persist.rehydrate();
  }, []);

  const schema = useMemo(
    () =>
      z.object({
        branchId: z.enum(["stanley", "sidi-gaber"], {
          message: copy.errors.branchRequired,
        }),
        pickupSlot: z.enum(["asap", "30min", "60min"]),
        customerName: z.string().trim().min(2, copy.errors.nameRequired).max(60),
        customerPhone: z
          .string()
          .trim()
          .regex(/^01[0125]\d{8}$/, copy.errors.phoneInvalid),
        notes: z.string().max(200, copy.errors.notesTooLong),
        paymentMethod: z.enum(["counter", "card-on-pickup"]),
      }),
    [copy.errors],
  );

  const {
    register,
    handleSubmit,
    trigger,
    control,
    setValue,
    formState: { errors, dirtyFields },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      branchId: preferredBranch,
      pickupSlot: "asap",
      customerName: "",
      customerPhone: "",
      notes: "",
      paymentMethod: "counter",
    },
    mode: "onTouched",
  });

  useEffect(() => {
    if (!dirtyFields.branchId) {
      setValue("branchId", preferredBranch);
    }
  }, [preferredBranch, dirtyFields.branchId, setValue]);

  const values = useWatch({ control });
  const units = lines.reduce((sum, l) => sum + l.qty, 0);
  const subtotal = lines.reduce(
    (sum, l) => sum + (lookup(l)?.unitPrice ?? 0) * l.qty,
    0,
  );

  async function goNext() {
    if (step === 0) {
      const ok = await trigger(["branchId", "pickupSlot"]);
      if (ok) setStep(1);
    } else if (step === 1) {
      const ok = await trigger(["customerName", "customerPhone", "notes"]);
      if (ok) setStep(2);
    } else if (step === 2) {
      const ok = await trigger(["paymentMethod"]);
      if (ok) setStep(3);
    }
  }

  function fillSample() {
    setValue("customerName", ar ? "ضيف تجريبي" : "Demo Guest", {
      shouldValidate: true,
    });
    setValue("customerPhone", "01000000000", { shouldValidate: true });
    setValue(
      "notes",
      ar ? "ثلج أقل (ملاحظة تجريبية)" : "Less ice (demo note)",
      { shouldValidate: true },
    );
  }

  function onSubmit(data: CheckoutValues) {
    if (step !== 3 || submitting || units === 0) return;
    setSubmitting(true);

    const receiptLines = lines
      .map((l) => {
        const found = lookup(l);
        if (!found) return null;
        return {
          ...l,
          unitPrice: found.unitPrice,
          lineTotal: found.unitPrice * l.qty,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const receipt: DemoReceipt = {
      reference: generateDemoReference(),
      createdAt: new Date().toISOString(),
      branchId: data.branchId,
      pickupSlot: data.pickupSlot,
      paymentMethod: data.paymentMethod,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      notes: data.notes ?? "",
      lines: receiptLines,
      subtotalPiastres: receiptLines.reduce((sum, l) => sum + l.lineTotal, 0),
    };

    // Snapshot summary locally so the checkout sidebar NEVER flashes EGP 0
    // during navigation. The bag clears only after Confirmation mounts.
    setSubmittedOrder(receipt);
    setLastOrder(receipt);
    router.push(`/${locale}/order-confirmation`);
  }

  if (!mounted) {
    return (
      <div className="cm-page-shell">
        <p className="cm-loading">…</p>
      </div>
    );
  }

  if (units === 0 && !submitting) {
    return (
      <div className="cm-page-shell">
        <div className="cm-empty-card">
          <ShoppingBag size={48} aria-hidden />
          <h2>{copy.emptyTitle}</h2>
          <p>{copy.emptyDesc}</p>
          <Link className="pill yellow" href={`/${locale}/menu`}>
            {copy.browseMenu}
          </Link>
        </div>
      </div>
    );
  }

  const summaryLines = submittedOrder ? submittedOrder.lines : lines;
  const summarySubtotal = submittedOrder ? submittedOrder.subtotalPiastres : subtotal;

  const selectedBranch =
    branches.find((b) => b.id === values.branchId) ?? branches[0];
  const selectedPickup =
    copy.pickupSlots.find((s) => s.id === values.pickupSlot) ??
    copy.pickupSlots[0];
  const selectedPayment =
    copy.paymentMethods.find((m) => m.id === values.paymentMethod) ??
    copy.paymentMethods[0];

  return (
    <div className="cm-page-shell">
      <div className="cm-alert-banner" role="note">
        <ShieldAlert size={20} aria-hidden />
        <div>
          <strong>{copy.bannerTitle}</strong>
          <p>{copy.bannerBody}</p>
        </div>
      </div>

      <ol className="cm-steps" aria-label={copy.stepIndicator(step + 1, 4)}>
        {copy.steps.map((label, idx) => {
          const done = idx < step;
          const active = idx === step;
          return (
            <li
              key={label}
              className={`cm-step${active ? " is-active" : ""}${done ? " is-done" : ""}`}
              aria-current={active ? "step" : undefined}
            >
              <span className="cm-step-num">
                {done ? <Check size={14} aria-hidden /> : idx + 1}
              </span>
              <span className="cm-step-label">{label}</span>
            </li>
          );
        })}
      </ol>

      <div className="cm-checkout-layout">
        <form
          className="cm-checkout-card"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div className="cm-checkout-step-tag">
            {copy.stepIndicator(step + 1, 4)}
          </div>

          {step === 0 && (
            <div className="cm-step-panel">
              <fieldset className="cm-fieldset">
                <legend className="cm-panel-heading">
                  <MapPin size={20} aria-hidden />
                  {copy.branchLegend}
                </legend>
                <p className="cm-fieldset-hint">{copy.branchNote}</p>
                <div className="cm-option-stack">
                  {branches.map((branch) => {
                    const checked = values.branchId === branch.id;
                    return (
                      <label
                        key={branch.id}
                        className={`cm-radio-card${checked ? " is-selected" : ""}`}
                      >
                        <input
                          type="radio"
                          value={branch.id}
                          {...register("branchId")}
                        />
                        <div>
                          <strong>{branch.name}</strong>
                          <span>{branch.address}</span>
                          <small>
                            {branch.hoursLabel} ·{" "}
                            <bdi dir="ltr">{branch.hoursRange}</bdi> —{" "}
                            {branch.hoursNote}
                          </small>
                        </div>
                      </label>
                    );
                  })}
                </div>
                {errors.branchId && (
                  <p className="cm-field-error" role="alert">
                    {errors.branchId.message}
                  </p>
                )}
              </fieldset>

              <fieldset className="cm-fieldset">
                <legend className="cm-sub-legend">{copy.pickupLegend}</legend>
                <p className="cm-fieldset-hint">{copy.pickupNote}</p>
                <div className="cm-slot-grid">
                  {copy.pickupSlots.map((slot) => {
                    const checked = values.pickupSlot === slot.id;
                    return (
                      <label
                        key={slot.id}
                        className={`cm-radio-card${checked ? " is-selected" : ""}`}
                      >
                        <input
                          type="radio"
                          value={slot.id}
                          {...register("pickupSlot")}
                        />
                        <div>
                          <strong>{slot.label}</strong>
                          <small>{slot.desc}</small>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          )}

          {step === 1 && (
            <div className="cm-step-panel">
              <div className="cm-panel-head-row">
                <div>
                  <h2 className="cm-panel-heading">{copy.detailsHeading}</h2>
                  <p className="cm-fieldset-hint">{copy.detailsNote}</p>
                </div>
                <button
                  type="button"
                  className="cm-sample-btn"
                  onClick={fillSample}
                >
                  <Sparkles size={15} aria-hidden />
                  {copy.fillSample}
                </button>
              </div>

              <div className="cm-field">
                <label htmlFor="demo-name">{copy.nameLabel}</label>
                <input
                  id="demo-name"
                  type="text"
                  autoComplete="off"
                  placeholder={copy.namePlaceholder}
                  aria-invalid={Boolean(errors.customerName)}
                  {...register("customerName")}
                />
                {errors.customerName && (
                  <p className="cm-field-error" role="alert">
                    {errors.customerName.message}
                  </p>
                )}
              </div>

              <div className="cm-field">
                <label htmlFor="demo-phone">{copy.phoneLabel}</label>
                <input
                  id="demo-phone"
                  type="tel"
                  dir="ltr"
                  autoComplete="off"
                  placeholder={copy.phonePlaceholder}
                  aria-invalid={Boolean(errors.customerPhone)}
                  {...register("customerPhone")}
                />
                <small className="cm-field-hint">{copy.phoneHint}</small>
                {errors.customerPhone && (
                  <p className="cm-field-error" role="alert">
                    {errors.customerPhone.message}
                  </p>
                )}
              </div>

              <div className="cm-field">
                <label htmlFor="demo-notes">{copy.notesLabel}</label>
                <textarea
                  id="demo-notes"
                  rows={3}
                  placeholder={copy.notesPlaceholder}
                  aria-invalid={Boolean(errors.notes)}
                  {...register("notes")}
                />
                {errors.notes && (
                  <p className="cm-field-error" role="alert">
                    {errors.notes.message}
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="cm-step-panel">
              <fieldset className="cm-fieldset">
                <legend className="cm-panel-heading">
                  <CreditCard size={20} aria-hidden />
                  {copy.paymentHeading}
                </legend>
                <p className="cm-fieldset-hint">{copy.paymentNote}</p>

                <div className="cm-option-stack">
                  {copy.paymentMethods.map((method) => {
                    const checked = values.paymentMethod === method.id;
                    return (
                      <label
                        key={method.id}
                        className={`cm-radio-card${checked ? " is-selected" : ""}`}
                      >
                        <input
                          type="radio"
                          value={method.id}
                          {...register("paymentMethod")}
                        />
                        <div>
                          <strong>
                            {method.id === "counter" ? (
                              <Store size={16} aria-hidden />
                            ) : (
                              <CreditCard size={16} aria-hidden />
                            )}{" "}
                            {method.label}
                          </strong>
                          <small>{method.desc}</small>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          )}

          {step === 3 && (
            <div className="cm-step-panel">
              <h2 className="cm-panel-heading">{copy.reviewHeading}</h2>
              <div className="cm-review-grid">
                <div className="cm-review-block">
                  <div className="cm-review-head">
                    <span>{copy.reviewBranch}</span>
                    <button type="button" onClick={() => setStep(0)}>
                      {copy.editStep}
                    </button>
                  </div>
                  <strong>{selectedBranch.name}</strong>
                  <small>{selectedBranch.address}</small>
                </div>

                <div className="cm-review-block">
                  <div className="cm-review-head">
                    <span>{copy.reviewPickup}</span>
                    <button type="button" onClick={() => setStep(0)}>
                      {copy.editStep}
                    </button>
                  </div>
                  <strong>{selectedPickup.label}</strong>
                </div>

                <div className="cm-review-block">
                  <div className="cm-review-head">
                    <span>{copy.reviewCustomer}</span>
                    <button type="button" onClick={() => setStep(1)}>
                      {copy.editStep}
                    </button>
                  </div>
                  <strong>{values.customerName}</strong>
                  <small>
                    <bdi dir="ltr">{values.customerPhone}</bdi>
                  </small>
                  {values.notes && <small>{values.notes}</small>}
                </div>

                <div className="cm-review-block">
                  <div className="cm-review-head">
                    <span>{copy.reviewPayment}</span>
                    <button type="button" onClick={() => setStep(2)}>
                      {copy.editStep}
                    </button>
                  </div>
                  <strong>{selectedPayment.label}</strong>
                </div>
              </div>

              <div className="cm-warn-inline">
                <AlertTriangle size={16} aria-hidden />
                <span>{copy.bannerBody}</span>
              </div>
            </div>
          )}

          <div className="cm-checkout-nav">
            {step === 0 ? (
              <Link className="pill cm-outline-btn" href={`/${locale}/cart`}>
                <ArrowLeft size={16} aria-hidden />
                <span>{copy.backToCart}</span>
              </Link>
            ) : (
              <button
                type="button"
                className="pill cm-outline-btn"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                <ArrowLeft size={16} aria-hidden />
                <span>{copy.prevBtn}</span>
              </button>
            )}

            {step < 3 ? (
              <button
                key="checkout-next-btn"
                type="button"
                className="pill yellow cm-next-btn"
                onClick={goNext}
              >
                <span>{copy.nextBtn}</span>
                <ArrowRight size={16} aria-hidden />
              </button>
            ) : (
              <button
                key="checkout-submit-btn"
                type="submit"
                className="pill yellow cm-next-btn"
                disabled={submitting}
              >
                <span>{submitting ? copy.submittingBtn : copy.submitBtn}</span>
                <Check size={16} aria-hidden />
              </button>
            )}
          </div>
        </form>

        <aside className="cm-summary-card" aria-label={copy.summaryTitle}>
          <h2>{copy.summaryTitle}</h2>
          <ul className="cm-mini-lines">
            {summaryLines.map((line) => {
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
                  <bdi>{money(found.unitPrice * line.qty, locale)}</bdi>
                </li>
              );
            })}
          </ul>
          <dl className="cm-summary-list">
            <div>
              <dt>{copy.subtotal}</dt>
              <dd>
                <bdi>{money(summarySubtotal, locale)}</bdi>
              </dd>
            </div>
            <div className="cm-summary-total">
              <dt>{copy.simulatedTotal}</dt>
              <dd>
                <bdi>{money(summarySubtotal, locale)}</bdi>
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
