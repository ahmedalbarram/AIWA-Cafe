"use client";

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";

interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  floatSrc?: string;
  floatAlt?: string;
  floatDelay?: number;
  sheenDark?: boolean;
}

export function TiltCard3D({
  children,
  className = "",
  floatSrc,
  floatAlt = "",
  floatDelay = 0,
  sheenDark = false,
}: TiltCard3DProps) {
  function onMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty("--rx", `${((0.5 - py) * 9).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * 10).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--lift", "1");
  }

  function onLeave(e: ReactPointerEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--lift", "0");
  }

  const style = {
    "--float-delay": `${floatDelay}s`,
  } as CSSProperties;

  return (
    <div
      className={`pg-tilt${sheenDark ? " pg-tilt--dark" : ""} ${className}`.trim()}
      style={style}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <span className="pg-tilt__sheen" aria-hidden />
      {floatSrc && (
        <span className="pg-tilt__float" aria-hidden={floatAlt ? undefined : true}>
          <span className="pg-tilt__float-shadow" aria-hidden />
          <img src={floatSrc} alt={floatAlt} width={96} height={96} loading="lazy" />
        </span>
      )}
      {children}
    </div>
  );
}
