"use client";
import { useThree } from "@react-three/fiber";
import { Shadow } from "@react-three/drei";
import { Group, DirectionalLight } from "three";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import type { Visual } from "@/data/product-visuals";
import { StudioEnvironment } from "./studio-env";
import { DrinkStudy } from "./study-drink";
import { ColdStudy } from "./study-cold";
import { CookieStudy } from "./study-cookie";
import { DessertStudy } from "./study-dessert";
import { BakeryStudy } from "./study-bakery";
import { PairStudy } from "./study-pair";
import {
  ShowroomCameraController,
  applyProductFrame,
} from "./showroom-camera";

export type Scrub = (time: number) => void;
export type StudyProps = { v: Visual; motion: RefObject<Scrub | null> };
export const ease = (t: number, a: number, b: number) =>
  0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, (t - a) / (b - a))));

export function ProductStudy({
  visual: v,
  progress,
  pointer,
  draw: drawRef,
  turn,
  hasNext = false,
  isFirst = true,
  transitionKey = 0,
  ready,
  fail,
}: {
  visual: Visual;
  progress: RefObject<number>;
  pointer: RefObject<{ x: number; y: number }>;
  draw: RefObject<(() => void) | null>;
  turn: number;
  hasNext?: boolean;
  isFirst?: boolean;
  transitionKey?: number;
  ready: () => void;
  fail: () => void;
}) {
  const { camera, size, invalidate, gl } = useThree();
  const root = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const rim = useRef<DirectionalLight>(null);
  const motion = useRef<Scrub | null>(null);
  const controller = useMemo(
    () => new ShowroomCameraController(v.rim),
    [v.rim],
  );
  const lastTransition = useRef(transitionKey);

  useEffect(() => () => controller.dispose(), [controller]);

  useLayoutEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", fail);
    const group = root.current!;
    const spinGroup = spin.current!;
    const light = rim.current!;
    const food = v.batch >= 3;
    const aspect = size.width / size.height;

    const update = () => {
      const t = Math.min(1, Math.max(0, progress.current));
      const { x, y } = pointer.current;
      applyProductFrame(
        {
          t,
          hasNext,
          isFirst,
          food,
          distance: v.camera.distance,
          elevation: v.camera.elevation,
          pointerX: x,
          pointerY: y,
          aspect,
          rimHex: v.rim,
          controller: controller.state,
        },
        camera,
        group,
        spinGroup,
        light,
      );
      motion.current?.(t);
      invalidate();
    };

    drawRef.current = update;
    if (transitionKey !== lastTransition.current) {
      lastTransition.current = transitionKey;
      controller.triggerTransition("categoryTransition", update, 0.55);
    } else {
      update();
    }

    const token = requestAnimationFrame(ready);
    return () => {
      cancelAnimationFrame(token);
      controller.cancel();
      drawRef.current = null;
      canvas.removeEventListener("webglcontextlost", fail);
    };
  }, [
    v,
    gl,
    drawRef,
    progress,
    pointer,
    camera,
    size.width,
    size.height,
    invalidate,
    ready,
    fail,
    hasNext,
    isFirst,
    transitionKey,
    controller,
  ]);

  useLayoutEffect(() => {
    controller.rotateTo(turn, () => {
      drawRef.current?.();
      invalidate();
    });
  }, [turn, controller, drawRef, invalidate]);

  return (
    <>
      <StudioEnvironment intensity={0.85} />
      <directionalLight position={[-4, 5, 4]} intensity={2.45} color="#fff1e0" />
      <directionalLight ref={rim} color={v.rim} position={[3, 4, -4]} />
      <group ref={root}>
        <group ref={spin}>
          {v.family === "biscuit" ? (
            <CookieStudy v={v} motion={motion} />
          ) : v.family === "pair" ? (
            <PairStudy v={v} motion={motion} />
          ) : v.batch === 3 ? (
            <DessertStudy v={v} motion={motion} />
          ) : v.batch === 4 ? (
            <BakeryStudy v={v} motion={motion} />
          ) : v.batch === 2 ? (
            <ColdStudy v={v} motion={motion} />
          ) : (
            <DrinkStudy v={v} motion={motion} />
          )}
        </group>
      </group>
      <Shadow
        position={[0, -1.52, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[3.8, 1.5, 1]}
        opacity={0.7}
      />
    </>
  );
}
