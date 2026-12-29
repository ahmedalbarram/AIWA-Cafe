import {
  Color,
  type Camera,
  type Group,
  type DirectionalLight,
  type Mesh,
  type ShaderMaterial,
} from "three";
import gsap from "gsap";

const ease = gsap.parseEase("sine.inOut");
const ramp = (x: number, a: number, b: number) =>
  ease(Math.min(1, Math.max(0, (x - a) / (b - a))));
const light = [
  new Color("#ffbd56"),
  new Color("#abeaff"),
  new Color("#ff9959"),
];

export function directFilm(
  root: Group,
  camera: Camera,
  rim: DirectionalLight,
  aspect: number,
  progress: { current: number },
  pointer: { current: { x: number; y: number } },
  invalidate: () => void,
) {
  const [hot, cold] = root.children;
  const part = (name: string) => root.getObjectByName(name)!;
  const pool = part("pool") as Mesh<never, ShaderMaterial>;
  const drinks = [hot, cold].map((g) =>
    ["coffee", "milk", "crown"].map((name) => g.getObjectByName(name)!),
  );
  return () => {
    const p = progress.current;
    const close = ramp(p, 0.13, 0.4) - ramp(p, 0.52, 0.73);
    const chill = ramp(p, 1.2, 1.46) - ramp(p, 1.52, 1.77);
    const fracture = ramp(p, 2.18, 2.45) - ramp(p, 2.53, 2.73);
    const macro = close + chill + 0.46 * fracture;
    const lens = Math.max(1, (0.82 + 0.28 * fracture) / aspect);
    const { x, y } = pointer.current;
    rim.intensity = 5 + x * 1.3;
    camera.position.set(
      0.66 * Math.sin(4 * p) + x * 0.6,
      0.2 - y * 0.38 + 3.8 * close + 1.7 * chill,
      (7.63 - 2.23 * macro + 1.2 * Math.cos(2 * Math.PI * p) * 0.28) * lens,
    );
    camera.lookAt(0, 0.09 + close * 0.92 + chill * 0.45, 0);
    rim.color
      .copy(light[0])
      .lerp(light[1], ramp(p, 0.84, 1.04))
      .lerp(light[2], ramp(p, 1.84, 2.04));
    root.children.forEach((g, i) => {
      const t = p - i;
      const enter = i === 0 ? 1 : ramp(t, -0.2, 0.08),
        exit = i === 2 ? 0 : ramp(t, 0.84, 1.06);
      g.visible = enter > 0 && exit < 1;
      if (!g.visible) return;
      g.position.set(
        (1 - enter) * (i === 0 ? -0.85 : 2.7) - exit * 2.7,
        (1 - enter) * (i === 1 ? 1 : -1.3) + 0.22 * exit,
        -4 * (1 - enter + exit),
      );
      g.scale.setScalar(0.65 + 0.35 * (enter - exit));
      g.rotation.set(
        i === 2 ? -1.18 : 0.12 - 0.12 * macro,
        x * 0.22,
        (1 - enter) * 0.65 - 0.09 * (1 - macro) - 0.45 * exit,
      );
      if (i === 2) {
        g.rotation.x = -1.21 + 0.26 * fracture;
        for (const side of [-1, 1]) {
          const half = part(side < 0 ? "Left" : "Right");
          half.position.set(
            side * 0.29 * fracture,
            side * 0.095 * fracture,
            side * 0.08 * fracture,
          );
          half.rotation.set(
            0.13 * side * fracture,
            side * 0.18 * fracture,
            side * 0.31 * fracture,
          );
        }
        const crumbs = part("crumbs");
        crumbs.visible = fracture > 0;
        crumbs.children.forEach((c, j) => {
          const life = ramp(t, 0.19 + 0.012 * (j % 6), 0.62);
          c.position.set(
            Math.sin(j * 14) * (0.06 + life * 0.42),
            -0.11 - life * (j % 4) * 0.19,
            Math.cos(j * 9.2) * 0.66 + life * life * 1.65 - life * 0.68,
          );
          c.scale.setScalar(
            fracture * (j % 5 ? 0.014 + 0.006 * (j % 4) : 0.069),
          );
          c.rotation.set(j + life * 5, j * 1.1, life * 7);
        });
        return;
      }
      const [coffee, milk, crown] = drinks[i];
      const blend = ramp(t, 0.35, 0.61);
      const fill = ramp(t, 0.12, 0.56);
      const h = i === 0 ? 0.64 + 0.41 * fill : -1.27 + 2.18 * fill;
      const pour =
        ramp(t, 0.1, 0.2) -
        ramp(t, i === 0 ? 0.37 : 0.49, i === 0 ? 0.46 : 0.6);
      const white = i === 0 ? ramp(t, 0.31, 0.42) - ramp(t, 0.55, 0.62) : 0;
      coffee.position.set(-0.18, h, 0);
      coffee.scale.set(-pour, 1.7, pour);
      milk.position.set(0.16, h, 0);
      milk.scale.set(white, 1.5, white);
      coffee.visible = pour > 0.001;
      milk.visible = white > 0.001;
      crown.position.set(0, h, 0);
      crown.scale.setScalar(
        Math.max(white, pour) * (0.84 + 0.15 * Math.sin(t * 51)),
      );
      crown.scale.y *= 0.38;
      crown.rotation.y = t * 7;
      crown.visible = white + pour > 0.01;
      if (i === 0) {
        pool.position.y = h;
        // Follow the tapered open wall as the liquid rises.
        pool.scale.setScalar(
          (0.73 + (h + 1.21) * (0.227 / 2.31) - 0.003) / 0.96,
        );
        pool.material.uniforms.blend.value = blend;
        const lid = part("Lid"),
          seal = ramp(t, 0.61, 0.74);
        lid.visible = t > 0.61;
        lid.position.y = 1.23 + 3 * (1 - seal);
        lid.rotation.z = (1 - seal) * 0.52;
        const mist = part("mist");
        mist.position.set(0.07 * Math.sin(t * 17), 1.59 + 0.35 * blend, 0.02);
        mist.scale.setScalar((ramp(t, 0.24, 0.46) - ramp(t, 0.68, 0.75)) * 1.7);
        part("roast").children.forEach((b, j) => {
          const a = j * 2.4 + t * 2.1;
          b.position.set(
            1.5 * Math.cos(a),
            1.75 * Math.sin(a),
            0.45 * Math.cos(a * 3),
          );
          b.rotation.set(a, t * 6, j);
        });
      } else {
        const lower = part("Milk"),
          upper = part("Brew");
        const base = ramp(t, 0.12, 0.31),
          layer = ramp(t, 0.3, 0.57);
        lower.visible = base > 0.001;
        upper.visible = layer > 0.001;
        lower.scale.y = 0.744 * Math.max(0.001, base);
        lower.position.y = -1.29 + 0.54 * base;
        upper.scale.y = 0.849 * Math.max(0.001, layer);
        upper.position.y = -0.21 + 0.56 * layer;
        coffee.position.y = crown.position.y =
          -1.29 + 1.08 * base + 1.12 * layer;
        const foam = part("foam");
        foam.visible = blend > 0.001;
        foam.scale.x = foam.scale.z = 0.81 + 0.19 * layer;
        foam.scale.y = Math.max(0.001, blend);
        foam.position.y = coffee.position.y + 0.13 * blend;
        const seal = ramp(t, 0.59, 0.74);
        part("Cover").position.y = 1.33 + 3 * (1 - seal);
        part("straw").position.y = 1.52 + 3 * (1 - seal);
        for (let j = 0; j < 3; j++) {
          const cube = part("ice" + j),
            fall = ramp(t, 0.16 + j * 0.05, 0.46 + j * 0.05);
          cube.position.y =
            3.5 - 2.95 * fall * fall + 0.63 * ramp(t, 0.51, 0.64);
          cube.rotation.set(0.25 + 3 * (1 - fall), j, 0.16 + 1.8 * (1 - fall));
        }
      }
    });
    invalidate();
  };
}
