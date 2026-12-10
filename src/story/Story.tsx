/**
 * Hero + scroll story.
 *
 * Layout: a tall <section> whose first child is a sticky, full-viewport layer
 * (3D canvas or stills, stage text panels, progress indicator). The hero and
 * invisible stage anchors scroll over it in an absolutely-positioned layer.
 *
 * Scroll → animation wiring is in the effect below (ScrollTrigger) and in
 * ./timeline.ts (what happens when, and the camera path).
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useCopy } from "../i18n";
import { useMediaQuery, useReducedMotion, useSceneMode } from "../hooks";
import { whatsappLink } from "../content";
import { IconArrow, IconChevronDown, IconWhatsApp, Ph } from "../components/ui";
import { SEQ_FRAMES, SEQ_STEP, STAGE_COUNT, TOTAL, buildTimeline, createSceneState, seqFrameFile, stageAt } from "./timeline";

// three.js + R3F + drei live in this lazily-loaded chunk.
const Scene = lazy(() => import("../three/Scene"));

/**
 * Scroll smoothing: how many seconds the 3D scene takes to catch up with the
 * scrollbar. 0 = locked to the scrollbar, higher = floatier.
 */
const SCRUB_SMOOTHING = 0.8;
/** Same, for the phone image sequence: a touch tighter so it tracks the finger. */
const SEQ_SMOOTHING = 0.5;

export function Story() {
  const t = useCopy();
  const mode = useSceneMode();
  const reduced = useReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");
  // Phones with motion allowed get the scroll-scrubbed image sequence;
  // reduced motion / no-WebGL desktops get the 6 key stills with crossfades.
  const sequence = mode === "stills" && !reduced && !wide;
  const seek = useRef<((t: number) => void) | null>(null);
  const section = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const state = useMemo(createSceneState, []);
  const [stage, setStage] = useState(-1);
  const [load3d, setLoad3d] = useState(false);
  const [ready, setReady] = useState(false);
  const [onScreen, setOnScreen] = useState(true);

  // ── Scroll timeline ────────────────────────────────────────────────────────
  // GSAP is imported lazily so it never blocks the hero. ScrollTrigger maps
  // the section's scroll range (top of section at top of viewport → bottom of
  // section at bottom of viewport) onto the TOTAL-second timeline.
  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled || !section.current) return;
      gsap.registerPlugin(ScrollTrigger);
      // Don't recalculate when the mobile address bar shows/hides: the section
      // is sized in svh so nothing actually moves, and a refresh mid-scroll jumps.
      ScrollTrigger.config({ ignoreMobileResize: true });
      const tl = buildTimeline(gsap, state);
      // Fires on every smoothed playhead move (i.e. every animation frame while
      // scrubbing) — drives the phone image sequence.
      tl.eventCallback("onUpdate", () => seek.current?.(tl.time()));
      const st = ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: "bottom bottom",
        animation: tl,
        scrub: mode === "live" ? SCRUB_SMOOTHING : sequence ? SEQ_SMOOTHING : true,
        onUpdate: (self) => {
          setStage(stageAt(self.progress * TOTAL));
          if (bar.current) bar.current.style.transform = `scaleY(${self.progress})`;
        },
      });
      setStage(stageAt(st.progress * TOTAL));
      cleanup = () => {
        st.kill();
        tl.kill();
      };
    });
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [mode, sequence, state]);

  // ── Lazy-load the 3D bundle once the page is idle (live mode only) ────────
  useEffect(() => {
    if (mode !== "live" || load3d) return;
    const go = () => setLoad3d(true);
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const start = () => ric(go);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [mode, load3d]);

  // ── Pause rendering whenever the story is off-screen ──────────────────────
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: "100px" });
    io.observe(section.current!);
    return () => io.disconnect();
  }, []);

  const jumpTo = (k: number) => {
    document.getElementById(`stage-${k + 1}`)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  const inStory = stage >= 0;

  return (
    <section
      ref={section}
      id="top"
      aria-labelledby="hero-title"
      className="relative"
      style={{ height: `${(TOTAL + 1) * 100}svh` }}
    >
      {/* ── Sticky viewport: scene + panels + progress ── */}
      <div className="sticky top-0 h-svh overflow-hidden">
        {mode === "live" ? (
          <div className="scene-loading absolute inset-0">
            <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
              {load3d && (
                <Suspense fallback={null}>
                  <Scene state={state} labels={t.story.portfolioLabels} active={onScreen} onReady={() => setReady(true)} />
                </Suspense>
              )}
            </div>
          </div>
        ) : sequence ? (
          <Sequence seek={seek} />
        ) : (
          <Stills index={stage + 1} />
        )}

        {/* Stage text panels */}
        <h2 className="sr-only">{t.story.label}</h2>
        <div className="pointer-events-none absolute inset-x-4 bottom-24 sm:inset-x-8 md:bottom-auto md:left-0 md:right-auto md:top-1/2 md:w-full md:-translate-y-1/2">
          <div className="relative grid md:mx-auto md:max-w-7xl md:px-8">
            {t.story.stages.map((s, i) => {
              const active = i === stage;
              return (
                <article
                  key={i}
                  className={`col-start-1 row-start-1 max-w-md rounded-2xl border border-line/70 bg-paper/92 p-6 shadow-[0_10px_40px_-12px_rgba(28,26,23,0.25)] md:backdrop-blur-sm transition-[opacity,translate] duration-500 sm:p-7 ${
                    active ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                  }`}
                >
                  <p className="font-display text-sm font-semibold tracking-[0.14em] text-muted uppercase">
                    {t.story.stageWord} {String(i + 1).padStart(2, "0")} <span aria-hidden="true">/</span>
                    <span className="sr-only"> {t.story.of} </span> {String(STAGE_COUNT).padStart(2, "0")}
                  </p>
                  <h3 className="mt-3 flex items-start gap-3 font-display text-2xl leading-tight font-bold sm:text-3xl">
                    <span aria-hidden="true" className="mt-2.5 inline-block h-3 w-3 shrink-0 rotate-45 bg-accent sm:mt-3" />
                    {s.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">{s.text}</p>
                </article>
              );
            })}
          </div>
        </div>

        {/* Progress indicator: horizontal on phones, vertical on larger screens */}
        <nav
          aria-label={t.story.label}
          inert={!inStory}
          className={`absolute z-10 transition-opacity duration-500 ${inStory ? "opacity-100" : "opacity-0"} inset-x-4 top-[calc(var(--header-h)+0.75rem)] md:inset-x-auto md:right-6 md:top-1/2 md:-translate-y-1/2 lg:right-10`}
        >
          <div aria-hidden="true" className="absolute top-3 bottom-3 left-[15px] hidden w-0.5 bg-line md:block">
            <div ref={bar} className="h-full w-full origin-top scale-y-0 bg-accent" />
          </div>
          <ol className="flex gap-1.5 md:flex-col md:gap-3">
            {t.story.stages.map((s, i) => {
              const active = i === stage;
              const done = i < stage;
              return (
                <li key={i} className="flex-1 md:flex-none">
                  <button
                    type="button"
                    onClick={() => jumpTo(i)}
                    aria-current={active ? "step" : undefined}
                    aria-label={`${t.story.goToStage} ${i + 1}: ${s.title}`}
                    className="group flex w-full items-center gap-3 md:w-auto"
                  >
                    {/* phone: segment bar */}
                    <span className={`h-1.5 w-full rounded-full md:hidden ${active || done ? "bg-accent" : "bg-ink/15"}`} />
                    {/* desktop: numbered dot + label */}
                    <span
                      className={`relative hidden h-8 w-8 shrink-0 place-items-center rounded-full border-2 font-display text-xs font-bold transition-colors md:grid ${
                        active ? "border-ink bg-accent text-ink" : done ? "border-ink bg-ink text-paper" : "border-line bg-paper text-muted"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span
                      className={`hidden rounded-full bg-paper/90 px-2.5 py-1 font-display text-sm font-semibold whitespace-nowrap transition-opacity md:inline ${
                        "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                      }`}
                    >
                      {s.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      {/* ── Scrolling layer: hero + stage anchors ── */}
      <div className="pointer-events-none absolute inset-0">
        <Hero visible={!inStory} />
        {Array.from({ length: STAGE_COUNT }, (_, k) => (
          <div key={k} id={`stage-${k + 1}`} aria-hidden="true" className="absolute left-0 h-px w-px" style={{ top: `${(k + 1) * 100}svh` }} />
        ))}
      </div>
    </section>
  );
}

function Hero({ visible }: { visible: boolean }) {
  const t = useCopy();
  return (
    <div
      className={`pointer-events-auto relative flex h-[calc(100svh-var(--header-h))] flex-col justify-start bg-gradient-to-b from-ground via-ground/80 to-transparent pt-10 transition-opacity duration-500 md:justify-center md:bg-gradient-to-r md:from-ground md:via-ground/75 md:to-transparent md:pt-0 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="container-x">
        <div className="max-w-xl md:max-w-2xl">
          <p className="eyebrow">{t.hero.eyebrow}</p>
          <h1 id="hero-title" className="mt-5 font-display text-[2.6rem] leading-[1.02] font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            <Ph>{t.hero.title}</Ph>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted sm:text-xl">
            <Ph>{t.hero.subtitle}</Ph>
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#projects" className="btn-accent">
              {t.hero.ctaProjects}
              <IconArrow width={18} height={18} />
            </a>
            <a href={whatsappLink(t.whatsappDefaultMessage)} target="_blank" rel="noopener noreferrer" className="btn-outline">
              <IconWhatsApp width={20} height={20} />
              {t.hero.ctaWhatsApp}
            </a>
          </div>
        </div>
      </div>
      <p className="absolute inset-x-0 bottom-6 hidden items-center justify-center gap-2 text-sm font-medium text-muted md:flex">
        <IconChevronDown width={18} height={18} className="motion-safe:animate-bounce" />
        {t.hero.scrollHint}
      </p>
    </div>
  );
}

// ── Phone image sequence ────────────────────────────────────────────────────
// SEQ_FRAMES portrait frames (one every SEQ_STEP timeline seconds, rendered
// from the real 3D scene by `npm run stills`) drawn to a 2D canvas. The
// playhead sits between two frames and they are blended by the fraction, so
// motion is continuous instead of jumping stage to stage — no three.js needed.
//
// Loading is coarse-to-fine: frame 0 at once, then — on the visitor's first
// scroll/touch, so a page that is never scrolled costs one image and nothing
// competes with first paint — every stage frame, then every half stage, …,
// then the rest. Until a frame
// arrives the nearest loaded neighbours are blended, so a fast scroll on a
// slow connection degrades gracefully instead of showing blanks.
const BASE = import.meta.env.BASE_URL;
/** Fraction of each frame gap shown unblended at either end (0 = linear crossfade). */
const BLEND_FROM = 0.25;

function loadOrder(): number[] {
  const seen = new Set<number>();
  const out: number[] = [];
  const perStage = Math.round(1 / SEQ_STEP);
  for (const stride of [perStage, perStage / 2, 2, 1].map(Math.round)) {
    for (let i = 0; i < SEQ_FRAMES; i += Math.max(1, stride)) if (!seen.has(i)) (seen.add(i), out.push(i));
  }
  return out;
}

function Sequence({ seek }: { seek: React.RefObject<((t: number) => void) | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d", { alpha: true })!;
    const frames: (HTMLImageElement | null)[] = new Array(SEQ_FRAMES).fill(null);
    let time = 0;
    let raf = 0;
    let dead = false;

    const contain = (img: HTMLImageElement, alpha: number) => {
      const s = Math.min(c.width / img.naturalWidth, c.height / img.naturalHeight);
      const w = img.naturalWidth * s;
      const h = img.naturalHeight * s;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    };
    const loadedNear = (i: number, dir: 1 | -1) => {
      for (let k = i; k >= 0 && k < SEQ_FRAMES; k += dir) if (frames[k]) return k;
      return -1;
    };
    const draw = () => {
      raf = 0;
      const f = Math.min(SEQ_FRAMES - 1, Math.max(0, time / SEQ_STEP));
      let a = loadedNear(Math.floor(f), -1);
      let b = loadedNear(Math.ceil(f), 1);
      if (a < 0) a = b;
      if (b < 0) b = a;
      if (a < 0) return;
      ctx.clearRect(0, 0, c.width, c.height);
      contain(frames[a]!, 1);
      // Blend only in the middle of the gap between two frames: each frame
      // stays crisp most of the time and the double image during fast camera
      // pans is short, but there is never a hard pop from one frame to the next.
      const raw = b === a ? 0 : (f - a) / (b - a);
      const x = Math.min(1, Math.max(0, (raw - BLEND_FROM) / (1 - 2 * BLEND_FROM)));
      const mix = x * x * (3 - 2 * x);
      if (mix > 0.004) contain(frames[b]!, mix);
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      ctx.imageSmoothingQuality = "high";
      draw();
    };

    const load = async (i: number, priority: "high" | "low") => {
      const img = new Image();
      img.decoding = "async";
      img.fetchPriority = priority;
      img.src = BASE + seqFrameFile(i);
      try {
        await img.decode();
      } catch {
        return;
      }
      if (dead) return;
      frames[i] = img;
      request();
    };
    const loadRest = async () => {
      const queue = loadOrder().slice(1);
      // 3 parallel requests: fast on mobile networks without hogging them.
      const worker = async () => {
        while (!dead && queue.length) await load(queue.shift()!, "low");
      };
      await Promise.all([worker(), worker(), worker()]);
    };

    seek.current = (t) => {
      time = t;
      request();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    load(0, "high");
    const events = ["scroll", "touchstart", "pointerdown", "keydown", "wheel"] as const;
    const start = () => {
      events.forEach((e) => window.removeEventListener(e, start));
      loadRest();
    };
    events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
    // Page opened already scrolled (reload / #anchor): start right away.
    if (window.scrollY > 0) start();

    return () => {
      dead = true;
      seek.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
      events.forEach((e) => window.removeEventListener(e, start));
    };
  }, [seek]);

  return (
    <div className="absolute inset-0 bg-ground">
      <canvas ref={canvas} aria-hidden="true" className="h-full w-full" />
    </div>
  );
}

// ── Key stills (reduced motion / no WebGL) ─────────────────────────────────
// One frame per story position (0 = hero, 1–5 = stages), crossfaded. The
// portrait ones are the stage frames of the phone sequence above.
const STILL_COUNT = STAGE_COUNT + 1;

function Stills({ index }: { index: number }) {
  // Only request an image once the reader is at most one stage away from it.
  const [maxLoaded, setMaxLoaded] = useState(1);
  useEffect(() => setMaxLoaded((m) => Math.max(m, index + 1)), [index]);
  return (
    <div className="absolute inset-0 bg-ground">
      {Array.from({ length: STILL_COUNT }, (_, i) => (
        <picture key={i} className={`absolute inset-0 transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`}>
          {i <= maxLoaded && (
            <>
              <source media="(min-width: 768px)" srcSet={`${import.meta.env.BASE_URL}stills/stage-${i}-landscape.webp`} />
              <img
                src={BASE + seqFrameFile(Math.round(i / SEQ_STEP))}
                alt=""
                width={720}
                height={1280}
                decoding="async"
                fetchPriority={i === 0 ? "high" : "low"}
                className="h-full w-full object-contain"
              />
            </>
          )}
        </picture>
      ))}
    </div>
  );
}
