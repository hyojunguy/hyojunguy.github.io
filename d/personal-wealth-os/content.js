import { initCompany } from "/assets/js/company-kit.js";
import STRINGS from "/d/personal-wealth-os/strings.js";
import { createLab } from "/d/personal-wealth-os/demo.js";

const page = initCompany({
  slug: "personal-wealth-os",
  strings: STRINGS,
  mountScene: () => import("/d/personal-wealth-os/scene.js"),
  experience: () => import("/d/personal-wealth-os/experience.js")
});

/* The lab (chart, readouts, decision card) works without WebGL. The experience 3D terrain reads
   the same sliders through the kit; the hero terrain follows them too, so both stay in sync. */
let hero = null;
let latest = null;
const pushHero = () => {
  if (!hero || !latest) return;
  hero.api.setScenario?.(latest);
  hero.setProgress(0); // redraws when the loop is paused (reduced motion / offscreen)
};

const lab = createLab(document.querySelector("#experience"), {
  t: page.t,
  lang: page.lang,
  onScenario: (sc) => { latest = sc; pushHero(); }
});

page.scene.then((s) => {
  if (!s) return;
  hero = s;
  if (!latest && lab) latest = lab.current();
  pushHero();
});
