import { useLayoutEffect, useRef } from "react";
import { InstancedMesh, Object3D, DoubleSide, Texture, Mesh } from "three";

export function Specks({ drops = false }: { drops?: boolean }) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current!;
    const o = new Object3D();
    for (let i = 0; i < m.count; i++) {
      const a = i * 2.3999632; // golden angle
      if (drops) {
        const y = Math.sin(i * 39) * 1.15;
        const r = 0.795 + 0.092 * y;
        o.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
        const s = 0.006 + 0.018 * Math.sin(i * 6.8) ** 4;
        o.scale.set(s, s * 1.25, s);
      } else {
        // Organic 3D cloud clustered around the central fracture plane (x ≈ 0)
        const spread = (i % 7) / 6;
        const x =
          Math.sin(i * 4.7 + 0.3) * (0.08 + 0.28 * spread) +
          Math.cos(i * 11.3) * 0.09;
        const y = Math.cos(a * 1.7) * 0.34 + Math.sin(i * 2.9) * 0.14 - 0.04;
        const z = Math.sin(i * 5.3 + a) * 0.92;
        o.position.set(x, y, z);
        const base = 0.014 + 0.036 * Math.abs(Math.sin(i * 3.17)) ** 2.2;
        o.scale.set(
          base * (0.75 + 0.65 * ((i * 3) % 5) / 4),
          base * (0.55 + 0.5 * ((i * 7) % 5) / 4),
          base * (0.7 + 0.6 * ((i * 11) % 5) / 4),
        );
      }
      o.rotation.set(i * 0.9, a, i * 1.3);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [drops]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, drops ? 112 : 68]}>
      <icosahedronGeometry args={[1, drops ? 1 : 0]} />
      <meshStandardMaterial
        color={drops ? "#fff9e6" : "#a86933"}
        transparent={drops}
        opacity={drops ? 0.5 : 1}
        roughness={drops ? 0.05 : 0.86}
      />
    </instancedMesh>
  );
}

export function Latte({
  nodes,
  logo,
}: {
  nodes: Record<string, Object3D>;
  logo: Texture;
}) {
  const ice = nodes.Ice as Mesh;
  const coffeeSplash = nodes.CoffeeSplash as Mesh;
  const milkSplash = nodes.MilkSplash as Mesh;

  return (
    <group name="cold">
      {["Milk", "Brew", "Cover", "Glass"].map((name, i) => {
        const m = nodes[name] as Mesh;
        return (
          <group name={name} key={name}>
            <mesh
              geometry={m.geometry}
              position={m.position}
              scale={m.scale}
              renderOrder={i + 1}
            >
              <meshPhysicalMaterial
                color={["#ffe8c0", "#733214", "#e4dcd0", "#fffaff"][i]}
                roughness={i < 2 ? 0.24 : 0.08}
                clearcoat={i < 2 ? 0.65 : 0.9}
                clearcoatRoughness={0.08}
                transparent={i > 1}
                opacity={[1, 1, 0.45, 0.22][i]}
                depthWrite={i < 2}
                side={DoubleSide}
              />
            </mesh>
            {i === 3 && (
              <>
                <Specks drops />
                <mesh renderOrder={6}>
                  <cylinderGeometry
                    args={[0.849, 0.75, 1.05, 64, 1, true, -0.68, 1.36]}
                  />
                  <meshStandardMaterial map={logo} alphaTest={0.5} />
                </mesh>
              </>
            )}
          </group>
        );
      })}
      <group name="Cubes">
        {Array.from({ length: 7 }, (_, i) => (
          <mesh
            key={i}
            geometry={ice.geometry}
            scale={0.219}
            position={[
              i ? 0.52 * Math.sin(i * 1.047) : 0,
              0.99 + 0.065 * Math.sin(i * 3),
              i ? 0.52 * Math.cos(i * 1.047) : 0,
            ]}
            rotation={[i * 0.37, i * 0.73, i * 0.23]}
          >
            <meshPhysicalMaterial
              transparent
              opacity={0.66}
              clearcoat={1}
              clearcoatRoughness={0.06}
              ior={1.31}
              color="#e6f0fa"
              roughness={0.08}
            />
          </mesh>
        ))}
      </group>
      <group name="splash">
        <mesh
          geometry={coffeeSplash.geometry}
          position={coffeeSplash.position}
          rotation={coffeeSplash.rotation}
          scale={coffeeSplash.scale}
        >
          <meshPhysicalMaterial
            color="#5e260e"
            roughness={0.14}
            clearcoat={0.9}
            clearcoatRoughness={0.12}
          />
        </mesh>
        <mesh
          geometry={milkSplash.geometry}
          position={milkSplash.position}
          rotation={milkSplash.rotation}
          scale={milkSplash.scale}
        >
          <meshPhysicalMaterial
            color="#fff1d6"
            roughness={0.16}
            clearcoat={0.85}
            clearcoatRoughness={0.15}
          />
        </mesh>
      </group>
    </group>
  );
}

export function Steam() {
  return (
    <group name="steam">
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[1.55, 0.79]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          side={DoubleSide}
          vertexShader={`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={`varying vec2 v;void main(){float y=v.y;float x=v.x-.5;float a=0.;for(int i=0;i<4;i++){float f=float(i);float d=x+.09*sin(6.*y+f)+.05*cos(y*9.+f*.5)+.09*(f-1.5);a+=exp(-abs(d)*24.);}gl_FragColor=vec4(1.,.89,.72,.12*a*sin(y*3.14159));}`}
        />
      </mesh>
    </group>
  );
}
