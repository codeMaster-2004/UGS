/**
 * ═════════════════════════════════════════════════════════════════════════════
 *  SCROLL TIMELINE + CAMERA PATH  —  the file to edit when tweaking the story.
 * ═════════════════════════════════════════════════════════════════════════════
 *
 *  How it works
 *  ────────────
 *  • The story section is (TOTAL + 1) screens tall. Its sticky viewport holds
 *    the 3D scene. ScrollTrigger maps the scroll range of that section onto a
 *    paused GSAP timeline that is exactly TOTAL seconds long, so
 *
 *          1 "timeline second"  ==  1 screen-height of scrolling.
 *
 *  • Position 0 is the hero. Position k (1…5) is where stage k is "settled":
 *    scrolling to the stage-k anchor lands exactly there, and the stage-k text
 *    panel is shown while the position is within ±0.5 of k.
 *
 *  • The timeline never touches three.js. It tweens plain numbers on a
 *    `SceneState` object. The 3D components read those numbers every frame
 *    (see src/three/*). So to change WHEN something happens, edit the times
 *    below; to change HOW it looks, edit the component.
 *
 *  This module imports neither three nor gsap so it stays in the small main
 *  bundle; gsap is passed in after being lazy-loaded.
 */

/** Total timeline length in screens: hero (0) → stage 5 (5), plus a 0.5 hold at the end. */
export const TOTAL = 5.5;

export const STAGE_COUNT = 5;

/**
 * Phone image sequence (see Sequence in Story.tsx): one pre-rendered portrait
 * frame every SEQ_STEP timeline seconds, so frame i shows position i·SEQ_STEP
 * and frame k/SEQ_STEP is exactly stage k. Re-run `npm run stills` after
 * changing this, the scene or the timeline.
 */
export const SEQ_STEP = 0.1;
export const SEQ_FRAMES = Math.round(TOTAL / SEQ_STEP) + 1;
export const seqFrameFile = (i: number) => `stills/seq/f-${String(i).padStart(3, "0")}.webp`;

/** Which stage panel (0-based) is active at a timeline position; -1 = hero. */
export function stageAt(p: number): number {
  if (p < 0.5) return -1;
  return Math.min(STAGE_COUNT - 1, Math.floor(p + 0.5) - 1);
}

// ─────────────────────────────────────────────────────────────────────────────
//  CAMERA PATH
// ─────────────────────────────────────────────────────────────────────────────
//  One keyframe per story position. The camera glides from the previous
//  keyframe to this one during the `move` screens that end at `at`, then holds.
//
//  x, y, z  — world point the camera looks at (the building plot is centred on
//             the origin; the road runs along x at z≈13; the finished
//             "portfolio" skyline sits around x = 38…86).
//  zoom     — 1 ≈ 30 world units visible vertically (landscape screens) or
//             26 units across (portrait screens). Smaller = further out.
//  az, el   — orbit angles in degrees. az = rotation around the vertical axis
//             (45 = classic isometric), el = how far the camera looks down.
//  sx       — landscape screens only: shifts the subject to the right by this
//             fraction of the screen width, leaving room for the text panel.
//  py       — portrait screens only: shifts the subject up (+) or down (−) by
//             this fraction of the screen height (hero text sits at the top,
//             stage panels sit at the bottom).
// ─────────────────────────────────────────────────────────────────────────────
export interface CamKey {
  x: number;
  y: number;
  z: number;
  zoom: number;
  az: number;
  el: number;
  sx: number;
  py: number;
}

export const CAMERA_PATH: { at: number; move: number; cam: CamKey }[] = [
  // Hero — the whole empty plot, wide, with the site board.
  { at: 0, move: 0, cam: { x: 0, y: 2, z: 1, zoom: 0.78, az: 45, el: 32, sx: 0.2, py: -0.16 } },
  // 1 Survey — close on the tripod, pegs and site board corner.
  { at: 1, move: 0.85, cam: { x: -3.5, y: 1.2, z: 4.5, zoom: 1.3, az: 38, el: 30, sx: 0.2, py: 0.12 } },
  // 2 Excavation & foundation — over the trenches, excavator and mixer truck.
  { at: 2, move: 0.75, cam: { x: 1, y: 0.5, z: 3, zoom: 1.0, az: 50, el: 36, sx: 0.2, py: 0.12 } },
  // 3 Structure — pull back and up so the crane and rising floors fit.
  { at: 3, move: 0.75, cam: { x: -2, y: 8.5, z: -1, zoom: 0.7, az: 40, el: 28, sx: 0.2, py: 0.1 } },
  // 4 Finishing — swing round a little to show the finished facade + garden.
  { at: 4, move: 0.65, cam: { x: 0.5, y: 5, z: 2, zoom: 0.88, az: 26, el: 28, sx: 0.2, py: 0.1 } },
  // 5 Portfolio — travel along the road to the finished skyline.
  { at: 5, move: 0.65, cam: { x: 57, y: 6, z: -2, zoom: 0.6, az: 40, el: 32, sx: 0.17, py: 0.1 } },
];

// ─────────────────────────────────────────────────────────────────────────────
//  SCENE STATE — every animatable number. All 0→1 unless noted.
// ─────────────────────────────────────────────────────────────────────────────
export function createSceneState() {
  return {
    cam: { ...CAMERA_PATH[0].cam },
    // Stage 1
    pegs: 0, //           pegs + string lines appear
    survey: 1, //         tripod + surveyor present (fades out at stage 2)
    // Stage 2
    excavator: 0, //      0 = off-site, 1 = at the trenches, 2 = driven away
    dig: 0, //            trench length / dirt piles / arm motion
    rebar: 0, //          steel grid laid bar by bar
    truck: 0, //          0 = off-screen, 1 = parked at site, 2 = driven away
    pour: 0, //           concrete foundation slab pour
    // Stage 3
    crane: 0, //          tower crane erected
    floors: 0, //         0 → FLOORS (see src/three/Building.tsx), fractional = mid-floor
    craneYaw: 0, //       radians, jib swing driven by scroll
    // Stage 4
    walls: 0, //          infill walls
    windows: 0, //        glazing
    scaffoldDown: 0, //   scaffolding dismantled top-down
    paint: 0, //          walls go from block-grey to painted white
    landscape: 0, //      lawn, shrubs, trees, compound wall
    craneOut: 0, //       crane dismantled
    // Stage 5
    portfolio: 0, //      finished buildings rise (staggered)
    labels: 0, //         project-type labels fade in
  };
}
export type SceneState = ReturnType<typeof createSceneState>;

// ─────────────────────────────────────────────────────────────────────────────
//  TIMELINE — [property, from-value is whatever it currently is, to, start, duration]
//  Times are in screens (see top). Overlaps are fine and make it feel fluid.
// ─────────────────────────────────────────────────────────────────────────────
type NumericKey = Exclude<keyof SceneState, "cam">;
type Cue = [prop: NumericKey, to: number, start: number, duration: number, ease?: string];

export const CUES: Cue[] = [
  // ── Stage 1 · Survey ──────────────────────────────────────────────
  ["pegs", 1, 0.25, 0.6],

  // ── Stage 2 · Excavation & foundation ─────────────────────────────
  ["survey", 0, 1.2, 0.3],
  ["excavator", 1, 1.15, 0.35],
  ["dig", 1, 1.35, 0.5, "none"],
  ["truck", 1, 1.45, 0.45],
  ["rebar", 1, 1.6, 0.35, "none"],
  ["pour", 1, 1.9, 0.45, "none"],

  // ── Stage 3 · Structure ───────────────────────────────────────────
  ["excavator", 2, 2.3, 0.4, "power1.in"],
  ["truck", 2, 2.35, 0.45, "power1.in"],
  ["crane", 1, 2.25, 0.35],
  ["floors", 4, 2.55, 0.95, "none"],
  ["craneYaw", Math.PI * 1.1, 2.5, 1.0, "sine.inOut"],

  // ── Stage 4 · Finishing ───────────────────────────────────────────
  ["walls", 1, 3.35, 0.35, "none"],
  ["windows", 1, 3.55, 0.3, "none"],
  ["scaffoldDown", 1, 3.6, 0.35, "none"],
  ["paint", 1, 3.7, 0.3],
  ["landscape", 1, 3.75, 0.4],
  ["craneOut", 1, 3.7, 0.25],

  // ── Stage 5 · Portfolio ───────────────────────────────────────────
  ["portfolio", 1, 4.45, 0.55, "none"],
  ["labels", 1, 4.7, 0.25],
];

/** Minimal slice of the gsap API we use, so this file needs no gsap import. */
interface GsapLike {
  timeline(vars?: object): {
    to(target: object, vars: object, position?: number): unknown;
    set(target: object, vars: object, position?: number): unknown;
    duration(): number;
    seek(time: number): unknown;
    kill(): unknown;
  };
}

/**
 * Builds the paused master timeline. ScrollTrigger scrubs it (see Story.tsx).
 * Also used by the stills renderer, which seeks it to each stage.
 */
export function buildTimeline<G extends GsapLike>(gsap: G, state: SceneState): ReturnType<G["timeline"]> {
  const tl = (gsap as GsapLike).timeline({ paused: true, defaults: { ease: "power2.inOut" } });

  // Camera: glide into each keyframe over its `move` window.
  for (let i = 1; i < CAMERA_PATH.length; i++) {
    const { at, move, cam } = CAMERA_PATH[i];
    tl.to(state.cam, { ...cam, duration: move, ease: "power2.inOut" }, at - move);
  }

  for (const [prop, to, start, duration, ease] of CUES) {
    tl.to(state, { [prop]: to, duration, ...(ease ? { ease } : {}) }, start);
  }

  // Pad the timeline so its length is exactly TOTAL (keeps 1 second == 1 screen).
  tl.set({}, {}, TOTAL);
  return tl as ReturnType<G["timeline"]>;
}
