"use client";

import { Canvas, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Shadow,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import gsap from "gsap";
import {
  type ComponentRef,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import {
  DoubleSide,
  Mesh,
  NeutralToneMapping,
  SRGBColorSpace,
  Vector3,
} from "three";
import { visualById, type Visual } from "@/data/product-visuals";
import { getFocusBounds, resolveFocusVisual, stepFocusDistance } from "@/lib/focus-stage";
import { StudioEnvironment } from "./studio-env";
import { type Scrub } from "./product-study";
import { DrinkStudy } from "./study-drink";
import { ColdStudy } from "./study-cold";
import { CookieStudy } from "./study-cookie";
import { DessertStudy } from "./study-dessert";
import { BakeryStudy } from "./study-bakery";
import { PairStudy } from "./study-pair";

export type Drawer3DMode = "hot" | "iced" | "cookie" | "bundle" | "pastry" | "cake";

export interface Drawer3DProps {
  mode: Drawer3DMode;
  productId: string;
  categoryEn: string;
  option?: string;
  exploded?: boolean;
  zoomSignal?: { id: number; dir: "in" | "out" } | null;
  resetSignal?: number;
  nudgeSignal?: { id: number; dir: -1 | 1 } | null;
  ready: () => void;
  fail: () => void;
}

const COOKIE_TINTS: Record<string, { dough: string; chip: string }> = {
  "aiwa-040": { dough: "#7a4434", chip: "#2c1106" },
  "aiwa-041": { dough: "#d63046", chip: "#fff0d8" },
  "aiwa-042": { dough: "#d49767", chip: "#3c180a" },
  "aiwa-043": { dough: "#e4a45c", chip: "#8c3d15" },
  "aiwa-044": { dough: "#ead2a4", chip: "#9a6330" },
  "aiwa-060": { dough: "#7a4434", chip: "#2c1106" },
  "aiwa-061": { dough: "#d49767", chip: "#3c180a" },
  "aiwa-062": { dough: "#d63046", chip: "#fff0d8" },
  "aiwa-063": { dough: "#e4a45c", chip: "#8c3d15" },
  "aiwa-064": { dough: "#ead2a4", chip: "#9a6330" },
};

function FocusStudyRig({
  visual,
  exploded,
  zoomSignal,
  resetSignal,
  nudgeSignal,
  ready,
}: {
  visual: Visual;
  exploded: boolean;
  zoomSignal?: { id: number; dir: "in" | "out" } | null;
  resetSignal: number;
  nudgeSignal?: { id: number; dir: -1 | 1 } | null;
  ready: () => void;
}) {
  const { camera, invalidate } = useThree();
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const motion = useRef<Scrub | null>(null);
  const activeTweenRef = useRef<gsap.core.Tween | null>(null);
  const poseRef = useRef({ t: 0.72 });
  const mountedRef = useRef(false);
  const bounds = useMemo(
    () => getFocusBounds(visual.camera.distance),
    [visual.camera.distance],
  );
  const initY = useMemo(
    () => Number((visual.camera.elevation * 0.34).toFixed(3)),
    [visual.camera.elevation],
  );

  // Set crisp initial hero pose & camera placement.
  useLayoutEffect(() => {
    poseRef.current.t = exploded ? 0.42 : 0.72;
    motion.current?.(poseRef.current.t);
    if (!mountedRef.current) {
      mountedRef.current = true;
      camera.position.set(0, initY, bounds.initial);
      controlsRef.current?.target.set(0, 0, 0);
      controlsRef.current?.update();
    }
    invalidate();
    const raf = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(raf);
  }, [visual.id, visual.family, bounds.initial, initY, camera, invalidate, ready, exploded]);

  // Smoothly animate between assembled showcase (0.72) and detail/exploded pose (0.42).
  useEffect(() => {
    const targetT = exploded ? 0.42 : 0.72;
    const tw = gsap.to(poseRef.current, {
      t: targetT,
      duration: 0.65,
      ease: "power2.inOut",
      onUpdate: () => {
        motion.current?.(poseRef.current.t);
        invalidate();
      },
    });
    return () => {
      tw.kill();
    };
  }, [exploded, invalidate]);

  // Handle bounded zoom in/out signals.
  useEffect(() => {
    if (!zoomSignal) return;
    activeTweenRef.current?.kill();
    const target = controlsRef.current?.target ?? new Vector3(0, 0, 0);
    const offset = camera.position.clone().sub(target);
    const curDist = Math.max(0.01, offset.length());
    const nextDist = stepFocusDistance(
      curDist,
      zoomSignal.dir,
      visual.camera.distance,
    );
    const goal = target.clone().add(offset.normalize().multiplyScalar(nextDist));
    activeTweenRef.current = gsap.to(camera.position, {
      x: goal.x,
      y: goal.y,
      z: goal.z,
      duration: 0.3,
      ease: "power2.out",
      onUpdate: () => {
        controlsRef.current?.update();
        invalidate();
      },
    });
  }, [zoomSignal, camera, visual.camera.distance, invalidate]);

  // Handle reset signal returning camera smoothly to hero framing.
  useEffect(() => {
    if (!resetSignal) return;
    activeTweenRef.current?.kill();
    const ctrl = controlsRef.current;
    if (ctrl) {
      gsap.to(ctrl.target, {
        x: 0,
        y: 0,
        z: 0,
        duration: 0.45,
        ease: "power3.out",
        onUpdate: () => {
          ctrl.update();
          invalidate();
        },
      });
    }
    activeTweenRef.current = gsap.to(camera.position, {
      x: 0,
      y: initY,
      z: bounds.initial,
      duration: 0.45,
      ease: "power3.out",
      onUpdate: () => {
        controlsRef.current?.update();
        invalidate();
      },
    });
  }, [resetSignal, camera, initY, bounds.initial, invalidate]);

  // Handle azimuth keyboard nudge signals.
  useEffect(() => {
    if (!nudgeSignal) return;
    activeTweenRef.current?.kill();
    const target = controlsRef.current?.target ?? new Vector3(0, 0, 0);
    const offset = camera.position.clone().sub(target);
    const startAngle = Math.atan2(offset.x, offset.z);
    const radiusXZ = Math.hypot(offset.x, offset.z);
    const y = offset.y;
    const state = { a: startAngle };
    activeTweenRef.current = gsap.to(state, {
      a: startAngle + nudgeSignal.dir * (Math.PI / 6),
      duration: 0.32,
      ease: "power2.out",
      onUpdate: () => {
        camera.position.set(
          target.x + Math.sin(state.a) * radiusXZ,
          target.y + y,
          target.z + Math.cos(state.a) * radiusXZ,
        );
        controlsRef.current?.update();
        invalidate();
      },
    });
  }, [nudgeSignal, camera, invalidate]);

  useEffect(() => {
    return () => {
      activeTweenRef.current?.kill();
    };
  }, []);

  const food = visual.batch >= 3;
  return (
    <>
      <StudioEnvironment intensity={0.86} />
      <directionalLight position={[-4, 5, 4]} intensity={2.45} color="#fff3e0" />
      <directionalLight
        position={[3, 4, -4]}
        intensity={4.2}
        color={visual.rim}
      />
      <group scale={food ? 1.06 : 1.02} position={[0, -0.06, 0]}>
        {visual.family === "biscuit" ? (
          <CookieStudy v={visual} motion={motion} />
        ) : visual.family === "pair" ? (
          <PairStudy v={visual} motion={motion} />
        ) : visual.batch === 3 ? (
          <DessertStudy v={visual} motion={motion} />
        ) : visual.batch === 4 ? (
          <BakeryStudy v={visual} motion={motion} />
        ) : visual.batch === 2 ? (
          <ColdStudy v={visual} motion={motion} />
        ) : (
          <DrinkStudy v={visual} motion={motion} />
        )}
      </group>
      <Shadow
        position={[0, -1.52, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[3.8, 1.5, 1]}
        opacity={0.68}
      />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableRotate
        enableZoom
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={0.45}
        maxPolarAngle={2.45}
        minDistance={bounds.min}
        maxDistance={bounds.max}
        onChange={() => invalidate()}
        onStart={() => {
          activeTweenRef.current?.kill();
        }}
      />
    </>
  );
}

function FallbackCookieScene({
  productId,
  ready,
}: {
  productId: string;
  ready: () => void;
}) {
  const [cookie, split] = useGLTF(
    ["/product/cookie.glb", "/product/split.glb"],
    false,
    true,
  );
  const [base, normal] = useTexture([
    "/product/cookie-color.webp",
    "/product/cookie-normal.webp",
  ]);
  const maps = useMemo(() => {
    const c = base.clone();
    c.flipY = false;
    c.colorSpace = SRGBColorSpace;
    c.needsUpdate = true;
    const n = normal.clone();
    n.flipY = false;
    n.needsUpdate = true;
    return [c, n];
  }, [base, normal]);

  useEffect(() => () => maps.forEach((t) => t.dispose()), [maps]);
  useEffect(() => {
    const id = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(id);
  }, [ready]);

  const tint = COOKIE_TINTS[productId] ?? { dough: "#d49767", chip: "#35160a" };
  const chunk = split.nodes.Chunk as Mesh;
  return (
    <>
      <StudioEnvironment intensity={0.72} />
      <directionalLight position={[-3, 5, 4]} intensity={2.4} color="#fff6e6" />
      <group rotation={[-1.08, 0.2, 0.16]} scale={1.18}>
        <mesh geometry={(cookie.nodes.cookie as Mesh).geometry}>
          <meshStandardMaterial
            map={maps[0]}
            normalMap={maps[1]}
            color={tint.dough}
            roughness={0.78}
          />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => (
          <mesh
            key={i}
            geometry={chunk.geometry}
            position={[
              Math.sqrt(i + 0.5) * 0.21 * Math.cos(i * 2.4),
              -0.105,
              Math.sqrt(i + 0.5) * 0.21 * Math.sin(i * 2.4),
            ]}
            scale={[0.075, 0.055, 0.07]}
            rotation={[i * 0.5, i * 1.1, i * 0.35]}
          >
            <meshPhysicalMaterial
              color={tint.chip}
              roughness={0.32}
              clearcoat={0.35}
            />
          </mesh>
        ))}
      </group>
      <OrbitControls enableZoom enablePan={false} minPolarAngle={0.45} maxPolarAngle={2.45} />
    </>
  );
}

function FallbackIcedScene({ ready }: { ready: () => void }) {
  const latte = useGLTF("/product/latte.glb", false, true);
  useEffect(() => {
    const id = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(id);
  }, [ready]);
  return (
    <>
      <StudioEnvironment intensity={0.72} />
      <directionalLight position={[-3, 5, 4]} intensity={2.4} color="#fff6e6" />
      <group rotation={[0.16, -0.2, 0.04]} scale={0.9}>
        {["Milk", "Brew", "Cover", "Glass"].map((name, i) => {
          const m = latte.nodes[name] as Mesh;
          return (
            <mesh
              key={name}
              geometry={m.geometry}
              position={m.position}
              scale={m.scale}
              renderOrder={i + 1}
            >
              <meshPhysicalMaterial
                color={["#ffe8c0", "#733214", "#e4dcd0", "#fffaff"][i]}
                roughness={i < 2 ? 0.24 : 0.08}
                clearcoat={i < 2 ? 0.65 : 0.9}
                transparent={i > 1}
                opacity={[1, 1, 0.46, 0.22][i]}
                depthWrite={i < 2}
                side={DoubleSide}
              />
            </mesh>
          );
        })}
      </group>
      <OrbitControls enableZoom enablePan={false} minPolarAngle={0.45} maxPolarAngle={2.45} />
    </>
  );
}

export default function Drawer3DPreview({
  mode,
  productId,
  option,
  exploded = false,
  zoomSignal = null,
  resetSignal = 0,
  nudgeSignal = null,
  ready,
  fail,
}: Drawer3DProps) {
  const rawVisual = visualById.get(productId);
  const visual = rawVisual ? resolveFocusVisual(rawVisual, option) : null;
  const initDist = visual ? getFocusBounds(visual.camera.distance).initial : 7.2;

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.6, initDist], fov: 28 }}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }}
      fallback={<span />}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            fail();
          },
          { once: true },
        )
      }
    >
      <Suspense fallback={null}>
        {visual ? (
          <FocusStudyRig
            key={`${visual.id}-${visual.family}`}
            visual={visual}
            exploded={exploded}
            zoomSignal={zoomSignal}
            resetSignal={resetSignal}
            nudgeSignal={nudgeSignal}
            ready={ready}
          />
        ) : mode === "cookie" ? (
          <FallbackCookieScene productId={productId} ready={ready} />
        ) : (
          <FallbackIcedScene ready={ready} />
        )}
      </Suspense>
    </Canvas>
  );
}
