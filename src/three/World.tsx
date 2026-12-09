/**
 * The static miniature world: ground, the main road, trees and a few
 * neighbouring houses. Nothing here animates.
 */
import { useMemo } from "react";
import { B, Cyl, GEO, InstancedBoxes, M, rng, type BoxItem } from "./kit";

/** Road centre line (z) and width. The camera travels along it to the skyline. */
export const ROAD_Z = 13;
export const ROAD_W = 5;

/** Areas kept free of random trees: [xMin, xMax, zMin, zMax]. */
const KEEP_CLEAR: [number, number, number, number][] = [
  [-13, 13, -11, 11], // the construction plot
  [-200, 200, ROAD_Z - ROAD_W / 2 - 1.5, ROAD_Z + ROAD_W / 2 + 1.5], // main road
  [34, 90, -18, 11], // portfolio skyline
  [76, 88, -60, 11], // portfolio road
];

const HOUSES: [number, number, number, number, number][] = [
  // x, z, width, depth, height
  [-21, -3, 6, 7, 4.5],
  [-20, -16, 7, 6, 7.5],
  [-30, 4, 5, 5, 3.5],
  [17, -15, 6, 6, 4.5],
  [24, -3, 5, 7, 7],
  // south of the road (nearest the camera): kept low and set back so they never block the view
  [-14, 30, 6, 5, 2.5],
  [8, 32, 6, 6, 3],
  [30, 30, 7, 6, 2.5],
  [52, 34, 6, 5, 3],
  [72, 31, 7, 6, 2.5],
  [96, -4, 6, 6, 6],
];

export function World() {
  const { trunks, canopiesCone, canopiesRound, dashes } = useMemo(() => {
    const rand = rng(7);
    const trunks: BoxItem[] = [];
    const canopiesCone: BoxItem[] = [];
    const canopiesRound: BoxItem[] = [];
    let placed = 0;
    let guard = 0;
    while (placed < 80 && guard++ < 2000) {
      const x = -55 + rand() * 160;
      const z = -40 + rand() * 75;
      if (KEEP_CLEAR.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) continue;
      if (HOUSES.some(([hx, hz, w, d]) => Math.abs(x - hx) < w / 2 + 1.5 && Math.abs(z - hz) < d / 2 + 1.5)) continue;
      const h = 0.8 + rand() * 0.6;
      const size = 0.9 + rand() * 0.7;
      trunks.push({ p: [x, 0, z], s: [0.22, h, 0.22] });
      if (rand() > 0.45) canopiesCone.push({ p: [x, h - 0.2, z], s: [size, size * 2.4, size] });
      else canopiesRound.push({ p: [x, h + 0.25, z], s: [size * 0.8, size * 0.95, size * 0.8] }); // ico radius 1 → scale is a radius
      placed++;
    }
    const dashes: BoxItem[] = [];
    for (let x = -60; x < 110; x += 4) dashes.push({ p: [x, 0.04, ROAD_Z], s: [2, 0.02, 0.22] });
    return { trunks, canopiesCone, canopiesRound, dashes };
  }, []);

  return (
    <group>
      {/* Ground — matches the page background so the world feels endless. */}
      <mesh geometry={GEO.box} material={M.ground} position={[20, -0.5, 0]} scale={[600, 1, 600]} receiveShadow />

      {/* Main road with kerbs and lane dashes */}
      <B p={[25, 0, ROAD_Z]} s={[170, 0.04, ROAD_W]} m={M.road} shadow={false} />
      <B p={[25, 0, ROAD_Z - ROAD_W / 2 - 0.3]} s={[170, 0.08, 0.6]} m={M.white} shadow={false} />
      <B p={[25, 0, ROAD_Z + ROAD_W / 2 + 0.3]} s={[170, 0.08, 0.6]} m={M.white} shadow={false} />
      <InstancedBoxes items={dashes} m={M.roadMark} shadow={false} />

      {/* Trees: trunk + cone or round canopy, all instanced */}
      <InstancedBoxes items={trunks} m={M.trunk} geo={GEO.cyl6} />
      <InstancedBoxes items={canopiesCone} m={M.tree} geo={GEO.cone6} />
      <InstancedBoxes items={canopiesRound} m={M.tree2} geo={GEO.ico} />

      {/* Neighbouring houses — quiet off-white blocks that set the scale */}
      {HOUSES.map(([x, z, w, d, h], i) => (
        <group key={i}>
          <B p={[x, 0, z]} s={[w, h, d]} m={M.white} />
          <B p={[x, h, z]} s={[w + 0.2, 0.35, d + 0.2]} m={M.slab} />
          <Cyl p={[x + w / 4, h + 0.35, z - d / 4]} r={0.45} h={0.8} m={M.concrete} />
          <B p={[x + w / 2 + 0.01, h * 0.35, z]} s={[0.05, h * 0.25, d * 0.5]} m={M.glass} shadow={false} />
        </group>
      ))}
    </group>
  );
}
