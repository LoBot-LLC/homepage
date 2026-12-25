"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode; fallback?: ReactNode; onError?: (error: Error) => void };
type State = { failed: boolean };

/**
 * Last line of defence around the WebGL scene.
 *
 * `new THREE.WebGLRenderer()` throws when the browser refuses to hand out a
 * WebGL2 context. That throw happens inside React's commit phase, so without a
 * boundary it unmounts the whole tree — the visitor sees a blank page behind a
 * locked preloader. Here it costs nothing more than the CSS-3D fallback.
 */
export class WorldErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("[world] WebGL scene unavailable, using the CSS-3D fallback.", error.message, info.componentStack);
    this.props.onError?.(error);
  }

  render() {
    if (this.state.failed) return this.props.fallback ?? null;
    return this.props.children;
  }
}
