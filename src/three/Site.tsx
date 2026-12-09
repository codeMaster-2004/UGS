/**
 * Stages 1–2: the empty plot, survey kit, site board, excavation, rebar,
 * mixer truck and the foundation pour. Every animated value comes from the
 * scroll-driven SceneState (see src/story/timeline.ts).
 */
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { B, Cyl, GEO, InstancedBoxes, M, lerp, pop, range, setScale, smooth, useAnim, type BoxItem } from "./kit";
import { ROAD_Z } from "./World";

/** Building footprint half-sizes (the building is 10 × 8, centred on the origin). */
export const FOOT = { hx: 5, hz: 4 };
/** Column grid of the building. */
export const COLS_X = [-5, 0, 5];
export const COLS_Z = [-4, 0, 4];
/** Top of the foundation slab = ground floor level. */
export const PLINTH = 0.5;

type V3 = [number, number, number];

// ── People ──────────────────────────────────────────────────────────────────
export function Worker({ p, ry = 0 }: { p: V3; ry?: number }) {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Cyl p={[0, 0, 0]} r={0.22} h={0.85} m={M.worker} seg={6} />
      <mesh geometry={GEO.sphere} material={M.skin} position={[0, 1.04, 0]} scale={0.17} castShadow />
      <mesh geometry={GEO.hemi} material={M.accent} position={[0, 1.1, 0]} scale={[0.21, 0.16, 0.21]} castShadow />
    </group>
  );
}

// ── Stage 1: site board with blocky "UGS" letters built from boxes ──────────
const LETTERS: Record<string, string[]> = {
  U: ["101", "101", "101", "101", "111"],
  G: ["111", "100", "101", "101", "111"],
  S: ["111", "100", "111", "001", "111"],
};

function SiteBoard({ p, ry }: { p: V3; ry: number }) {
  const pixels = useMemo(() => {
    const out: BoxItem[] = [];
    const px = 0.2;
    const word = "UGS";
    const letterW = 3 * px;
    const gap = 0.25;
    const startX = -(word.length * letterW + (word.length - 1) * gap) / 2;
    [...word].forEach((ch, li) => {
      LETTERS[ch].forEach((row, r) => {
        [...row].forEach((on, c) => {
          if (on !== "1") return;
          out.push({ p: [startX + li * (letterW + gap) + c * px + px / 2, 2.9 - r * px - px / 2 - 0.1, 0.09], s: [px, px, 0.06] });
        });
      });
    });
    return out;
  }, []);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B p={[-1.3, 0, -0.1]} s={[0.16, 2.6, 0.16]} m={M.ink} />
      <B p={[1.3, 0, -0.1]} s={[0.16, 2.6, 0.16]} m={M.ink} />
      <B p={[0, 1.55, 0]} s={[3.3, 1.65, 0.12]} m={M.accent} />
      <InstancedBoxes items={pixels} m={M.white} shadow={false} />
      <B p={[0, 1.72, 0.07]} s={[2.4, 0.06, 0.02]} m={M.white} shadow={false} />
    </group>
  );
}

// ── Stage 1: surveyor's tripod ──────────────────────────────────────────────
function Tripod() {
  const legs = [0, 1, 2].map((i) => (i * Math.PI * 2) / 3 + 0.3);
  const tilt = Math.atan2(0.55, 1.5);
  return (
    <group>
      {legs.map((a, i) => (
        <group key={i} rotation={[0, a, 0]}>
          <mesh geometry={GEO.box} material={M.ink} position={[0.275, 0.75, 0]} rotation={[0, 0, tilt]} scale={[0.06, 1.6, 0.06]} castShadow />
        </group>
      ))}
      <B p={[0, 1.48, 0]} s={[0.34, 0.26, 0.42]} m={M.accent} />
      <mesh geometry={GEO.cyl8} material={M.ink} position={[0, 1.62, 0.3]} rotation={[Math.PI / 2, 0, 0]} scale={[0.08, 0.25, 0.08]} />
    </group>
  );
}

function Survey() {
  const pegRefs = useRef<(THREE.Group | null)[]>([]);
  const lineRefs = useRef<(THREE.Group | null)[]>([]);
  const kit = useRef<THREE.Group>(null);

  const pegs: [number, number][] = [
    [-FOOT.hx, -FOOT.hz], [0, -FOOT.hz], [FOOT.hx, -FOOT.hz], [FOOT.hx, 0],
    [FOOT.hx, FOOT.hz], [0, FOOT.hz], [-FOOT.hx, FOOT.hz], [-FOOT.hx, 0],
  ];
  // Perimeter string lines: [centre x, centre z, length, alongX]
  const lines: [number, number, number, boolean][] = [
    [0, -FOOT.hz, FOOT.hx * 2, true], [FOOT.hx, 0, FOOT.hz * 2, false],
    [0, FOOT.hz, FOOT.hx * 2, true], [-FOOT.hx, 0, FOOT.hz * 2, false],
  ];

  useAnim((s) => {
    // Pegs pop in one after another, then the string lines stretch between them.
    // They are buried by the foundation pour.
    const gone = 1 - range(s.pour, 0, 0.3);
    pegRefs.current.forEach((g, i) => setScale(g, pop(range(s.pegs, i * 0.06, i * 0.06 + 0.35)) * gone));
    lineRefs.current.forEach((g, i) => {
      const k = smooth(range(s.pegs, 0.45 + i * 0.1, 0.75 + i * 0.1)) * gone;
      if (g) {
        g.visible = k > 0.001;
        g.scale.set(i % 2 === 0 ? Math.max(k, 1e-4) : 1, 1, i % 2 === 1 ? Math.max(k, 1e-4) : 1);
      }
    });
    setScale(kit.current, pop(s.survey));
  });

  return (
    <group>
      {pegs.map(([x, z], i) => (
        <group key={i} ref={(g) => { pegRefs.current[i] = g; }} position={[x, 0, z]}>
          <B p={[0, 0, 0]} s={[0.12, 0.7, 0.12]} m={M.wood} />
          <B p={[0, 0.7, 0]} s={[0.18, 0.14, 0.18]} m={M.accent} />
        </group>
      ))}
      {lines.map(([x, z, len, alongX], i) => (
        <group key={i} ref={(g) => { lineRefs.current[i] = g; }} position={[x, 0.5, z]}>
          <mesh geometry={GEO.box} material={M.white} scale={alongX ? [len, 0.03, 0.03] : [0.03, 0.03, len]} />
        </group>
      ))}
      {/* Tripod + surveyor leave when excavation starts */}
      <group ref={kit} position={[-7.2, 0, 6.6]}>
        <Tripod />
        <Worker p={[0.2, 0, -0.9]} ry={0.4} />
      </group>
    </group>
  );
}

// ── Stage 2: excavator ──────────────────────────────────────────────────────
function Excavator() {
  const root = useRef<THREE.Group>(null);
  const upper = useRef<THREE.Group>(null);
  const boom = useRef<THREE.Group>(null);
  const stick = useRef<THREE.Group>(null);

  useAnim((s, t) => {
    const e = s.excavator;
    const g = root.current!;
    g.visible = e > 0.01 && e < 1.97;
    // Drive in from the east along the plot edge, then away again.
    g.position.x = e <= 1 ? lerp(34, 9, e) : lerp(9, 40, e - 1);
    // Digging cycle: swing between trench and spoil heap, arm dips each cycle.
    const digging = s.dig > 0.001 && s.dig < 0.999;
    const phase = s.dig * 6 * Math.PI * 2 + (digging ? t * 0.6 : 0);
    const amt = digging ? 1 : 0;
    upper.current!.rotation.y = Math.sin(phase) * 0.55 * amt;
    boom.current!.rotation.z = -0.55 + Math.sin(phase * 2) * 0.22 * amt;
    stick.current!.rotation.z = 1.25 + Math.cos(phase * 2) * 0.3 * amt;
  });

  return (
    <group ref={root} position={[34, 0, 1.5]}>
      {/* tracks */}
      <B p={[0, 0, -0.78]} s={[3.0, 0.55, 0.6]} m={M.ink} />
      <B p={[0, 0, 0.78]} s={[3.0, 0.55, 0.6]} m={M.ink} />
      <B p={[0, 0.4, 0]} s={[1.4, 0.35, 1.0]} m={M.ink} />
      <group ref={upper} position={[0, 0.75, 0]}>
        <B p={[0.1, 0, 0]} s={[2.4, 0.75, 1.9]} m={M.accent} />
        <B p={[1.05, 0, 0]} s={[0.5, 0.95, 1.8]} m={M.ink} />
        <B p={[-0.55, 0.75, -0.45]} s={[1.0, 1.1, 0.9]} m={M.accent} />
        <B p={[-1.06, 0.95, -0.45]} s={[0.04, 0.7, 0.75]} m={M.glass} shadow={false} />
        <group ref={boom} position={[-1.0, 0.75, 0.35]}>
          <mesh geometry={GEO.box} material={M.accent} position={[-1.5, 0, 0]} scale={[3, 0.38, 0.36]} castShadow />
          <group ref={stick} position={[-3, 0, 0]}>
            <mesh geometry={GEO.box} material={M.accent} position={[-1.05, 0, 0]} scale={[2.1, 0.3, 0.3]} castShadow />
            <mesh geometry={GEO.box} material={M.ink} position={[-2.2, -0.1, 0]} scale={[0.55, 0.6, 0.7]} castShadow />
          </group>
        </group>
      </group>
    </group>
  );
}

// ── Stage 2: concrete mixer truck ──────────────────────────────────────────
function MixerTruck() {
  const root = useRef<THREE.Group>(null);
  const drum = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Mesh | null)[]>([]);

  useAnim((s, t) => {
    const k = s.truck;
    const g = root.current!;
    g.visible = k > 0.01 && k < 1.98;
    g.position.x = k <= 1 ? lerp(-50, -2.5, k) : lerp(-2.5, 125, k - 1);
    // Drum always turns; wheels roll with distance travelled.
    drum.current!.rotation.x = t * 2.2 + k * 20;
    wheels.current.forEach((w) => w && (w.rotation.y = -g.position.x / 0.45));
  });

  const axles = [-2.3, -1.3, 2.0];
  return (
    <group ref={root} position={[-50, 0, ROAD_Z - 1.2]}>
      <B p={[0, 0.45, 0]} s={[6.4, 0.35, 1.7]} m={M.ink} />
      {axles.flatMap((x, ai) =>
        [-0.86, 0.86].map((z, zi) => (
          <group key={`${x}${z}`} position={[x, 0.45, z]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh
              ref={(m) => { wheels.current[ai * 2 + zi] = m; }}
              geometry={GEO.cyl8}
              material={M.ink}
              scale={[0.45, 0.34, 0.45]}
              castShadow
            />
          </group>
        )),
      )}
      {/* cab */}
      <B p={[2.35, 0.75, 0]} s={[1.5, 1.45, 1.9]} m={M.accent} />
      <B p={[3.11, 1.45, 0]} s={[0.04, 0.6, 1.6]} m={M.glass} shadow={false} />
      {/* drum, tilted up at the back, spinning on its axis */}
      <group position={[-0.7, 2.05, 0]} rotation={[0, 0, -0.16]}>
        <group ref={drum}>
          <mesh geometry={GEO.cyl8} material={M.accent} rotation={[0, 0, Math.PI / 2]} scale={[1.0, 3.4, 1.0]} castShadow />
          <mesh geometry={GEO.cyl8} material={M.white} position={[0.8, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.02, 0.18, 1.02]} />
          <mesh geometry={GEO.cyl8} material={M.white} position={[-0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.02, 0.18, 1.02]} />
        </group>
        <mesh geometry={GEO.cone6} material={M.accent} position={[-2.1, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.75, 0.9, 0.75]} castShadow />
      </group>
      <B p={[-3.1, 0.8, 0]} s={[0.25, 0.9, 0.5]} m={M.ink} />
    </group>
  );
}

// ── Stage 2: trenches, spoil heaps, rebar, foundation slab ──────────────────
function Foundation() {
  const trenchRefs = useRef<(THREE.Group | null)[]>([]);
  const pileRefs = useRef<(THREE.Mesh | null)[]>([]);
  const slab = useRef<THREE.Group>(null);
  const crew = useRef<THREE.Group>(null);
  const rebarCount = useRef(0);

  // Trenches along every column line — perimeter first.
  const trenches: { p: V3; alongX: boolean; len: number }[] = [
    { p: [0, 0.04, FOOT.hz], alongX: true, len: FOOT.hx * 2 + 0.9 },
    { p: [FOOT.hx, 0.04, 0], alongX: false, len: FOOT.hz * 2 + 0.9 },
    { p: [0, 0.04, -FOOT.hz], alongX: true, len: FOOT.hx * 2 + 0.9 },
    { p: [-FOOT.hx, 0.04, 0], alongX: false, len: FOOT.hz * 2 + 0.9 },
    { p: [0, 0.04, 0], alongX: true, len: FOOT.hx * 2 },
    { p: [0, 0.04, 0], alongX: false, len: FOOT.hz * 2 },
  ];

  const piles: { p: V3; r: number }[] = [
    { p: [9.2, 0, -3.2], r: 1.4 },
    { p: [8.0, 0, -6.4], r: 1.1 },
    { p: [-8.6, 0, -6.8], r: 1.2 },
  ];

  // Rebar mat (bars both ways) followed by column starter bars.
  const rebar = useMemo(() => {
    const out: BoxItem[] = [];
    for (let z = -FOOT.hz; z <= FOOT.hz; z += 1) out.push({ p: [0, 0.12, z], s: [FOOT.hx * 2 + 0.6, 0.07, 0.07] });
    for (let x = -FOOT.hx; x <= FOOT.hx; x += 1) out.push({ p: [x, 0.16, 0], s: [0.07, 0.07, FOOT.hz * 2 + 0.6] });
    for (const cx of COLS_X)
      for (const cz of COLS_Z)
        for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [0.18, 0.18], [-0.18, 0.18]])
          out.push({ p: [cx + dx, 0.1, cz + dz], s: [0.06, 1.7, 0.06] });
    return out;
  }, []);

  useAnim((s) => {
    trenchRefs.current.forEach((g, i) => {
      const k = smooth(range(s.dig, i * 0.12, i * 0.12 + 0.35)) * (1 - range(s.pour, 0.2, 0.5));
      if (!g) return;
      g.visible = k > 0.001;
      const sc = Math.max(k, 1e-4);
      g.scale.set(trenches[i].alongX ? sc : 1, 1, trenches[i].alongX ? 1 : sc);
    });
    pileRefs.current.forEach((m, i) => {
      const k = smooth(range(s.dig, 0.1 + i * 0.2, 0.6 + i * 0.2)) * (1 - range(s.landscape, 0, 0.5));
      if (!m) return;
      m.visible = k > 0.001;
      const r = piles[i].r * Math.max(k, 1e-4);
      m.scale.set(r, r * 0.55, r);
    });
    rebarCount.current = s.rebar * rebar.length;
    // Foundation slab pours from the road side towards the back.
    const g = slab.current!;
    g.visible = s.pour > 0.001;
    g.scale.z = Math.max(s.pour, 1e-4);
    // Site crew is around from the dig until the landscaping is done.
    crew.current!.visible = s.dig > 0.02 && s.landscape < 0.8;
  });

  return (
    <group>
      {trenches.map((tr, i) => (
        <group key={i} ref={(g) => { trenchRefs.current[i] = g; }} position={tr.p}>
          <mesh geometry={GEO.box} material={M.trench} position={[0, 0.02, 0]} scale={tr.alongX ? [tr.len, 0.04, 0.9] : [0.9, 0.04, tr.len]} receiveShadow />
        </group>
      ))}
      {piles.map((pl, i) => (
        <mesh key={i} ref={(m) => { pileRefs.current[i] = m; }} geometry={GEO.ico} material={M.dirt} position={pl.p} castShadow receiveShadow />
      ))}
      <InstancedBoxes items={rebar} m={M.steel} count={() => rebarCount.current} />
      <group ref={slab} position={[0, 0, FOOT.hz + 0.6]}>
        <mesh
          geometry={GEO.box}
          material={M.concrete}
          position={[0, PLINTH / 2, -(FOOT.hz + 0.6)]}
          scale={[FOOT.hx * 2 + 1.2, PLINTH, FOOT.hz * 2 + 1.2]}
          castShadow
          receiveShadow
        />
      </group>
      <group ref={crew}>
        <Worker p={[-2.5, 0.04, 6.4]} ry={2.6} />
        <Worker p={[3.2, 0.04, 6.0]} ry={-0.8} />
        <Worker p={[-7.4, 0.04, -1.5]} ry={1.4} />
      </group>
    </group>
  );
}

export function Site() {
  return (
    <group>
      {/* the plot of bare earth */}
      <B p={[0, 0, 0]} s={[22, 0.04, 18]} m={M.soil} shadow={false} />
      <SiteBoard p={[-8.4, 0, 9.4]} ry={0.55} />
      <Survey />
      <Foundation />
      <Excavator />
      <MixerTruck />
    </group>
  );
}
