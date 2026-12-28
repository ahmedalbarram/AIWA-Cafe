import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Camera, DirectionalLight, Group } from "three";

gsap.registerPlugin(ScrollTrigger);

const CHAPTER_STARTS = [0, 0.25, 0.5, 0.75];
const CHAPTER_ENDS = [0.25, 0.5, 0.75, 2];

export function directMenu(
  root: Group,
  camera: Camera,
  rim: DirectionalLight | null,
  canvas: HTMLCanvasElement,
  draw: () => void,
) {
  const film = canvas.closest<HTMLElement>(".m3d-film");
  const hero = film?.querySelector<HTMLElement>(".m3d-hero");
  if (!film || !hero) return () => {};

  const titles = hero.querySelectorAll<HTMLElement>(".m3d-line");
  const cup = root.getObjectByName("cup");
  const latte = root.getObjectByName("latte");
  const cookie = root.getObjectByName("cookie");
  const croissant = root.getObjectByName("croissant");
  const cake = root.getObjectByName("cake");
  const beans = root.getObjectByName("beans");

  const state = { p: 0 };
  const intro = { value: 0 };
  const ease = gsap.parseEase("sine.inOut");
  const clamp = gsap.utils.clamp(0, 1);
  let disposed = false;

  function render() {
    if (disposed || !root.parent || !canvas.isConnected) return;

    const p = state.p;
    const phase = (a: number, b: number) => ease(clamp((p - a) / (b - a)));

    // Smooth 4-chapter background morph:
    // Ch 1: #111 Dark -> Ch 2: #FFC400 Yellow -> Ch 3: #3B2114 Coffee Brown -> Ch 4: #FFF5E4 Warm Cream
    const ch2 = phase(0.18, 0.31);
    const ch3 = phase(0.44, 0.57);
    const ch4 = phase(0.71, 0.84);

    const bgYellow = ch2 * (1 - ch3);
    const bgBrown = ch3 * (1 - ch4);
    const bgCream = ch4;

    const index = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
    film!.dataset.scene = String(index + 1);
    hero!.style.setProperty("--progress", String(p));
    hero!.style.setProperty("--bg-yellow", String(bgYellow));
    hero!.style.setProperty("--bg-brown", String(bgBrown));
    hero!.style.setProperty("--bg-cream", String(bgCream));

    titles.forEach((el, i) => {
      el.hidden = i !== index;
      if (i === index) {
        const d = Math.min(p - CHAPTER_STARTS[i], CHAPTER_ENDS[i] - p);
        const alpha = i === 0 && p < 0.08 ? Math.max(0.88, intro.value) : clamp(d / 0.045);
        el.style.opacity = String(0.2 + 0.8 * alpha);
        el.style.transform = `translateY(${((1 - alpha) * 14).toFixed(2)}px)`;
      }
    });

    // Camera dolly-in on intro + gentle framing per chapter
    camera.position.z =
      6.25 +
      0.85 * (1 - intro.value) +
      0.65 * ch2 +
      0.6 * ch3 +
      0.45 * ch4 -
      0.25 * phase(0.02, 0.16);
    camera.position.x = -0.18 * (1 - intro.value) + 0.14 * ch2 - 0.1 * ch3;
    camera.lookAt(0, 0, 0);

    if (rim) {
      // Brighter golden rim on dark/brown scenes, softer on bright yellow/cream
      const darkFactor = 1 - Math.max(bgYellow, bgCream);
      rim.intensity = 2.6 + 2.2 * darkFactor;
    }

    // Chapter 1: ONLY cup centered in spotlight
    // Chapter 2: cup glides left/tilted, latte rises from below
    // Chapter 3: cup & latte glide out; bakery trio rises together from below
    // Chapter 4: all 5 reunite in a grand floating ensemble
    const cupVis = 1 - ch3 + ch4;
    if (cup) {
      const s =
        (1.06 * (0.86 + 0.14 * intro.value) - 0.22 * ch2 - 0.08 * ch4) *
        cupVis;
      cup.visible = s > 0.02;
      cup.scale.setScalar(Math.max(0.001, s));
      cup.position.set(
        -1.08 * ch2 - 0.45 * ch3 + 0.48 * ch4,
        -0.06 +
          0.12 * intro.value +
          0.14 * ch2 +
          1.4 * ch3 -
          1.12 * ch4,
        0.15 - 0.35 * ch2 + 0.15 * ch4,
      );
      cup.rotation.set(
        0.22,
        -0.18 + 0.45 * phase(0, 0.24) - 0.15 * ch2 + 0.28 * ch4,
        0.08 - 0.24 * ch2 + 0.04 * ch4,
      );
    }

    const latteVis = ch2 * (1 - ch3 + ch4);
    if (latte) {
      const s = (0.9 * ch2 - 0.18 * ch4) * (1 - ch3 + ch4);
      latte.visible = latteVis > 0.01 && s > 0.02;
      latte.scale.setScalar(Math.max(0.001, s));
      latte.position.set(
        1.06 + 0.08 * ch4,
        -2.35 + 2.45 * ch2 + 1.35 * ch3 - 1.05 * ch4,
        0.18 - 0.32 * ch4,
      );
      latte.rotation.set(
        0.2,
        -0.32 + 0.55 * ch2 - 0.12 * ch4,
        -0.14 + 0.24 * ch2 - 0.04 * ch4,
      );
    }

    // Bakery Trio (rise from below in Chapter 3, settle into ensemble in Chapter 4)
    if (cookie) {
      const s = 0.76 * ch3 - 0.1 * ch4;
      cookie.visible = ch3 > 0.01 && s > 0.02;
      cookie.scale.setScalar(Math.max(0.001, s));
      cookie.position.set(
        0.04 * ch4,
        -2.3 + 2.24 * ch3 - 0.6 * ch4,
        0.42 + 0.14 * ch4,
      );
      cookie.rotation.set(
        -0.96 - 0.16 * ch3 + 0.08 * ch4,
        0.22 - 0.26 * ch3 + 0.18 * ch4,
        0.16 + 0.14 * ch4,
      );
    }

    if (croissant) {
      const s = 0.8 * ch3 - 0.18 * ch4;
      croissant.visible = ch3 > 0.01 && s > 0.02;
      croissant.scale.setScalar(Math.max(0.001, s));
      croissant.position.set(
        -1.64 + 0.18 * ch4,
        -2.5 + 2.7 * ch3 - 0.96 * ch4,
        -0.12 - 0.13 * ch4,
      );
      croissant.rotation.set(
        0.42 + 0.08 * ch4,
        0.3 + 0.42 * ch3 + 0.22 * ch4,
        0.18 - 0.06 * ch4,
      );
    }

    if (cake) {
      const s = 0.78 * ch3 - 0.16 * ch4;
      cake.visible = ch3 > 0.01 && s > 0.02;
      cake.scale.setScalar(Math.max(0.001, s));
      cake.position.set(
        1.6 - 0.16 * ch4,
        -2.5 + 2.62 * ch3 - 0.9 * ch4,
        -0.14 - 0.12 * ch4,
      );
      cake.rotation.set(
        0.34 + 0.08 * ch4,
        -0.3 - 0.35 * ch3 - 0.18 * ch4,
        -0.08 + 0.04 * ch4,
      );
    }

    if (beans) {
      beans.rotation.z = 1.9 * p;
      beans.rotation.y = 0.65 * p;
      beans.scale.setScalar(0.84 + 0.08 * ch2 - 0.04 * ch3 + 0.08 * ch4);
      beans.children.forEach((m, i) => {
        m.rotation.y = i * 0.74 + p * 6.5;
      });
    }

    draw();
  }

  const pointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    gsap.to(root.rotation, {
      x: (event.clientY / innerHeight - 0.5) * 0.09,
      y: (event.clientX / innerWidth - 0.5) * 0.16,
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

    gsap.to(intro, { value: 1, duration: 1.1, onUpdate: render });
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
