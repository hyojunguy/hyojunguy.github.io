/* Wires the experience-center panel, the 2D map and the health readout to the page's simulator.
   The DOM buttons are the primary, keyboard-accessible controls; clicking the 3D world
   (experience.js) is a shortcut to the same call. Works with or without WebGL. */
import { storyView, NODES, LINKS, SITES } from "./sim.js";
import { sim, ui, injectAt } from "./state.js";
import { LAB } from "./content.js";

const fmt = (s, a = {}) => s.replace(/\{(\w+)\}/g, (_, k) => (a[k] ?? ""));

function paintMap(el, vm) {
  if (!el) return;
  for (const n of NODES) el.querySelector(`[data-node="${n.id}"]`)?.setAttribute("data-st", vm.nodes[n.id]);
  for (const l of LINKS) el.querySelector(`[data-link="${l.id}"]`)?.setAttribute("data-st", vm.links[l.id]);
  for (const s of SITES) el.querySelector(`[data-site="${s}"]`)?.setAttribute("data-st", vm.sites[s]);
  el.setAttribute("data-phase", vm.phase);
}

export function startLab(page) {
  const L = LAB[page.lang] || LAB.ko;
  const tr = (k, a) => fmt(L[k] ?? k, a);

  // hero fallback map: a still of the steady state
  paintMap(document.querySelector(".rz-hero-map"), storyView(0, 0));

  const root = document.querySelector(".rz-xp");
  if (!root) return sim;
  const map = root.querySelector(".rz-map");
  const hud = root.querySelector(".rz-hud");
  const panel = root.querySelector(".co-xp__panel");

  /* ---------- controls ---------- */
  const toolBtns = [...panel.querySelectorAll("[data-tool]")];
  toolBtns.forEach((b) => b.addEventListener("click", () => {
    ui.tool = b.dataset.tool;
    toolBtns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));

  const grid = panel.querySelector(".rz-grid");
  grid.innerHTML = SITES.map((s) => `
    <div class="rz-grid__col">
      <p class="rz-grid__site" aria-hidden="true">${tr("site")} ${s}</p>
      ${NODES.filter((n) => n.site === s).map((n) => `<button type="button" class="rz-nbtn" data-target="${n.id}"><span class="rz-dot" aria-hidden="true"></span><span>${n.id}</span></button>`).join("")}
    </div>`).join("");
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-target]");
    if (b) injectAt({ type: "node", id: b.dataset.target });
  });

  const links = panel.querySelector(".rz-links");
  links.innerHTML = LINKS.map((l) => `<button type="button" class="rz-lbtn" data-link="${l.id}"><span class="rz-dash" aria-hidden="true"></span><span>${l.a} ↔ ${l.b}</span></button>`).join("");
  links.addEventListener("click", (e) => {
    const b = e.target.closest("[data-link]");
    if (b) injectAt({ type: "link", id: b.dataset.link });
  });

  const placeBtn = panel.querySelector("[data-placement]");
  placeBtn.addEventListener("click", () => {
    const next = sim.state.placement === "domain" ? "naive" : "domain";
    placeBtn.setAttribute("aria-pressed", String(next === "domain"));
    sim.setPlacement(next);
  });
  panel.querySelector("[data-reset]").addEventListener("click", () => sim.reset());

  /* ---------- readouts ---------- */
  const q = (k) => root.querySelector(`[data-out="${k}"]`);
  const out = {
    healthy: q("healthy"), degraded: q("degraded"), unavailable: q("unavailable"), lost: q("lost"),
    mttd: q("mttd"), mttr: q("mttr"), phase: q("phase"), fleet: q("fleet"), last: q("last"),
    announce: q("announce"), log: panel.querySelector(".rz-log")
  };
  const bar = root.querySelector(".rz-bar");

  let lastSeen;
  const msg = (e) => {
    const args = { ...e.args };
    if (args.mode) args.mode = tr(`mode.${args.mode}`);
    if (args.target) args.target = String(args.target).replace("-", "↔");
    return tr(e.key, args);
  };
  const keyOf = (e) => (e.key === "verify.exposed" ? "detect" : e.key.split(".")[0]);

  function paint(s) {
    const vm = sim.view();
    const c = sim.counts();
    for (const k of ["healthy", "degraded", "unavailable", "lost"]) out[k].textContent = String(c[k]);
    bar.style.setProperty("--h", c.healthy / 24);
    bar.style.setProperty("--d", (c.healthy + c.degraded) / 24);
    bar.style.setProperty("--u", (c.healthy + c.degraded + c.unavailable) / 24);
    out.mttd.textContent = s.last ? `${s.last.mttd.toFixed(1)} ${tr("sec")}` : "—";
    out.mttr.textContent = s.last ? (s.last.mttr != null ? `${s.last.mttr.toFixed(1)} ${tr("sec")}` : tr("notRecovered")) : "—";
    out.phase.textContent = tr(`phase.${vm.phase}`);
    out.fleet.textContent = tr("fleet", { n: vm.nodesUp, nt: vm.nodesTotal, l: vm.linksUp, lt: vm.linksTotal });
    root.dataset.phase = vm.phase;

    grid.querySelectorAll("[data-target]").forEach((b) => {
      const st = vm.nodes[b.dataset.target];
      b.dataset.st = st;
      b.setAttribute("aria-label", tr("aria.node", { target: b.dataset.target, st: tr(`st.${st}`) }));
    });
    links.querySelectorAll("[data-link]").forEach((b) => {
      const st = vm.links[b.dataset.link];
      b.dataset.st = st;
      b.setAttribute("aria-pressed", String(st === "cut" || st === "down"));
      b.setAttribute("aria-label", tr("aria.link", { target: b.dataset.link.replace("-", " ↔ "), st: tr(`lk.${st}`) }));
    });

    const newest = s.events[s.events.length - 1];
    if (newest !== lastSeen || !s.events.length) {
      const first = lastSeen === undefined;
      lastSeen = newest;
      const stamp = (e) => `+${(s.t0 === null ? 0 : Math.max(0, (e.t - s.t0) / 1000)).toFixed(1)}s`;
      const evs = s.events.slice(-8).reverse();
      out.log.replaceChildren(...(evs.length ? evs.map((e) => {
        const li = document.createElement("li");
        li.dataset.k = keyOf(e);
        const t = document.createElement("span");
        t.className = "rz-log__t";
        t.textContent = stamp(e);
        const m = document.createElement("span");
        m.className = "rz-log__m";
        m.textContent = msg(e);
        li.append(t, m);
        return li;
      }) : [Object.assign(document.createElement("li"), { className: "rz-log__empty", textContent: tr("empty") })]));
      // the newest line also sits in the pinned readout, so it stays on screen next to the buttons
      out.last.textContent = newest ? `${stamp(newest)}  ${msg(newest)}` : tr("empty");
      out.last.dataset.k = newest ? keyOf(newest) : "";
      // screen readers hear only the newest line, once
      if (!first && newest && out.announce) out.announce.textContent = msg(newest);
    }
    paintMap(map, vm);
  }

  /* ---------- live refresh while something is moving ---------- */
  let ticking = 0;
  const busy = (s) => s.flows.length || s.incidents.some((i) => !i.done);
  function tick() {
    ticking = setTimeout(() => {
      ticking = 0;
      paint(sim.state);
      if (busy(sim.state)) tick();
    }, 250);
  }
  sim.subscribe((s) => {
    paint(s);
    if (!ticking && busy(s)) tick();
  });
  if (hud) hud.hidden = false;
  return sim;
}
