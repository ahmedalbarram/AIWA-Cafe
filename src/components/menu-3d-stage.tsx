"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { StudioEnvironment } from "./studio-env";
import { Suspense, useEffect, useMemo, useRef } from "react";
import {
  DirectionalLight,
  DoubleSide,
  Group,
  Mesh,
  NeutralToneMapping,
  SRGBColorSpace,
} from "three";
import gsap from "gsap";
import { directMenu } from "./menu-choreography";

interface StageProps {
  angle: number;
  ready: () => void;
  fail: () => void;
}

function MenuEnsemble({ angle, ready, fail }: StageProps) {
  const [cup, latte, cookie, bean, croissant, cake] = useGLTF(
    [
      "/product/cup.glb",
      "/product/latte.glb",
      "/product/cookie.glb",
      "/product/bean.glb",
      "/product/croissant.glb",
      "/product/cake.glb",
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

    return { mark: m, cookieColor: cc, cookieNormal: cn, beanColor: bc };
  }, [mark, cookieColor, cookieNormal, beanColor]);

  const croissantClone = useMemo(() => croissant.scene.clone(), [croissant]);
  const cakeClone = useMemo(() => cake.scene.clone(), [cake]);

  const rootRef = useRef<Group>(null);
  const spinRef = useRef<Group>(null);

  const { gl, camera, scene, invalidate } = useThree();

  // Mount: context-loss guard + homepage-style 4-chapter ScrollTrigger choreography
  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
      fail();
    };
    canvas.addEventListener("webglcontextlost", onLost);

    const rim = scene.getObjectByName("rim") as DirectionalLight | null;
    const cleanup = rootRef.current
      ? directMenu(rootRef.current, camera, rim, canvas, invalidate)
      : () => {};

    invalidate();
    const raf = requestAnimationFrame(ready);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onLost);
      cleanup();
      Object.values(maps).forEach((t) => t.dispose());
    };
  }, [gl, camera, scene, invalidate, ready, fail, maps]);

  // Manual drag / button rotation isolated on spinRef so it never fights ScrollTrigger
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
      <group ref={spinRef}>
        {/* Hot Sleeve Cup — Chapter 1 solo hero, then glides left in Ch 2 & reunites in Ch 4 */}
        <group name="cup" position={[0, -0.06, 0.15]} rotation={[0.22, -0.18, 0.08]} scale={1.06}>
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
              map={maps.mark}
              transparent
              polygonOffset
              polygonOffsetFactor={-2}
            />
          </mesh>
        </group>

        {/* Iced Latte Tumbler — rises in Chapter 2, reunites in Chapter 4 */}
        <group name="latte" visible={false} scale={0.001}>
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
                  opacity={[1, 1, 0.45, 0.22][i]}
                  depthWrite={i < 2}
                  side={DoubleSide}
                />
              </mesh>
            );
          })}
          <mesh renderOrder={6}>
            <cylinderGeometry args={[0.849, 0.75, 1.05, 64, 1, true, -0.68, 1.36]} />
            <meshStandardMaterial map={maps.mark} alphaTest={0.5} />
          </mesh>
        </group>

        {/* Chocolate Chip Cookie — rises with bakery trio in Chapter 3, reunites in Chapter 4 */}
        <group name="cookie" visible={false} scale={0.001}>
          <mesh geometry={(cookie.nodes.cookie as Mesh).geometry}>
            <meshStandardMaterial
              map={maps.cookieColor}
              normalMap={maps.cookieNormal}
              color="#d89d6b"
              roughness={0.78}
            />
          </mesh>
        </group>

        {/* Real Poly Haven CC0 Croissant — rises in Chapter 3 */}
        <group name="croissant" visible={false} scale={0.001}>
          <primitive object={croissantClone} />
        </group>

        {/* Real Poly Haven CC0 Strawberry Chocolate Cake — rises in Chapter 3 */}
        <group name="cake" visible={false} scale={0.001}>
          <primitive object={cakeClone} />
        </group>

        {/* Orbiting Coffee Beans */}
        <group name="beans">
          {[
            [-1.62, 0.78, -0.35, 0.15],
            [1.68, 0.72, -0.25, 0.13],
            [-0.4, 1.05, -0.38, 0.11],
            [0.88, -1.08, -0.22, 0.12],
            [-1.5, -0.25, -0.18, 0.11],
          ].map(([x, y, z, s], i) => (
            <mesh
              key={i}
              geometry={(bean.nodes.bean as Mesh).geometry}
              position={[x, y, z]}
              scale={s}
              rotation={[1.1 + i * 0.4, i * 0.8, i * 1.4]}
            >
              <meshStandardMaterial map={maps.beanColor} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

export default function Menu3DStage(props: StageProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.25], fov: 30 }}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }}
      fallback={<span />}
    >
      <Suspense fallback={null}>
        <StudioEnvironment intensity={0.72} />
        <directionalLight position={[-4, 5, 4]} intensity={2.45} color="#fff6e6" />
        <directionalLight
          name="rim"
          position={[3, 2, -3]}
          intensity={4.6}
          color="#ffc964"
        />
        <MenuEnsemble {...props} />
      </Suspense>
    </Canvas>
  );
}
