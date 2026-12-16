/* Experience center: the datacenter world bound to the page's simulator.
   company-kit contract: mount(ctx) -> { render, resize, dispose }.
   Faults are injected from the panel buttons (keyboard path) or by clicking racks and
   WAN arcs in this view (shortcut to the same call). */
import mountWorld from "./scene.js";
import { sim, injectAt } from "./state.js";

export default function mount(ctx) {
  let api;
  const redraw = () => { if (api && ctx.reducedMotion) api.render(performance.now() / 1000); };
  api = mountWorld({ ...ctx, framing: "stage", redraw });
  api.setMode("lab");
  api.bindSim(() => sim.view());
  api.onPick((u) => injectAt(u));
  // reduced motion: no loop, so repaint when the simulator changes
  const off = sim.subscribe(() => redraw());
  let tick = 0;
  const follow = () => {
    // keep repainting while repair traffic is in flight (reduced motion only)
    if (!ctx.reducedMotion) return;
    clearTimeout(tick);
    const s = sim.state;
    if (s.flows.length || s.incidents.some((i) => !i.done)) tick = setTimeout(() => { redraw(); follow(); }, 250);
  };
  const off2 = sim.subscribe(follow);
  return {
    render(time) { api.render(time); },
    resize(w, h) { api.resize(w, h); },
    dispose() { off(); off2(); clearTimeout(tick); api.dispose(); }
  };
}
