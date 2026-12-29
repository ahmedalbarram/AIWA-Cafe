import { useGLTF, useTexture } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import {
  Color,
  DoubleSide,
  Group,
  Mesh,
  ShaderMaterial,
  SRGBColorSpace,
} from "three";
import { idFor, visualById } from "@/data/product-visuals";
import { Steam } from "./effects";
import { ease, type StudyProps } from "./product-study";

const surface = `varying vec2 uv0;
uniform vec3 base;
uniform float phase;
uniform float pattern;
void main(){
 vec2 xy=uv0*2.-1.;
 float r=length(xy),a=atan(xy.y,xy.x);
 float whirl=sin(pattern*a+14.*r+sin(a*4.+phase*5.)-phase*7.);
 float streak=smoothstep(.2,.68,phase+.32*whirl-r*.42);
 float crema=.38*smoothstep(.84,.97,r)+.08*sin(r*66.+whirl*1.8);
 vec3 col=mix(base,vec3(1.,.82,.54),streak*.86)+crema*vec3(.94,.62,.31);
 gl_FragColor=vec4(col,1.);
}`;

export function PairStudy({ v, motion: motionRef }: StudyProps) {
  const [ware, liquid, biscuit] = useGLTF(
    ["/product/mug.glb", "/product/film-pour.glb", "/product/split.glb"],
    false,
    true,
  );
  const [color, normal] = useTexture([
    "/product/cookie-color.webp",
    "/product/cookie-normal.webp",
  ]);
  const maps = useMemo(
    () =>
      [color, normal].map((source, i) => {
        const m = source.clone();
        m.flipY = false;
        if (!i) m.colorSpace = SRGBColorSpace;
        m.needsUpdate = true;
        return m;
      }),
    [color, normal],
  );

  const cupRef = useRef<Group>(null);
  const cookieRef = useRef<Group>(null);
  const r = 1;
  const h = 0.75;
  const milk = [60, 61, 62, 63].includes(v.n);
  const pairedCookie = visualById.get(idFor(v.paired ?? 40))!;

  useLayoutEffect(() => {
    const cup = cupRef.current!;
    const cookie = cookieRef.current!;
    const find = (key: string) => cup.getObjectByName(key)!;
    const pool = find("Surface") as Mesh<never, ShaderMaterial>;
    const stream = find("Stream");
    const cream = find("Cream");
    const splash = find("Splash");
    const steam = find("Mist");
    const fill = find("Fill");
    const plate = [find("Saucer"), find("Edge")].filter(Boolean);
    const [left, right, crumbs] = cookie.children;

    motionRef.current = (t) => {
      const rise = ease(t, 0.09, 0.59);
      const pour = ease(t, 0.055, 0.15) - ease(t, 0.49, 0.62);
      const froth = milk ? ease(t, 0.3, 0.45) - ease(t, 0.56, 0.65) : 0;
      const y = h * (0.54 + 0.34 * rise);
      const radius = r - 0.083 + 0.009 * rise;
      fill.position.y = (y - 0.82 * h) * 0.5;
      fill.scale.set(radius, y + 0.82 * h, radius);
      pool.position.y = y + 0.004;
      pool.scale.setScalar(radius);
      pool.material.uniforms.phase.value =
        ease(t, 0.27, 0.63) * (milk ? 0.95 : 0.22);
      stream.position.set(-0.11, y, 0);
      stream.scale.set(pour, 1.4, pour);
      cream.position.set(0.12, y, 0);
      cream.scale.set(-froth, 1.4, froth);
      splash.position.y = y;
      splash.scale.set(0.8 * pour, 0.39 * pour, 0.8 * pour);
      splash.rotation.y = t * 7;
      stream.visible = pour > 0.001;
      cream.visible = froth > 0.001;
      splash.visible = pour > 0.001;
      steam.position.set(0.06 * Math.sin(14 * t), h + 0.44 + 0.14 * rise, 0);
      steam.scale.setScalar(ease(t, 0.22, 0.57) * 1.45);
      plate.forEach((p) => {
        p.position.y = p.userData.rest - (1 - ease(t, 0.07, 0.31)) * 1.25;
      });

      const f = ease(t, 0.16, 0.42) - ease(t, 0.54, 0.78);
      cup.position.x = -1.24 + 0.14 * (1 - f);
      cookie.position.x = 1.18 - 0.1 * (1 - f);
      cookie.rotation.x = -1.04 + 0.24 * f;
      [left, right].forEach((piece, k) => {
        const s = k ? 1 : -1;
        piece.position.set(s * 0.21 * f, s * 0.06 * f, s * 0.09 * f);
        piece.rotation.set(0.06 * s * f, 0.16 * s * f, 0.25 * s * f);
      });
      crumbs.visible = f > 0.001;
      crumbs.children.forEach((c, j) => {
        const life = ease(t, 0.18 + (j % 5) * 0.018, 0.69);
        c.position.set(
          Math.sin(j * 5) * (0.04 + 0.32 * life),
          -0.12 - 0.1 * (j % 4) * life,
          Math.cos(j * 8.4) * 0.52 + life * life * 1.24 - life * 0.46,
        );
        c.scale.setScalar(f * (j % 6 ? 0.013 + 0.005 * (j % 5) : 0.068));
        c.rotation.set(j * life, 4 * life, j + life * 3);
      });
    };
    return () => {
      motionRef.current = null;
      maps.forEach((m) => m.dispose());
    };
  }, [maps, milk, motionRef]);

  const chunk = (biscuit.nodes.Chunk as Mesh).geometry;
  const chunkCount =
    pairedCookie.n === 44 ? 12 : pairedCookie.n === 42 ? 4 : 6;

  return (
    <group position={[-0.08, 0, 0]}>
      <group ref={cupRef} position={[-1.18, -0.06, 0.08]} scale={0.8}>
        {Object.values(ware.nodes)
          .filter((o): o is Mesh => o instanceof Mesh)
          .map((m) => {
            const gold = ["Trim", "Edge"].includes(m.name);
            return (
              <mesh
                key={m.name}
                name={m.name}
                geometry={m.geometry}
                scale={m.scale}
                quaternion={m.quaternion}
                position={m.position}
                userData={{ rest: m.position.y }}
              >
                <meshPhysicalMaterial
                  color={gold ? v.rim : v.body}
                  metalness={gold ? 0.82 : 0}
                  roughness={0.29}
                  clearcoat={0.72}
                  side={DoubleSide}
                />
              </mesh>
            );
          })}
        <mesh name="Fill">
          <cylinderGeometry args={[1, 0.6, 1, 56]} />
          <meshPhysicalMaterial
            color={v.feature}
            roughness={0.19}
            clearcoat={0.7}
          />
        </mesh>
        <mesh name="Surface" rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1, 64]} />
          <shaderMaterial
            uniforms={{
              base: { value: new Color(v.feature).convertLinearToSRGB() },
              phase: { value: 0 },
              pattern: { value: 2 + (v.n % 6) },
            }}
            vertexShader={`varying vec2 uv0; void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
            fragmentShader={surface}
          />
        </mesh>
        {["Stream", "Cream", "Splash"].map((name, i) => (
          <mesh
            key={name}
            name={name}
            geometry={(liquid.nodes[i === 2 ? "Crown" : "Ribbon"] as Mesh).geometry}
          >
            <meshPhysicalMaterial
              side={DoubleSide}
              color={i === 1 ? "#fff0d2" : v.feature}
              roughness={0.17}
              clearcoat={0.87}
            />
          </mesh>
        ))}
        <group name="Mist">
          <Steam />
        </group>
      </group>

      <group
        ref={cookieRef}
        position={[1.14, -0.02, 0.24]}
        scale={0.84}
        rotation={[-1.04, -0.18, 0.08]}
      >
        {["Left", "Right"].map((key, k) => {
          const m = biscuit.nodes[key] as Mesh;
          return (
            <group key={key}>
              <mesh geometry={m.geometry} scale={m.scale} position={m.position}>
                <meshStandardMaterial
                  map={maps[0]}
                  normalMap={maps[1]}
                  color={pairedCookie.body}
                  roughness={0.81}
                />
              </mesh>
              {Array.from({ length: chunkCount }, (_, i) => {
                const a = i * 2.4 + pairedCookie.n;
                const rad = 0.19 + 0.49 * (((i * 7) % 11) / 10);
                const d =
                  pairedCookie.n === 44 ? 0.052 : 0.078 + 0.026 * (i % 3);
                return (
                  <mesh
                    key={i}
                    geometry={chunk}
                    position={[
                      (k ? 1 : -1) * (0.085 + Math.abs(rad * Math.sin(a))),
                      -0.112,
                      rad * Math.cos(a),
                    ]}
                    rotation={[a, 0.48 * i, 0.24]}
                    scale={[d, 0.68 * d, 0.94 * d]}
                  >
                    <meshPhysicalMaterial
                      color={pairedCookie.feature}
                      clearcoat={0.42}
                      roughness={0.38}
                    />
                  </mesh>
                );
              })}
            </group>
          );
        })}
        <group>
          {Array.from({ length: 24 }, (_, i) => (
            <mesh key={i} geometry={chunk}>
              <meshStandardMaterial
                color={i % 4 ? pairedCookie.body : pairedCookie.feature}
              />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
