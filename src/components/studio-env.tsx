"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Lightweight procedural studio IBL replacing the 1.57 MB external `studio.hdr`
 * download. Renders a single 128px cube map on GPU with warm softboxes, golden
 * rim accent, and cool fill for realistic glass, metal, and ceramic highlights.
 */
export function StudioEnvironment({
  intensity = 0.72,
}: {
  intensity?: number;
}) {
  return (
    <Environment resolution={128} frames={1} environmentIntensity={intensity}>
      {/* Overhead warm studio softbox */}
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#fff6e6"
        position={[0, 6, 2]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[10, 6, 1]}
      />
      {/* Key side softbox */}
      <Lightformer
        form="rect"
        intensity={2.1}
        color="#fff4db"
        position={[-6, 2.5, 4]}
        rotation={[0, Math.PI / 3, 0]}
        scale={[6, 5, 1]}
      />
      {/* Signature AIWA golden rim strip */}
      <Lightformer
        form="rect"
        intensity={3.0}
        color="#ffc947"
        position={[5.5, 1.5, -3.5]}
        rotation={[0, -Math.PI * 0.7, 0]}
        scale={[5, 6, 1]}
      />
      {/* Gentle lower bounce to keep shadows creamy instead of crushed */}
      <Lightformer
        form="ring"
        intensity={0.95}
        color="#e8d4b4"
        position={[0, -4.5, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[8, 8, 1]}
      />
      {/* Subtle cool fill strip for iced-glass edge separation */}
      <Lightformer
        form="rect"
        intensity={0.7}
        color="#e6f0ff"
        position={[4, 3, 4]}
        rotation={[0, -Math.PI / 4, 0]}
        scale={[4, 4, 1]}
      />
    </Environment>
  );
}
