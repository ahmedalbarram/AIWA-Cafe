import gsap from "gsap";
import { Color, type Camera, type DirectionalLight, type Group } from "three";
import { getCategoryEnvironment } from "../lib/menu-filter";

export type ShowroomCameraMode =
  | "entrance"
  | "gallery"
  | "navigating"
  | "categoryTransition"
  | "focusTransition"
  | "manualOrbit"
  | "reset"
  | "return";

export interface ShowroomCameraState {
  mode: ShowroomCameraMode;
  enterOffset: number;
  categoryPulse: number;
  spinOffset: number;
  rimTarget: Color;
}

export function getPresetRimColor(preset: string, fallbackHex: string): Color {
  const env = getCategoryEnvironment("", preset);
  return new Color(fallbackHex || env.rim);
}

/**
 * Single authoritative camera/transition controller for the V2 Showroom.
 * All mutable animation state lives outside React so scroll & transitions
 * never trigger per-frame re-renders.
 */
export class ShowroomCameraController {
  readonly state: ShowroomCameraState;
  private activeTweens: gsap.core.Tween[] = [];

  constructor(initialRimHex = "#ffbd56") {
    this.state = {
      mode: "gallery",
      enterOffset: 0,
      categoryPulse: 0,
      spinOffset: 0,
      rimTarget: new Color(initialRimHex),
    };
  }

  get mode(): ShowroomCameraMode {
    return this.state.mode;
  }

  cancel(): void {
    for (const tw of this.activeTweens) {
      tw.kill();
    }
    this.activeTweens = [];
  }

  setMode(mode: ShowroomCameraMode): void {
    this.state.mode = mode;
  }

  /**
   * Triggers a brief, cancellable camera entrance / category depth pulse.
   * Rapid switches automatically kill obsolete tweens so the latest choice wins.
   */
  triggerTransition(
    mode: Extract<ShowroomCameraMode, "entrance" | "categoryTransition" | "navigating" | "return">,
    onUpdate: () => void,
    duration = 0.55,
  ): void {
    this.cancel();
    this.state.mode = mode;
    this.state.categoryPulse = mode === "categoryTransition" ? 1 : 0.65;
    this.state.enterOffset = mode === "entrance" ? 1 : 0.45;
    const tw = gsap.to(this.state, {
      categoryPulse: 0,
      enterOffset: 0,
      duration,
      ease: "power3.out",
      onUpdate,
      onComplete: () => {
        if (this.state.mode === mode) this.state.mode = "gallery";
      },
    });
    this.activeTweens.push(tw);
  }

  rotateTo(turn: number, onUpdate: () => void): void {
    const prev = this.activeTweens.filter((t) => t.vars.spinOffset === undefined);
    for (const t of this.activeTweens) {
      if (t.vars.spinOffset !== undefined) t.kill();
    }
    this.activeTweens = prev;
    this.state.mode = turn === 0 ? "reset" : "manualOrbit";
    const tw = gsap.to(this.state, {
      spinOffset: (turn * Math.PI) / 3,
      duration: 0.45,
      ease: "power2.out",
      onUpdate,
      onComplete: () => {
        if (this.state.mode === "reset" || this.state.mode === "manualOrbit") {
          this.state.mode = "gallery";
        }
      },
    });
    this.activeTweens.push(tw);
  }

  dispose(): void {
    this.cancel();
  }
}

export interface ProductFrameInput {
  t: number;
  hasNext: boolean;
  isFirst: boolean;
  food: boolean;
  distance: number;
  elevation: number;
  pointerX: number;
  pointerY: number;
  aspect: number;
  rimHex: string;
  controller: ShowroomCameraState;
}

const smoothStep = (t: number, a: number, b: number) =>
  0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, (t - a) / (b - a))));

/**
 * Applies deterministic, reversible scroll choreography plus any transient
 * transition offsets from ShowroomCameraController onto the scene camera,
 * subject group, and rim light.
 */
export function applyProductFrame(
  input: ProductFrameInput,
  camera: Camera,
  root: Group,
  spin: Group,
  rim: DirectionalLight,
): void {
  const {
    t,
    hasNext,
    isFirst,
    food,
    distance,
    elevation,
    pointerX,
    pointerY,
    aspect,
    rimHex,
    controller,
  } = input;

  const close = smoothStep(t, 0.16, 0.46) - smoothStep(t, 0.56, 0.80);
  const intro = isFirst ? 1 - smoothStep(t, 0, 0.22) : 1 - smoothStep(t, 0, 0.20);
  const exit = hasNext ? smoothStep(t, 0.80, 1.0) : 0;
  const pulse = controller.categoryPulse;
  const lens = Math.max(1, (food ? 1.05 : 0.88) / Math.max(0.4, aspect));

  const dollyOut = intro * 1.02 + exit * 1.15 + pulse * 0.85;
  camera.position.set(
    0.72 * Math.sin(t * 5) + pointerX * 0.66,
    0.55 + elevation * (food ? 0.54 + 0.46 * close : close) - pointerY * 0.45,
    (distance + dollyOut - close * (food ? 1.36 : 2.05)) * lens,
  );
  camera.lookAt(0, food ? 0 : 0.06 + 0.54 * close, 0);

  root.position.set(
    -0.54 * intro + 0.72 * exit,
    -0.24 * intro + 0.16 * exit - 0.18 * pulse,
    -0.92 * intro - 1.15 * exit - 0.75 * pulse,
  );
  root.rotation.set(
    0.04 - 0.09 * close,
    0.42 * intro - 0.36 * exit + pointerX * 0.28 + pulse * 0.22,
    0.12 * intro - 0.14 * exit - 0.025,
  );
  spin.rotation.y = controller.spinOffset;

  controller.rimTarget.set(rimHex);
  rim.color.lerp(controller.rimTarget, 0.16);
  rim.intensity = 4 + close * 1.6 + pointerX + pulse * 0.9;
}
