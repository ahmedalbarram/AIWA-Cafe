import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Camera, DirectionalLight, Group } from "three";

gsap.registerPlugin(ScrollTrigger);

export type PageHeroVariant = "about" | "branches" | "experience";

const STARTS = [0, 0.34, 0.68];
const ENDS = [0.34, 0.68, 2];

export function directPage(
  variant: PageHeroVariant,
  root: Group,
  camera: Camera,
  rim: DirectionalLight | null,
  canvas: HTMLCanvasElement,
  draw: () => void,
) {
  const film = canvas.closest<HTMLElement>(".p3d-film");
  const hero = film?.querySelector<HTMLElement>(".p3d-hero");
  if (!film || !hero) return () => {};

  const titles = hero.querySelectorAll<HTMLElement>(".p3d-line");
  const state = { p: 0 };
  const intro = { value: 0 };
  const ease = gsap.parseEase("sine.inOut");
  const clamp = gsap.utils.clamp(0, 1);
  let disposed = false;

  const node = (name: string) => root.getObjectByName(name);

  function render() {
    if (disposed || !root.parent || !canvas.isConnected) return;

    const p = state.p;
    const phase = (a: number, b: number) => ease(clamp((p - a) / (b - a)));

    // 3-chapter smooth background morph
    const ch2 = phase(0.24, 0.42);
    const ch3 = phase(0.6, 0.78);
    const bgMid = ch2 * (1 - ch3);
    const bgEnd = ch3;

    const index = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
    film!.dataset.scene = String(index + 1);
    hero!.style.setProperty("--progress", String(p));
    hero!.style.setProperty("--bg-mid", String(bgMid));
    hero!.style.setProperty("--bg-end", String(bgEnd));

    titles.forEach((el, i) => {
      el.hidden = i !== index;
      if (i === index) {
        const d = Math.min(p - STARTS[i], ENDS[i] - p);
        const alpha = i === 0 && p < 0.1 ? Math.max(0.88, intro.value) : clamp(d / 0.055);
        el.style.opacity = String(0.2 + 0.8 * alpha);
        el.style.transform = `translateY(${((1 - alpha) * 14).toFixed(2)}px)`;
      }
    });

    camera.position.z =
      6.3 + 0.8 * (1 - intro.value) + 0.5 * ch2 + 0.45 * ch3;
    camera.position.x = -0.14 * (1 - intro.value) + 0.1 * ch2 - 0.08 * ch3;
    camera.lookAt(0, 0, 0);

    if (rim) {
      const darkFactor =
        variant === "branches"
          ? bgMid
          : 1 - Math.max(variant === "about" ? bgMid : 0, bgEnd);
      rim.intensity = 2.6 + 2.1 * darkFactor;
    }

    if (variant === "about") {
      // Ch1 Dark: solo portafilter + beans -> Ch2 Yellow: portafilter left, cup rises -> Ch3 Cream: split cookie + cup + portafilter
      const pf = node("portafilter");
      const cup = node("cup");
      const split = node("split");
      const beans = node("beans");

      if (pf) {
        const s = 1.05 * (0.86 + 0.14 * intro.value) - 0.24 * ch2 - 0.22 * ch3;
        pf.visible = s > 0.02;
        pf.scale.setScalar(Math.max(0.001, s));
        pf.position.set(
          -0.95 * ch2 - 0.08 * ch3,
          0.12 * intro.value - 0.1 * ch2 - 0.88 * ch3,
          0.12 - 0.22 * ch2 + 0.22 * ch3,
        );
        pf.rotation.set(
          0.48 - 0.12 * ch2 + 0.16 * ch3,
          -0.42 + 0.6 * phase(0, 0.34) - 0.25 * ch3,
          0.18 - 0.16 * ch2 + 0.06 * ch3,
        );
      }
      if (cup) {
        const s = 0.96 * ch2 - 0.16 * ch3;
        cup.visible = ch2 > 0.01 && s > 0.02;
        cup.scale.setScalar(Math.max(0.001, s));
        cup.position.set(
          0.95 - 1.78 * ch3,
          -2.4 + 2.45 * ch2 + 0.28 * ch3,
          0.15 - 0.2 * ch3,
        );
        cup.rotation.set(0.22, -0.25 + 0.4 * ch2 + 0.2 * ch3, -0.08 + 0.18 * ch3);
      }
      if (split) {
        const s = 0.88 * ch3;
        split.visible = ch3 > 0.01 && s > 0.02;
        split.scale.setScalar(Math.max(0.001, s));
        split.position.set(0.88, -2.1 + 2.34 * ch3, 0.35);
        split.rotation.set(-0.92 + 0.1 * ch3, 0.2 - 0.28 * ch3, 0.18);
        const crack = phase(0.72, 0.95);
        const left = node("Left");
        const right = node("Right");
        const chunk = node("Chunk");
        if (left) left.position.x = -0.22 * crack;
        if (right) right.position.x = 0.22 * crack;
        if (chunk) {
          chunk.position.y = 0.24 * crack;
          chunk.rotation.y = crack * 1.4;
        }
      }
      if (beans) {
        beans.rotation.z = 2.0 * p;
        beans.rotation.y = 0.8 * p;
        beans.scale.setScalar(0.88 + 0.1 * ch2 + 0.06 * ch3);
      }
    } else if (variant === "branches") {
      // Ch1 Yellow: solo golden pin with levitating rings -> Ch2 Dark: pin left, latte rises -> Ch3 Cream: cup + pin reunite
      const pin = node("pin");
      const latte = node("latte");
      const cup = node("cup");
      const ringIn = node("RingInner");
      const ringOut = node("RingOuter");
      const beans = node("beans");

      if (pin) {
        const s = 1.12 * (0.86 + 0.14 * intro.value) - 0.2 * ch2 - 0.1 * ch3;
        pin.visible = s > 0.02;
        pin.scale.setScalar(Math.max(0.001, s));
        pin.position.set(
          -1.0 * ch2 + 0.12 * ch3,
          0.08 * intro.value + 0.08 * ch2 + 0.06 * ch3,
          0.18 - 0.22 * ch3,
        );
        pin.rotation.set(
          0.08,
          -0.25 + 0.85 * phase(0, 0.34) - 0.45 * ch2 + 0.3 * ch3,
          0.04 - 0.1 * ch2,
        );
      }
      if (ringIn) {
        ringIn.rotation.y = p * 3.8;
        ringIn.scale.setScalar(1 + 0.08 * Math.sin(p * Math.PI * 3));
      }
      if (ringOut) {
        ringOut.rotation.y = -p * 2.6;
        ringOut.scale.setScalar(1 + 0.12 * ch2 - 0.08 * ch3);
      }
      if (latte) {
        const s = 0.92 * ch2 * (1 - ch3);
        latte.visible = ch2 > 0.01 && s > 0.02;
        latte.scale.setScalar(Math.max(0.001, s));
        latte.position.set(1.05, -2.3 + 2.38 * ch2 + 1.1 * ch3, 0.1);
        latte.rotation.set(0.2, -0.3 + 0.45 * ch2, -0.1);
      }
      if (cup) {
        const s = 0.86 * ch3;
        cup.visible = ch3 > 0.01 && s > 0.02;
        cup.scale.setScalar(Math.max(0.001, s));
        cup.position.set(1.05, -2.3 + 2.36 * ch3, 0.12);
        cup.rotation.set(0.22, -0.22 + 0.3 * ch3, -0.08);
      }
      if (beans) {
        beans.rotation.z = 1.6 * p;
        beans.scale.setScalar(0.84 + 0.1 * ch3);
      }
    } else {
      // experience — Ch1 Dark: solo mosaic with breathing Shards -> Ch2 Brown: cup + croissant -> Ch3 Cream: mosaic + latte + cookie
      const mosaic = node("mosaic");
      const shards = node("Shards");
      const cup = node("cup");
      const croissant = node("croissant");
      const latte = node("latte");
      const cookie = node("cookie");
      const beans = node("beans");

      if (mosaic) {
        const s = 1.06 * (0.86 + 0.14 * intro.value) - 0.95 * ch2 + 0.72 * ch3;
        mosaic.visible = s > 0.05;
        mosaic.scale.setScalar(Math.max(0.001, s));
        mosaic.position.set(
          -0.1 * ch2 + 0.15 * ch3,
          0.06 * intro.value + 0.8 * ch2 - 0.56 * ch3,
          0.18 - 0.25 * ch2 + 0.15 * ch3,
        );
        mosaic.rotation.set(
          0.16 - 0.06 * ch3,
          -0.32 + 0.75 * phase(0, 0.35) + 0.55 * ch3,
          0.06,
        );
      }
      if (shards) {
        const spread = 1 + 0.14 * (1 - ch3) * phase(0.02, 0.32);
        shards.scale.setScalar(spread);
        shards.rotation.z = p * 1.1;
      }
      if (cup) {
        const s = 0.88 * ch2 * (1 - ch3);
        cup.visible = ch2 > 0.01 && s > 0.02;
        cup.scale.setScalar(Math.max(0.001, s));
        cup.position.set(-0.98, -2.35 + 2.42 * ch2 + 1.0 * ch3, 0.12);
        cup.rotation.set(0.2, 0.28, -0.1);
      }
      if (croissant) {
        const s = 0.86 * ch2 * (1 - ch3);
        croissant.visible = ch2 > 0.01 && s > 0.02;
        croissant.scale.setScalar(Math.max(0.001, s));
        croissant.position.set(1.06, -2.4 + 2.4 * ch2 + 0.8 * ch3, 0.14);
        croissant.rotation.set(0.42, -0.35 + 0.45 * ch2, 0.12);
      }
      if (latte) {
        const s = 0.76 * ch3;
        latte.visible = ch3 > 0.01 && s > 0.02;
        latte.scale.setScalar(Math.max(0.001, s));
        latte.position.set(1.22, -2.3 + 2.4 * ch3, -0.08);
        latte.rotation.set(0.2, -0.22, -0.08);
      }
      if (cookie) {
        const s = 0.72 * ch3;
        cookie.visible = ch3 > 0.01 && s > 0.02;
        cookie.scale.setScalar(Math.max(0.001, s));
        cookie.position.set(-1.12, -2.3 + 1.85 * ch3, 0.35);
        cookie.rotation.set(-0.95, 0.2, 0.16);
      }
      if (beans) {
        beans.rotation.z = 1.8 * p;
        beans.scale.setScalar(0.84 + 0.08 * ch3);
      }
    }

    draw();
  }

  const pointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    gsap.to(root.rotation, {
      x: (event.clientY / innerHeight - 0.5) * 0.08,
      y: (event.clientX / innerWidth - 0.5) * 0.15,
      duration: 0.55,
      overwrite: true,
      onUpdate: draw,
    });
  };

  const ctx = gsap.context(() => {
    gsap
      .timeline({
        scrollTrigger: {
          trigger: film,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.28,
          invalidateOnRefresh: true,
        },
      })
      .to(state, { p: 1, duration: 1, ease: "none", onUpdate: render });

    gsap.to(intro, { value: 1, duration: 1.0, onUpdate: render });
  });

  hero.addEventListener("pointermove", pointer);
  render();

  return () => {
    disposed = true;
    hero.removeEventListener("pointermove", pointer);
    gsap.killTweensOf(root.rotation);
    ctx.revert();
    film.removeAttribute("data-scene");
    hero.removeAttribute("style");
    titles.forEach((el, i) => {
      el.hidden = i !== 0;
      el.removeAttribute("style");
    });
  };
}
