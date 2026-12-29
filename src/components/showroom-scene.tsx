"use client";
import { Steam } from "./effects";
import { directFilm } from "./showroom-motion";
import { Canvas, useThree } from "@react-three/fiber";
import { Shadow, useGLTF, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useLayoutEffect } from "react";
import {
  DoubleSide,
  Group,
  Mesh,
  NeutralToneMapping,
  SRGBColorSpace,
  DirectionalLight,
} from "three";
import gsap from "gsap";
import { StudioEnvironment } from "./studio-env";
import {type Visual} from "@/data/product-visuals";
import {ProductStudy} from "./product-study";

type Props = {
  visual?: Visual;
  preloadModels?: string[];
  hasNext?: boolean;
  isFirst?: boolean;
  transitionKey?: number;
  progress: { current: number };
  pointer: { current: { x: number; y: number } };
  draw: { current: (() => void) | null };
  selected: number;
  ar: boolean;
  turn: number;
  ready: () => void;
  fail: () => void;
};
function Collection({
  selected,
  progress,
  pointer,
  draw: drawRef,
  turn,
  ready,
  fail,
}: Props) {
  const [cup, cold, cookie, bean] = useGLTF(
    [
      "/product/cup.glb",
      "/product/latte.glb",
      "/product/split.glb",
      "/product/bean.glb",
    ],
    false,
    true,
  );
  const liquid = useGLTF("/product/film-pour.glb", false, true);
  const textures = useTexture([
    "/product/mark.png",
    "/product/cookie-color.webp",
    "/product/cookie-normal.webp",
    "/product/bean-color.webp",
  ]);
  const maps = useMemo(
    () =>
      textures.map((source, i) => {
        const t = source.clone();
        t.flipY = i === 0;
        if (i !== 2) t.colorSpace = SRGBColorSpace;
        t.needsUpdate = true;
        return t;
      }),
    [textures],
  );
  const root = useRef<Group>(null);
  const rim = useRef<DirectionalLight>(null);
  const { camera, gl, size, invalidate } = useThree();

  useLayoutEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", fail);
    const frame = requestAnimationFrame(ready);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", fail);
      maps.forEach((t) => t.dispose());
    };
  }, [gl, ready, fail, maps]);
  useLayoutEffect(() => {
    const update = directFilm(
      root.current!,
      camera,
      rim.current!,
      size.width / size.height,
      progress,
      pointer,
      invalidate,
    );
    drawRef.current = update;
    update();
    return () => {
      drawRef.current = null;
    };
  }, [drawRef, progress, pointer, camera, invalidate, size.width, size.height]);
  useLayoutEffect(() => {
    const spins = root.current!.children.map((g, i) =>
      gsap.to(g.children[0].rotation, {
        y: i === selected ? (turn * Math.PI) / 3 : 0,
        duration: 0.45,
        ease: "power2.out",
        onUpdate: invalidate,
      }),
    );
    return () => spins.forEach((t) => t.kill());
  }, [turn, selected, invalidate]);

  return (
    <>
      <StudioEnvironment intensity={0.86} />
      <directionalLight
        position={[-4, 5, 5]}
        intensity={2.65}
        color="#fff3da"
      />
      <directionalLight
        ref={rim}
        position={[3, 3, -3]}
        intensity={5}
        color="#ffc155"
      />
      <group ref={root}>
        {[cup, cold, cookie].map((model, i) => (
          <group key={i} scale={0.001} position={[0, -0.3, -2]}>
            <group scale={i === 2 ? 1.26 : i === 1 ? 0.91 : 1}>
              {i === 2 ? (
                <>
                  {["Left", "Right"].map((key, k) => {
                    const half = model.nodes[key] as Mesh;
                    return (
                      <group key={key} name={key}>
                        <mesh
                          geometry={half.geometry}
                          position={half.position}
                          scale={half.scale}
                        >
                          <meshStandardMaterial
                            color="#b1785d"
                            map={maps[1]}
                            normalMap={maps[2]}
                            roughness={0.79}
                          />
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
                          .map(([x, z, d], j) => (
                            <mesh
                              key={j}
                              geometry={(model.nodes.Chunk as Mesh).geometry}
                              position={[x, -0.098, z]}
                              scale={[d * 0.92, d * 0.68, d * 0.85]}
                              rotation={[0.14 * (j % 3), j * 1.25, 0.18]}
                            >
                              <meshPhysicalMaterial
                                color="#351609"
                                roughness={0.35}
                                clearcoat={0.42}
                              />
                            </mesh>
                          ))}
                      </group>
                    );
                  })}
                  <group name="crumbs">
                    {Array.from({ length: 32 }, (_, k) => (
                      <mesh
                        key={k}
                        geometry={(model.nodes.Chunk as Mesh).geometry}
                      >
                        <meshStandardMaterial
                          color={k % 5 ? "#ad6436" : "#411f14"}
                          roughness={k % 5 ? 0.85 : 0.32}
                        />
                      </mesh>
                    ))}
                  </group>
                </>
              ) : (
                <>
                  {(i === 0
                    ? ["Paper", "Lip", "Lid", "Sleeve"]
                    : ["Milk", "Brew", "Cover", "Glass"]
                  ).map((name, j) => {
                    const mesh = model.nodes[name] as Mesh;
                    if (name === "Paper")
                      return (
                        <mesh key={name} position={[0, -0.055, 0]}>
                          <cylinderGeometry
                            args={[0.957, 0.73, 2.31, 96, 1, true]}
                          />
                          <meshStandardMaterial
                            side={DoubleSide}
                            color="#fff5e4"
                          />
                        </mesh>
                      );
                    const glass = i === 1 && j >= 2;
                    return (
                      <mesh
                        key={name}
                        name={name}
                        geometry={mesh.geometry}
                        position={mesh.position}
                        scale={mesh.scale}
                        renderOrder={j + 1}
                      >
                        <meshPhysicalMaterial
                          color={
                            (i === 0
                              ? ["#fff5e4", "#fff5e4", "#231c19", "#c48d54"]
                              : ["#d7a377", "#b57853", "#fff9ec", "#f3fbff"])[j]
                          }
                          roughness={glass ? 0.1 : j === 3 ? 0.88 : 0.4}
                          clearcoat={glass ? 0.85 : 0.12}
                          transparent={glass}
                          opacity={glass ? (j === 2 ? 0.46 : 0.18) : 1}
                          depthWrite={!glass}
                        />
                      </mesh>
                    );
                  })}
                  {["coffee", "milk", "crown"].map((name, j) => (
                    <mesh
                      key={name}
                      name={name}
                      geometry={
                        (liquid.nodes[j === 2 ? "Crown" : "Ribbon"] as Mesh)
                          .geometry
                      }
                    >
                      <meshPhysicalMaterial
                        color={
                          j === 1 ? "#fff1d2" : i === 0 ? "#723014" : "#c38352"
                        }
                        roughness={0.19}
                        clearcoat={0.72}
                        side={DoubleSide}
                      />
                    </mesh>
                  ))}
                  {i === 0 && (
                    <>
                      <mesh name="pool" rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[0.96, 96]} />
                        <shaderMaterial
                          uniforms={{ blend: { value: 0 } }}
                          vertexShader={`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
                          fragmentShader={`varying vec2 v;uniform float blend;void main(){float r=length(v);float a=atan(v.y,v.x)+11.*r-8.*blend+sin(v.y*16.)*.32;float swirl=.5+.5*sin(3.*a+sin(12.*r));float milk=smoothstep(.2,.78,blend+.35*swirl-r*.57);vec3 c=mix(vec3(.27,.09,.035),vec3(.98,.81,.57),milk);c+=.09*swirl+.18*smoothstep(.87,.99,r);gl_FragColor=vec4(c,1.);}`}
                        />
                      </mesh>
                      <group name="mist">
                        <Steam />
                      </group>
                      <group name="roast">
                        {Array.from({ length: 7 }, (_, k) => (
                          <mesh
                            key={k}
                            geometry={(bean.nodes.bean as Mesh).geometry}
                            scale={0.095 + 0.033 * (k % 3)}
                          >
                            <meshStandardMaterial
                              map={maps[3]}
                              roughness={0.5}
                            />
                          </mesh>
                        ))}
                      </group>
                    </>
                  )}
                  {i === 1 && (
                    <group name="dew">
                      {Array.from({ length: 26 }, (_, k) => {
                        const y = Math.sin(k * 12.23) * 1.08,
                          r = 0.814 + 0.091 * y,
                          a = 2.4 * k;
                        return (
                          <mesh
                            key={k}
                            position={[r * Math.sin(a), y, r * Math.cos(a)]}
                            scale={0.014 + 0.008 * (k % 3)}
                          >
                            <sphereGeometry args={[1, 8, 6]} />
                            <meshPhysicalMaterial
                              roughness={0.06}
                              clearcoat={1}
                              transparent
                              opacity={0.62}
                            />
                          </mesh>
                        );
                      })}
                    </group>
                  )}
                  {i === 1 && (
                    <>
                      <mesh name="foam" position={[0, 1.035, 0]}>
                        <cylinderGeometry args={[0.886, 0.847, 0.262, 64]} />
                        <meshStandardMaterial
                          color="#f3cb9a"
                          roughness={0.72}
                        />
                      </mesh>
                      {[-1, 0, 1].map((k) => (
                        <mesh
                          key={k}
                          name={"ice" + (k + 1)}
                          position={[k * 0.47, 1.18, k * 0.36]}
                          rotation={[0.25, k, 0.16]}
                          scale={0.18}
                          geometry={(cold.nodes.Ice as Mesh).geometry}
                          renderOrder={3}
                        >
                          <meshPhysicalMaterial
                            color="#fff5dc"
                            clearcoat={1}
                            roughness={0.1}
                            transparent
                            opacity={0.68}
                            depthWrite={false}
                          />
                        </mesh>
                      ))}
                      <mesh
                        name="straw"
                        position={[0.37, 1.52, -0.15]}
                        rotation={[0, 0, -0.26]}
                      >
                        <cylinderGeometry args={[0.061, 0.061, 0.92, 24]} />
                        <meshStandardMaterial
                          color="#211917"
                          roughness={0.65}
                        />
                      </mesh>
                    </>
                  )}
                  <mesh position={[0, -0.025, 0]} renderOrder={6}>
                    <cylinderGeometry
                      args={[
                        i === 0 ? 0.929 : 0.849,
                        i === 0 ? 0.817 : 0.75,
                        1.06,
                        64,
                        1,
                        true,
                        -0.682,
                        1.364,
                      ]}
                    />
                    <meshStandardMaterial
                      map={maps[0]}
                      alphaTest={0.48}
                      polygonOffset
                      polygonOffsetFactor={-2}
                    />
                  </mesh>
                </>
              )}
            </group>
          </group>
        ))}
      </group>
      <Shadow
        position={[0, -1.67, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[3.4, 1.45, 1]}
        opacity={0.72}
      />
    </>
  );
}
export default function Scene(props: Props) {
  const preloadKey = props.preloadModels?.join("|") ?? "";
  useEffect(() => {
    if (!preloadKey) return;
    for (const modelPath of preloadKey.split("|")) {
      if (modelPath) useGLTF.preload(modelPath, false, true);
    }
  }, [preloadKey]);

  const showStudy = props.visual && props.visual.prototype < 0;
  return (
    <Canvas
      frameloop="demand"
      dpr={[
        1,
        typeof window !== "undefined" && window.innerWidth < 800 ? 1.15 : 1.5,
      ]}
      camera={{ position: [0, 0, 9.8], fov: 29 }}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }}
    >
      <Suspense fallback={null}>
        {showStudy ? (
          <ProductStudy
            key={props.visual!.id}
            visual={props.visual!}
            progress={props.progress}
            pointer={props.pointer}
            draw={props.draw}
            turn={props.turn}
            hasNext={props.hasNext}
            isFirst={props.isFirst}
            transitionKey={props.transitionKey}
            ready={props.ready}
            fail={props.fail}
          />
        ) : (
          <Collection key={props.visual?.id ?? "stage2"} {...props} />
        )}
      </Suspense>
    </Canvas>
  );
}
