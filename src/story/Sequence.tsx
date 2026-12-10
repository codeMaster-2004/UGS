/**
 * Phone image sequence.
 *
 * SEQ_FRAMES portrait frames (one every SEQ_STEP timeline seconds, rendered
 * from the real 3D scene by `npm run stills`) drawn to a 2D canvas. The
 * playhead sits between two frames and they are blended by the fraction, so
 * motion is continuous instead of jumping stage to stage, with no three.js.
 *
 * Two things make this fast on real phones:
 *
 *  1. Fetch what is needed next. Frames are downloaded nearest-first around
 *     the current scroll position, favouring the direction of travel (and
 *     the stage / half-stage frames ahead), 4 at a time. The first stage is prefetched once the page is idle; the rest
 *     starts on the visitor's first scroll/touch so first paint never waits.
 *
 *  2. Draw only decoded pixels. iOS Safari drops decoded image data under
 *     memory pressure, and drawImage then re-decodes synchronously, which
 *     stutters mid-scroll. So the frames in a window around the playhead are
 *     decoded ahead of time off the main thread (createImageBitmap) and kept;
 *     frames that fall far outside it are released to cap memory.
 *
 * Until a frame is ready the nearest ready neighbours are shown, so a fast
 * scroll on a slow connection degrades gracefully instead of going blank.
 */
import { useEffect, useRef } from "react";
import { SEQ_FRAMES, SEQ_STEP, seqFrameFile } from "./timeline";

const BASE = import.meta.env.BASE_URL;

/** Fraction of each frame gap shown unblended at either end (0 = linear crossfade). */
const BLEND_FROM = 0.25;
/** Decoded window around the playhead, in frames (direction-aware). */
const AHEAD = 7;
const BEHIND = 3;
/** Extra frames kept beyond the window before a decoded frame is released. */
const SLACK = 4;
/** Parallel downloads. */
const FETCHERS = 4;
/** Frames prefetched before the first interaction (the first stage). */
const PREFETCH = Math.round(1 / SEQ_STEP);

type Frame = ImageBitmap | HTMLImageElement;
const dims = (f: Frame) => (f instanceof HTMLImageElement ? [f.naturalWidth, f.naturalHeight] : [f.width, f.height]);
const release = (f: Frame) => {
  if (f instanceof HTMLImageElement) URL.revokeObjectURL(f.src);
  else f.close();
};

/** Decode off the main thread where supported; fall back to <img>.decode(). */
async function decode(blob: Blob): Promise<Frame> {
  if (typeof createImageBitmap === "function") return createImageBitmap(blob);
  const img = new Image();
  img.src = URL.createObjectURL(blob);
  await img.decode();
  return img;
}

export function Sequence({ seek }: { seek: React.RefObject<((t: number) => void) | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const blobs: (Blob | undefined)[] = new Array(SEQ_FRAMES);
    const failed = new Set<number>();
    const fetching = new Set<number>();
    const ready = new Map<number, Frame>();
    const decoding = new Set<number>();
    let time = 0;
    let dir: 1 | -1 = 1;
    let raf = 0;
    let dead = false;
    let idle = false; // page has loaded and settled: prefetch the first stage
    let unlocked = false; // past the first interaction: fetch everything

    const current = () => Math.min(SEQ_FRAMES - 1, Math.max(0, Math.round(time / SEQ_STEP)));

    // ── Drawing ──────────────────────────────────────────────────────────────
    const contain = (f: Frame, alpha: number) => {
      const [iw, ih] = dims(f);
      const s = Math.min(c.width / iw, c.height / ih);
      const w = iw * s;
      const h = ih * s;
      ctx.globalAlpha = alpha;
      ctx.drawImage(f, (c.width - w) / 2, (c.height - h) / 2, w, h);
    };
    const readyNear = (i: number, step: 1 | -1) => {
      for (let k = i; k >= 0 && k < SEQ_FRAMES; k += step) if (ready.has(k)) return k;
      return -1;
    };
    const draw = () => {
      raf = 0;
      const f = Math.min(SEQ_FRAMES - 1, Math.max(0, time / SEQ_STEP));
      let a = readyNear(Math.floor(f), -1);
      let b = readyNear(Math.ceil(f), 1);
      if (a < 0) a = b;
      if (b < 0) b = a;
      if (a < 0) return;
      ctx.clearRect(0, 0, c.width, c.height);
      contain(ready.get(a)!, 1);
      // Blend only in the middle of the gap between two frames: each frame
      // stays crisp most of the time and the double image during fast camera
      // pans is short, but there is never a hard pop from one frame to the next.
      const raw = b === a ? 0 : (f - a) / (b - a);
      const x = Math.min(1, Math.max(0, (raw - BLEND_FROM) / (1 - 2 * BLEND_FROM)));
      const mix = x * x * (3 - 2 * x);
      if (mix > 0.004) contain(ready.get(b)!, mix);
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    // ── Decoding window ──────────────────────────────────────────────────────
    const inWindow = (i: number, extra: number) => {
      const d = (i - current()) * dir; // >0 ahead, <0 behind
      return d <= AHEAD + extra && d >= -(BEHIND + extra);
    };
    const decodeWindow = () => {
      const cur = current();
      // nearest first, ahead before behind
      for (let k = 0; k <= AHEAD; k++) {
        for (const i of k <= BEHIND ? [cur + k * dir, cur - k * dir] : [cur + k * dir]) {
          if (i < 0 || i >= SEQ_FRAMES || ready.has(i) || decoding.has(i) || !blobs[i]) continue;
          decoding.add(i);
          decode(blobs[i]!)
            .then((f) => {
              decoding.delete(i);
              if (dead) return release(f);
              ready.set(i, f);
              request();
            })
            .catch(() => decoding.delete(i));
        }
      }
      // Frame 0 stays: it is the hero image.
      for (const [i, f] of ready) {
        if (i !== 0 && !inWindow(i, SLACK)) {
          release(f);
          ready.delete(i);
        }
      }
    };

    // ── Fetching ─────────────────────────────────────────────────────────────
    const nextToFetch = () => {
      const cur = current();
      const limit = unlocked ? SEQ_FRAMES : idle ? PREFETCH + 1 : 1;
      let best = -1;
      let bestScore = Infinity;
      for (let i = 0; i < limit; i++) {
        if (blobs[i] || fetching.has(i) || failed.has(i)) continue;
        const d = (i - cur) * dir;
        // Nearest first, ahead before behind — but stage and half-stage frames
        // jump the queue, so on a slow connection a fast scroll still has a
        // coarse frame nearby to show while the in-betweens arrive.
        const coarse = i % PREFETCH === 0 ? 4 : i % (PREFETCH / 2) === 0 ? 2 : 1;
        const score = (d >= 0 ? d : -d * 2.5) / coarse;
        if (score < bestScore) (bestScore = score), (best = i);
      }
      return best;
    };
    const pump = () => {
      while (!dead && fetching.size < FETCHERS) {
        const i = nextToFetch();
        if (i < 0) return;
        fetching.add(i);
        fetch(BASE + seqFrameFile(i), { priority: i === 0 ? "high" : "low" } as RequestInit)
          .then((r) => (r.ok ? r.blob() : Promise.reject()))
          .then((b) => {
            blobs[i] = b;
          })
          .catch(() => failed.add(i))
          .finally(() => {
            fetching.delete(i);
            if (dead) return;
            decodeWindow();
            pump();
          });
      }
    };

    // ── Wiring ───────────────────────────────────────────────────────────────
    seek.current = (t) => {
      if (t !== time) dir = t > time ? 1 : -1;
      time = t;
      decodeWindow();
      pump();
      request();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      ctx.imageSmoothingQuality = "high";
      draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(c);

    // Frame 0 now; the first stage once the page is idle; everything after the
    // first interaction (or right away if the page opened already scrolled).
    pump();
    const events = ["scroll", "touchstart", "pointerdown", "keydown", "wheel"] as const;
    const unlock = () => {
      events.forEach((e) => window.removeEventListener(e, unlock));
      unlocked = true;
      pump();
    };
    events.forEach((e) => window.addEventListener(e, unlock, { once: true, passive: true }));
    if (window.scrollY > 0) unlock();
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 500));
    const onIdle = () =>
      ric(() => {
        idle = true;
        pump();
      });
    if (document.readyState === "complete") onIdle();
    else window.addEventListener("load", onIdle, { once: true });

    return () => {
      dead = true;
      seek.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
      events.forEach((e) => window.removeEventListener(e, unlock));
      window.removeEventListener("load", onIdle);
      ready.forEach(release);
      ready.clear();
    };
  }, [seek]);

  return (
    <div className="absolute inset-0 bg-ground">
      <canvas ref={canvas} aria-hidden="true" className="h-full w-full" />
    </div>
  );
}
