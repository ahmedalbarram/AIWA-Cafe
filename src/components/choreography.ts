import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Group, Camera, DirectionalLight } from "three";
gsap.registerPlugin(ScrollTrigger);
export function direct(
  root: Group,
  camera: Camera,
  rim: DirectionalLight,
  canvas: HTMLCanvasElement,
  draw: () => void,
) {
  const film = canvas.closest<HTMLElement>(".film")!;
  const stage = film.querySelector<HTMLElement>(".product")!;
  const title = stage.querySelectorAll<HTMLElement>(".line");
  const node = (name: string) => root.getObjectByName(name)!;
  const hot = node("hot"),
    cold = node("cold"),
    cookie = node("biscuit"),
    beans = node("beans");
  const state = { p: 0 };
  const intro = { value: 0 };
  const ease = gsap.parseEase("sine.inOut");
  const clamp = gsap.utils.clamp(0, 1);
  let disposed = false;
  function render() {
    // R3F can detach the group before passive cleanup when motion preferences change.
    if (disposed || !root.parent || !canvas.isConnected) return;
    const p = state.p;
    const phase = (a: number, b: number) => ease(clamp((p - a) / (b - a)));
    const reveal = phase(0.11, 0.22),
      focus = phase(0.29, 0.393),
      macro = phase(0.55, 0.65),
      end = phase(0.77, 0.9);
    const spread = phase(0.391, 0.465) - phase(0.49, 0.55);
    const crack = phase(0.657, 0.737) - phase(0.765, 0.84);
    const yellow = reveal - phase(0.536, 0.632) + end;
    const index = p < 0.15 ? 0 : p < 0.35 ? 1 : p < 0.6 ? 2 : p < 0.8 ? 3 : 4;
    film.dataset.scene = String(index + 1);
    stage.style.setProperty("--gold", String(yellow));
    stage.style.setProperty("--progress", String(p));
    title.forEach((el, i) => {
      el.hidden = i !== index;
      if (i === index) {
        const d = Math.min(
          p - [0, 0.15, 0.35, 0.6, 0.8][i],
          [0.15, 0.35, 0.6, 0.8, 2][i] - p,
        );
        const alpha = i === 0 && p < 0.07 ? 1 : clamp(d / 0.035);
        el.style.opacity = String(0.18 + 0.82 * alpha);
        el.style.transform = "translateY(" + (1 - alpha) * 14 + "px)";
      }
    });
    camera.position.z =
      8.35 -
      0.94 * phase(0, 0.13) +
      0.22 * (1 - intro.value) +
      1.79 * reveal -
      1.41 * focus +
      0.94 * spread -
      1.25 * macro +
      2.14 * end;
    camera.position.x =
      -0.38 + 0.55 * phase(0, 0.15) - 0.17 * reveal + 0.22 * macro - 0.22 * end;
    camera.lookAt(0, 0, 0);
    rim.intensity = 5 - 2 * yellow + crack;
    node("steam").position.y =
      1.66 + 0.08 * intro.value + 0.09 * phase(0, 0.15);
    node("steam").rotation.z = 0.08 - 0.18 * phase(0, 0.15);
    hot.position.set(
      -0.04 - 0.86 * reveal - 2.9 * focus + 2.98 * end,
      -0.05 + 0.31 * reveal - 0.14 * end,
      0,
    );
    hot.rotation.set(
      0.255,
      -0.25 + 0.4 * phase(0, 0.15) - 0.15 * reveal,
      0.15 - 0.38 * phase(0, 0.15) + 0.48 * reveal - 0.12 * end,
    );
    hot.scale.setScalar((1 - 0.24 * reveal) * (1 - focus + end));
    hot.visible = hot.scale.x > 0.01;
    cold.visible = reveal > 0.001 && 1 - macro + end > 0.001;
    cold.position.set(
      2.9 - 1.99 * reveal - 0.91 * focus + 3.5 * macro - 2.68 * end,
      0.26 - 0.31 * focus + 0.18 * end,
      -0.32 + focus * 0.32,
    );
    cold.scale.setScalar(
      (0.76 + 0.25 * focus - 0.36 * spread - 0.24 * end) *
        reveal *
        (1 - macro + end),
    );
    cold.rotation.set(
      0.25,
      -0.18 + 0.48 * spread,
      -0.21 + 0.14 * focus - 0.06 * end,
    );
    for (const [i, key] of [
      "Glass",
      "Milk",
      "Brew",
      "Cubes",
      "Cover",
    ].entries()) {
      const part = node(key);
      part.position.y = [-1.46, 0.13, 0.69, 1.03, 1.48][i] * spread;
      part.rotation.z = [0.12, -0.09, 0.07, -0.1, -0.22][i] * spread;
    }
    node("splash").scale.setScalar(0.001 + spread);
    node("splash").rotation.y = spread * 2;
    cookie.position.set(
      1.56 - 0.96 * reveal + 1.9 * focus - 2.5 * macro,
      -1.41 + 0.29 * reveal + 1.07 * macro - 1.07 * end,
      0.7,
    );
    cookie.scale.setScalar(
      (0.31 + 0.41 * reveal - 0.62 * focus + 1.08 * macro - 0.41 * end) *
        (reveal - focus + macro),
    );
    cookie.visible = cookie.scale.x > 0.002;
    cookie.rotation.set(
      -0.9 - 0.4 * macro + 0.28 * end,
      0.21 - 0.3 * macro,
      0.18 + 0.17 * macro,
    );
    for (const s of [-1, 1]) {
      const part = node(s < 0 ? "west" : "east");
      part.position.set(s * 0.21 * crack, s * 0.11 * crack, s * 0.095 * crack);
      part.rotation.z = s * 0.17 * crack;
    }
    node("crumbs").scale.setScalar(0.001 + crack);
    node("crumbs").rotation.y = crack * 0.87;
    beans.rotation.z = 3 * p;
    beans.scale.setScalar(0.93 + 0.2 * reveal - 0.28 * macro + 0.14 * end);
    beans.children.forEach((m, i) => (m.rotation.y = i * 0.74 + p * 7));
    draw();
  }
  const pointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    gsap.to(root.rotation, {
      x: (event.clientY / innerHeight - 0.5) * 0.1,
      y: (event.clientX / innerWidth - 0.5) * 0.17,
      duration: 0.55,
      overwrite: true,
      onUpdate: draw,
    });
  };
  let initialProgress = 0;
  const ctx = gsap.context(() => {
    const tl = gsap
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
    initialProgress = tl.scrollTrigger?.progress ?? 0;
    gsap.to(intro, { value: 1, duration: 1.25, onUpdate: render });
  });
  state.p = initialProgress;
  stage.addEventListener("pointermove", pointer);
  render();
  const refreshRaf = requestAnimationFrame(() => {
    if (!disposed) ScrollTrigger.refresh();
  });
  return () => {
    disposed = true;
    cancelAnimationFrame(refreshRaf);
    stage.removeEventListener("pointermove", pointer);
    gsap.killTweensOf(root.rotation);
    ctx.revert();
    film.removeAttribute("data-scene");
    stage.removeAttribute("style");
    title.forEach((t, i) => {
      t.hidden = i !== 0;
      t.removeAttribute("style");
    });
  };
}
