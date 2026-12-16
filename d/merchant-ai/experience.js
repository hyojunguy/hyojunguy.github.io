/* Merchant AI — Experience Center scene.
   The same isometric shop as the hero, framed to fill its own stage. The front-desk demo
   (demo.js) is plain DOM and works without WebGL; it announces what happens through a
   "ma:demo" event and this scene follows: the industry morphs the shop, a question pops a
   bubble at the kiosk, an order flies a ticket to the rail. Simulation only. */

import mountShop from "./scene.js";

export default function mount(ctx) {
  const shop = mountShop({ ...ctx, framing: "center" });
  const still = () => { if (ctx.reducedMotion) shop.render(0, 0); };

  const on = (e) => {
    const d = e.detail || {};
    if (d.type === "industry") shop.setIndustry(d.key);
    else if (d.type === "ask") shop.pulse("ask");
    else if (d.type === "answer") shop.pulse(d.kind === "handoff" ? "handoff" : "answer");
    else if (d.type === "order") shop.order();
    still();
  };
  document.addEventListener("ma:demo", on);
  const current = document.querySelector(".ma-switch [aria-pressed='true']")?.dataset.industry;
  if (current) shop.setIndustry(current);

  return {
    render: shop.render,
    resize: shop.resize,
    dispose() {
      document.removeEventListener("ma:demo", on);
      shop.dispose();
    }
  };
}
