import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Relative base so the build works at any path (e.g. GitHub Pages /UGS/).
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    target: "es2020",
    rollupOptions: {
      output: {
        // Keep three.js + R3F in their own lazily-loaded chunk so the
        // hero, header and CTAs never wait for the 3D engine.
        manualChunks(id) {
          // React must have its own chunk, otherwise Rollup folds it into the
          // three chunk (the reconciler depends on it) and the entry preloads three.js.
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react";
          if (/node_modules\/(three|@react-three|zustand|suspend-react|its-fine|react-reconciler|react-use-measure)\//.test(id)) return "three";
          if (/node_modules\/gsap/.test(id)) return "gsap";
        },
      },
    },
  },
});
