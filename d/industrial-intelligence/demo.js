/* Cooling-loop bench. Runs the toy thermal model from sim.js in the browser
   and draws it on a 2D canvas (works without WebGL). The model and the three
   controllers are real code; the plant is a teaching model, not a real site. */

import { createSim, step, spike, benchmark, hottest, pumpKw, refreshVerdict, LIMIT, N_RACKS } from "./sim.js";

const SPEED = 10; // simulated seconds per real second
const HIST = 300; // seconds of history in the strip chart
const T_LO = 15, T_HI = 58;

export function initBench(root, { t, cssColor, reducedMotion }) {
  if (!root) return;
  const canvas = root.querySelector(".ii-bench__canvas");
  const cx = canvas.getContext("2d");
  const $ = (s) => root.querySelector(s);
  const out = {
    tmax: $("[data-out=tmax]"), flow: $("[data-out=flow]"), pump: $("[data-out=pump]"),
    over: $("[data-out=over]"), energy: $("[data-out=energy]"), state: $("[data-out=state]"), time: $("[data-out=time]")
  };
  const mini = { tmax: $("[data-mini=tmax]"), flow: $("[data-mini=flow]"), state: $("[data-mini=state]") };
  const wl = $("[name=workload]"), tin = $("[name=tin]");
  const wlOut = $("[data-out=workload]"), tinOut = $("[data-out=tin]");
  const playBtn = $("[data-act=play]");
  const runsBody = $(".ii-runs tbody");
  const runsWrap = $(".ii-runs");
  const live = $(".ii-bench__live");
  const rackSel = $("[name=rack]");
  if (rackSel) {
    const any = document.createElement("option");
    any.value = ""; any.textContent = t("bench.anyRack"); any.dataset.i18n = "bench.anyRack";
    rackSel.appendChild(any);
    for (let i = 0; i < N_RACKS; i++) {
      const o = document.createElement("option");
      o.value = String(i); o.textContent = String(i + 1).padStart(2, "0");
      rackSel.appendChild(o);
    }
  }

  const col = {};
  const readColors = () => {
    Object.assign(col, {
      bg: cssColor("--bg"), panel: cssColor("--bg-2"), line: cssColor("--line"), lineSoft: cssColor("--line-soft"),
      fg: cssColor("--fg"), fg2: cssColor("--fg-2"), fg3: cssColor("--fg-3"), accent: cssColor("--d-accent"),
      ramp: ["--ii-t0", "--ii-t1", "--ii-t2", "--ii-t3", "--ii-t4"].map((n) => hexToRgb(cssColor(n)))
    });
  };
  readColors();

  const heat = (T) => {
    const x = Math.min(0.9999, Math.max(0, (T - 18) / (LIMIT + 8 - 18))) * (col.ramp.length - 1);
    const k = Math.floor(x), f = x - k, a = col.ramp[k], b = col.ramp[k + 1];
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * f)).join(",")})`;
  };

  const mode = () => root.querySelector("[name=mode]:checked")?.value || "predict";
  let sim = null;
  let hist = [];
  const reset = () => {
    sim = createSim({ workload: +wl.value / 100, tin: +tin.value, mode: mode() });
    hist = [];
    for (let k = 0; k < 120; k++) { step(sim, 1); hist.push({ t: sim.t, tmax: sim.T[hottest(sim)], f: sim.F }); }
    sim.overSec = 0; sim.energy = 0; // count only what the visitor watches
  };
  reset();

  /* ---------- drawing ---------- */
  let W = 0, H = 0, dpr = 1;
  const layout = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  };
  let dotPhase = 0;

  function draw() {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    const narrow = W < 520;
    const padL = narrow ? 30 : 40, padR = 10;
    const rackTop = 14, rackBot = H * 0.56;
    const pipeY = H * 0.64;
    const chartTop = H * 0.72, chartBot = H - 16;
    const slot = (W - padL - padR) / N_RACKS;
    const yT = (T) => rackBot - ((T - T_LO) / (T_HI - T_LO)) * (rackBot - rackTop);

    cx.font = `${narrow ? 9 : 10}px ${getComputedStyle(root).getPropertyValue("--mono") || "monospace"}`;
    cx.textBaseline = "middle";

    // temperature axis
    cx.strokeStyle = col.lineSoft; cx.lineWidth = 1;
    for (const T of [20, 30, 40, 50]) {
      const y = yT(T);
      cx.beginPath(); cx.moveTo(padL, y); cx.lineTo(W - padR, y); cx.stroke();
      cx.fillStyle = col.fg3; cx.textAlign = "right"; cx.fillText(String(T), padL - 6, y);
    }

    // racks
    const hot = hottest(sim);
    for (let i = 0; i < N_RACKS; i++) {
      const x = padL + i * slot + slot * 0.16, bw = slot * 0.68;
      const y = yT(sim.T[i]);
      cx.fillStyle = col.panel; cx.fillRect(x, rackTop, bw, rackBot - rackTop);
      cx.fillStyle = heat(sim.T[i]); cx.fillRect(x, y, bw, rackBot - y);
      if (sim.spikes[i] > 0) { cx.fillStyle = col.fg; cx.fillRect(x, rackTop, bw, 3); }
      if (i === hot) { cx.strokeStyle = col.fg; cx.lineWidth = 1.5; cx.strokeRect(x - 1.5, y - 1.5, bw + 3, rackBot - y + 3); }
      if (!narrow || i % 2 === 0) { cx.fillStyle = col.fg3; cx.textAlign = "center"; cx.fillText(String(i + 1).padStart(2, "0"), x + bw / 2, rackBot + 10); }
    }

    // limit line
    cx.strokeStyle = rgb(col.ramp[3]); cx.setLineDash([5, 4]); cx.lineWidth = 1.5;
    cx.beginPath(); cx.moveTo(padL, yT(LIMIT)); cx.lineTo(W - padR, yT(LIMIT)); cx.stroke();
    cx.setLineDash([]);
    cx.fillStyle = col.fg2; cx.textAlign = "left";
    cx.fillText(`${t("bench.limit")} ${LIMIT}`, padL + 4, yT(LIMIT) - 8);

    // coolant pipe with moving dots coloured by coolant temperature
    cx.strokeStyle = col.line; cx.lineWidth = 6; cx.lineCap = "round";
    cx.beginPath(); cx.moveTo(padL, pipeY); cx.lineTo(W - padR, pipeY); cx.stroke();
    const spacing = 14;
    for (let x = padL + (dotPhase % spacing); x < W - padR; x += spacing) {
      const k = Math.min(N_RACKS, Math.max(0, ((x - padL) / (W - padL - padR)) * N_RACKS));
      const i0 = Math.floor(k), i1 = Math.min(N_RACKS, i0 + 1);
      const Tc = sim.Tc[i0] + (sim.Tc[i1] - sim.Tc[i0]) * (k - i0);
      cx.fillStyle = heat(Tc + 8);
      cx.beginPath(); cx.arc(x, pipeY, 2.4, 0, Math.PI * 2); cx.fill();
    }
    cx.fillStyle = col.fg3; cx.textAlign = "left";
    cx.fillText(`${t("bench.coolant")} ${sim.Tc[0].toFixed(0)} → ${sim.Tc[N_RACKS].toFixed(1)}`, padL, pipeY + 13);

    // strip chart: hottest rack (heat colour) and flow (accent)
    cx.strokeStyle = col.lineSoft; cx.lineWidth = 1;
    cx.strokeRect(padL, chartTop, W - padL - padR, chartBot - chartTop);
    const yc = (T) => chartBot - ((T - T_LO) / (T_HI - T_LO)) * (chartBot - chartTop);
    cx.strokeStyle = rgb(col.ramp[3]); cx.setLineDash([3, 3]);
    cx.beginPath(); cx.moveTo(padL, yc(LIMIT)); cx.lineTo(W - padR, yc(LIMIT)); cx.stroke(); cx.setLineDash([]);
    if (hist.length > 1) {
      const t0 = sim.t - HIST;
      const xc = (tt) => padL + ((tt - t0) / HIST) * (W - padL - padR);
      cx.lineWidth = 1.6;
      cx.strokeStyle = col.fg2; cx.beginPath();
      hist.forEach((p, k) => (k ? cx.lineTo(xc(p.t), yc(p.tmax)) : cx.moveTo(xc(p.t), yc(p.tmax))));
      cx.stroke();
      cx.strokeStyle = col.accent; cx.beginPath();
      hist.forEach((p, k) => { const y = chartBot - p.f * (chartBot - chartTop); k ? cx.lineTo(xc(p.t), y) : cx.moveTo(xc(p.t), y); });
      cx.stroke();
    }
    cx.textAlign = "left";
    cx.fillStyle = col.fg2; cx.fillText(t("bench.chartT"), padL + 6, chartTop + 9);
    cx.fillStyle = col.accent; cx.fillText(t("bench.chartF"), padL + 6 + cx.measureText(t("bench.chartT")).width + 12, chartTop + 9);
  }

  function readouts() {
    const T = sim.T[hottest(sim)];
    out.tmax.textContent = T.toFixed(1);
    out.tmax.dataset.hot = T > LIMIT ? "1" : "0";
    out.flow.textContent = Math.round(sim.F * 100);
    out.pump.textContent = pumpKw(sim.F).toFixed(2);
    out.over.textContent = Math.round(sim.overSec);
    out.energy.textContent = sim.energy.toFixed(3);
    out.time.textContent = Math.round(sim.t);
    if (sim.feasible == null) { out.state.textContent = t("bench.noPredict"); delete out.state.dataset.ok; }
    else { out.state.textContent = sim.feasible ? t("bench.feasible") : t("bench.infeasible"); out.state.dataset.ok = sim.feasible ? "1" : "0"; }
    // compact copy next to the controls (narrow screens put the canvas far above them)
    if (mini.tmax) { mini.tmax.textContent = out.tmax.textContent; mini.tmax.dataset.hot = out.tmax.dataset.hot; }
    if (mini.flow) mini.flow.textContent = out.flow.textContent;
    if (mini.state) { mini.state.textContent = out.state.textContent; if (out.state.dataset.ok) mini.state.dataset.ok = out.state.dataset.ok; else delete mini.state.dataset.ok; }
  }

  /* ---------- loop: only while some part of the bench is on screen and playing ---------- */
  let playing = !reducedMotion;
  let visible = false;
  let raf = 0, last = 0, lastHist = -Infinity;
  const tick = (now) => {
    raf = 0;
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    step(sim, dt * SPEED);
    if (sim.t - lastHist >= 1) { hist.push({ t: sim.t, tmax: sim.T[hottest(sim)], f: sim.F }); lastHist = sim.t; }
    while (hist.length && hist[0].t < sim.t - HIST) hist.shift();
    if (!reducedMotion) dotPhase += dt * (10 + sim.F * 60);
    draw(); readouts();
    if (playing && visible && !document.hidden) raf = requestAnimationFrame(tick);
  };
  const kick = () => { if (!raf && playing && visible) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
  const redraw = () => { draw(); readouts(); };

  const syncPlay = () => {
    playBtn.textContent = playing ? t("bench.pause") : t("bench.play");
    playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
  };

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? kick() : stop(); }).observe(root); // whole bench, so the sim keeps running while the controls are in view
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : kick()));
  let rz = 0;
  new ResizeObserver(() => { if (rz) return; rz = requestAnimationFrame(() => { rz = 0; layout(); redraw(); }); }).observe(canvas);

  /* ---------- controls ---------- */
  const syncSliders = () => { wlOut.textContent = wl.value; tinOut.textContent = tin.value; };
  wl.addEventListener("input", () => { sim.workload = +wl.value / 100; syncSliders(); if (!raf) redraw(); });
  tin.addEventListener("input", () => { sim.tin = +tin.value; syncSliders(); if (!raf) redraw(); });
  root.querySelectorAll("[name=mode]").forEach((r) => r.addEventListener("change", () => { sim.mode = mode(); sim.nextCtl = 0; refreshVerdict(sim); if (!raf) redraw(); else readouts(); }));
  playBtn.addEventListener("click", () => { playing = !playing; syncPlay(); playing ? kick() : stop(); });
  $("[data-act=spike]").addEventListener("click", () => {
    const pick = rackSel ? rackSel.value : "";
    const i = pick === "" ? 6 + Math.floor(Math.random() * 6) : +pick; // downstream racks see the warmest coolant
    spike(sim, i);
    live.textContent = t("bench.spiked").replace("{n}", String(i + 1));
    if (!raf) redraw();
  });
  $("[data-act=reset]").addEventListener("click", () => { reset(); lastHist = sim.t; redraw(); live.textContent = t("bench.resetDone"); });
  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    const padL = W < 520 ? 30 : 40;
    const i = Math.floor(((e.clientX - r.left - padL) / (W - padL - 10)) * N_RACKS);
    if (i >= 0 && i < N_RACKS) { spike(sim, i); live.textContent = t("bench.spiked").replace("{n}", String(i + 1)); if (!raf) redraw(); }
  });

  $("[data-act=bench]").addEventListener("click", () => {
    const res = benchmark({ workload: +wl.value / 100, tin: +tin.value, mode: mode() });
    const tr = document.createElement("tr");
    const cells = [
      [t(`bench.mode.${res.mode}`), "th"],
      [`${wl.value}% · ${tin.value}`, "td"],
      [String(Math.round(res.overSec)), "td"],
      [res.peak.toFixed(1), "td"],
      [res.energy.toFixed(3), "td"]
    ];
    cells.forEach(([txt, tag], k) => {
      const c = document.createElement(tag);
      if (tag === "th") c.scope = "row";
      c.textContent = txt;
      if (k === 2 && res.overSec > 0) c.dataset.bad = "1";
      tr.appendChild(c);
    });
    runsBody.prepend(tr);
    while (runsBody.children.length > 6) runsBody.lastElementChild.remove();
    runsWrap.hidden = false;
    live.textContent = t("bench.ran")
      .replace("{m}", t(`bench.mode.${res.mode}`))
      .replace("{o}", String(Math.round(res.overSec)))
      .replace("{e}", res.energy.toFixed(3));
  });

  syncSliders();
  syncPlay();
  layout();
  redraw();
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgb = (a) => `rgb(${a.join(",")})`;
