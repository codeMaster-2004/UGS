/**
 * Renders one frozen frame of the 3D story at a timeline position, filling the
 * window. Used only by scripts/render-stills.mjs (via ?still=N) to produce the
 * lightweight images shown on phones and for prefers-reduced-motion.
 */
import { useEffect, useMemo, useState } from "react";
import { gsap } from "gsap";
import Scene from "../three/Scene";
import { copy } from "../content";
import { buildTimeline, createSceneState } from "./timeline";

declare global {
  interface Window {
    __stillReady?: boolean;
  }
}

export function StillRenderer({ position }: { position: number }) {
  const state = useMemo(() => {
    const s = createSceneState();
    buildTimeline(gsap, s).seek(position);
    return s;
  }, [position]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ready) return;
    // give the shadow map and HTML labels a few more frames to settle
    const id = window.setTimeout(() => (window.__stillReady = true), 600);
    return () => window.clearTimeout(id);
  }, [ready]);
  return (
    <div style={{ position: "fixed", inset: 0 }}>
      <Scene state={state} labels={copy.en.story.portfolioLabels} still onReady={() => setReady(true)} />
    </div>
  );
}
