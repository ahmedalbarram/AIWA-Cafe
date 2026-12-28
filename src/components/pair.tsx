"use client";
import { Canvas, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import { StudioEnvironment } from "./studio-env";
import { Group, Mesh, SRGBColorSpace, NeutralToneMapping } from "three";
import gsap from "gsap";
import { Suspense, useMemo, useEffect, useRef } from "react";

type Props = { index: number; ready: () => void; fail: () => void };

const COOKIE_COLORS = ["#87503e", "#e5af85", "#ec3953", "#ffb460", "#ffebba"];
const CHUNK_COLORS = ["#361508", "#511f0e", "#fff0d8", "#984419", "#ac733a"];
const SLEEVE_COLORS = ["#c09060", "#b6804d", "#c79a6d", "#8d5832", "#a8774b"];

const BUNDLE_POSES = [
  {
    cupPos: [-0.58, 0.2, 0] as const,
    cupRot: [0.22, 0.08, 0.17] as const,
    cookiePos: [0.8, -0.62, 0.85] as const,
    cookieRot: [-1.16, 0.25, 0.18] as const,
    cookieScale: 0.84,
    beansRot: [0.05, 0.0, 0.0] as const,
  },
  {
    cupPos: [-0.46, 0.26, 0.15] as const,
    cupRot: [0.16, -0.35, 0.08] as const,
    cookiePos: [0.72, -0.5, 0.92] as const,
    cookieRot: [-1.05, -0.32, 0.92] as const,
    cookieScale: 0.88,
    beansRot: [0.12, 0.65, 1.15] as const,
  },
  {
    cupPos: [-0.66, 0.14, -0.06] as const,
    cupRot: [0.28, 0.42, -0.1] as const,
    cookiePos: [0.68, -0.44, 1.02] as const,
    cookieRot: [-1.28, 0.45, 2.05] as const,
    cookieScale: 0.92,
    beansRot: [-0.06, -0.18, 0.88] as const,
  },
  {
    cupPos: [-0.42, 0.24, 0.2] as const,
    cupRot: [0.14, -0.55, 0.14] as const,
    cookiePos: [0.76, -0.52, 0.98] as const,
    cookieRot: [-0.98, 0.18, 3.15] as const,
    cookieScale: 0.94,
    beansRot: [0.12, 0.45, 2.9] as const,
  },
  {
    cupPos: [-0.56, 0.18, 0.08] as const,
    cupRot: [0.24, 0.22, 0.16] as const,
    cookiePos: [0.8, -0.6, 0.86] as const,
    cookieRot: [-1.18, -0.22, 4.45] as const,
    cookieScale: 0.86,
    beansRot: [-0.04, 0.2, 4.8] as const,
  },
];

function Models({ index, ready }: Props) {
  const { invalidate } = useThree();
  const cupRef = useRef<Group>(null);
  const cookieRef = useRef<Group>(null);
  const beansRef = useRef<Group>(null);
  const hasMounted = useRef(false);

  const [cup, cookie, bean] = useGLTF(
    ["/product/cup.glb", "/product/cookie.glb", "/product/bean.glb"],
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
    const pose = BUNDLE_POSES[index] ?? BUNDLE_POSES[0];
    const cupGroup = cupRef.current;
    const cookieGroup = cookieRef.current;
    const beansGroup = beansRef.current;
    if (!cupGroup || !cookieGroup || !beansGroup) return;

    if (!hasMounted.current) {
      hasMounted.current = true;
      cupGroup.position.set(pose.cupPos[0], pose.cupPos[1], pose.cupPos[2]);
      cupGroup.rotation.set(pose.cupRot[0], pose.cupRot[1], pose.cupRot[2]);
      cookieGroup.position.set(pose.cookiePos[0], pose.cookiePos[1], pose.cookiePos[2]);
      cookieGroup.rotation.set(pose.cookieRot[0], pose.cookieRot[1], pose.cookieRot[2]);
      cookieGroup.scale.setScalar(pose.cookieScale);
      beansGroup.rotation.set(pose.beansRot[0], pose.beansRot[1], pose.beansRot[2]);
      invalidate();
      return;
    }

    const tl = gsap.timeline({ onUpdate: () => invalidate() });
    tl.to(
      cupGroup.position,
      {
        x: pose.cupPos[0],
        y: pose.cupPos[1],
        z: pose.cupPos[2],
        duration: 0.55,
        ease: "power3.out",
      },
      0,
    )
      .to(
        cupGroup.rotation,
        {
          x: pose.cupRot[0],
          y: pose.cupRot[1],
          z: pose.cupRot[2],
          duration: 0.55,
          ease: "power3.out",
        },
        0,
      )
      .to(
        cookieGroup.position,
        {
          x: pose.cookiePos[0],
          y: pose.cookiePos[1],
          z: pose.cookiePos[2],
          duration: 0.55,
          ease: "power3.out",
        },
        0,
      )
      .to(
        cookieGroup.rotation,
        {
          x: pose.cookieRot[0],
          y: pose.cookieRot[1],
          z: pose.cookieRot[2],
          duration: 0.65,
          ease: "power3.out",
        },
        0,
      )
      .fromTo(
        cookieGroup.scale,
        { x: pose.cookieScale * 0.72, y: pose.cookieScale * 0.72, z: pose.cookieScale * 0.72 },
        {
          x: pose.cookieScale,
          y: pose.cookieScale,
          z: pose.cookieScale,
          duration: 0.52,
          ease: "back.out(1.6)",
        },
        0,
      )
      .to(
        beansGroup.rotation,
        {
          x: pose.beansRot[0],
          y: pose.beansRot[1],
          z: pose.beansRot[2],
          duration: 0.7,
          ease: "power2.out",
        },
        0,
      );

    return () => {
      tl.kill();
    };
  }, [index, invalidate]);

  return (
    <group>
      <group ref={cupRef} rotation={[0.22, 0.08, 0.17]} position={[-0.58, 0.2, 0]}>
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
                color={
                  isLid
                    ? "#1e1b18"
                    : isSleeve
                      ? (SLEEVE_COLORS[index] ?? SLEEVE_COLORS[0])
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
      </group>
      <group
        ref={cookieRef}
        rotation={[-1.16, 0.25, 0.18]}
        position={[0.8, -0.62, 0.85]}
        scale={0.84}
      >
        <mesh geometry={(cookie.nodes.cookie as Mesh).geometry}>
          <meshStandardMaterial
            map={maps[1]}
            normalMap={maps[2]}
            color={COOKIE_COLORS[index] ?? COOKIE_COLORS[0]}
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
              color={CHUNK_COLORS[index] ?? CHUNK_COLORS[0]}
            />
          </mesh>
        ))}
      </group>
      <group ref={beansRef}>
        {[
          [-1.38, -1.04],
          [1.24, 1.12],
          [1.52, 0.42],
        ].map(([x, y], i) => (
          <mesh
            key={i}
            position={[x, y, 0]}
            scale={0.2 - i * 0.03}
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

export default function Pair(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.9], fov: 29 }}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }}
      fallback={<span />}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", props.fail, {
          once: true,
        })
      }
    >
      <Suspense fallback={null}>
        <StudioEnvironment intensity={0.72} />
        <directionalLight position={[-3, 5, 4]} intensity={2.6} />
        <directionalLight position={[3, 2, -3]} intensity={3.2} color="#ffe6ac" />
        <Models {...props} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={1.1}
          maxPolarAngle={2.05}
          minAzimuthAngle={-1.2}
          maxAzimuthAngle={1.2}
        />
      </Suspense>
    </Canvas>
  );
}
