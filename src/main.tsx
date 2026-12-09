import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/space-grotesk/wght.css";
import "./index.css";
import { business } from "./content";
import App from "./App";

// Brand colour from content.ts drives every accent (CSS + 3D materials).
document.documentElement.style.setProperty("--brand", business.brandColor);

// ?still=N renders one frame of the 3D story for scripts/render-stills.mjs.
const still = new URLSearchParams(location.search).get("still");

const root = createRoot(document.getElementById("root")!);
if (still !== null) {
  import("./story/StillRenderer").then(({ StillRenderer }) => root.render(<StillRenderer position={Number(still)} />));
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
