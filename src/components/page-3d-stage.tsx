"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { StudioEnvironment } from "./studio-env";
import { Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import {
  DirectionalLight,
  DoubleSide,
  Group,
  Mesh,
  NeutralToneMapping,
  SRGBColorSpace,
  type Texture,
} from "three";
import gsap from "gsap";
import { directPage, type PageHeroVariant } from "./page-3d-choreography";

interface StageProps {
  variant: PageHeroVariant;
  angle: number;
  ready: () => void;
  fail: () => void;
}

interface GltfLike {
  nodes: Record<string, unknown>;
}

function CupMesh({ cup, mark }: { cup: GltfLike; mark: Texture }) {
  return (
    <>
      {["Paper", "Lip", "Lid", "Sleeve"].map((name) => {
        const m = cup.nodes[name] as Mesh;
        if (!m) return null;
        const isLid = name === "Lid";
        const isSleeve = name === "Sleeve";
        return (
          <mesh key={name} geometry={m.geometry} position={m.position} scale={m.scale}>
            <meshStandardMaterial
              color={isLid ? "#1e1b18" : isSleeve ? "#c09060" : "#fff5e4"}
              roughness={isLid ? 0.36 : isSleeve ? 0.9 : 0.74}
            />
          </mesh>
        );
      })}
      <mesh position={[0, -0.025, 0]}>
        <cylinderGeometry args={[0.929, 0.817, 1.06, 64, 1, true, -0.682, 1.364]} />
        <meshStandardMaterial map={mark} transparent polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    </>
  );
}

function LatteMesh({ latte, mark }: { latte: GltfLike; mark: Texture }) {
  return (
    <>
      {["Milk", "Brew", "Cover", "Glass"].map((name, i) => {
        const m = latte.nodes[name] as Mesh;
        if (!m) return null;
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
              opacity={[1, 1, 0.45, 0.22][i]}
              depthWrite={i < 2}
              side={DoubleSide}
            />
          </mesh>
        );
      })}
      <mesh renderOrder={6}>
        <cylinderGeometry args={[0.849, 0.75, 1.05, 64, 1, true, -0.68, 1.36]} />
        <meshStandardMaterial map={mark} alphaTest={0.5} />
      </mesh>
    </>
  );
}

function BeansOrbit({ bean, beanColor }: { bean: GltfLike; beanColor: Texture }) {
  return (
    <group name="beans">
      {[
        [-1.62, 0.8, -0.35, 0.14],
        [1.64, 0.72, -0.25, 0.13],
        [-0.45, 1.08, -0.38, 0.11],
        [0.92, -1.04, -0.26, 0.12],
        [-1.48, -0.26, -0.22, 0.11],
      ].map(([x, y, z, s], i) => (
        <mesh
          key={i}
          geometry={(bean.nodes.bean as Mesh).geometry}
          position={[x, y, z]}
          scale={s}
          rotation={[1.1 + i * 0.4, i * 0.8, i * 1.4]}
        >
          <meshStandardMaterial map={beanColor} />
        </mesh>
      ))}
    </group>
  );
}

function ChoreographedShell({
  variant,
  angle,
  ready,
  fail,
  disposeMaps,
  children,
}: StageProps & { disposeMaps: Texture[]; children: ReactNode }) {
  const rootRef = useRef<Group>(null);
  const spinRef = useRef<Group>(null);
  const { gl, camera, scene, invalidate } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
      fail();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    const rim = scene.getObjectByName("rim") as DirectionalLight | null;
    const cleanup = rootRef.current
      ? directPage(variant, rootRef.current, camera, rim, canvas, invalidate)
      : () => {};

    invalidate();
    const raf = requestAnimationFrame(ready);
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onLost);
      cleanup();
      disposeMaps.forEach((t) => t.dispose());
    };
  }, [variant, gl, camera, scene, invalidate, ready, fail, disposeMaps]);

  useEffect(() => {
    if (!spinRef.current) return;
    const tw = gsap.to(spinRef.current.rotation, {
      y: angle,
      duration: 0.45,
      ease: "power2.out",
      onUpdate: invalidate,
    });
    return () => {
      tw.kill();
    };
  }, [angle, invalidate]);

  return (
    <group ref={rootRef}>
      <group ref={spinRef}>{children}</group>
    </group>
  );
}

function AboutEnsemble(props: StageProps) {
  const [portafilter, cup, split, bean] = useGLTF(
    [
      "/product/portafilter.glb",
      "/product/cup.glb",
      "/product/split.glb",
      "/product/bean.glb",
    ],
    false,
    true,
  );
  const [mark, cookieColor, cookieNormal, beanColor] = useTexture([
    "/product/mark.png",
    "/product/cookie-color.webp",
    "/product/cookie-normal.webp",
    "/product/bean-color.webp",
  ]);
  const maps = useMemo(() => {
    const m = mark.clone();
    m.colorSpace = SRGBColorSpace;
    m.needsUpdate = true;
    const cc = cookieColor.clone();
    cc.flipY = false;
    cc.colorSpace = SRGBColorSpace;
    cc.needsUpdate = true;
    const cn = cookieNormal.clone();
    cn.flipY = false;
    cn.needsUpdate = true;
    const bc = beanColor.clone();
    bc.flipY = false;
    bc.colorSpace = SRGBColorSpace;
    bc.needsUpdate = true;
    return { m, cc, cn, bc };
  }, [mark, cookieColor, cookieNormal, beanColor]);
  const pfClone = useMemo(() => portafilter.scene.clone(), [portafilter]);
  const disposeMaps = useMemo(() => Object.values(maps), [maps]);

  return (
    <ChoreographedShell {...props} disposeMaps={disposeMaps}>
      <group name="portafilter" scale={1.05}>
        <primitive object={pfClone} />
      </group>
      <group name="cup" visible={false} scale={0.001}>
        <CupMesh cup={cup} mark={maps.m} />
      </group>
      <group name="split" visible={false} scale={0.001}>
        {(["Left", "Right"] as const).map((side) => {
          const m = split.nodes[side] as Mesh;
          return m ? (
            <mesh key={side} name={side} geometry={m.geometry}>
              <meshStandardMaterial
                map={maps.cc}
                normalMap={maps.cn}
                color="#d89d6b"
                roughness={0.78}
              />
            </mesh>
          ) : null;
        })}
        {split.nodes.Chunk && (
          <mesh
            name="Chunk"
            geometry={(split.nodes.Chunk as Mesh).geometry}
            scale={0.18}
            position={[0, 0.08, 0.2]}
          >
            <meshStandardMaterial color="#3c1f10" roughness={0.34} />
          </mesh>
        )}
      </group>
      <BeansOrbit bean={bean} beanColor={maps.bc} />
    </ChoreographedShell>
  );
}

function BranchesEnsemble(props: StageProps) {
  const [pin, latte, cup, bean] = useGLTF(
    [
      "/product/pin.glb",
      "/product/latte.glb",
      "/product/cup.glb",
      "/product/bean.glb",
    ],
    false,
    true,
  );
  const [mark, beanColor] = useTexture([
    "/product/mark.png",
    "/product/bean-color.webp",
  ]);
  const maps = useMemo(() => {
    const m = mark.clone();
    m.colorSpace = SRGBColorSpace;
    m.needsUpdate = true;
    const bc = beanColor.clone();
    bc.flipY = false;
    bc.colorSpace = SRGBColorSpace;
    bc.needsUpdate = true;
    return { m, bc };
  }, [mark, beanColor]);
  const pinClone = useMemo(() => pin.scene.clone(), [pin]);
  const disposeMaps = useMemo(() => Object.values(maps), [maps]);

  return (
    <ChoreographedShell {...props} disposeMaps={disposeMaps}>
      <group name="pin" scale={1.12}>
        <primitive object={pinClone} />
      </group>
      <group name="latte" visible={false} scale={0.001}>
        <LatteMesh latte={latte} mark={maps.m} />
      </group>
      <group name="cup" visible={false} scale={0.001}>
        <CupMesh cup={cup} mark={maps.m} />
      </group>
      <BeansOrbit bean={bean} beanColor={maps.bc} />
    </ChoreographedShell>
  );
}

function ExperienceEnsemble(props: StageProps) {
  const [mosaic, cup, croissant, latte, cookie, bean] = useGLTF(
    [
      "/product/mosaic.glb",
      "/product/cup.glb",
      "/product/croissant.glb",
      "/product/latte.glb",
      "/product/cookie.glb",
      "/product/bean.glb",
    ],
    false,
    true,
  );
  const [mark, cookieColor, cookieNormal, beanColor] = useTexture([
    "/product/mark.png",
    "/product/cookie-color.webp",
    "/product/cookie-normal.webp",
    "/product/bean-color.webp",
  ]);
  const maps = useMemo(() => {
    const m = mark.clone();
    m.colorSpace = SRGBColorSpace;
    m.needsUpdate = true;
    const cc = cookieColor.clone();
    cc.flipY = false;
    cc.colorSpace = SRGBColorSpace;
    cc.needsUpdate = true;
    const cn = cookieNormal.clone();
    cn.flipY = false;
    cn.needsUpdate = true;
    const bc = beanColor.clone();
    bc.flipY = false;
    bc.colorSpace = SRGBColorSpace;
    bc.needsUpdate = true;
    return { m, cc, cn, bc };
  }, [mark, cookieColor, cookieNormal, beanColor]);
  const mosaicClone = useMemo(() => mosaic.scene.clone(), [mosaic]);
  const croissantClone = useMemo(() => croissant.scene.clone(), [croissant]);
  const disposeMaps = useMemo(() => Object.values(maps), [maps]);

  return (
    <ChoreographedShell {...props} disposeMaps={disposeMaps}>
      <group name="mosaic" scale={1.06}>
        <primitive object={mosaicClone} />
      </group>
      <group name="cup" visible={false} scale={0.001}>
        <CupMesh cup={cup} mark={maps.m} />
      </group>
      <group name="croissant" visible={false} scale={0.001}>
        <primitive object={croissantClone} />
      </group>
      <group name="latte" visible={false} scale={0.001}>
        <LatteMesh latte={latte} mark={maps.m} />
      </group>
      <group name="cookie" visible={false} scale={0.001}>
        <mesh geometry={(cookie.nodes.cookie as Mesh).geometry}>
          <meshStandardMaterial
            map={maps.cc}
            normalMap={maps.cn}
            color="#d89d6b"
            roughness={0.78}
          />
        </mesh>
      </group>
      <BeansOrbit bean={bean} beanColor={maps.bc} />
    </ChoreographedShell>
  );
}

export default function Page3DStage(props: StageProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.3], fov: 30 }}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }}
      fallback={<span />}
    >
      <Suspense fallback={null}>
        <StudioEnvironment intensity={0.76} />
        <directionalLight position={[-4, 5, 4]} intensity={2.45} color="#fff6e6" />
        <directionalLight
          name="rim"
          position={[3, 2, -3]}
          intensity={4.5}
          color="#ffc964"
        />
        {props.variant === "about" ? (
          <AboutEnsemble {...props} />
        ) : props.variant === "branches" ? (
          <BranchesEnsemble {...props} />
        ) : (
          <ExperienceEnsemble {...props} />
        )}
      </Suspense>
    </Canvas>
  );
}
