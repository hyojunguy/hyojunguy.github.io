/* One simulator per page. The panel (lab.js), the 2D map and the 3D stage (experience.js)
   all read and drive this same instance. */
import { createSim } from "./sim.js";

export const sim = createSim();
export const ui = { tool: "node" };

/* the 3D stage and the DOM buttons inject through the same call */
export function injectAt(target) {
  if (target.type === "link") return sim.inject("link", target.id);
  const tool = ui.tool;
  return sim.inject(tool === "site" ? "site" : tool, tool === "site" ? target.id[0] : target.id);
}
