"use client";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { StudioEnvironment } from "./studio-env";
import { useEffect, useRef, useMemo, Suspense } from "react";
import { Group, Mesh, SRGBColorSpace, NeutralToneMapping } from "three";
import gsap from "gsap";
import { direct } from "./choreography";
import { Latte, Specks, Steam } from "./effects";
import type { DirectionalLight } from "three";
type Props = { angle: number; ready: () => void; fail: () => void };
function useSurface(name: string) {
  const [map, normalMap, roughnessMap] = useTexture(
    ["color", "normal", "rough"].map(
      (k) => "/product/" + name + "-" + k + ".webp",
    ),
  );
  return useMemo(() => {
    const maps = [map, normalMap, roughnessMap].map((t) => {
      const copy = t.clone();
      copy.flipY = false;
      copy.needsUpdate = true;
      return copy;
    });
    maps[0].colorSpace = SRGBColorSpace;
    return { map: maps[0], normalMap: maps[1], roughnessMap: maps[2] };
  }, [map, normalMap, roughnessMap]);
}
function Products({ angle, ready, fail }: Props) {
  const [cup, cookie, bean, latte] = useGLTF(
    [
      "/product/cup.glb",
      "/product/split.glb",
      "/product/bean.glb",
      "/product/latte.glb",
    ],
    false,
    true,
  );
  const baked = useSurface("cookie"),
    roast = useSurface("bean");
  const mark = useTexture("/product/mark.png");
  const logo = useMemo(() => {
    const copy = mark.clone();
    copy.colorSpace = SRGBColorSpace;
    copy.needsUpdate = true;
    return copy;
  }, [mark]);
  const rig = useRef<Group>(null),
    spin = useRef<Group>(null);
  const { gl, invalidate, camera, scene } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (e: Event) => {
      e.preventDefault();
      fail();
    };
    canvas.addEventListener("webglcontextlost", lost);
    const clear = direct(
      rig.current!,
      camera,
      scene.getObjectByName("rim") as DirectionalLight,
      canvas,
      invalidate,
    );
    invalidate();
    const id = requestAnimationFrame(ready);
    return () => {
      cancelAnimationFrame(id);
      clear();
      logo.dispose();
      canvas.removeEventListener("webglcontextlost", lost);
      for (const m of [baked, roast])
        Object.values(m).forEach((t) => t.dispose());
    };
  }, [camera, scene, gl, ready, fail, invalidate, logo, baked, roast]);
  useEffect(() => {
    const tween = gsap.to(spin.current!.rotation, {
      y: angle,
      duration: 0.42,
      ease: "power2.out",
      onUpdate: invalidate,
    });
    return () => {
      tween.kill();
    };
  }, [angle, invalidate]);
  const rendered = useRef(false);
  useFrame(({ gl }) => {
    if (!rendered.current && gl.info.render.calls) {
      rendered.current = true;
      gl.domElement.dataset.calls = String(gl.info.render.calls);
    }
  });
  return (
    <group ref={rig}>
      <group ref={spin}>
        <Latte nodes={latte.nodes} logo={logo} />
        <group
          name="hot"
          rotation={[0.28, 0, -0.205]}
          position={[-0.12, 0.03, 0]}
        >
          <Steam />{" "}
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
                    color={
                      isLid ? "#1e1b18" : isSleeve ? "#c09060" : "#fff4df"
                    }
                    roughness={isLid ? 0.38 : isSleeve ? 0.9 : 0.76}
                  />
                </mesh>
              );
            })}
            <mesh position={[0, -0.025, 0]}>
              <cylinderGeometry
                args={[0.929, 0.817, 1.06, 64, 1, true, -0.682, 1.364]}
              />
              <meshStandardMaterial
                map={logo}
                transparent
                polygonOffset
                polygonOffsetFactor={-2}
                roughness={0.6}
              />
            </mesh>
            <mesh position={[0, 1.404, 0.81]} scale={[1, 0.05, 0.32]}>
              <sphereGeometry args={[0.098, 24, 12]} />
              <meshBasicMaterial color="#090706" />
            </mesh>
          </group>
        </group>
        <group name="biscuit">
          <group name="crumbs">
            <Specks />
          </group>
          {["Left", "Right"].map((key, k) => {
            const half = cookie.nodes[key] as Mesh;
            const chunk = cookie.nodes.Chunk as Mesh;
            return (
              <group key={key} name={k ? "east" : "west"}>
                <mesh
                  position={half.position}
                  scale={half.scale}
                  geometry={half.geometry}
                >
                  <meshStandardMaterial {...baked} />
                </mesh>
                {[
                  [0.32, 0.26, 0.13],
                  [-0.42, 0.43, 0.11],
                  [0.57, -0.17, 0.095],
                  [-0.14, -0.35, 0.145],
                  [-0.59, -0.22, 0.09],
                  [0.24, -0.57, 0.085],
                  [-0.07, 0.13, 0.082],
                ]
                  .filter(([x]) => (k ? x > 0 : x < 0))
                  .map(([x, z, r], i) => (
                    <mesh
                      key={i}
                      geometry={chunk.geometry}
                      position={[x, -0.098, z]}
                      scale={[r * 0.92, r * 0.68, r * 0.85]}
                      rotation={[0.14 * (i % 3), i * 1.25, 0.18]}
                    >
                      <meshPhysicalMaterial
                        color="#35160a"
                        roughness={0.32}
                        clearcoat={0.35}
                        clearcoatRoughness={0.28}
                      />
                    </mesh>
                  ))}
              </group>
            );
          })}
        </group>
        <group name="beans">
          {[
            [-1.48, 0.83, 0.54, 0.19],
            [-1.5, -0.62, 0.3, 0.115],
            [1.45, 0.37, 0.1, 0.135],
            [1.46, 1.18, -0.5, 0.09],
            [-0.87, -1.39, 0.48, 0.11],
          ].map(([x, y, z, s], i) => (
            <mesh
              key={i}
              geometry={(bean.nodes.bean as Mesh).geometry}
              position={[x, y, z]}
              scale={s}
              rotation={[1.24 + i * 0.28, 0.3, i * 1.7 + 0.6]}
            >
              <meshStandardMaterial
                {...roast}
                emissive="#351809"
                emissiveIntensity={0.55}
              />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
export default function Studio(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.65]}
      camera={{ position: [0, 0, 8], fov: 27 }}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }}
      fallback={<span />}
    >
      <Suspense fallback={null}>
        <StudioEnvironment intensity={0.68} />
        <directionalLight
          position={[-4, 5, 4]}
          intensity={2.45}
          color="#fff6e6"
        />
        <directionalLight
          name="rim"
          position={[3, 2, -3]}
          intensity={4}
          color="#ffbb53"
        />
        <Products {...props} />
      </Suspense>
    </Canvas>
  );
}
