"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF, useTexture } from "@react-three/drei";
import { Group, Mesh, NeutralToneMapping, SRGBColorSpace } from "three";
import gsap from "gsap";
import { Suspense, useEffect, useMemo, useRef } from "react";
import type { CupStyleId, ExtraFlavorChoice, SleeveThemeId } from "@/data/builder-copy";
import { StudioEnvironment } from "./studio-env";

export interface BuilderStage3DProps {
  style: CupStyleId;
  brewColor: string;
  milkColor: string;
  splashColor: string;
  sleeve: SleeveThemeId;
  cookieIndex: number; // -1 for none, 0..4 for cookies
  extraShot: boolean;
  extraFlavor: ExtraFlavorChoice;
  ready: () => void;
  fail: () => void;
}

const COOKIE_COLORS = ["#87503e", "#e5af85", "#ec3953", "#ffb460", "#c49a6c"];
const CHUNK_COLORS = ["#361508", "#511f0e", "#fff0d8", "#984419", "#6c4828"];
const SLEEVE_HEX: Record<SleeveThemeId, { sleeve: string; lid: string; rim: string }> = {
  kraft: { sleeve: "#c09060", lid: "#1e1b18", rim: "#ffc400" },
  espresso: { sleeve: "#231a15", lid: "#14100d", rim: "#d4a64a" },
  gold: { sleeve: "#e6ae00", lid: "#1b1612", rim: "#ffe388" },
};
const FLAVOR_TINT: Record<ExtraFlavorChoice, string | null> = {
  "": null,
  caramel: "#c98133",
  hazelnut: "#a46a3f",
  vanilla: "#f5dfb6",
};

function BuilderModels({
  style,
  brewColor,
  milkColor,
  splashColor,
  sleeve,
  cookieIndex,
  extraShot,
  extraFlavor,
  ready,
}: Omit<BuilderStage3DProps, "fail">) {
  const { invalidate } = useThree();
  const cupRef = useRef<Group>(null);
  const cookieRef = useRef<Group>(null);
  const orbitRef = useRef<Group>(null);

  const [cup, latte, cookie, bean] = useGLTF(
    [
      "/product/cup.glb",
      "/product/latte.glb",
      "/product/cookie.glb",
      "/product/bean.glb",
    ],
    false,
    true,
  );
  const [mark, base, normal, roast] = useTexture([
    "/product/mark.png",
    "/product/cookie-color.webp",
    "/product/cookie-normal.webp",
    "/product/bean-color.webp",
  ]);

  const maps = useMemo(
    () =>
      [mark, base, normal, roast].map((t, i) => {
        const c = t.clone();
        c.flipY = i === 0;
        if (i !== 2) c.colorSpace = SRGBColorSpace;
        c.needsUpdate = true;
        return c;
      }),
    [mark, base, normal, roast],
  );

  useEffect(() => () => maps.forEach((t) => t.dispose()), [maps]);
  useEffect(() => {
    const id = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(id);
  }, [ready]);

  useEffect(() => {
    const g = cupRef.current;
    const ck = cookieRef.current;
    const ob = orbitRef.current;
    if (!g) return;
    const tl = gsap.timeline({ onUpdate: () => invalidate() });
    tl.fromTo(
      g.scale,
      { x: 0.82, y: 0.82, z: 0.82 },
      { x: 1, y: 1, z: 1, duration: 0.48, ease: "back.out(1.6)" },
      0,
    ).fromTo(
      g.rotation,
      { y: -0.55 },
      { y: 0.12, duration: 0.62, ease: "power3.out" },
      0,
    );
    if (ck) {
      tl.fromTo(
        ck.scale,
        { x: 0.65, y: 0.65, z: 0.65 },
        { x: 1, y: 1, z: 1, duration: 0.5, ease: "back.out(1.7)" },
        0.05,
      );
    }
    if (ob) {
      tl.fromTo(
        ob.rotation,
        { z: -0.4 },
        { z: (extraShot ? 0.65 : 0.2) + (cookieIndex >= 0 ? 0.3 : 0), duration: 0.7, ease: "power2.out" },
        0,
      );
    }
    return () => {
      tl.kill();
    };
  }, [style, brewColor, sleeve, cookieIndex, extraShot, extraFlavor, invalidate]);

  const palette = SLEEVE_HEX[sleeve];
  const flavorColor = FLAVOR_TINT[extraFlavor];
  const hasCookie = cookieIndex >= 0;
  const cupX = hasCookie ? -0.44 : 0;

  return (
    <group>
      {/* Main Cup / Tumbler */}
      <group ref={cupRef} position={[cupX, -0.02, 0]} rotation={[0.14, 0.12, 0.06]}>
        {style === "iced" ? (
          <group scale={0.82} position={[0, -0.05, 0]}>
            {Object.entries(latte.nodes).map(([name, obj]) => {
              const mesh = obj as Mesh;
              if (!mesh.geometry) return null;
              const isGlass = name === "Glass";
              const isIce = name.toLowerCase().includes("ice");
              const isMilk = name === "Milk" || name === "MilkSplash";
              const isSplash = name === "CoffeeSplash";
              const isLid = name === "Cover";
              return (
                <mesh
                  key={name}
                  geometry={mesh.geometry}
                  position={mesh.position}
                  rotation={mesh.rotation}
                  scale={mesh.scale}
                >
                  {isGlass || isIce ? (
                    <meshPhysicalMaterial
                      color={isIce ? "#eaf6ff" : "#fffdf9"}
                      transparent
                      opacity={isIce ? 0.56 : 0.28}
                      roughness={isIce ? 0.12 : 0.08}
                      ior={isIce ? 1.31 : 1.05}
                    />
                  ) : (
                    <meshStandardMaterial
                      color={
                        isLid
                          ? palette.lid
                          : isMilk
                            ? milkColor
                            : isSplash
                              ? flavorColor || splashColor
                              : brewColor
                      }
                      roughness={isLid ? 0.3 : 0.52}
                    />
                  )}
                </mesh>
              );
            })}
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry
                args={[0.71, 0.62, 0.78, 48, 1, true, -0.68, 1.36]}
              />
              <meshStandardMaterial map={maps[0]} alphaTest={0.5} />
            </mesh>
            <mesh position={[0, 0.96, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.72, 0.024, 12, 48]} />
              <meshStandardMaterial
                color={flavorColor || palette.rim}
                roughness={0.3}
                metalness={0.5}
              />
            </mesh>
          </group>
        ) : (
          <group scale={1.06}>
            {["Paper", "Lip", "Lid", "Sleeve"].map((name) => {
              const m = cup.nodes[name] as Mesh | undefined;
              if (!m?.geometry) return null;
              const isLid = name === "Lid";
              const isSleeve = name === "Sleeve";
              return (
                <mesh
                  key={name}
                  geometry={m.geometry}
                  position={m.position}
                  scale={m.scale}
                >
                  <meshStandardMaterial
                    roughness={isLid ? 0.32 : isSleeve ? 0.85 : 0.68}
                    metalness={isSleeve && sleeve === "gold" ? 0.32 : 0.04}
                    color={
                      isLid
                        ? palette.lid
                        : isSleeve
                          ? palette.sleeve
                          : "#fff5e4"
                    }
                  />
                </mesh>
              );
            })}
            <mesh position={[0, -0.025, 0]}>
              <cylinderGeometry
                args={[0.929, 0.817, 1.06, 64, 1, true, -0.682, 1.364]}
              />
              <meshStandardMaterial map={maps[0]} alphaTest={0.5} />
            </mesh>
            <mesh position={[-0.2, 1.35, 0.08]}>
              <sphereGeometry args={[0.075, 16, 16]} />
              <meshStandardMaterial
                color={flavorColor || brewColor}
                roughness={0.28}
                metalness={0.2}
              />
            </mesh>
            <mesh position={[0.16, 1.54, -0.05]}>
              <sphereGeometry args={[0.055, 16, 16]} />
              <meshStandardMaterial
                color={milkColor}
                roughness={0.35}
                transparent
                opacity={0.85}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* Optional Cookie Companion */}
      {hasCookie && (cookie.nodes.cookie as Mesh | undefined)?.geometry && (
        <group ref={cookieRef} position={[0.72, -0.46, 0.54]}>
          <group scale={0.76} rotation={[-1.1, 0.25, 0.2]}>
            <mesh geometry={(cookie.nodes.cookie as Mesh).geometry}>
              <meshStandardMaterial
                map={maps[1]}
                normalMap={maps[2]}
                color={COOKIE_COLORS[cookieIndex] ?? COOKIE_COLORS[0]}
              />
            </mesh>
            {Array.from({ length: 14 }, (_, i) => (
              <mesh
                key={i}
                position={[
                  Math.sqrt(i) * 0.225 * Math.cos(i * 2.4),
                  -0.108,
                  Math.sqrt(i) * 0.225 * Math.sin(i * 2.4),
                ]}
                rotation={[i, 1, i * 0.7]}
              >
                <dodecahedronGeometry args={[0.084, 0]} />
                <meshStandardMaterial
                  color={CHUNK_COLORS[cookieIndex] ?? CHUNK_COLORS[0]}
                />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {/* Orbiting Coffee Beans (+ extra pair when Extra Espresso Shot active) */}
      {(bean.nodes.bean as Mesh | undefined)?.geometry && (
      <group ref={orbitRef}>
        {[
          [-1.36, -0.88, 0.18],
          [1.24, 1.06, 0.16],
          [1.48, 0.26, 0.14],
          ...(extraShot
            ? [
                [-1.18, 0.94, 0.17],
                [0.24, -1.24, 0.16],
              ]
            : []),
        ].map(([x, y, s], i) => (
          <mesh
            key={i}
            position={[x, y, 0]}
            scale={s}
            rotation={[1, i, 0.6 + i]}
            geometry={(bean.nodes.bean as Mesh).geometry}
          >
            <meshStandardMaterial map={maps[3]} />
          </mesh>
        ))}
      </group>
      )}
    </group>
  );
}

export default function BuilderStage3D(props: BuilderStage3DProps) {
  const cleanupRef = useRef<(() => void) | null>(null);
  useEffect(() => () => cleanupRef.current?.(), []);

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 7.85], fov: 29 }}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }}
      fallback={<span />}
      onCreated={({ gl }) => {
        const el = gl.domElement;
        const onLost = (e: Event) => {
          e.preventDefault();
          props.fail();
        };
        el.addEventListener("webglcontextlost", onLost, { once: true });
        cleanupRef.current = () => el.removeEventListener("webglcontextlost", onLost);
      }}
    >
      <ambientLight intensity={0.62} />
      <directionalLight position={[4, 6, 5]} intensity={1.38} color="#fff4df" />
      <directionalLight position={[-4, 2, -3]} intensity={0.78} color="#ffc400" />
      <Suspense fallback={null}>
        <StudioEnvironment intensity={0.78} />
        <BuilderModels
          style={props.style}
          brewColor={props.brewColor}
          milkColor={props.milkColor}
          splashColor={props.splashColor}
          sleeve={props.sleeve}
          cookieIndex={props.cookieIndex}
          extraShot={props.extraShot}
          extraFlavor={props.extraFlavor}
          ready={props.ready}
        />
      </Suspense>
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(Math.PI * 2) / 3}
      />
    </Canvas>
  );
}
