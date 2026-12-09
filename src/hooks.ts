import { useEffect, useMemo, useState } from "react";

const query = (q: string) => typeof window !== "undefined" && window.matchMedia(q).matches;

export function useMediaQuery(q: string) {
  const [m, setM] = useState(() => query(q));
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [q]);
  return m;
}

export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

function hasWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2") ?? document.createElement("canvas").getContext("webgl");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/**
 * "live"   — full 3D scene (screens ≥ 768px, motion allowed, WebGL available)
 * "stills" — lightweight pre-rendered stills that crossfade on scroll
 *            (phones < 768px, prefers-reduced-motion, or no WebGL).
 *            three.js is never downloaded in this mode.
 */
export function useSceneMode(): "live" | "stills" {
  const small = useMediaQuery("(max-width: 767px)");
  const reduced = useReducedMotion();
  // Only probe WebGL when we would actually use it.
  const webgl = useMemo(() => (small || reduced ? false : hasWebGL()), [small, reduced]);
  return webgl ? "live" : "stills";
}
