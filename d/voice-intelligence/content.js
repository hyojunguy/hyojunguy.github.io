import { initCompany } from "/assets/js/company-kit.js";
import { createDemo } from "./demo.js";
import { KO, EN } from "./strings.js";

const page = initCompany({
  slug: "voice-intelligence",
  strings: { ko: KO, en: EN },
  mountScene: () => import("./scene.js"),
  experience: () => import("./experience.js"),
  sceneHost: ".vx-world"
});

/* the six "how" steps drive the hero call trace and the station HUD */
const cineEl = document.querySelector(".vx-cine");
const stage = cineEl?.querySelector(".vx-scope");
const stationOut = stage?.querySelector("[data-station]");
const cine = cineEl ? page.cinematic(cineEl) : null;
const focusOf = (p, step) => {
  if (step < 0 || p <= 0) return { v: 0, st: 0 };
  const f = Math.min(step, 5);
  return { v: 0.1 + 0.9 * (f / 5), st: f };
};
cine?.subscribe((p, step) => {
  const { st } = focusOf(p, step);
  if (stage && stage.dataset.at !== String(st)) {
    stage.dataset.at = String(st);
    if (stationOut) stationOut.textContent = String(st + 1).padStart(2, "0");
  }
});
page.scene.then((s) => s && cine?.subscribe((p, step) => s.setProgress?.(focusOf(p, step).v)));

/* the call desk: real BM25 / intent / tool call, assumed voice latencies */
createDemo(document.querySelector("[data-demo]"), {
  t: page.t,
  lang: page.lang,
  reducedMotion: document.body.dataset.motion === "reduced"
});
