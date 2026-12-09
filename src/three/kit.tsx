/**
 * Shared low-poly kit: one material per palette colour, shared unit geometries,
 * and tiny helper components so every object in the scene is built from
 * primitives (boxes, cylinders, cones) with flat shading and no textures.
 */
import { createContext, useContext, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { business } from "../content";
import type { SceneState } from "../story/timeline";

// ── Palette ──────────────────────────────────────────────────────────────────
// The brand accent is the ONLY saturated colour. Everything else is warm grey,
// off-white or muted green.
export const COLORS = {
  ground: "#F4F1EC",
  soil: "#E8E0D3",
  trench: "#CDBFAA",
  dirt: "#D9CBB6",
  concrete: "#CFCBC4",
  slab: "#DDD9D2",
  block: "#BDB6AC",
  white: "#FBF9F5",
  ink: "#3A3835",
  steel: "#8F8A83",
  wood: "#CDBC9F",
  road: "#BAB7B1",
  roadMark: "#F7F5F0",
  glass: "#A9B5BD",
  tree: "#A3B48F",
  tree2: "#8EA27D",
  trunk: "#A99A86",
  lawn: "#C9D3B3",
  skin: "#C9A88B",
  worker: "#6E747A",
  accent: business.brandColor,
};

const lambert = (color: string) => new THREE.MeshLambertMaterial({ color, flatShading: true });

export const M = {
  ground: lambert(COLORS.ground),
  soil: lambert(COLORS.soil),
  trench: lambert(COLORS.trench),
  dirt: lambert(COLORS.dirt),
  concrete: lambert(COLORS.concrete),
  slab: lambert(COLORS.slab),
  white: lambert(COLORS.white),
  ink: lambert(COLORS.ink),
  steel: lambert(COLORS.steel),
  wood: lambert(COLORS.wood),
  road: lambert(COLORS.road),
  roadMark: lambert(COLORS.roadMark),
  glass: lambert(COLORS.glass),
  tree: lambert(COLORS.tree),
  tree2: lambert(COLORS.tree2),
  trunk: lambert(COLORS.trunk),
  lawn: lambert(COLORS.lawn),
  skin: lambert(COLORS.skin),
  worker: lambert(COLORS.worker),
  accent: lambert(COLORS.accent),
};

// ── Shared unit geometries (scaled per mesh) ────────────────────────────────
export const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl6: new THREE.CylinderGeometry(1, 1, 1, 6),
  cyl8: new THREE.CylinderGeometry(1, 1, 1, 8),
  cyl12: new THREE.CylinderGeometry(1, 1, 1, 12),
  cone6: new THREE.ConeGeometry(1, 1, 6),
  /** Triangular prism (pitched roof) — axis along x after rotation in <Roof>. */
  prism: new THREE.CylinderGeometry(1, 1, 1, 3),
  ico: new THREE.IcosahedronGeometry(1, 0),
  hemi: new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2),
  sphere: new THREE.IcosahedronGeometry(1, 1),
};

type V3 = [number, number, number];

/**
 * Box placed by its BOTTOM-centre: p = [x, floorY, z], s = [width, height, depth].
 * Makes stacking floors and placing things on the ground trivial.
 */
export function B({ p, s, m, r, shadow = true }: { p: V3; s: V3; m: THREE.Material; r?: V3; shadow?: boolean }) {
  return (
    <mesh
      geometry={GEO.box}
      material={m}
      position={[p[0], p[1] + s[1] / 2, p[2]]}
      scale={s}
      rotation={r}
      castShadow={shadow}
      receiveShadow
    />
  );
}

/** Vertical cylinder placed by its bottom-centre. */
export function Cyl({ p, r, h, m, seg = 8 }: { p: V3; r: number; h: number; m: THREE.Material; seg?: 6 | 8 | 12 }) {
  const geo = seg === 6 ? GEO.cyl6 : seg === 12 ? GEO.cyl12 : GEO.cyl8;
  return <mesh geometry={geo} material={m} position={[p[0], p[1] + h / 2, p[2]]} scale={[r, h, r]} castShadow receiveShadow />;
}

/** Pitched roof: triangular prism of given length (x), width (z) and rise (y), placed by its base-centre. */
export function Roof({ p, len, width, rise, m }: { p: V3; len: number; width: number; rise: number; m: THREE.Material }) {
  // A 3-sided cylinder has a triangle cross-section; rotate so the ridge runs along x.
  // Unit triangle: circumradius 1 → base width √3, height 1.5.
  return (
    <mesh
      geometry={GEO.prism}
      material={m}
      position={[p[0], p[1] + rise / 3, p[2]]}
      rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
      scale={[width / Math.sqrt(3), len, (rise / 1.5)]}
      castShadow
      receiveShadow
    />
  );
}

// ── Instanced boxes: many identical-material boxes in one draw call ─────────
export interface BoxItem {
  p: V3; // bottom-centre
  s: V3;
  r?: V3;
}

/**
 * Renders a list of boxes as one InstancedMesh. Pass `countRef` to reveal the
 * list progressively (e.g. rebar laid bar by bar): set countRef.current each
 * frame to how many of the first items should be visible.
 */
export function InstancedBoxes({
  items,
  m,
  geo = GEO.box,
  shadow = true,
  count,
}: {
  items: BoxItem[];
  m: THREE.Material;
  geo?: THREE.BufferGeometry;
  shadow?: boolean;
  /** Called each frame; returns how many items to show. */
  count?: () => number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(it.p[0], it.p[1] + it.s[1] / 2, it.p[2]);
      o.rotation.set(...(it.r ?? [0, 0, 0]));
      o.scale.set(...it.s);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  useFrame(() => {
    if (!count || !ref.current) return;
    const n = Math.max(0, Math.min(items.length, Math.round(count())));
    ref.current.count = n;
    ref.current.visible = n > 0;
  });
  return <instancedMesh ref={ref} args={[geo, m, items.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
}

// ── Scene state access ──────────────────────────────────────────────────────
interface Ctx {
  state: SceneState;
  /** True when rendering a still image: freezes idle motion. */
  still: boolean;
}
const SceneCtx = createContext<Ctx | null>(null);
export function SceneProvider({ value, children }: { value: Ctx; children: ReactNode }) {
  return <SceneCtx.Provider value={value}>{children}</SceneCtx.Provider>;
}
export function useScene() {
  const c = useContext(SceneCtx);
  if (!c) throw new Error("useScene outside SceneProvider");
  return c;
}

/**
 * Runs `fn(state, time)` every frame. Use it to map scroll-driven state onto
 * object transforms. `time` is 0 in still mode so idle motion is frozen.
 */
export function useAnim(fn: (s: SceneState, t: number) => void) {
  const { state, still } = useScene();
  useFrame(({ clock }) => fn(state, still ? 0 : clock.elapsedTime));
}

// ── Math helpers ────────────────────────────────────────────────────────────
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Remap v from [a,b] to [0,1], clamped. */
export const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
export const smooth = (v: number) => v * v * (3 - 2 * v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Ease-out-back for a little "pop" when things scale in. */
export const pop = (v: number) => {
  const c = 1.6;
  const x = clamp01(v) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};

/** Set a group's uniform scale and hide it when (near) zero. */
export function setScale(o: THREE.Object3D | null, s: number, sy = s) {
  if (!o) return;
  o.visible = s > 0.001 && sy > 0.001;
  o.scale.set(Math.max(s, 1e-4), Math.max(sy, 1e-4), Math.max(s, 1e-4));
}

/** Deterministic pseudo-random generator so the world is identical every load. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const useConst = <T,>(f: () => T) => useMemo(f, []); // eslint-disable-line react-hooks/exhaustive-deps
