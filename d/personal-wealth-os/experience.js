/* Experience center: the same balance-sheet terrain as the hero, framed from the "decide" camera
   (looking toward the retirement horizon). The sliders reach it through the company kit
   (setControl / action); the numbers come from the illustrative model in demo.js. */
import mountTerrain from "/d/personal-wealth-os/scene.js";
import { simulate, toTerrain, DEFAULTS } from "/d/personal-wealth-os/demo.js";

const DECIDE = 0.9;
const KEYS = ["save", "ret", "home", "age"];

const params = (c = {}) => Object.fromEntries(KEYS.map((k) => [k, Number.isFinite(c[k]) ? c[k] : DEFAULTS[k]]));

export default function mount(ctx) {
  const api = mountTerrain({ ...ctx, framing: "stage" });
  api.setProgress(DECIDE);
  const apply = (c) => {
    const p = params(c);
    api.setScenario(toTerrain(p, simulate(p)));
  };
  apply(ctx.controls);

  return {
    render: (t, dt) => api.render(t, dt),
    resize: (w, h) => api.resize(w, h),
    setControl: (_name, _value, all) => apply(all),
    action: (_name, all) => apply(all),
    dispose: () => api.dispose()
  };
}
