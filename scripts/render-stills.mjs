/**
 * Renders the lightweight stills used on phones (< 768px) and for
 * prefers-reduced-motion. Run after changing the scene or the timeline:
 *
 *     npm run stills
 *
 * It starts a Vite dev server and opens /?still=T in headless Chrome to render:
 *   • public/stills/seq/f-NNN.webp — the portrait phone sequence, one frame
 *     every SEQ_STEP timeline seconds (scrubbed by scroll on phones).
 *   • public/stills/stage-N-landscape.webp — one landscape frame per story
 *     position (0 = hero, 1–5 = stages) for reduced motion / no WebGL.
 *
 * Pass --only=landscape or --only=portrait to render one set.
 *
 * Uses the Chrome installed on this machine (playwright-core, no download).
 * Set CHROME_PATH to point at a different Chromium-based browser.
 */
import { createServer } from "vite";
import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "stills");
// WebP quality. The art is flat colour, so it compresses hard before it shows.
const QUALITY = Number(process.env.STILLS_QUALITY ?? 0.62);

const server = await createServer({ root, logLevel: "error", server: { port: 5310 } });
await server.listen();
const base = server.resolvedUrls.local[0];
// Frame timing comes from the app itself so it can never drift out of sync.
const { SEQ_STEP, SEQ_FRAMES, STAGE_COUNT, seqFrameFile } = await server.ssrLoadModule("/src/story/timeline.ts");

const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7);
const SETS = [
  {
    name: "portrait",
    viewport: { width: 720, height: 1280 },
    frames: Array.from({ length: SEQ_FRAMES }, (_, i) => ({ pos: +(i * SEQ_STEP).toFixed(3), file: seqFrameFile(i) })),
  },
  {
    name: "landscape",
    viewport: { width: 1600, height: 1000 },
    frames: Array.from({ length: STAGE_COUNT + 1 }, (_, k) => ({ pos: k, file: `stills/stage-${k}-landscape.webp` })),
  },
].filter((s) => !only || s.name === only);

const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});

await mkdir(path.join(outDir, "seq"), { recursive: true });
let total = 0;
try {
  for (const { viewport, frames } of SETS) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    page.on("pageerror", (e) => console.error("page error:", e.message));
    for (const { pos, file: rel } of frames) {
      await page.goto(`${base}?still=${pos}`);
      await page.waitForFunction(() => window.__stillReady === true, null, { timeout: 120_000 });
      const png = await page.screenshot({ type: "png" });
      // Encode to WebP inside the browser (no native image tooling needed).
      const b64 = await page.evaluate(
        async ({ data, q }) => {
          const img = new Image();
          img.src = `data:image/png;base64,${data}`;
          await img.decode();
          const c = document.createElement("canvas");
          c.width = img.width;
          c.height = img.height;
          c.getContext("2d").drawImage(img, 0, 0);
          const blob = await new Promise((r) => c.toBlob(r, "image/webp", q));
          const buf = new Uint8Array(await blob.arrayBuffer());
          let s = "";
          for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
          return btoa(s);
        },
        { data: png.toString("base64"), q: QUALITY },
      );
      const file = path.join(root, "public", rel);
      const bytes = Buffer.from(b64, "base64");
      await writeFile(file, bytes);
      total += bytes.length;
      console.log(`  ${path.relative(root, file)}  ${(bytes.length / 1024).toFixed(1)} KB`);
    }
    await page.close();
  }
  console.log(`done — ${(total / 1024).toFixed(0)} KB total`);
} finally {
  await browser.close();
  await server.close();
}
