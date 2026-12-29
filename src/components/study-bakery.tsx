import { useGLTF } from "@react-three/drei";
import { CatmullRomCurve3, Group, Mesh, TubeGeometry, Vector3 } from "three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { ease, type StudyProps } from "./product-study";
import { grain } from "./study-dessert";

function CrescentStudy({ v, motion: motionRef }: StudyProps) {
  const [scan, extra] = useGLTF(
    ["/product/croissant.glb", "/product/filling.glb"],
    false,
    true,
  );
  const root = useRef<Group>(null);
  const model = useMemo(() => scan.scene.clone(), [scan.scene]);

  const showButter = v.n === 52;
  const showCheese = v.n === 53 || v.n === 54;
  const showTurkey = v.n === 54;
  const showLeaf = v.n === 54;

  useLayoutEffect(() => {
    const g = root.current!;
    const plate = g.getObjectByName("Plate");
    const pastry = g.getObjectByName("Pastry")!;
    const butter = g.getObjectByName("Butter");
    const cheese = g.getObjectByName("Cheese");
    const turkey = g.getObjectByName("Turkey");
    const leaf = g.getObjectByName("Leaf");
    const crumbs = g.getObjectByName("Crumbs")!;

    motionRef.current = (t) => {
      const f = ease(t, 0.12, 0.38) - ease(t, 0.5, 0.78);
      const settle = ease(t, 0.06, 0.3);
      if (plate) {
        plate.position.y = plate.userData.rest - (1 - settle) * 1.15 - f * 0.24;
      }
      pastry.position.y = 0.08 + f * 0.58;
      pastry.rotation.set(0.32 - 0.14 * f, 0.38 + f * 0.35, 0.06 * f);
      if (butter) {
        butter.position.y = butter.userData.rest + 0.54 + f * 0.72 + (1 - settle) * 0.85;
        butter.rotation.set(0.12 + f * 0.45, f * 0.8, 0.2);
      }
      if (cheese) {
        cheese.position.y = cheese.userData.rest - 0.30 - f * 0.02;
        cheese.rotation.z = f * 0.06;
      }
      if (turkey) {
        turkey.position.y = turkey.userData.rest - 0.28 - f * 0.14;
      }
      if (leaf) {
        leaf.position.y = leaf.userData.rest - 0.32 - f * 0.24;
      }
      crumbs.children.forEach((c, i) => {
        const a = i * 2.4;
        const travel = ease(t, 0.16 + (i % 4) * 0.03, 0.76);
        const r = (1.15 + 0.35 * Math.sin(i)) * (1 - travel) + 0.74 * travel;
        c.position.set(
          r * Math.cos(a),
          0.18 + (1 - travel) * (0.95 + 0.45 * Math.cos(i)),
          r * Math.sin(a),
        );
        c.rotation.set(a, travel * 2.8, i);
        c.scale.setScalar(0.042 * f * (1 + (i % 3) * 0.32));
      });
    };
    return () => {
      motionRef.current = null;
    };
  }, [motionRef]);

  const fillNodes = Object.values(extra.nodes).filter(
    (m): m is Mesh => m instanceof Mesh,
  );

  return (
    <group ref={root} rotation={[0.16, 0.18, 0.0]}>
      <group name="Pastry">
        <primitive object={model} scale={1.36} />
      </group>
      {fillNodes.map((m) => {
        if (m.name === "Butter" && !showButter) return null;
        if (m.name === "Cheese" && !showCheese) return null;
        if (m.name === "Turkey" && !showTurkey) return null;
        if (m.name === "Leaf" && !showLeaf) return null;
        const color =
          m.name === "Plate"
            ? "#fff3df"
            : m.name === "Butter"
              ? "#ffdb78"
              : m.name === "Cheese"
                ? "#ffc43d"
                : m.name === "Turkey"
                  ? "#da8773"
                  : "#5a9a43";
        const shiny = m.name === "Plate" || m.name === "Butter" || m.name === "Cheese";
        return (
          <mesh
            key={m.name}
            name={m.name}
            geometry={m.geometry}
            position={m.position}
            rotation={m.rotation}
            scale={m.scale}
            userData={{ rest: m.position.y }}
          >
            {shiny ? (
              <meshPhysicalMaterial
                color={color}
                roughness={m.name === "Plate" ? 0.24 : 0.36}
                clearcoat={m.name === "Plate" ? 0.78 : 0.45}
              />
            ) : (
              <meshStandardMaterial color={color} roughness={0.72} />
            )}
          </mesh>
        );
      })}
      <group name="Crumbs">
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i}>
            <dodecahedronGeometry />
            <meshStandardMaterial color={i % 3 ? v.feature : "#e9bc74"} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function SandwichStudy({ v, motion: motionRef }: StudyProps) {
  const { nodes } = useGLTF("/product/sandwich.glb", false, true);
  const root = useRef<Group>(null);

  useLayoutEffect(() => {
    const g = root.current!;
    const stack = g.getObjectByName("Stack")!;
    const crumbs = g.getObjectByName("Crumbs")!;
    const offsets: Record<string, number> = {
      Board: -0.46,
      Bottom: -0.26,
      Greens: -0.02,
      Core: 0.24,
      Cheese: 0.48,
      Top: 0.82,
      Grill: 0.82,
    };

    motionRef.current = (t) => {
      const lift = ease(t, 0.13, 0.38) - ease(t, 0.48, 0.76);
      stack.children.forEach((m) => {
        const rest = m.userData.rest;
        m.position.y = rest + (offsets[m.name] ?? 0) * lift;
        if (m.name === "Top" || m.name === "Grill") {
          m.rotation.z = -0.06 * lift;
        }
      });
      crumbs.children.forEach((c, i) => {
        const a = i * 2.4;
        const travel = ease(t, 0.16 + (i % 4) * 0.03, 0.74);
        const r = (1.28 + 0.32 * Math.sin(i)) * (1 - travel) + 0.82 * travel;
        c.position.set(
          r * Math.cos(a),
          0.12 + (1 - travel) * (0.9 + 0.4 * Math.cos(i)),
          r * Math.sin(a),
        );
        c.rotation.set(a, travel * 3.1, i);
        c.scale.setScalar(0.04 * lift * (1 + (i % 3) * 0.3));
      });
    };
    return () => {
      motionRef.current = null;
    };
  }, [motionRef]);

  const meshes = Object.values(nodes).filter(
    (m): m is Mesh => m instanceof Mesh,
  );
  const coreColor = v.n === 56 ? "#ffbf32" : v.n === 57 ? "#db917a" : v.feature;
  const cheeseColor = v.n === 56 ? "#ffe79b" : "#ffc542";
  const greenColor = v.n === 56 ? "#6aa14b" : "#4e8a3c";

  return (
    <group ref={root} rotation={[0.24, 0.48, 0.02]}>
      <group name="Stack">
        {meshes.map((m) => {
          const isBread = m.name === "Top" || m.name === "Bottom";
          const color =
            m.name === "Board"
              ? "#6e4223"
              : isBread
                ? v.body
                : m.name === "Grill"
                  ? "#3b1d0d"
                  : m.name === "Greens"
                    ? greenColor
                    : m.name === "Cheese"
                      ? cheeseColor
                      : coreColor;
          return (
            <mesh
              key={m.name}
              name={m.name}
              geometry={m.geometry}
              position={m.position}
              rotation={m.rotation}
              scale={m.scale}
              userData={{ rest: m.position.y }}
            >
              {isBread || m.name === "Board" ? (
                <meshStandardMaterial
                  onBeforeCompile={grain}
                  color={color}
                  roughness={m.name === "Board" ? 0.72 : 0.82}
                />
              ) : m.name === "Cheese" ? (
                <meshPhysicalMaterial
                  color={color}
                  roughness={0.34}
                  clearcoat={0.45}
                />
              ) : (
                <meshStandardMaterial color={color} roughness={0.62} />
              )}
            </mesh>
          );
        })}
      </group>
      <group name="Crumbs">
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i}>
            <dodecahedronGeometry />
            <meshStandardMaterial color={i % 2 ? v.body : coreColor} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function CroafelStudy({ v, motion: motionRef }: StudyProps) {
  const { nodes } = useGLTF("/product/croafel.glb", false, true);
  const root = useRef<Group>(null);

  const lines = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const path = Array.from({ length: 24 }, (_, j) => {
          const u = j / 23;
          const x = 2.15 * u - 1.075;
          const yArc = 0.08 * (1 - Math.min(1, (x / 1.2) ** 2));
          return new Vector3(
            x,
            0.22 + 0.012 * Math.sin(u * 9),
            0.28 * (i - 2) + yArc + 0.075 * Math.sin(8 * u + i * 1.4),
          );
        });
        return new TubeGeometry(new CatmullRomCurve3(path), 32, 0.036, 8, false);
      }),
    [],
  );

  useLayoutEffect(() => {
    const g = root.current!;
    const cream = g.getObjectByName("Cream");
    const syrup = g.getObjectByName("Syrup")!;
    const bits = g.getObjectByName("Bits")!;

    motionRef.current = (t) => {
      const lift = ease(t, 0.13, 0.36) - ease(t, 0.45, 0.73);
      if (cream) {
        cream.position.y = cream.userData.rest + 0.68 * lift;
        cream.rotation.y = t * 1.8;
      }
      syrup.children.forEach((m, i) => {
        const geo = (m as Mesh).geometry;
        geo.setDrawRange(
          0,
          Math.floor(ease(t, 0.22 + i * 0.03, 0.62 + i * 0.025) * 32) * 48,
        );
      });
      bits.children.forEach((c, i) => {
        const a = i * 2.4;
        const travel = ease(t, 0.18 + (i % 4) * 0.03, 0.75);
        const r = (1.12 + 0.3 * Math.sin(i)) * (1 - travel) + 0.66 * travel;
        c.position.set(
          r * Math.cos(a),
          0.32 + (1 - travel) * (1.05 + 0.45 * Math.cos(i)),
          r * Math.sin(a),
        );
        c.rotation.set(a, travel * 3, i);
        c.scale.setScalar(0.044 * lift * (1 + (i % 3) * 0.3));
      });
    };
    return () => {
      motionRef.current = null;
      lines.forEach((l) => l.dispose());
    };
  }, [motionRef, lines]);

  const meshes = Object.values(nodes).filter(
    (m): m is Mesh => m instanceof Mesh,
  );
  const flavorColors = ["#e27538", "#4e1d0a", "#ffe6b8", "#8f3f18", "#f1a847"];

  return (
    <group ref={root} rotation={[0.48, 0.34, 0.02]}>
      {meshes.map((m) => {
        const isCream = m.name === "Cream";
        return (
          <mesh
            key={m.name}
            name={m.name}
            geometry={m.geometry}
            position={m.position}
            rotation={m.rotation}
            scale={m.scale}
            userData={{ rest: m.position.y }}
          >
            {isCream ? (
              <meshPhysicalMaterial
                color="#fff6e4"
                roughness={0.34}
                clearcoat={0.55}
              />
            ) : (
              <meshStandardMaterial
                onBeforeCompile={grain}
                color={v.body}
                roughness={0.78}
              />
            )}
          </mesh>
        );
      })}
      <group name="Syrup">
        {lines.map((geo, i) => (
          <mesh key={i} geometry={geo}>
            <meshPhysicalMaterial
              color={v.n === 59 ? flavorColors[i] : v.feature}
              clearcoat={0.86}
              roughness={0.22}
            />
          </mesh>
        ))}
      </group>
      <group name="Bits">
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i}>
            <dodecahedronGeometry />
            <meshStandardMaterial color={v.n === 59 ? flavorColors[i % 5] : v.feature} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function BakeryStudy({ v, motion }: StudyProps) {
  if (v.family === "crescent") return <CrescentStudy v={v} motion={motion} />;
  if (v.family === "sandwich") return <SandwichStudy v={v} motion={motion} />;
  return <CroafelStudy v={v} motion={motion} />;
}
