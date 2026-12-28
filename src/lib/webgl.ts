let cachedWebGL2: boolean | null = null;

/**
 * Safely probes WebGL2 support once per session and immediately releases the
 * temporary probe context so routes never leak GPU contexts.
 */
export function hasWebGL2(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  if (cachedWebGL2 !== null) return cachedWebGL2;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", {
      powerPreference: "low-power",
      failIfMajorPerformanceCaveat: false,
    });
    if (!gl) {
      cachedWebGL2 = false;
      return false;
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    cachedWebGL2 = true;
    return true;
  } catch {
    cachedWebGL2 = false;
    return false;
  }
}

export function resetWebGL2CacheForTests(): void {
  cachedWebGL2 = null;
}
