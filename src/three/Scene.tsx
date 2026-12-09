/**
 * The 3D scene root. This module (and everything it imports — three, R3F,
 * drei) is lazy-loaded so the page shell renders first.
 *
 * The camera is NOT animated here: <CameraRig> just reads `state.cam`
 * (tweened by the scroll timeline in src/story/timeline.ts) every frame and
 * places an orthographic camera on that isometric orbit.
 */
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { SceneState } from "../story/timeline";
import { COLORS, SceneProvider, useScene } from "./kit";
import { World } from "./World";
import { Site } from "./Site";
import { Building } from "./Building";
import { Portfolio } from "./Portfolio";

const DEG = Math.PI / 180;

/**
 * World units visible at zoom = 1: vertically on landscape screens,
 * horizontally on portrait screens. Lower = everything looks bigger.
 */
const VIEW_HEIGHT = 30;
const VIEW_WIDTH_PORTRAIT = 26;

/**
 * Lighting. Ambient + direct (on an upward-facing surface) add up to exactly
 * π, so the lit ground renders as precisely COLORS.ground (#F4F1EC) and blends
 * into the page. Raise AMBIENT_SHARE for softer shadows, lower it for crisper.
 */
const LIGHT_OFFSET = new THREE.Vector3(-12, 30, 16);
const AMBIENT_SHARE = 0.68;
const UP_COMPONENT = LIGHT_OFFSET.y / LIGHT_OFFSET.length();
const AMBIENT = AMBIENT_SHARE * Math.PI;
const DIRECT = ((1 - AMBIENT_SHARE) * Math.PI) / UP_COMPONENT;

function CameraRig() {
  const { state } = useScene();
  const camera = useThree((s) => s.camera) as THREE.OrthographicCamera;
  const scene = useThree((s) => s.scene);
  const size = useThree((s) => s.size);
  const light = useRef<THREE.DirectionalLight>(null);
  const v = useMemo(
    () => ({ dir: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3(), fwd: new THREE.Vector3(), target: new THREE.Vector3() }),
    [],
  );

  useEffect(() => {
    const target = light.current!.target;
    scene.add(target);
    return () => void scene.remove(target);
  }, [scene]);

  useFrame(() => {
    const c = state.cam;
    const portrait = size.width < size.height;
    const zoomPx = (portrait ? size.width / VIEW_WIDTH_PORTRAIT : size.height / VIEW_HEIGHT) * c.zoom;
    const az = c.az * DEG;
    const el = c.el * DEG;

    // Orbit direction (camera sits along this from the target).
    v.dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    v.right.set(Math.cos(az), 0, -Math.sin(az));
    v.fwd.copy(v.dir).negate();
    v.up.crossVectors(v.right, v.fwd);

    // Screen-space offset so the subject sits beside the text panel.
    v.target.set(c.x, c.y, c.z);
    if (portrait) v.target.addScaledVector(v.up, (-c.py * size.height) / zoomPx);
    else v.target.addScaledVector(v.right, (-c.sx * size.width) / zoomPx);

    camera.position.copy(v.target).addScaledVector(v.dir, 100);
    camera.lookAt(v.target);
    camera.updateMatrixWorld(); // so labels projected this frame use the new pose
    camera.zoom = zoomPx;
    camera.updateProjectionMatrix();

    // The sun follows the camera so the (small, sharp) shadow map always covers the view.
    const l = light.current!;
    l.position.copy(v.target).add(LIGHT_OFFSET);
    l.target.position.copy(v.target);
    l.target.updateMatrixWorld();
  });

  return (
    <>
      <ambientLight intensity={AMBIENT} />
      <directionalLight
        ref={light}
        intensity={DIRECT}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-48}
        shadow-camera-right={48}
        shadow-camera-top={48}
        shadow-camera-bottom={-48}
        shadow-camera-near={1}
        shadow-camera-far={140}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
    </>
  );
}

/** Calls onReady after the first couple of frames have actually been drawn. */
function ReadySignal({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (frames.current++ === 2) onReady?.();
  });
  return null;
}

export interface SceneProps {
  state: SceneState;
  /** Project-type labels for the stage-5 skyline. */
  labels: string[];
  /** Render loop runs only while true (pause when off-screen). */
  active?: boolean;
  /** Still-image mode for scripts/render-stills.mjs: freezes idle motion. */
  still?: boolean;
  onReady?: () => void;
}

export default function Scene({ state, labels, active = true, still = false, onReady }: SceneProps) {
  const ctx = useMemo(() => ({ state, still }), [state, still]);
  const labelEls = useRef<(HTMLDivElement | null)[]>([]);
  return (
    <div className="relative h-full w-full">
      <Canvas
        flat // no tone mapping: palette colours render exactly
        shadows="soft"
        orthographic
        dpr={still ? 1 : [1, 1.5]} // cap device pixel ratio at 1.5
        frameloop={active ? "always" : "never"}
        camera={{ position: [60, 60, 60], zoom: 20, near: 1, far: 400 }}
        gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: still }}
        onCreated={({ scene }) => {
          scene.background = new THREE.Color(COLORS.ground);
        }}
        aria-hidden="true"
      >
        <SceneProvider value={ctx}>
          <CameraRig />
          <World />
          <Site />
          <Building />
          <Portfolio labelEls={labelEls} />
          <ReadySignal onReady={onReady} />
        </SceneProvider>
      </Canvas>
      {/* Project-type labels for the stage-5 skyline, positioned by <Portfolio> each frame */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {labels.map((text, i) => (
          <div
            key={i}
            ref={(el) => {
              labelEls.current[i] = el;
            }}
            className="absolute top-0 left-0 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 font-display text-[13px] font-semibold text-paper shadow-lg"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-accent align-middle" />
            {text}
          </div>
        ))}
      </div>
    </div>
  );
}
