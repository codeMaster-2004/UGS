# UGS — marketing website

Vite + React + TypeScript + Tailwind v4, with a scroll-driven low-poly isometric
3D story built in three.js / @react-three/fiber and GSAP ScrollTrigger. No backend.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve dist/
npm run stills    # re-render the phone / reduced-motion stills (see below)
```

## Where things live

| What | File |
|---|---|
| **All business details, copy, placeholders, toggles** | `src/content.ts` |
| **Scroll timeline + camera path** (what happens when) | `src/story/timeline.ts` |
| Scroll wiring, hero, stage panels, progress indicator, stills fallback | `src/story/Story.tsx` |
| Camera rig, lights, canvas settings (DPR cap, pause off-screen) | `src/three/Scene.tsx` |
| Palette, shared materials and primitive helpers | `src/three/kit.tsx` |
| Ground, road, trees, neighbouring houses | `src/three/World.tsx` |
| Stage 1–2: plot, pegs, tripod, site board, excavator, rebar, mixer truck | `src/three/Site.tsx` |
| Stage 3–4: columns/slabs, scaffolding, tower crane, walls/paint, landscaping | `src/three/Building.tsx` |
| Stage 5: villa, apartment block, commercial building, road + labels | `src/three/Portfolio.tsx` |
| Services, Projects, Why UGS counters, About | `src/components/Sections.tsx` |
| Contact (WhatsApp enquiry form, map), footer, floating WhatsApp button | `src/components/Contact.tsx` |

Every `[BRACKETED]` value in `content.ts` is a placeholder and is shown on the
page with a dashed outline until you replace it.

## Mobile & reduced motion

Screens under 768px, `prefers-reduced-motion`, and browsers without WebGL never
download three.js. They get pre-rendered stills of each stage (`public/stills/`,
about 15–57 KB each) that crossfade as you scroll.

The stills are rendered from the real scene. **After changing the scene, the
timeline or the brand colour, run `npm run stills`** to regenerate them. This
uses the Chrome installed on your machine. Set `CHROME_PATH` to use a different
Chromium-based browser.

## Project photos

Put images in `public/projects/` and set the matching entry in `projectImages`
in `content.ts` (e.g. `"/projects/villa-hanamkonda.jpg"`). 4:3 images work best.
