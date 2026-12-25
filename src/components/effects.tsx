import { useMemo, useLayoutEffect, useRef } from "react";
import {
  InstancedMesh,
  Object3D,
  DoubleSide,
  TorusGeometry,
  Texture,
  Mesh,
} from "three";
export function Specks({ drops = false }: { drops?: boolean }) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current!,
      o = new Object3D();
    for (let i = 0; i < m.count; i++) {
      const a = i * 2.4,
        y = Math.sin(i * 39) * 1.17,
        r = 0.795 + 0.092 * y;
      if (drops) o.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
      else
        o.position.set(
          0.36 * Math.sin(a) * Math.cos(i * 18),
          -0.21 + 0.3 * Math.cos(a),
          Math.sin(i * 71) * 1.04,
        );
      o.scale.setScalar(
        (drops ? 0.006 : 0.012) +
          (drops ? 0.019 : 0.043) * Math.sin(i * 6.8) ** 4,
      );
      o.rotation.set(i, a, y);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [drops]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, drops ? 112 : 56]}>
      <icosahedronGeometry args={[1, drops ? 1 : 0]} />
      <meshStandardMaterial
        color={drops ? "#fff8dd" : "#b3733c"}
        transparent={drops}
        opacity={drops ? 0.46 : 1}
        roughness={drops ? 0.06 : 0.84}
      />
    </instancedMesh>
  );
}
function Swirl({ milk = false }: { milk?: boolean }) {
  const shape = useMemo(() => {
    const g = new TorusGeometry(1, 0.092, 12, 128, 5.47);
    const attr = g.attributes.position;
    for (let i = 0; i < attr.count; i++) {
      const x = attr.getX(i),
        y = attr.getY(i),
        a = Math.atan2(y, x);
      const r = 1 + 0.12 * Math.cos(3 * a) + 0.07 * Math.sin(a * 5);
      const tip = Math.sin((Math.PI * (i % 129)) / 128) ** 0.52;
      const radius =
        r + (0.5 + 0.54 * Math.sin(5 * a)) * (Math.hypot(x, y) - 1) * tip;
      const height =
        0.39 * Math.sin(a * 1.9) + 0.1 * Math.sin(5 * a) + 0.23 * Math.cos(a);
      attr.setXYZ(
        i,
        Math.cos(a) * radius,
        Math.sin(a) * radius,
        height +
          attr.getZ(i) *
            tip *
            (1.2 + 0.75 * Math.sin(4 * a) + 0.39 * Math.cos(9 * a)),
      );
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh
      geometry={shape}
      rotation={[1.3, 0.37, milk ? 1.7 : -0.2]}
      position={[0, milk ? -0.42 : 0.73, 0]}
      scale={milk ? 1.21 : 1.36}
    >
      <meshStandardMaterial
        side={DoubleSide}
        color={milk ? "#fff4d9" : "#96401d"}
        roughness={0.21}
      />
    </mesh>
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
                color={["#ffe6ba", "#87411f", "#ded6c8", "#fffaff"][i]}
                roughness={i < 2 ? 0.32 : 0.095}
                clearcoat={0.7}
                transparent={i > 1}
                opacity={[1, 1, 0.47, 0.21][i]}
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
              opacity={0.6}
              clearcoat={1}
              color="#e1ebf5"
              roughness={0.14}
            />
          </mesh>
        ))}
      </group>
      <group name="splash">
        <Swirl />
        <Swirl milk />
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
