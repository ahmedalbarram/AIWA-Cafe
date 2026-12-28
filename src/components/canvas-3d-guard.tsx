"use client";

import { Component, type ReactNode } from "react";

interface Canvas3DGuardProps {
  children: ReactNode;
  fail: () => void;
  resetKey?: string | number;
}

interface Canvas3DGuardState {
  failed: boolean;
  prevResetKey?: string | number;
}

/**
 * Error boundary isolating R3F / Three.js / GLTF runtime errors so a 3D failure
 * can never crash the surrounding page or ordering controls.
 */
export class Canvas3DGuard extends Component<
  Canvas3DGuardProps,
  Canvas3DGuardState
> {
  state: Canvas3DGuardState = {
    failed: false,
    prevResetKey: this.props.resetKey,
  };

  static getDerivedStateFromError(): Partial<Canvas3DGuardState> {
    return { failed: true };
  }

  static getDerivedStateFromProps(
    nextProps: Canvas3DGuardProps,
    prevState: Canvas3DGuardState,
  ): Partial<Canvas3DGuardState> | null {
    if (nextProps.resetKey !== prevState.prevResetKey) {
      return { failed: false, prevResetKey: nextProps.resetKey };
    }
    return null;
  }

  componentDidCatch(error: Error) {
    console.warn("[AIWA 3D fallback activated]:", error?.message || error);
    this.props.fail();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
