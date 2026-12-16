/* Hero: the same datacenter world as the experience center, playing one incident on a loop.
   steady -> a node in Site B stops -> 3 missed heartbeats, fenced -> re-replication -> verified.
   The phase strip in the hero copy follows the loop. Reduced motion: one still frame, steady. */
import mountWorld from "./scene.js";

const LOOP = 14; // seconds per incident
// [phase start (s), story step]
const BEATS = [[0, 0], [3.5, 1], [6, 2], [8.5, 3]];

function stepAt(u) {
  let st = 0;
  for (const [at, s] of BEATS) if (u >= at) st = s;
  return st;
}

export default function mount(ctx) {
  const api = mountWorld({ ...ctx, framing: "hero" });
  const rail = document.querySelector("[data-rz-rail]");
  let shown = "";
  api.setMode("story");
  api.setCamera(0.35);

  const show = (phase) => {
    if (!rail || phase === shown) return;
    shown = phase;
    rail.dataset.ph = phase;
  };

  return {
    render(time) {
      if (ctx.reducedMotion) {
        api.setStep(0);
        api.setProgress(0);
        show("steady");
      } else {
        const u = time % LOOP;
        const st = stepAt(u);
        // recovery flows run 8.5 s -> 13 s; storyView maps p 0.66 -> 0.92 onto the copy progress
        const p = st < 3 ? 0.2 * st : 0.66 + Math.min(1, (u - 8.5) / 4.5) * 0.34;
        api.setStep(st);
        api.setProgress(p);
        show(st === 3 && p >= 0.92 ? "verified" : ["steady", "fault", "detect", "recover"][st]);
      }
      api.render(time);
    },
    resize(w, h) { api.resize(w, h); },
    dispose() { api.dispose(); }
  };
}
