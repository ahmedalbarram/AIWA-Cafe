"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Component,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { ArrowUpRight } from "lucide-react";
const Studio = dynamic(() => import("./studio"), { ssr: false });
export class Guard extends Component<{
  children: ReactNode;
  fail: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function ProductView({ ar }: { ar: boolean }) {
  const [active, setActive] = useState(false),
    [live, setLive] = useState(false),
    [angle, turn] = useState(0);
  const drag = useRef<number | null>(null);
  const ready = useCallback(() => setLive(true), []);
  const fail = useCallback(() => {
    setActive(false);
    setLive(false);
  }, []);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const check = () => {
      if (motion.matches) {
        setActive(false);
        setLive(false);
      } else if (document.createElement("canvas").getContext("webgl2"))
        setActive(true);
      else fail();
    };
    check();
    motion.addEventListener("change", check);
    return () => motion.removeEventListener("change", check);
  }, [fail]);
  return (
    <div className="film" data-active={active}>
      <section className="product">
        <div className="sun" />
        <div className="meter" />
        <div className="chapters" dir="ltr">
          {[0, 0.24, 0.47, 0.74, 0.94].map((p, i) => (
            <button
              key={p}
              aria-label={(ar ? "مشهد " : "Scene ") + (i + 1)}
              onClick={(e) => {
                const box = e.currentTarget.closest(".film")!;
                window.scrollBy({
                  top:
                    box.getBoundingClientRect().top +
                    (box.clientHeight - innerHeight) * p,
                  behavior: "smooth",
                });
              }}
            >
              0{i + 1}
            </button>
          ))}
        </div>
        <div className="copy">
          <div className="origin">
            {ar
              ? "الإسكندرية، مصر  /  منذ ٢٠٢٠"
              : "Alexandria, Egypt   /   Est. 2020"}
          </div>
          <h1>
            {(ar
              ? [
                  ["قهوة", "حلوة."],
                  ["الدنيا", "صفرا."],
                  ["آيس", "لاتيه."],
                  ["كوكيز", "حلوة."],
                  ["قهوة حلوة. كوكيز حلوة.", "مزاج حلو."],
                ]
              : [
                  ["Good", "Coffee."],
                  ["Hello,", "Yellow."],
                  ["Iced", "Latte."],
                  ["Good", "Cookies."],
                  ["Good Coffee. Good Cookies.", "Good Mood."],
                ]
            ).map(([a, b], i) => (
              <span className="line" key={i} hidden={i !== 0}>
                {a}
                <br />
                <em>{b}</em>
              </span>
            ))}
          </h1>
          <p>
            {ar
              ? "قهوة وكوكيز على مزاجك، من قلب الإسكندرية."
              : "Coffee & cookies, from the heart of Alexandria."}
          </p>
          <Link className="pill yellow" href={ar ? "/ar/menu" : "/en/menu"}>
            {ar ? "اكتشف القائمة" : "Explore menu"} <ArrowUpRight size={19} />
          </Link>
          <a className="skip" href="#discover">
            {ar ? "تخطّي المقدمة" : "Skip intro"} ↓
          </a>
        </div>
        <div className="display">
          <div
            className="stage"
            data-live={live}
            onPointerDown={(e) => {
              drag.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (drag.current !== null) {
                const dx = e.clientX - drag.current;
                drag.current = e.clientX;
                turn((a) => a + dx * 0.012);
              }
            }}
            onLostPointerCapture={() => (drag.current = null)}
          >
            <img
              src="/product/poster.webp"
              alt={
                ar
                  ? "تصور لكوب أيوة مع كوكيز"
                  : "AIWA concept cup with chocolate chip cookie"
              }
              draggable={false}
              fetchPriority="high"
            />
            {active && (
              <Guard fail={fail}>
                <Studio angle={angle} ready={ready} fail={fail} />
              </Guard>
            )}
          </div>
        </div>
        <small>
          {ar ? "تصور مبدئي للتغليف" : "Concept packaging"} ·{" "}
          <a href="#credits">{ar ? "حقوق المجسمات" : "3D credits"}</a>
        </small>
      </section>
    </div>
  );
}
