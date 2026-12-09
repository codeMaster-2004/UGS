/**
 * Stages 3–4: columns and slabs rising floor by floor, scaffolding, the tower
 * crane, then walls, windows, paint and landscaping.
 */
import { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { B, COLORS, Cyl, GEO, InstancedBoxes, M, pop, range, setScale, smooth, useAnim, type BoxItem } from "./kit";
import { COLS_X, COLS_Z, FOOT, PLINTH } from "./Site";

/** Number of storeys and storey height. `state.floors` tweens 0 → FLOORS. */
export const FLOORS = 4;
export const FH = 3;
const SLAB_T = 0.3;
const floorBase = (i: number) => PLINTH + i * FH;
export const ROOF_Y = floorBase(FLOORS);

// Walls go from bare block grey to painted white as `state.paint` goes 0 → 1.
const wallMat = new THREE.MeshLambertMaterial({ color: COLORS.block, flatShading: true });
const BLOCK = new THREE.Color(COLORS.block);
const PAINTED = new THREE.Color(COLORS.white);

type V3 = [number, number, number];

// ── Structure ───────────────────────────────────────────────────────────────
function Structure() {
  const cols = useRef<(THREE.Group | null)[]>([]);
  const slabs = useRef<(THREE.Group | null)[]>([]);
  const roof = useRef<THREE.Group>(null);
  const band = useRef<THREE.Group>(null);
  const canopy = useRef<THREE.Group>(null);
  const wallCount = useRef(0);
  const winCount = useRef(0);

  // Infill walls + windows for each bay, ordered bottom floor first so they
  // can be revealed progressively with an instance count.
  const { walls, windows } = useMemo(() => {
    const walls: BoxItem[] = [];
    const windows: BoxItem[] = [];
    const h = FH - SLAB_T;
    for (let i = 0; i < FLOORS; i++) {
      const y = floorBase(i);
      for (const side of [-1, 1]) {
        for (const cx of [-2.5, 2.5]) {
          walls.push({ p: [cx, y, side * FOOT.hz], s: [4.4, h, 0.25] });
          const door = i === 0 && side === 1 && cx === 2.5;
          windows.push({ p: [cx, door ? y : y + 0.8, side * (FOOT.hz + 0.15)], s: [door ? 1.6 : 2.4, door ? 2.2 : 1.3, 0.06] });
        }
        for (const cz of [-2, 2]) {
          walls.push({ p: [side * FOOT.hx, y, cz], s: [0.25, h, 3.4] });
          windows.push({ p: [side * (FOOT.hx + 0.15), y + 0.8, cz], s: [0.06, 1.3, 1.8] });
        }
      }
    }
    return { walls, windows };
  }, []);

  useAnim((s) => {
    for (let i = 0; i < FLOORS; i++) {
      // Within one storey: columns rise first (0–55 %), then the slab is cast (50–100 %).
      const local = Math.min(1, Math.max(0, s.floors - i));
      setScale(cols.current[i], 1, smooth(range(local, 0, 0.55)));
      const g = slabs.current[i];
      if (g) {
        const k = smooth(range(local, 0.5, 1));
        g.visible = k > 0.001;
        g.scale.x = Math.max(k, 1e-4);
      }
    }
    wallCount.current = s.walls * walls.length;
    winCount.current = s.windows * windows.length;
    wallMat.color.copy(BLOCK).lerp(PAINTED, s.paint);
    setScale(roof.current, 1, smooth(range(s.walls, 0.75, 1)));
    setScale(band.current, 1, range(s.paint, 0.3, 1));
    setScale(canopy.current, pop(range(s.paint, 0.5, 1)));
  });

  return (
    <group>
      {Array.from({ length: FLOORS }, (_, i) => (
        <group key={i}>
          <group ref={(g) => { cols.current[i] = g; }} position={[0, floorBase(i), 0]}>
            {COLS_X.flatMap((x) => COLS_Z.map((z) => <B key={`${x}${z}`} p={[x, 0, z]} s={[0.6, FH - SLAB_T, 0.6]} m={M.concrete} />))}
          </group>
          {/* Slab is cast from the crane side (−x) across */}
          <group ref={(g) => { slabs.current[i] = g; }} position={[-FOOT.hx - 0.5, floorBase(i) + FH - SLAB_T, 0]}>
            <B p={[FOOT.hx + 0.5, 0, 0]} s={[FOOT.hx * 2 + 1, SLAB_T, FOOT.hz * 2 + 1]} m={M.slab} />
          </group>
        </group>
      ))}
      <InstancedBoxes items={walls} m={wallMat} count={() => wallCount.current} />
      <InstancedBoxes items={windows} m={M.glass} shadow={false} count={() => winCount.current} />
      {/* Roof: parapet, stair head, water tank */}
      <group ref={roof} position={[0, ROOF_Y, 0]}>
        <B p={[0, 0, FOOT.hz + 0.35]} s={[FOOT.hx * 2 + 1, 0.8, 0.3]} m={wallMat} />
        <B p={[0, 0, -FOOT.hz - 0.35]} s={[FOOT.hx * 2 + 1, 0.8, 0.3]} m={wallMat} />
        <B p={[FOOT.hx + 0.35, 0, 0]} s={[0.3, 0.8, FOOT.hz * 2 + 1]} m={wallMat} />
        <B p={[-FOOT.hx - 0.35, 0, 0]} s={[0.3, 0.8, FOOT.hz * 2 + 1]} m={wallMat} />
        <B p={[-2.5, 0, -1.5]} s={[3, 2.4, 2.6]} m={wallMat} />
        <Cyl p={[2.5, 0, -2]} r={0.8} h={1.4} m={M.concrete} seg={8} />
      </group>
      {/* Brand accent band + entrance canopy appear with the paint */}
      <group ref={band} position={[0, ROOF_Y + 0.8, 0]}>
        <B p={[0, 0, FOOT.hz + 0.35]} s={[FOOT.hx * 2 + 1.04, 0.18, 0.34]} m={M.accent} />
        <B p={[FOOT.hx + 0.35, 0, 0]} s={[0.34, 0.18, FOOT.hz * 2 + 1.04]} m={M.accent} />
      </group>
      <group ref={canopy} position={[2.5, PLINTH + 2.4, FOOT.hz + 0.8]}>
        <B p={[0, 0, 0]} s={[2.4, 0.15, 1.3]} m={M.accent} />
      </group>
    </group>
  );
}

// ── Scaffolding ─────────────────────────────────────────────────────────────
function Scaffold() {
  const steelCount = useRef(0);
  const woodCount = useRef(0);

  const { steel, wood, steelPer, woodPer } = useMemo(() => {
    const sx = FOOT.hx + 1.2;
    const sz = FOOT.hz + 1.2;
    const xs = [-sx, -4.1, -2.05, 0, 2.05, 4.1, sx];
    const zs = [-3.45, -1.7, 0, 1.7, 3.45];
    const posts: [number, number][] = [
      ...xs.flatMap((x) => [[x, -sz], [x, sz]] as [number, number][]),
      ...zs.flatMap((z) => [[-sx, z], [sx, z]] as [number, number][]),
    ];
    const steel: BoxItem[] = [];
    const wood: BoxItem[] = [];
    const brace = Math.hypot(4.15, FH);
    const braceAng = Math.atan2(FH, 4.15);
    for (let i = 0; i < FLOORS; i++) {
      const y = i === 0 ? 0 : floorBase(i);
      const h = i === 0 ? PLINTH + FH : FH;
      const top = y + h;
      for (const [x, z] of posts) steel.push({ p: [x, y, z], s: [0.09, h, 0.09] });
      steel.push({ p: [0, top - 1, sz], s: [sx * 2, 0.06, 0.06] });
      steel.push({ p: [0, top - 1, -sz], s: [sx * 2, 0.06, 0.06] });
      steel.push({ p: [sx, top - 1, 0], s: [0.06, 0.06, sz * 2] });
      steel.push({ p: [-sx, top - 1, 0], s: [0.06, 0.06, sz * 2] });
      for (const z of [-sz, sz]) steel.push({ p: [-4.1, top - h / 2 - 0.03, z], s: [brace, 0.06, 0.06], r: [0, 0, braceAng] });
      wood.push({ p: [0, top - 0.08, sz - 0.5], s: [sx * 2, 0.08, 0.9] });
      wood.push({ p: [0, top - 0.08, -sz + 0.5], s: [sx * 2, 0.08, 0.9] });
      wood.push({ p: [sx - 0.5, top - 0.08, 0], s: [0.9, 0.08, sz * 2 - 2] });
      wood.push({ p: [-sx + 0.5, top - 0.08, 0], s: [0.9, 0.08, sz * 2 - 2] });
    }
    return { steel, wood, steelPer: steel.length / FLOORS, woodPer: wood.length / FLOORS };
  }, []);

  useAnim((s) => {
    // Scaffold climbs slightly ahead of the slabs, then comes down top-first.
    const levels = Math.min(FLOORS, s.floors > 0 ? s.floors + 0.4 : 0) * (1 - s.scaffoldDown);
    steelCount.current = levels * steelPer;
    woodCount.current = levels * woodPer;
  });

  return (
    <group>
      <InstancedBoxes items={steel} m={M.steel} count={() => steelCount.current} />
      <InstancedBoxes items={wood} m={M.wood} count={() => woodCount.current} />
    </group>
  );
}

// ── Tower crane ─────────────────────────────────────────────────────────────
const MAST_H = 19;
const JIB = 17;
const COUNTER = 6;
const CRANE_POS: V3 = [-9, 0, -6.6];
/** Yaw that points the jib at the building centre. */
const YAW_TO_BUILDING = -Math.atan2(-CRANE_POS[2], -CRANE_POS[0]);

function Crane() {
  const mast = useRef<THREE.Group>(null);
  const top = useRef<THREE.Group>(null);
  const footing = useRef<THREE.Group>(null);
  const trolley = useRef<THREE.Group>(null);
  const cable = useRef<THREE.Mesh>(null);
  const load = useRef<THREE.Group>(null);

  const { lattice, jibWeb } = useMemo(() => {
    const lattice: BoxItem[] = [];
    const a = 0.42;
    for (const [x, z] of [[-a, -a], [a, -a], [a, a], [-a, a]]) lattice.push({ p: [x, 0, z], s: [0.14, MAST_H, 0.14] });
    for (let y = 0.75; y < MAST_H; y += 1.5) {
      lattice.push({ p: [0, y, -a], s: [a * 2, 0.08, 0.08] });
      lattice.push({ p: [0, y, a], s: [a * 2, 0.08, 0.08] });
      lattice.push({ p: [-a, y, 0], s: [0.08, 0.08, a * 2] });
      lattice.push({ p: [a, y, 0], s: [0.08, 0.08, a * 2] });
      const d = Math.hypot(a * 2, 1.5);
      const ang = Math.atan2(1.5, a * 2);
      lattice.push({ p: [0, y + 0.75 - 0.04, a], s: [d, 0.07, 0.07], r: [0, 0, ang] });
      lattice.push({ p: [a, y + 0.75 - 0.04, 0], s: [0.07, 0.07, d], r: [-ang, 0, 0] });
    }
    const jibWeb: BoxItem[] = [];
    for (let x = 1.2; x < JIB; x += 1.2) jibWeb.push({ p: [x, 0.65, 0], s: [0.07, 0.65, 0.07], r: [0, 0, (x / 1.2) % 2 ? 0.6 : -0.6] });
    return { lattice, jibWeb };
  }, []);

  const apexH = 3.6;
  const tie = (x: number, y: number) => {
    const dx = x;
    const dy = y - apexH;
    return { len: Math.hypot(dx, dy), ang: Math.atan2(dy, dx), mid: [dx / 2, apexH + dy / 2, 0] as V3 };
  };
  const tieJib = tie(JIB, 1.3);
  const tieCounter = tie(-COUNTER, 0.9);

  useAnim((s, t) => {
    const k = s.crane * (1 - s.craneOut);
    const mastK = smooth(range(k, 0, 0.75));
    setScale(mast.current, 1, mastK);
    setScale(footing.current, range(k, 0, 0.2));
    const g = top.current!;
    g.position.y = MAST_H * mastK;
    setScale(g, pop(range(k, 0.6, 1)));
    g.rotation.y = YAW_TO_BUILDING + Math.sin(s.craneYaw) * 0.9 + Math.sin(t * 0.25) * 0.08;
    // Trolley runs along the jib; the hook rises and falls with the load.
    const d = 9 + Math.sin(s.craneYaw * 1.7 + t * 0.2) * 5;
    trolley.current!.position.x = d;
    const L = 5 + Math.sin(s.craneYaw * 2.3 + t * 0.3) * 2.5;
    cable.current!.scale.y = L;
    cable.current!.position.y = -L / 2;
    load.current!.position.y = -L;
    // Only carry a load while the structure is going up.
    load.current!.visible = s.floors > 0.05 && s.floors < FLOORS - 0.05;
  });

  return (
    <group position={CRANE_POS}>
      <group ref={footing}>
        <B p={[0, 0, 0]} s={[2.6, 0.6, 2.6]} m={M.concrete} />
      </group>
      <group ref={mast} position={[0, 0.6, 0]}>
        <InstancedBoxes items={lattice} m={M.accent} />
      </group>
      <group ref={top}>
        <B p={[0, 0.6, 0]} s={[1.3, 0.5, 1.3]} m={M.ink} />
        {/* operator cab */}
        <B p={[0.5, 0.1, 0.95]} s={[1.1, 1.0, 0.9]} m={M.accent} />
        <B p={[1.06, 0.3, 0.95]} s={[0.04, 0.6, 0.7]} m={M.glass} shadow={false} />
        {/* jib: bottom chord, top chord, web */}
        <group position={[0, 1.1, 0]}>
          <B p={[JIB / 2, 0, 0]} s={[JIB, 0.18, 0.62]} m={M.accent} />
          <B p={[JIB / 2, 1.22, 0]} s={[JIB, 0.14, 0.14]} m={M.accent} />
          <InstancedBoxes items={jibWeb} m={M.accent} />
          {/* counter-jib + counterweights */}
          <B p={[-COUNTER / 2, 0, 0]} s={[COUNTER, 0.35, 0.9]} m={M.accent} />
          <B p={[-COUNTER + 0.9, 0.35, 0]} s={[1.5, 1.3, 1.1]} m={M.concrete} />
          {/* apex + tie bars */}
          <B p={[0, 0, 0]} s={[0.45, apexH, 0.45]} m={M.accent} />
          <mesh geometry={GEO.box} material={M.ink} position={tieJib.mid} rotation={[0, 0, tieJib.ang]} scale={[tieJib.len, 0.05, 0.05]} />
          <mesh geometry={GEO.box} material={M.ink} position={tieCounter.mid} rotation={[0, 0, tieCounter.ang]} scale={[tieCounter.len, 0.05, 0.05]} />
          {/* trolley, cable, hook + load */}
          <group ref={trolley} position={[9, -0.1, 0]}>
            <B p={[0, -0.25, 0]} s={[0.7, 0.3, 0.7]} m={M.ink} />
            <mesh ref={cable} geometry={GEO.box} material={M.ink} scale={[0.04, 1, 0.04]} />
            <group ref={load}>
              <B p={[0, -0.35, 0]} s={[0.3, 0.35, 0.3]} m={M.accent} />
              <B p={[0, -1.15, 0]} s={[1.5, 0.12, 1.1]} m={M.wood} />
              <B p={[0, -1.03, 0]} s={[1.3, 0.55, 0.9]} m={M.concrete} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

// ── Landscaping ─────────────────────────────────────────────────────────────
// Each item is anchored at its own position so it grows in place.
interface LItem {
  at: V3;
  node: ReactNode;
  /** Walls/posts grow upwards instead of popping uniformly. */
  vertical?: boolean;
}

function Landscape() {
  const refs = useRef<(THREE.Group | null)[]>([]);

  const items: LItem[] = useMemo(() => {
    const out: LItem[] = [];
    const lawn = (x: number, z: number, w: number, d: number): LItem => ({ at: [x, 0.04, z], node: <B p={[0, 0, 0]} s={[w, 0.06, d]} m={M.lawn} shadow={false} /> });
    out.push(lawn(-4.5, 7.1, 12.6, 3.4), lawn(7.25, 7.1, 7.1, 3.4), lawn(0, -7.1, 21.6, 3.4), lawn(8.6, 0, 4.4, 10.8), lawn(-8.6, 0, 4.4, 10.8));
    out.push({ at: [2.5, 0.04, 7.2], node: <B p={[0, 0, 0]} s={[2.2, 0.08, 4.8]} m={M.slab} shadow={false} /> });
    // compound wall with a gate on the road side
    const wall = (x: number, z: number, w: number, d: number): LItem => ({ at: [x, 0, z], node: <B p={[0, 0, 0]} s={[w, 0.9, d]} m={M.white} />, vertical: true });
    out.push(wall(0, -9, 22.25, 0.25), wall(-11, 0, 0.25, 18), wall(11, 0, 0.25, 18), wall(-5, 9, 12, 0.25), wall(7.5, 9, 7, 0.25));
    for (const x of [1.2, 3.8]) out.push({ at: [x, 0, 9], node: <B p={[0, 0, 0]} s={[0.45, 1.4, 0.45]} m={M.accent} />, vertical: true });
    // shrubs along the front
    for (const x of [-4.4, -3.2, -2, -0.8, 4.6]) {
      out.push({ at: [x, 0.4, 5.6], node: <mesh geometry={GEO.ico} material={M.tree2} scale={[0.55, 0.45, 0.55]} castShadow /> });
    }
    // trees
    for (const [x, z] of [[-9.4, -7.4], [9.4, -7.4], [-9.4, 7.4], [9.4, 7.6], [-9.4, 0]]) {
      out.push({
        at: [x, 0, z],
        node: (
          <group>
            <Cyl p={[0, 0, 0]} r={0.2} h={1.2} m={M.trunk} seg={6} />
            <mesh geometry={GEO.cone6} material={M.tree} position={[0, 2.3, 0]} scale={[1.1, 2.6, 1.1]} castShadow />
          </group>
        ),
      });
    }
    return out;
  }, []);

  useAnim((s) => {
    const n = items.length;
    refs.current.forEach((g, i) => {
      const start = (i / n) * 0.6;
      const k = range(s.landscape, start, start + 0.4);
      if (items[i].vertical) setScale(g, 1, smooth(k));
      else setScale(g, pop(k));
    });
  });

  return (
    <group>
      {items.map((it, i) => (
        <group key={i} position={it.at} ref={(g) => { refs.current[i] = g; }}>
          {it.node}
        </group>
      ))}
    </group>
  );
}

export function Building() {
  return (
    <group>
      <Structure />
      <Scaffold />
      <Crane />
      <Landscape />
    </group>
  );
}
