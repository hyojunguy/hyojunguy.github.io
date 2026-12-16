/* Workforce Optimization Lab — a small but REAL solver that runs in the visitor's browser.
   Seeded simulated annealing (local search) over an 8 staff x 14 day roster.
   It is not the CP-SAT engine used in the lab, and it never claims optimality.
   Infeasibility is only declared when a counting argument proves it. */

const STAFF = 8;
const DAYS = 14;
const N = STAFF * DAYS;
const OFF = 0, DAY = 1, EVE = 2;
const LOCK_REQ = 1, LOCK_ABS = 2;

const TXT = {
  ko: {
    cellOff: "휴무", cellD: "주간 근무", cellE: "저녁 근무", lockReq: "휴무 요청(고정)", lockAbs: "결근(고정)",
    cellLabel: (r, d, what) => `${r} · ${d}일차: ${what}. 누르면 휴무 요청을 걸거나 풉니다`,
    solving: "탐색 중",
    feasible: (h) => `제약을 모두 만족하는 근무표를 찾았습니다. 하드 위반 ${h}건. 지역 탐색이라 최적성은 증명하지 않습니다.`,
    notFound: (h) => `예산 안에서 위반 ${h}건을 남겼습니다. 해가 없다고 증명한 것은 아닙니다. 지역 탐색은 불가능을 증명하지 못합니다.`,
    proofDay: (d, a, need) => `${d}일차: 쓸 수 있는 인력 ${a}명 < 필요 ${need}명`,
    proofTotal: (need, cap) => `전체: 필요한 근무 ${need}회 > 연속근무 한도로 가능한 최대 ${cap}회`,
    proofHead: "계산으로 증명된 불가능(Infeasible):",
    infeasible: (h) => `이 조건에서는 근무표가 존재하지 않습니다(아래 계산이 증명). 위반을 ${h}건까지 줄인 근무표를 보여 줍니다.`,
    proofNone: "계산상 모순은 없습니다. 이 조건에서는 해가 있을 수 있습니다.",
    changed: (n) => `${n}칸`,
    scratch: "새로 풀기",
    na: "-"
  },
  en: {
    cellOff: "off", cellD: "day shift", cellE: "evening shift", lockReq: "requested day off (fixed)", lockAbs: "absence (fixed)",
    cellLabel: (r, d, what) => `${r} · Day ${d}: ${what}. Press to add or remove a day-off request`,
    solving: "Searching",
    feasible: (h) => `Found a roster that satisfies every hard constraint (${h} violations). This is local search, so optimality is not proven.`,
    notFound: (h) => `Stopped within budget with ${h} violations left. That is not a proof that no roster exists; local search cannot prove infeasibility.`,
    proofDay: (d, a, need) => `Day ${d}: ${a} staff available < ${need} needed`,
    proofTotal: (need, cap) => `Overall: ${need} shifts needed > at most ${cap} possible under the consecutive-day limit`,
    proofHead: "Proven infeasible by counting:",
    infeasible: (h) => `No roster exists under these settings (proved by the count below). Showing the closest roster found, with ${h} violations.`,
    proofNone: "No counting contradiction. A feasible roster may exist under these settings.",
    changed: (n) => `${n} cells`,
    scratch: "from scratch",
    na: "-"
  }
};

function rng32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- model ---------------- */
function makeEvaluator() {
  const covD = new Int16Array(DAYS), covE = new Int16Array(DAYS);
  return function evaluate(g, cfg, locks, ref) {
    covD.fill(0); covE.fill(0);
    let hard = 0, over = 0, change = 0;
    let minT = 99, maxT = 0, minE = 99, maxE = 0;
    for (let s = 0; s < STAFF; s++) {
      let run = 0, tot = 0, ev = 0;
      for (let d = 0; d < DAYS; d++) {
        const i = s * DAYS + d, v = g[i];
        if (v) {
          run++; tot++;
          if (run > cfg.maxRun) hard++;
          if (v === DAY) covD[d]++; else { covE[d]++; ev++; }
          if (locks[i]) hard++;
          if (cfg.noED && v === EVE && d + 1 < DAYS && g[i + 1] === DAY) hard++;
        } else run = 0;
        if (ref && ref[i] !== v) change++;
      }
      if (tot < minT) minT = tot; if (tot > maxT) maxT = tot;
      if (ev < minE) minE = ev; if (ev > maxE) maxE = ev;
    }
    for (let d = 0; d < DAYS; d++) {
      hard += Math.max(0, cfg.reqD - covD[d]) + Math.max(0, cfg.reqE - covE[d]);
      over += Math.max(0, covD[d] - cfg.reqD) + Math.max(0, covE[d] - cfg.reqE);
    }
    const spreadT = maxT - minT, spreadE = maxE - minE;
    const soft = over + spreadT * 3 + spreadE * 2 + change * 0.6;
    return { hard, soft, spreadT, spreadE, over, change, cost: hard * 100 + soft };
  };
}

/* Sound lower-bound check: if this says infeasible, it is infeasible. */
function countingProof(cfg, locks) {
  const need = cfg.reqD + cfg.reqE;
  const days = [];
  for (let d = 0; d < DAYS; d++) {
    let a = 0;
    for (let s = 0; s < STAFF; s++) if (!locks[s * DAYS + d]) a++;
    if (a < need) days.push([d + 1, a, need]);
  }
  let cap = 0;
  for (let s = 0; s < STAFF; s++) {
    let len = 0;
    const flush = () => { cap += len - Math.floor(len / (cfg.maxRun + 1)); len = 0; };
    for (let d = 0; d < DAYS; d++) { if (locks[s * DAYS + d]) flush(); else len++; }
    flush();
  }
  const total = need * DAYS;
  return { days, total, cap, infeasible: days.length > 0 || total > cap };
}

/* Simulated annealing, chunked so the grid can be repainted between chunks. */
function* anneal({ start, cfg, locks, ref, seed, iters, t0, t1 }) {
  const rnd = rng32(seed);
  const evaluate = makeEvaluator();
  const cur = Uint8Array.from(start);
  for (let i = 0; i < N; i++) if (locks[i]) cur[i] = OFF;
  const free = [];
  for (let i = 0; i < N; i++) if (!locks[i]) free.push(i);
  let curC = evaluate(cur, cfg, locks, ref).cost;
  let best = Uint8Array.from(cur), bestC = curC;
  const CHUNK = 600;
  for (let it = 0; it < iters; it++) {
    const T = t0 * Math.pow(t1 / t0, it / iters);
    let a, b, va, vb;
    if (rnd() < 0.62 || free.length < 2) {
      a = free[(rnd() * free.length) | 0];
      va = cur[a];
      cur[a] = (va + 1 + ((rnd() * 2) | 0)) % 3;
      b = -1;
    } else {
      const d = (rnd() * DAYS) | 0;
      const s1 = (rnd() * STAFF) | 0, s2 = (rnd() * STAFF) | 0;
      a = s1 * DAYS + d; b = s2 * DAYS + d;
      if (s1 === s2 || locks[a] || locks[b] || cur[a] === cur[b]) { it--; continue; }
      va = cur[a]; vb = cur[b];
      cur[a] = vb; cur[b] = va;
    }
    const c = evaluate(cur, cfg, locks, ref).cost;
    if (c <= curC || rnd() < Math.exp((curC - c) / T)) {
      curC = c;
      if (c < bestC) { bestC = c; best.set(cur); }
    } else {
      cur[a] = va;
      if (b >= 0) cur[b] = vb;
    }
    if ((it + 1) % CHUNK === 0) yield { it: it + 1, best, bestC };
  }
  yield { it: iters, best, bestC, done: true };
}

/* ---------------- UI ---------------- */
export function createLab(root, { lang = "ko", reducedMotion = false } = {}) {
  if (!root) return null;
  const T = TXT[lang] || TXT.ko;
  const $ = (sel) => root.querySelector(sel);
  const evaluate = makeEvaluator();

  const ctrl = {
    reqD: $("#c-d"), reqE: $("#c-e"), maxRun: $("#c-run"), noED: $("#c-ed"),
    solve: $("#b-solve"), absence: $("#b-absence"), reset: $("#b-reset")
  };
  const out = {
    hard: $("#r-hard"), soft: $("#r-soft"), fair: $("#r-fair"), iter: $("#r-iter"), ms: $("#r-ms"),
    changed: $("#r-changed"), seed: $("#r-seed"), status: $("#r-status"), proof: $("#r-proof"), trace: $("#lab-trace-line")
  };

  const DEFAULTS = { reqD: 3, reqE: 2, maxRun: 5, noED: true };
  let cfg = { ...DEFAULTS };
  let locks = new Uint8Array(N);
  let grid = new Uint8Array(N);
  let seed = 7;
  let absences = 0;
  let token = 0;
  let pending = 0;

  /* --- build the table once --- */
  const table = $("#lab-grid");
  const head = `<thead><tr><td class="oo-corner"></td>${Array.from({ length: DAYS }, (_, d) =>
    `<th scope="col" class="oo-dayh${d === 7 ? " oo-wk" : ""}"><span class="oo-dayh__n">${d + 1}</span></th>`).join("")}<th scope="col" class="oo-tot">Σ</th></tr></thead>`;
  const rows = Array.from({ length: STAFF }, (_, s) =>
    `<tr><th scope="row" class="oo-staff">R-${String(s + 1).padStart(2, "0")}</th>${Array.from({ length: DAYS }, (_, d) =>
      `<td class="${d === 7 ? "oo-wk" : ""}"><button type="button" class="oo-cell" data-i="${s * DAYS + d}"></button></td>`).join("")}<td class="oo-tot" data-tot="${s}"></td></tr>`).join("");
  const foot = `<tfoot>${["D", "E"].map((k) => `<tr><th scope="row" class="oo-staff oo-cov__k">${k}</th>${Array.from({ length: DAYS }, (_, d) =>
    `<td class="oo-cov${d === 7 ? " oo-wk" : ""}" data-cov="${k}${d}"></td>`).join("")}<td></td></tr>`).join("")}</tfoot>`;
  table.insertAdjacentHTML("beforeend", head + `<tbody>${rows}</tbody>` + foot);
  const cells = [...table.querySelectorAll(".oo-cell")];
  /* one tab stop for the whole grid (roving tabindex); arrows move, Home/End jump within a row */
  let active = 0;
  cells.forEach((c, i) => { c.tabIndex = i === active ? 0 : -1; });
  const focusCell = (i) => {
    cells[active].tabIndex = -1;
    active = i;
    cells[active].tabIndex = 0;
    cells[active].focus();
  };
  table.addEventListener("keydown", (e) => {
    const b = e.target.closest(".oo-cell");
    if (!b) return;
    const i = Number(b.dataset.i), s = Math.floor(i / DAYS), d = i % DAYS;
    const to = {
      ArrowRight: s * DAYS + Math.min(DAYS - 1, d + 1),
      ArrowLeft: s * DAYS + Math.max(0, d - 1),
      ArrowDown: Math.min(STAFF - 1, s + 1) * DAYS + d,
      ArrowUp: Math.max(0, s - 1) * DAYS + d,
      Home: s * DAYS,
      End: s * DAYS + DAYS - 1
    }[e.key];
    if (to == null) return;
    e.preventDefault();
    focusCell(to);
  });
  table.addEventListener("focusin", (e) => {
    const b = e.target.closest(".oo-cell");
    if (b && Number(b.dataset.i) !== active) { cells[active].tabIndex = -1; active = Number(b.dataset.i); b.tabIndex = 0; }
  });
  const tots = [...table.querySelectorAll("[data-tot]")];
  const covs = {};
  table.querySelectorAll("[data-cov]").forEach((n) => { covs[n.dataset.cov] = n; });

  function paint(g) {
    for (let i = 0; i < N; i++) {
      const c = cells[i], v = g[i], l = locks[i];
      const st = l ? (l === LOCK_ABS ? "abs" : "req") : v === DAY ? "d" : v === EVE ? "e" : "off";
      if (c.dataset.st !== st) {
        c.dataset.st = st;
        c.textContent = l ? "×" : v === DAY ? "D" : v === EVE ? "E" : "";
        const s = Math.floor(i / DAYS) + 1, d = (i % DAYS) + 1;
        const what = l ? (l === LOCK_ABS ? T.lockAbs : T.lockReq) : v === DAY ? T.cellD : v === EVE ? T.cellE : T.cellOff;
        c.setAttribute("aria-label", T.cellLabel(`R-${String(s).padStart(2, "0")}`, d, what));
      }
    }
    for (let s = 0; s < STAFF; s++) {
      let t = 0;
      for (let d = 0; d < DAYS; d++) if (g[s * DAYS + d]) t++;
      tots[s].textContent = String(t);
    }
    for (let d = 0; d < DAYS; d++) {
      let nd = 0, ne = 0;
      for (let s = 0; s < STAFF; s++) { const v = g[s * DAYS + d]; if (v === DAY) nd++; else if (v === EVE) ne++; }
      const cd = covs["D" + d], ce = covs["E" + d];
      cd.textContent = String(nd); ce.textContent = String(ne);
      cd.dataset.short = String(nd < cfg.reqD); ce.dataset.short = String(ne < cfg.reqE);
    }
  }

  function report(g, extra = {}) {
    const r = evaluate(g, cfg, locks, null);
    out.hard.textContent = String(r.hard);
    out.hard.dataset.bad = String(r.hard > 0);
    out.soft.textContent = (r.over + r.spreadT * 3 + r.spreadE * 2).toFixed(0);
    out.fair.textContent = `${r.spreadT} / ${r.spreadE}`;
    if (extra.it != null) out.iter.textContent = extra.it.toLocaleString(lang === "en" ? "en-US" : "ko-KR");
    if (extra.ms != null) out.ms.textContent = `${extra.ms.toFixed(0)} ms`;
    if (extra.changed != null) out.changed.textContent = extra.changed === "scratch" ? T.scratch : extra.changed < 0 ? T.na : T.changed(extra.changed);
    out.seed.textContent = String(seed);
    return r;
  }

  function showProof() {
    const pr = countingProof(cfg, locks);
    if (!pr.infeasible) { out.proof.textContent = T.proofNone; out.proof.dataset.kind = "ok"; return pr; }
    const lines = pr.days.slice(0, 3).map((x) => T.proofDay(...x));
    if (pr.total > pr.cap) lines.push(T.proofTotal(pr.total, pr.cap));
    out.proof.textContent = `${T.proofHead} ${lines.join(" · ")}`;
    out.proof.dataset.kind = "bad";
    return pr;
  }

  const trace = [];
  function drawTrace() {
    if (!trace.length) { out.trace.setAttribute("points", ""); return; }
    const max = Math.log10(Math.max(...trace.map((t) => t[1])) + 1);
    const pts = trace.map(([x, c]) => `${(x * 300).toFixed(1)},${(6 + (1 - Math.log10(c + 1) / (max || 1)) * 64).toFixed(1)}`);
    out.trace.setAttribute("points", pts.join(" "));
  }

  function solve({ scratch = false } = {}) {
    const my = ++token;
    const prev = Uint8Array.from(grid);
    let start = grid;
    if (scratch) {
      seed += 1;
      const r = rng32(seed * 7919);
      start = Uint8Array.from({ length: N }, () => (r() < 0.45 ? 0 : r() < 0.6 ? DAY : EVE));
    }
    const iters = scratch ? 42000 : 18000;
    const gen = anneal({
      start, cfg, locks, ref: scratch ? null : prev, seed,
      iters, t0: scratch ? 30 : 4, t1: 0.05
    });
    trace.length = 0;
    showProof();
    root.dataset.state = "solving";
    out.status.textContent = `${T.solving}…`;
    let ms = 0;

    const finish = (best) => {
      grid = Uint8Array.from(best);
      let changed = 0;
      for (let i = 0; i < N; i++) if (prev[i] !== grid[i]) changed++;
      if (scratch) changed = "scratch"; // vs. a discarded grid the count means nothing
      paint(grid);
      const r = report(grid, { changed });
      root.dataset.state = r.hard === 0 ? "feasible" : "violations";
      out.status.textContent = r.hard === 0 ? T.feasible(0)
        : countingProof(cfg, locks).infeasible ? T.infeasible(r.hard) : T.notFound(r.hard);
      drawTrace();
    };

    if (reducedMotion) {
      const t0 = performance.now();
      let last;
      for (const step of gen) { last = step; trace.push([step.it / iters, step.bestC]); }
      ms = performance.now() - t0;
      report(last.best, { it: last.it, ms });
      finish(last.best);
      return;
    }
    const tick = () => {
      if (my !== token) return;
      const t0 = performance.now();
      let step = gen.next().value;
      trace.push([step.it / iters, step.bestC]);
      // ~10 ms of search per frame, so slow devices still finish in a similar wall time
      while (!step.done && performance.now() - t0 < 10) {
        step = gen.next().value;
        trace.push([step.it / iters, step.bestC]);
      }
      ms += performance.now() - t0;
      if (step.done) { report(step.best, { it: step.it, ms }); finish(step.best); return; }
      paint(step.best);
      report(step.best, { it: step.it, ms });
      drawTrace();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const resolveSoon = () => {
    clearTimeout(pending);
    pending = setTimeout(() => solve(), reducedMotion ? 0 : 220);
  };

  /* --- controls --- */
  const bindRange = (el, key) => {
    const o = root.querySelector(`output[for="${el.id}"]`);
    const sync = () => { cfg = { ...cfg, [key]: Number(el.value) }; if (o) o.textContent = el.value; };
    el.addEventListener("input", () => { sync(); paint(grid); showProof(); resolveSoon(); });
    sync();
  };
  bindRange(ctrl.reqD, "reqD");
  bindRange(ctrl.reqE, "reqE");
  bindRange(ctrl.maxRun, "maxRun");

  ctrl.noED.addEventListener("click", () => {
    const on = ctrl.noED.getAttribute("aria-pressed") !== "true";
    ctrl.noED.setAttribute("aria-pressed", String(on));
    cfg = { ...cfg, noED: on };
    resolveSoon();
  });

  table.addEventListener("click", (e) => {
    const b = e.target.closest(".oo-cell");
    if (!b) return;
    const i = Number(b.dataset.i);
    const next = Uint8Array.from(locks);
    next[i] = next[i] ? 0 : LOCK_REQ;
    locks = next;
    paint(grid);
    showProof();
    resolveSoon();
  });

  ctrl.solve.addEventListener("click", () => solve({ scratch: true }));
  ctrl.absence.addEventListener("click", () => {
    absences += 1; // deterministic: same shown seed + same click count -> same absences
    const r = rng32(seed * 31 + absences * 9973);
    const next = Uint8Array.from(locks);
    for (let k = 0; k < 2; k++) {
      const s = (r() * STAFF) | 0, d0 = (r() * (DAYS - 2)) | 0, len = 2 + ((r() * 2) | 0);
      for (let d = d0; d < Math.min(DAYS, d0 + len); d++) next[s * DAYS + d] = LOCK_ABS;
    }
    locks = next;
    paint(grid);
    showProof();
    solve();
  });
  ctrl.reset.addEventListener("click", () => {
    cfg = { ...DEFAULTS };
    ctrl.reqD.value = DEFAULTS.reqD; ctrl.reqE.value = DEFAULTS.reqE; ctrl.maxRun.value = DEFAULTS.maxRun;
    root.querySelectorAll("output[for]").forEach((o) => { o.textContent = root.querySelector(`#${o.htmlFor}`)?.value ?? ""; });
    ctrl.noED.setAttribute("aria-pressed", "true");
    locks = new Uint8Array(N);
    grid = new Uint8Array(N);
    seed = 7;
    absences = 0;
    solve({ scratch: true });
  });

  paint(grid);
  report(grid, { changed: -1 });

  /* show the edge fade + swipe hint only when the roster actually overflows */
  const scroller = $(".oo-grid-scroll"), wrap = $(".oo-grid-wrap");
  if (scroller && wrap) {
    const sync = () => {
      const over = scroller.scrollWidth - scroller.clientWidth > 2;
      wrap.dataset.overflow = String(over);
      wrap.dataset.end = String(!over || scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 2);
    };
    new ResizeObserver(sync).observe(scroller);
    scroller.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  // first solve when the lab scrolls into view (no work for visitors who never get there)
  const io = new IntersectionObserver(([en]) => {
    if (en.isIntersecting) { io.disconnect(); seed = 6; solve({ scratch: true }); }
  }, { rootMargin: "200px 0px" });
  io.observe(root);

  return { solve, get grid() { return grid; } };
}
