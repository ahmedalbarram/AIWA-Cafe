"use client";

import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import { StudioEnvironment } from "./studio-env";
import { Suspense, useEffect, useMemo } from "react";
import { DoubleSide, Mesh, NeutralToneMapping, SRGBColorSpace } from "three";

export type Drawer3DMode = "hot" | "iced" | "cookie" | "bundle" | "pastry" | "cake";

export interface Drawer3DProps {
  mode: Drawer3DMode;
  productId: string;
  categoryEn: string;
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

function IcedColors(categoryEn: string): { milk: string; brew: string } {
  if (categoryEn === "AIWA Fresh") return { milk: "#ffd166", brew: "#ff7f11" };
  if (categoryEn === "Mojito") return { milk: "#c2f5a8", brew: "#229944" };
  if (categoryEn === "Other Cold Drinks")
    return { milk: "#ebd0b0", brew: "#743f20" };
  return { milk: "#ffe8c0", brew: "#733214" };
}

function HotCupScene({ ready }: { ready: () => void }) {
  const [cup, bean] = useGLTF(
    ["/product/cup.glb", "/product/bean.glb"],
    false,
    true,
  );
  const [mark, beanMap] = useTexture([
    "/product/mark.png",
    "/product/bean-color.webp",
  ]);
  const maps = useMemo(() => {
    const m = mark.clone();
    m.colorSpace = SRGBColorSpace;
    m.needsUpdate = true;
    const b = beanMap.clone();
    b.flipY = false;
    b.colorSpace = SRGBColorSpace;
    b.needsUpdate = true;
    return [m, b];
  }, [mark, beanMap]);

  useEffect(() => () => maps.forEach((t) => t.dispose()), [maps]);
  useEffect(() => {
    const id = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(id);
  }, [ready]);

  return (
    <group rotation={[0.18, 0.22, -0.06]} scale={0.96}>
      {["Paper", "Lip", "Lid", "Sleeve"].map((name) => {
        const m = cup.nodes[name] as Mesh;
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
              color={isLid ? "#1e1b18" : isSleeve ? "#c09060" : "#fff5e4"}
              roughness={isLid ? 0.36 : isSleeve ? 0.9 : 0.74}
            />
          </mesh>
        );
      })}
      <mesh position={[0, -0.025, 0]}>
        <cylinderGeometry
          args={[0.929, 0.817, 1.06, 64, 1, true, -0.682, 1.364]}
        />
        <meshStandardMaterial
          map={maps[0]}
          transparent
          polygonOffset
          polygonOffsetFactor={-2}
          roughness={0.58}
        />
      </mesh>
      {[
        [-1.38, 0.45, 0.3, 0.16],
        [1.34, -0.35, 0.2, 0.14],
        [1.18, 0.82, -0.2, 0.12],
      ].map(([x, y, z, s], i) => (
        <mesh
          key={i}
          geometry={(bean.nodes.bean as Mesh).geometry}
          position={[x, y, z]}
          scale={s}
          rotation={[1.1 + i * 0.4, i, 0.6 + i]}
        >
          <meshStandardMaterial map={maps[1]} />
        </mesh>
      ))}
    </group>
  );
}

function IcedLatteScene({
  categoryEn,
  ready,
}: {
  categoryEn: string;
  ready: () => void;
}) {
  const latte = useGLTF("/product/latte.glb", false, true);
  const mark = useTexture("/product/mark.png");
  const logo = useMemo(() => {
    const c = mark.clone();
    c.colorSpace = SRGBColorSpace;
    c.needsUpdate = true;
    return c;
  }, [mark]);

  useEffect(() => () => logo.dispose(), [logo]);
  useEffect(() => {
    const id = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(id);
  }, [ready]);

  const colors = IcedColors(categoryEn);
  const ice = latte.nodes.Ice as Mesh;

  return (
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
              color={[colors.milk, colors.brew, "#e4dcd0", "#fffaff"][i]}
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
      <mesh renderOrder={6}>
        <cylinderGeometry args={[0.849, 0.75, 1.05, 64, 1, true, -0.68, 1.36]} />
        <meshStandardMaterial map={logo} alphaTest={0.5} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh
          key={i}
          geometry={ice.geometry}
          scale={0.21}
          position={[
            i ? 0.48 * Math.sin(i * 1.25) : 0,
            0.98 + 0.05 * Math.sin(i * 2.5),
            i ? 0.48 * Math.cos(i * 1.25) : 0,
          ]}
          rotation={[i * 0.4, i * 0.7, i * 0.25]}
        >
          <meshPhysicalMaterial
            transparent
            opacity={0.68}
            clearcoat={1}
            ior={1.31}
            color="#e6f0fa"
            roughness={0.08}
          />
        </mesh>
      ))}
    </group>
  );
}

function CookieScene({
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
    <group rotation={[-1.08, 0.2, 0.16]} scale={1.18}>
      <mesh geometry={(cookie.nodes.cookie as Mesh).geometry}>
        <meshStandardMaterial
          map={maps[0]}
          normalMap={maps[1]}
          color={tint.dough}
          roughness={0.78}
        />
      </mesh>
      {Array.from({ length: 14 }, (_, i) => (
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
  );
}

function BundleScene({
  productId,
  ready,
}: {
  productId: string;
  ready: () => void;
}) {
  const [cup, cookie, bean, split] = useGLTF(
    [
      "/product/cup.glb",
      "/product/cookie.glb",
      "/product/bean.glb",
      "/product/split.glb",
    ],
    false,
    true,
  );
  const [mark, base, normal, beanMap] = useTexture([
    "/product/mark.png",
    "/product/cookie-color.webp",
    "/product/cookie-normal.webp",
    "/product/bean-color.webp",
  ]);
  const maps = useMemo(() => {
    const out = [mark, base, normal, beanMap].map((t, i) => {
      const c = t.clone();
      c.flipY = i === 0;
      if (i !== 2) c.colorSpace = SRGBColorSpace;
      c.needsUpdate = true;
      return c;
    });
    return out;
  }, [mark, base, normal, beanMap]);

  useEffect(() => () => maps.forEach((t) => t.dispose()), [maps]);
  useEffect(() => {
    const id = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(id);
  }, [ready]);

  const tint = COOKIE_TINTS[productId] ?? { dough: "#d49767", chip: "#35160a" };
  const chunk = split.nodes.Chunk as Mesh;

  return (
    <group scale={0.92}>
      <group rotation={[0.2, 0.16, 0.12]} position={[-0.6, 0.1, -0.1]}>
        {["Paper", "Lip", "Lid", "Sleeve"].map((name) => {
          const m = cup.nodes[name] as Mesh;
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
                color={isLid ? "#1e1b18" : isSleeve ? "#c09060" : "#fff5e4"}
                roughness={isLid ? 0.36 : isSleeve ? 0.9 : 0.74}
              />
            </mesh>
          );
        })}
        <mesh position={[0, -0.025, 0]}>
          <cylinderGeometry
            args={[0.929, 0.817, 1.06, 64, 1, true, -0.682, 1.364]}
          />
          <meshStandardMaterial
            map={maps[0]}
            transparent
            polygonOffset
            polygonOffsetFactor={-2}
          />
        </mesh>
      </group>
      <group
        rotation={[-1.12, -0.25, -0.16]}
        position={[0.78, -0.52, 0.72]}
        scale={0.78}
      >
        <mesh geometry={(cookie.nodes.cookie as Mesh).geometry}>
          <meshStandardMaterial
            map={maps[1]}
            normalMap={maps[2]}
            color={tint.dough}
          />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => (
          <mesh
            key={i}
            geometry={chunk.geometry}
            position={[
              Math.sqrt(i + 0.4) * 0.22 * Math.cos(i * 2.4),
              -0.105,
              Math.sqrt(i + 0.4) * 0.22 * Math.sin(i * 2.4),
            ]}
            scale={[0.075, 0.055, 0.07]}
            rotation={[i, 1, i * 0.6]}
          >
            <meshPhysicalMaterial
              color={tint.chip}
              roughness={0.32}
              clearcoat={0.35}
            />
          </mesh>
        ))}
      </group>
      {[
        [-1.4, -0.95],
        [1.1, 1.02],
        [1.42, 0.36],
      ].map(([x, y], i) => (
        <mesh
          key={i}
          position={[x, y, 0]}
          scale={0.16 - i * 0.025}
          rotation={[1, i, 0.6 + i]}
          geometry={(bean.nodes.bean as Mesh).geometry}
        >
          <meshStandardMaterial map={maps[3]} />
        </mesh>
      ))}
    </group>
  );
}

function ScannedGlbScene({
  path,
  rotation,
  scale,
  ready,
}: {
  path: string;
  rotation: [number, number, number];
  scale: number;
  ready: () => void;
}) {
  const gltf = useGLTF(path, false, true);
  const cloned = useMemo(() => gltf.scene.clone(), [gltf.scene]);

  useEffect(() => {
    const id = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(id);
  }, [ready]);

  return (
    <group rotation={rotation} scale={scale}>
      <primitive object={cloned} />
    </group>
  );
}

export default function Drawer3DPreview({
  mode,
  productId,
  categoryEn,
  ready,
  fail,
}: Drawer3DProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 7.2], fov: 28 }}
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
        <StudioEnvironment intensity={0.68} />
        <directionalLight position={[-3, 5, 4]} intensity={2.4} color="#fff6e6" />
        <directionalLight position={[3, 2, -3]} intensity={3.2} color="#ffc964" />
        {mode === "hot" && <HotCupScene ready={ready} />}
        {mode === "iced" && (
          <IcedLatteScene categoryEn={categoryEn} ready={ready} />
        )}
        {mode === "cookie" && (
          <CookieScene productId={productId} ready={ready} />
        )}
        {mode === "bundle" && (
          <BundleScene productId={productId} ready={ready} />
        )}
        {mode === "pastry" && (
          <ScannedGlbScene
            path="/product/croissant.glb"
            rotation={[0.38, 0.35, 0.08]}
            scale={1.38}
            ready={ready}
          />
        )}
        {mode === "cake" && (
          <ScannedGlbScene
            path="/product/cake.glb"
            rotation={[0.36, -0.4, 0.0]}
            scale={1.32}
            ready={ready}
          />
        )}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={0.9}
          maxPolarAngle={2.2}
        />
      </Suspense>
    </Canvas>
  );
}
