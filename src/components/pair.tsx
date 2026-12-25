"use client";
import { Canvas } from "@react-three/fiber";
import {
  Environment,
  OrbitControls,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import { Mesh, SRGBColorSpace, NeutralToneMapping } from "three";
import { Suspense, useMemo, useEffect } from "react";
type Props = { index: number; ready: () => void; fail: () => void };
function Models({ index, ready }: Props) {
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
  return (
    <group>
      <group rotation={[0.24, 0, 0.19]} position={[-0.55, 0.19, 0]}>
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
      <group
        rotation={[-1.16, 0.27, 0.2]}
        position={[0.79, -0.63, 0.83]}
        scale={0.79}
      >
        <mesh geometry={(cookie.nodes.cookie as Mesh).geometry}>
          <meshStandardMaterial
            map={maps[1]}
            normalMap={maps[2]}
            color={
              ["#87503e", "#e5af85", "#ec3953", "#ffb460", "#ffebba"][index]
            }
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
              color={
                ["#361508", "#511f0e", "#fff0d8", "#984419", "#ac733a"][index]
              }
            />
          </mesh>
        ))}
      </group>
      {[
        [-1.34, -1.03],
        [1.2, 1.12],
        [1.5, 0.46],
      ].map(([x, y], i) => (
        <mesh
          key={i}
          position={[x, y, 0]}
          scale={0.18 - i * 0.03}
          rotation={[1, i, 0.6 + i]}
          geometry={(bean.nodes.bean as Mesh).geometry}
        >
          <meshStandardMaterial map={maps[3]} />
        </mesh>
      ))}
    </group>
  );
}
export default function Pair(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 8], fov: 29 }}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", props.fail, {
          once: true,
        })
      }
    >
      <Suspense fallback={null}>
        <Environment files="/product/studio.hdr" environmentIntensity={0.6} />
        <directionalLight position={[-3, 5, 4]} intensity={2.5} />
        <directionalLight position={[3, 2, -3]} intensity={3} color="#ffe6ac" />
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
