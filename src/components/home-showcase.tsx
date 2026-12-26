"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as Dialog from "@radix-ui/react-dialog";

gsap.registerPlugin(ScrollTrigger);
import {
  ArrowUpRight,
  Plus,
  Minus,
  ShoppingBag,
  Pause,
  Play,
  X,
  Rotate3D,
} from "lucide-react";
import { products, money, type Locale } from "@/data/catalog";
import { lineKey, lookup, useBag } from "./home-bag";
import { Guard } from "./product-view";
const Pair = dynamic(() => import("./pair"), { ssr: false });
const picks = ["aiwa-012", "aiwa-008", "aiwa-042", "aiwa-041"].map((id) =>
  products.find((item) => item.id === id)!,
);
const combos = products.filter((p) => p.category.en === "AIWA Bundles");
const art: Record<string, string> = {
  "aiwa-012": "latte",
  "aiwa-008": "flat",
  "aiwa-042": "cookie",
  "aiwa-041": "velvet",
};
function Render({ name }: { name: string }) {
  return (
    <img
      loading="lazy"
      width={480}
      height={480}
      src={"/showcase/" + name + ".webp"}
      alt=""
      draggable={false}
    />
  );
}
function Preview({ index, ar }: { index: number; ar: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [mount, enable] = useState(false),
    [live, show] = useState(false);
  const ready = useCallback(() => show(true), []);
  const fail = useCallback(() => {
    enable(false);
    show(false);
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
          enable(true);
          observer.disconnect();
        }
      },
      { rootMargin: "150px" },
    );
    const check = () => {
      if (motion.matches) fail();
      else if (box.current) observer.observe(box.current);
    };
    check();
    motion.addEventListener("change", check);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", check);
    };
  }, [fail]);
  return (
    <div className="pairBox" ref={box}>
      <div className="halo" aria-hidden>
        ✳
      </div>
      <div className="pairStill" hidden={live}>
        <Render name="flat" />
        <Render
          name={["cocoa", "cookie", "velvet", "cookie", "cookie"][index]}
        />
      </div>
      {mount && (
        <Guard fail={fail}>
          <Pair index={index} ready={ready} fail={fail} />
        </Guard>
      )}
      {live && (
        <span>
          <Rotate3D size={18} />
          {ar ? "اسحب للتدوير" : "Drag to rotate"}
        </span>
      )}
    </div>
  );
}
export function HomeShowcase({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const [paused, pause] = useState(false),
    [index, select] = useState(0);
  const [detail, open] = useState<(typeof products)[number] | "bag" | null>(
    null,
  );
  const [option, choose] = useState(""),
    [qty, count] = useState(1);
  const [message, announce] = useState("");
  const { lines, set } = useBag();
  const last = useRef<HTMLElement | null>(null);
  const setsFilmRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    void useBag.persist.rehydrate();
  }, []);
  useEffect(() => {
    const film = setsFilmRef.current;
    if (!film) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    film.dataset.scroll = "true";
    film.style.setProperty("--bundle-progress", "0.2");

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: film,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.25,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          film.style.setProperty("--bundle-progress", Math.max(0.06, p).toFixed(4));
          const next = Math.min(
            combos.length - 1,
            Math.max(0, Math.floor(p * combos.length)),
          );
          select((prev) => (prev === next ? prev : next));
        },
      });
    }, film);

    const onMotionChange = () => {
      if (motion.matches) {
        delete film.dataset.scroll;
        film.style.removeProperty("--bundle-progress");
        ctx.revert();
      }
    };
    motion.addEventListener("change", onMotionChange);

    return () => {
      motion.removeEventListener("change", onMotionChange);
      delete film.dataset.scroll;
      film.style.removeProperty("--bundle-progress");
      ctx.revert();
    };
  }, []);

  function chooseBundle(i: number) {
    select(i);
    const film = setsFilmRef.current;
    if (film?.dataset.scroll === "true") {
      const rect = film.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const range = Math.max(0, film.offsetHeight - window.innerHeight);
      if (range > 0) {
        const target = top + range * ((i + 0.5) / combos.length);
        window.scrollTo({ top: target, behavior: "smooth" });
      }
    }
  }
  const total = lines.reduce((t, l) => t + (lookup(l)?.unitPrice ?? 0) * l.qty, 0);
  const units = lines.reduce((t, l) => t + l.qty, 0);
  const title = (p: (typeof products)[number]) =>
    p.name[locale] +
    (p.category.en === "Cookies & Desserts" ? (ar ? " كوكيز" : " Cookie") : "");
  function inspect(p: (typeof products)[number] | "bag") {
    last.current = document.activeElement as HTMLElement;
    choose("");
    count(1);
    open(p);
  }
  function add(p: (typeof products)[number], variant = "", amount = 1) {
    const old =
      lines.find((l) => l.id === p.id && l.option === variant && l.addons.length === 0)?.qty ?? 0;
    if (amount + old > 99) {
      announce(ar ? "الحد الأقصى ٩٩" : "Limit of 99 per selection");
      return;
    }
    set({ id: p.id, option: variant, addons: [], qty: old + amount });
    announce((ar ? "تمت الإضافة • " : "Added • ") + title(p));
    open(null);
  }
  const choice = detail && detail !== "bag" ? detail : null;
  const active = combos[index];
  const label = ar ? "الحقيبة" : "Bag";
  return (
    <>
      <div id="discover" className="marquee" tabIndex={-1}>
        <div style={{ animationPlayState: paused ? "paused" : "running" }}>
          {Array.from({ length: 6 }, (_, i) => (
            <span aria-hidden={i !== 0} key={i}>
              {ar
                ? "قهوة ✦ كوكيز ✦ مزاج حلو ✦ "
                : "COFFEE ✦ COOKIES ✦ GOOD MOOD ✦ "}
            </span>
          ))}
        </div>
        <button
          className="tickerToggle"
          aria-label={
            paused ? (ar ? "تشغيل" : "Play") : ar ? "إيقاف مؤقت" : "Pause"
          }
          onClick={() => pause(!paused)}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      </div>
      <div className="showcase">
        <section className="discoverGrid">
          <div className="shelfHead">
            <h2>
              {ar ? "اكتشف أيوة" : "Discover AIWA"}
              <em>.</em>
            </h2>
            <Link href={"/" + locale + "/menu"}>
              {ar ? "القائمة كاملة" : "Full menu"} <ArrowUpRight />
            </Link>
          </div>
          <div className="four">
            {["Coffee", "Cookies", "Fresh drinks", "Bakery"].map((c, i) => (
              <Link
                className="tile"
                key={c}
                href={
                  "/" +
                  locale +
                  "/menu?category=" +
                  encodeURIComponent(
                    [
                      "Hot Coffee",
                      "Cookies & Desserts",
                      "AIWA Fresh",
                      "Light Bites",
                    ][i],
                  )
                }
              >
                <span>0{i + 1}</span>
                <ArrowUpRight />
                <Render name={["flat", "cookie", "fresh", "pastry"][i]} />
                <h3>
                  {ar ? ["قهوة", "كوكيز", "مشروبات فريش", "مخبوزات"][i] : c}
                </h3>
              </Link>
            ))}
          </div>
        </section>
        <section className="featured">
          <div className="shelfHead">
            <h2>
              {ar ? "اختيارات أيوة" : "Featured picks"}
              <em>.</em>
            </h2>
            <button className="bagBtn" onClick={() => inspect("bag")}>
              <ShoppingBag size={18} />
              {label} · {units}
            </button>
          </div>
          <p className="reference">
            {ar
              ? "رسومات توضيحية • أسعار مرجعية من ١٧ أكتوبر ٢٠٢٦ • طلبات تجريبية فقط"
              : "Concept visuals • Reference prices from 17 Oct 2026 • Demo orders only"}
          </p>
          <div className="four">
            {picks.map((p) => (
              <article key={p.id}>
                <button className="inspect" onClick={() => inspect(p)}>
                  <Render name={art[p.id]} />
                  <strong>{title(p)}</strong>
                </button>
                <div className="priceRow">
                  <bdi>{money(p.price, locale)}</bdi>
                  <button
                    aria-label={(ar ? "أضف " : "Add ") + title(p)}
                    onClick={() => (p.variants.length ? inspect(p) : add(p))}
                  >
                    <Plus />
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div role="status" className="added">
            {message && (
              <button onClick={() => inspect("bag")}>
                {message} · {label} ({units}) ↗
              </button>
            )}
          </div>
        </section>
        <div
          className="sets-film"
          ref={setsFilmRef}
          data-bundle={index + 1}
        >
          <section className="sets">
            <div className="setContent">
              <div className="sets-kicker">
                <span>
                  {ar ? "باقة " : "Pairing "}
                  <bdi dir="ltr">
                    0{index + 1} / 0{combos.length}
                  </bdi>
                </span>
                <div className="sets-meter" aria-hidden>
                  <span />
                </div>
              </div>
              <h2>{ar ? "باقات أيوة" : "AIWA Bundles"}.</h2>
              <p>
                {ar
                  ? "اختار قهوتك والكوكيز اللي معاها."
                  : "Pick a coffee and cookie pairing."}
              </p>
              <div className="pairList">
                {combos.map((p, i) => (
                  <button
                    key={p.id}
                    aria-pressed={index === i}
                    data-state={
                      i === index ? "active" : i < index ? "past" : "upcoming"
                    }
                    onClick={() => chooseBundle(i)}
                  >
                    <span>0{i + 1}</span>
                    <strong>{p.name[locale]}</strong>
                    <bdi>{money(p.price, locale)}</bdi>
                  </button>
                ))}
              </div>
              <button
                className="bagBtn"
                onClick={() => {
                  add(active);
                  inspect("bag");
                }}
              >
                <Plus size={18} />
                {ar ? "أضف الباقة" : "Add pairing"} ·{" "}
                <bdi>{money(active.price, locale)}</bdi>
              </button>
            </div>
            <Preview ar={ar} index={index} />
          </section>
        </div>
      </div>
      <Dialog.Root
        open={!!detail}
        onOpenChange={(v) => {
          if (!v) open(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="shade" />
          <Dialog.Content
            dir={ar ? "rtl" : "ltr"}
            className="tray"
            lang={locale}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              last.current?.focus();
            }}
          >
            <Dialog.Close
              aria-label={ar ? "إغلاق" : "Close"}
              className="dismiss"
            >
              <X />
            </Dialog.Close>
            <Dialog.Title>
              {choice ? title(choice) : label + " · " + units}
            </Dialog.Title>
            <Dialog.Description>
              {ar
                ? "أسعار مرجعية للعرض فقط. لا يتم إرسال الطلبات."
                : "Reference prices. Demo only. No orders are sent."}
            </Dialog.Description>
            {choice ? (
              <>
                <Render name={art[choice.id]} />
                {choice.variants.length > 0 && (
                  <fieldset>
                    <legend>
                      {ar ? "اختار درجة الحرارة" : "Choose temperature"}
                    </legend>
                    {choice.variants.map((v) => (
                      <label key={v.id}>
                        <input
                          type="radio"
                          name="temp"
                          checked={option === v.id}
                          onChange={() => choose(v.id)}
                        />{" "}
                        {v[locale]}
                      </label>
                    ))}
                  </fieldset>
                )}
                <div className="priceRow">
                  <button
                    aria-label={ar ? "تقليل" : "Decrease"}
                    disabled={qty <= 1}
                    onClick={() => count(qty - 1)}
                  >
                    <Minus />
                  </button>
                  {qty}
                  <button
                    aria-label={ar ? "زيادة" : "Increase"}
                    disabled={qty >= 99}
                    onClick={() => count(qty + 1)}
                  >
                    <Plus />
                  </button>
                </div>
                <button
                  className="bagBtn"
                  disabled={!!choice.variants.length && !option}
                  onClick={() => add(choice, option, qty)}
                >
                  {ar ? "أضف للحقيبة" : "Add to bag"} ·{" "}
                  <bdi>
                    {money(
                      qty *
                        (choice.variants.find((v) => v.id === option)?.price ??
                          choice.price),
                      locale,
                    )}
                  </bdi>
                </button>
              </>
            ) : (
              <>
                {!units && <p>{ar ? "الحقيبة فاضية" : "Your bag is empty"}</p>}
                {lines.map((l) => {
                  const found = lookup(l);
                  if (!found) return null;
                  const { item, variant, addons, unitPrice } = found;
                  const lk = lineKey(l);
                  return (
                    <div className="bagLine" key={lk}>
                      <strong>
                        {title(item)} {variant?.[locale]}
                      </strong>
                      {addons.length > 0 && (
                        <div className="tray-addons">
                          {addons.map((a) => (
                            <span key={a.id}>{a[locale]}</span>
                          ))}
                        </div>
                      )}
                      <div className="priceRow">
                        <button
                          aria-label={(ar ? "قلّل " : "Decrease ") + title(item)}
                          onClick={() => set({ ...l, qty: l.qty - 1 })}
                        >
                          <Minus />
                        </button>
                        {l.qty}
                        <button
                          aria-label={(ar ? "زوّد " : "Increase ") + title(item)}
                          disabled={l.qty === 99}
                          onClick={() => set({ ...l, qty: l.qty + 1 })}
                        >
                          <Plus />
                        </button>
                        <bdi>{money(unitPrice * l.qty, locale)}</bdi>
                      </div>
                    </div>
                  );
                })}
                <h3>
                  {ar ? "الإجمالي" : "Subtotal"} ·{" "}
                  <bdi>{money(total, locale)}</bdi>
                </h3>
                {units > 0 && (
                  <div className="tray-actions">
                    <Link
                      className="pill yellow tray-link"
                      href={`/${locale}/checkout`}
                      onClick={() => open(null)}
                    >
                      {ar ? "إتمام الطلب" : "Checkout"}
                      <ArrowUpRight size={16} />
                    </Link>
                    <Link
                      className="pill tray-link--outline"
                      href={`/${locale}/cart`}
                      onClick={() => open(null)}
                    >
                      {ar ? "عرض الحقيبة كاملة" : "View full bag"}
                    </Link>
                  </div>
                )}
                <Dialog.Close className="bagBtn">
                  {ar ? "كمّل التصفح" : "Keep browsing"}
                </Dialog.Close>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
