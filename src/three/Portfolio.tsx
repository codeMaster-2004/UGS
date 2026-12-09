/**
 * Stage 5: a small skyline of finished work along the road — villa, apartment
 * block, commercial building and a stretch of new road — each labelled with
 * its project type.
 */
import { useMemo, useRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { B, Cyl, GEO, InstancedBoxes, M, Roof, range, setScale, smooth, useAnim, type BoxItem } from "./kit";
import { ROAD_W, ROAD_Z } from "./World";

type V3 = [number, number, number];

/** Where each portfolio piece stands (base-centre). Camera keyframe 5 frames these. */
export const PORTFOLIO = {
  villa: [41, 0, 3] as V3,
  apartment: [53, 0, 1] as V3,
  commercial: [66, 0, 0.5] as V3,
  roadX: 80,
};

// ── Villa ───────────────────────────────────────────────────────────────────
function Villa() {
  return (
    <group>
      <B p={[0, 0, 0]} s={[9, 0.3, 8]} m={M.slab} />
      <B p={[0, 0.3, 0]} s={[8, 3, 7]} m={M.white} />
      <B p={[-0.8, 3.3, -0.3]} s={[6, 2.8, 6]} m={M.white} />
      <Roof p={[-0.8, 6.1, -0.3]} len={6.8} width={6.8} rise={2} m={M.steel} />
      {/* ground-floor glazing + door */}
      <B p={[-2, 0.9, 3.53]} s={[2.6, 1.6, 0.06]} m={M.glass} shadow={false} />
      <B p={[2.2, 0.3, 3.53]} s={[1.2, 2.2, 0.06]} m={M.accent} shadow={false} />
      <B p={[4.03, 1, 0]} s={[0.06, 1.4, 3]} m={M.glass} shadow={false} />
      {/* upper floor windows + balcony */}
      <B p={[-0.8, 4.0, 2.73]} s={[3, 1.4, 0.06]} m={M.glass} shadow={false} />
      <B p={[2.23, 4.0, -0.3]} s={[0.06, 1.4, 2.4]} m={M.glass} shadow={false} />
      <B p={[2.9, 3.3, -0.3]} s={[1.4, 0.15, 4]} m={M.slab} />
      <B p={[3.55, 3.45, -0.3]} s={[0.08, 0.8, 4]} m={M.ink} shadow={false} />
      {/* garden */}
      <B p={[0, 0.02, 5.1]} s={[9, 0.06, 2.2]} m={M.lawn} shadow={false} />
      <group position={[-3.6, 0, 5.2]}>
        <Cyl p={[0, 0, 0]} r={0.18} h={1.1} m={M.trunk} seg={6} />
        <mesh geometry={GEO.ico} material={M.tree2} position={[0, 1.7, 0]} scale={[1, 1.1, 1]} castShadow />
      </group>
    </group>
  );
}

// ── Apartment block ─────────────────────────────────────────────────────────
const APT_FLOORS = 7;
function Apartment() {
  const { glass, balconies, rails } = useMemo(() => {
    const glass: BoxItem[] = [];
    const balconies: BoxItem[] = [];
    const rails: BoxItem[] = [];
    for (let i = 0; i < APT_FLOORS; i++) {
      const y = 0.3 + i * 3 + 0.8;
      for (const x of [-2.6, 0, 2.6]) glass.push({ p: [x, y, 4.03], s: [1.6, 1.4, 0.06] });
      for (const z of [-2.6, 0, 2.6]) glass.push({ p: [4.03, y, z], s: [0.06, 1.4, 1.6] });
      if (i > 0) {
        for (const x of [-2.4, 2.4]) {
          balconies.push({ p: [x, 0.3 + i * 3, 4.6], s: [2.6, 0.15, 1.2] });
          rails.push({ p: [x, 0.45 + i * 3, 5.18], s: [2.6, 0.8, 0.06] });
        }
      }
    }
    return { glass, balconies, rails };
  }, []);
  const h = APT_FLOORS * 3;
  return (
    <group>
      <B p={[0, 0, 0]} s={[9, 0.3, 9]} m={M.slab} />
      <B p={[0, 0.3, 0]} s={[8, h, 8]} m={M.white} />
      {Array.from({ length: APT_FLOORS }, (_, i) => (
        <B key={i} p={[0, 0.3 + (i + 1) * 3 - 0.25, 0]} s={[8.3, 0.25, 8.3]} m={M.slab} />
      ))}
      <InstancedBoxes items={glass} m={M.glass} shadow={false} />
      <InstancedBoxes items={balconies} m={M.slab} />
      <InstancedBoxes items={rails} m={M.glass} shadow={false} />
      {/* roof: parapet band in brand colour, water tanks */}
      <B p={[0, h + 0.3, 0]} s={[8.3, 0.5, 8.3]} m={M.white} />
      <B p={[0, h + 0.5, 4.17]} s={[8.34, 0.2, 0.06]} m={M.accent} shadow={false} />
      <B p={[4.17, h + 0.5, 0]} s={[0.06, 0.2, 8.34]} m={M.accent} shadow={false} />
      <Cyl p={[-2, h + 0.8, -2]} r={0.7} h={1.3} m={M.concrete} />
      <Cyl p={[0, h + 0.8, -2]} r={0.7} h={1.3} m={M.concrete} />
      <B p={[2, h + 0.8, -1.5]} s={[2.4, 2, 2.4]} m={M.white} />
    </group>
  );
}

// ── Commercial building ─────────────────────────────────────────────────────
const COM_FLOORS = 5;
const COM_FH = 3.6;
function Commercial() {
  const fins = useMemo(() => {
    const out: BoxItem[] = [];
    for (let x = -4.5; x <= 4.5; x += 1.5) out.push({ p: [x, 0.3, 4.6], s: [0.18, COM_FLOORS * COM_FH, 0.45] });
    for (let z = -3.75; z <= 3.75; z += 1.5) out.push({ p: [5.1, 0.3, z], s: [0.45, COM_FLOORS * COM_FH, 0.18] });
    return out;
  }, []);
  const h = COM_FLOORS * COM_FH;
  return (
    <group>
      <B p={[0, 0, 0]} s={[11.5, 0.3, 10.5]} m={M.slab} />
      <B p={[0, 0.3, 0]} s={[10, h, 9]} m={M.glass} />
      {Array.from({ length: COM_FLOORS }, (_, i) => (
        <B key={i} p={[0, 0.3 + (i + 1) * COM_FH - 0.7, 0]} s={[10.15, 0.7, 9.15]} m={M.white} />
      ))}
      <InstancedBoxes items={fins} m={M.white} />
      {/* entrance canopy + rooftop sign band */}
      <B p={[0, 3.2, 5.3]} s={[4.5, 0.2, 1.8]} m={M.accent} />
      <B p={[0, h + 0.3, 0]} s={[10.2, 0.4, 9.2]} m={M.white} />
      <B p={[1.5, h + 0.7, -1]} s={[4, 1.6, 3.5]} m={M.concrete} />
      <B p={[-2.6, h + 0.7, 2.2]} s={[4.2, 1.2, 0.2]} m={M.accent} />
    </group>
  );
}

// ── Road project with roller and cones ─────────────────────────────────────
const ROAD_LEN = 46;
function RoadProject() {
  const dashes = useMemo(() => {
    const out: BoxItem[] = [];
    for (let z = -2; z > -ROAD_LEN; z -= 4) out.push({ p: [0, 0.04, z], s: [0.22, 0.02, 2] });
    return out;
  }, []);
  return (
    <group>
      <B p={[0, 0, -ROAD_LEN / 2]} s={[ROAD_W, 0.04, ROAD_LEN]} m={M.road} shadow={false} />
      <B p={[-ROAD_W / 2 - 0.3, 0, -ROAD_LEN / 2]} s={[0.6, 0.08, ROAD_LEN]} m={M.white} shadow={false} />
      <B p={[ROAD_W / 2 + 0.3, 0, -ROAD_LEN / 2]} s={[0.6, 0.08, ROAD_LEN]} m={M.white} shadow={false} />
      <InstancedBoxes items={dashes} m={M.roadMark} shadow={false} />
      {/* road roller */}
      <group position={[-1.1, 0, -9]}>
        <mesh geometry={GEO.cyl12} material={M.steel} position={[0, 0.65, -1.3]} rotation={[0, 0, Math.PI / 2]} scale={[0.65, 1.8, 0.65]} castShadow />
        <mesh geometry={GEO.cyl12} material={M.steel} position={[0, 0.65, 1.3]} rotation={[0, 0, Math.PI / 2]} scale={[0.65, 1.8, 0.65]} castShadow />
        <B p={[0, 0.7, 0]} s={[1.6, 0.9, 2.2]} m={M.accent} />
        <B p={[0, 1.6, 0.3]} s={[1.3, 0.1, 1.3]} m={M.accent} />
        {[[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.85], [0.55, 0.85]].map(([x, z], i) => (
          <B key={i} p={[x, 1.6, z]} s={[0.07, 1.0, 0.07]} m={M.ink} />
        ))}
        <B p={[0, 2.6, 0.3]} s={[1.5, 0.12, 1.5]} m={M.accent} />
      </group>
      {/* cones */}
      {[-3, -5, -7].map((z) => (
        <mesh key={z} geometry={GEO.cone6} material={M.accent} position={[1.6, 0.3, z]} scale={[0.22, 0.6, 0.22]} castShadow />
      ))}
    </group>
  );
}

/** World points the project-type labels hang from: villa, apartment, commercial, road. */
const LABEL_ANCHORS: V3[] = [
  [PORTFOLIO.villa[0], 10, PORTFOLIO.villa[2]],
  [PORTFOLIO.apartment[0], 24.5, PORTFOLIO.apartment[2]],
  [PORTFOLIO.commercial[0], 21.5, PORTFOLIO.commercial[2]],
  [PORTFOLIO.roadX, 4.5, ROAD_Z - 14],
];

/**
 * @param labelEls DOM label elements rendered over the canvas (see Scene.tsx);
 *                 this component positions them every frame.
 */
export function Portfolio({ labelEls }: { labelEls: RefObject<(HTMLDivElement | null)[]> }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const road = useRef<THREE.Group>(null);
  const camera = useThree((st) => st.camera);
  const size = useThree((st) => st.size);
  const v = useMemo(() => new THREE.Vector3(), []);

  const pieces: { at: V3; node: ReactNode; labelY: number }[] = [
    { at: PORTFOLIO.villa, node: <Villa />, labelY: 10 },
    { at: PORTFOLIO.apartment, node: <Apartment />, labelY: 24.5 },
    { at: PORTFOLIO.commercial, node: <Commercial />, labelY: 21.5 },
  ];

  useAnim((s) => {
    // Staggered rise: villa first, then apartment, commercial, road.
    pieces.forEach((_, i) => setScale(refs.current[i], 1, smooth(range(s.portfolio, i * 0.15, i * 0.15 + 0.55))));
    const r = road.current!;
    const k = smooth(range(s.portfolio, 0.4, 1));
    r.visible = k > 0.001;
    r.scale.z = Math.max(k, 1e-4);
    labelEls.current?.forEach((el, i) => {
      if (!el) return;
      const o = range(s.labels, i * 0.15, i * 0.15 + 0.55);
      el.style.opacity = String(o);
      el.style.visibility = o > 0.001 ? "visible" : "hidden";
      if (o <= 0.001) return;
      // Project the 3D anchor to canvas pixels.
      v.set(...LABEL_ANCHORS[i]).project(camera);
      const x = ((v.x + 1) / 2) * size.width;
      const y = ((1 - v.y) / 2) * size.height + (1 - o) * 8;
      el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
  });

  return (
    <group>
      {pieces.map((p, i) => (
        <group key={i} position={p.at} ref={(g) => { refs.current[i] = g; }}>
          {p.node}
        </group>
      ))}
      <group ref={road} position={[PORTFOLIO.roadX, 0, ROAD_Z - ROAD_W / 2 - 0.6]}>
        <RoadProject />
      </group>
    </group>
  );
}
