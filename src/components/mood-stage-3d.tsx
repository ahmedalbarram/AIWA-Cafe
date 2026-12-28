"use client";

import { Canvas, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import { StudioEnvironment } from "./studio-env";
import { Group, Mesh, NeutralToneMapping, SRGBColorSpace } from "three";
import gsap from "gsap";
import { Suspense, useEffect, useMemo, useRef } from "react";

export interface MoodStage3DProps {
  stageMode: "hot-cookie" | "iced-cookie" | "hot-pastry" | "iced-pastry";
  cookieIndex: number;
  ready: () => void;
  fail: () => void;
}

const COOKIE_COLORS = ["#87503e", "#e5af85", "#ec3953", "#ffb460"];
const CHUNK_COLORS = ["#361508", "#511f0e", "#fff0d8", "#984419"];

function MoodModels({
  stageMode,
  cookieIndex,
  ready,
}: Omit<MoodStage3DProps, "fail">) {
  const { invalidate } = useThree();
  const bevRef = useRef<Group>(null);
  const treatRef = useRef<Group>(null);
  const beansRef = useRef<Group>(null);

  const [cup, latte, cookie, bean, croissant] = useGLTF(
    [
      "/product/cup.glb",
      "/product/latte.glb",
      "/product/cookie.glb",
      "/product/bean.glb",
      "/product/croissant.glb",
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

  const croissantScene = useMemo(() => croissant.scene.clone(true), [croissant.scene]);

  useEffect(() => () => maps.forEach((t) => t.dispose()), [maps]);
  useEffect(() => {
    const id = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(id);
  }, [ready]);

  useEffect(() => {
    const bev = bevRef.current;
    const tr = treatRef.current;
    const bn = beansRef.current;
    if (!bev || !tr || !bn) return;

    const tl = gsap.timeline({ onUpdate: () => invalidate() });
    tl.fromTo(
      bev.scale,
      { x: 0.78, y: 0.78, z: 0.78 },
      { x: 1, y: 1, z: 1, duration: 0.52, ease: "back.out(1.6)" },
      0,
    )
      .fromTo(
        bev.rotation,
        { y: -0.6 },
        { y: 0.14, duration: 0.65, ease: "power3.out" },
        0,
      )
      .fromTo(
        tr.scale,
        { x: 0.7, y: 0.7, z: 0.7 },
        { x: 1, y: 1, z: 1, duration: 0.56, ease: "back.out(1.7)" },
        0.06,
      )
      .fromTo(
        bn.rotation,
        { z: -0.35 },
        { z: cookieIndex * 0.55, duration: 0.75, ease: "power2.out" },
        0,
      );

    return () => {
      tl.kill();
    };
  }, [stageMode, cookieIndex, invalidate]);

  const isIced = stageMode.startsWith("iced");
  const isPastry = stageMode.endsWith("pastry");

  return (
    <group>
      {/* Primary Drink Model */}
      <group ref={bevRef} position={[-0.68, 0.05, 0]} rotation={[0.16, 0.14, 0.1]}>
        {isIced ? (
          <group scale={0.74} position={[0, -0.04, 0]}>
            {Object.entries(latte.nodes).map(([name, obj]) => {
              const mesh = obj as Mesh;
              if (!mesh.geometry) return null;
              const isGlass = name === "Glass";
              const isIce = name.toLowerCase().includes("ice");
              const isMilk = name === "Milk" || name === "MilkSplash";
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
                          ? "#1b1714"
                          : isMilk
                            ? "#f4e6d2"
                            : "#6b3e24"
                      }
                      roughness={isLid ? 0.3 : 0.55}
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
          </group>
        ) : (
          <group>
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
                    roughness={isLid ? 0.34 : isSleeve ? 0.9 : 0.7}
                    color={isLid ? "#1e1b18" : isSleeve ? "#c09060" : "#fff5e4"}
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
          </group>
        )}
      </group>

      {/* Secondary Treat Model */}
      <group ref={treatRef} position={[0.78, -0.52, 0.65]}>
        {isPastry ? (
          <primitive
            object={croissantScene}
            scale={10.5}
            rotation={[0.45, -0.65, -0.2]}
            position={[0.05, 0.08, 0]}
          />
        ) : (
          <group scale={0.86} rotation={[-1.12, 0.24, 0.2]}>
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
                <dodecahedronGeometry args={[0.086, 0]} />
                <meshStandardMaterial
                  color={CHUNK_COLORS[cookieIndex] ?? CHUNK_COLORS[0]}
                />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* Orbiting Coffee Beans */}
      <group ref={beansRef}>
        {[
          [-1.38, -0.98],
          [1.24, 1.12],
          [1.52, 0.36],
        ].map(([x, y], i) => (
          <mesh
            key={i}
            position={[x, y, 0]}
            scale={0.19 - i * 0.025}
            rotation={[1, i, 0.6 + i]}
            geometry={(bean.nodes.bean as Mesh).geometry}
          >
            <meshStandardMaterial map={maps[3]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function MoodStage3D(props: MoodStage3DProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 7.25], fov: 29 }}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }}
      fallback={<span />}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", props.fail, {
          once: true,
        })
      }
    >
      <Suspense fallback={null}>
        <StudioEnvironment intensity={0.74} />
        <directionalLight position={[-3, 5, 4]} intensity={2.6} />
        <directionalLight position={[3, 2, -3]} intensity={3.2} color="#ffe6ac" />
        <MoodModels
          stageMode={props.stageMode}
          cookieIndex={props.cookieIndex}
          ready={props.ready}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={1.05}
          maxPolarAngle={2.05}
          minAzimuthAngle={-1.2}
          maxAzimuthAngle={1.2}
        />
      </Suspense>
    </Canvas>
  );
}
