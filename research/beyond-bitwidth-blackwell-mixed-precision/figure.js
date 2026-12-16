/* Figure 1: memory x gate inspector.
   Re-plots values reported in arXiv:2611.21974 v1 (FINAL-81: Table 6; DEV-80: Table 4 and Fig. 2(b))
   and re-applies the preregistered gates (§3.4) to them in the browser. No data is generated here. */

const LIMIT_MEM = 5.98;   // GiB, strict
const GATE = 0.90;        // tier and Korean retention
const GATE_D = -3;        // accuracy-change gates (points)
const GATE_FMT = 2;       // malformed-output rise (points)
const GATE_TPOT = 1.1;    // ratio to BF16

const SETS = {
  final: {
    label: { ko: "FINAL-81 (5,168 항목, 1회 판독)", en: "FINAL-81 (5,168 items, read once)" },
    src: { ko: "표 6", en: "Table 6" },
    arms: [
      { id: "A81", name: "Mixed NVFP4A16 + W8", mem: 5.917, tier: 0.931, rko: 0.904, dacc: -0.3, dnum: -0.9, drea: -0.1, dfmt: 0.14, tpot: 0.939, lab: [-14, -12] },
      { id: "n4", name: "NVFP4 W4A4", mem: 5.977, tier: 0.887, rko: 0.821, dacc: -1.7, dnum: -1.3, drea: -3.9, dfmt: -0.18, tpot: 0.660, lab: [-26, 20] },
      { id: "B81", name: "INT4/INT3 mix", mem: 5.153, tier: 0.810, rko: 0.700, dacc: -6.7, dnum: -12.2, drea: -3.8, dfmt: 1.23, tpot: 0.863, lab: [12, -8] },
      { id: "w3", name: "GPTQ W3", mem: 4.864, tier: 0.748, rko: 0.643, dacc: -10.9, dnum: -20.8, drea: -8.3, dfmt: 2.92, tpot: 0.866, lab: [12, -8] }
    ]
  },
  dev: {
    label: { ko: "DEV-80 (개발 세트)", en: "DEV-80 (development set)" },
    src: { ko: "표 4, 그림 2(b)", en: "Table 4, Fig. 2(b)" },
    arms: [
      { id: "NVFP4A16+W8", name: "NVFP4 W4A16 + W8 units", mem: 6.009, tier: 0.941, rko: null, lab: [-104, -12], src: "fig" },
      { id: "NVFP4A16", name: "NVFP4 W4A16, BF16 head", mem: 6.009, tier: 0.939, rko: null, lab: [-72, 2], src: "fig" },
      { id: "W4+W8", name: "W4 + W8 units + W8 head", mem: 5.980, tier: 0.926, rko: 0.908, drea: -5.1, lab: [-58, 14] },
      { id: "W4", name: "GPTQ W4", mem: 5.684, tier: 0.909, rko: 0.864, drea: -8.7, lab: [-30, -10] },
      { id: "n4", name: "NVFP4 W4A4", mem: 5.977, tier: 0.894, rko: 0.838, drea: -3.9, lab: [-26, 20] },
      { id: "INT4/3", name: "INT4/INT3 mix (D80)", mem: 5.191, tier: 0.856, rko: 0.783, drea: -0.9, lab: [12, -8] },
      { id: "W3", name: "GPTQ W3", mem: 4.864, tier: 0.753, rko: 0.634, drea: -23.8, lab: [12, -8] }
    ]
  }
};

const TXT = {
  ko: {
    set: "세트", metric: "세로축", tier: "tier (교사 정답 유지율)", rko: "한국어 유지율 r_ko",
    tierS: "tier", rkoS: "r_ko", arms: "구성 고르기",
    mem: "메모리", memLimit: "< 5.98 GiB", pass: "통과", fail: "미달", edge: "경계",
    edgeNote: "보고값이 반올림으로 한도와 같아, 표시된 자릿수로는 엄격 부등호를 판정할 수 없습니다.",
    noKo: "논문에 이 구성의 한국어 유지율이 보고되지 않아 이 축에서는 빠집니다.",
    six: "품질 게이트 6개 중 미달", serving: "서빙 게이트", verdict: "판정",
    allPass: "모든 게이트 통과", someFail: "게이트 미달", partial: "이 세트에서 보고된 축만 판정",
    source: "출처", plotted: "그림 2(b) 의 그려진 값, §5.7", xAxis: "실측 가중치 적재 메모리 (GiB)",
    srTable: "보고값 표", omitted: "이 축에서 제외된 구성"
  },
  en: {
    set: "Set", metric: "Vertical axis", tier: "tier (teacher-correct retention)", rko: "Korean retention r_ko",
    tierS: "tier", rkoS: "r_ko", arms: "Pick a configuration",
    mem: "Memory", memLimit: "< 5.98 GiB", pass: "pass", fail: "fails", edge: "boundary",
    edgeNote: "The reported value rounds to the limit, so the strict inequality cannot be decided at the printed precision.",
    noKo: "The paper reports no Korean retention for this configuration, so it is left out on this axis.",
    six: "quality gates failed (of six)", serving: "serving gates", verdict: "Verdict",
    allPass: "passes every gate", someFail: "fails a gate", partial: "judged only on the axes reported for this set",
    source: "Source", plotted: "plotted values in Fig. 2(b), §5.7", xAxis: "measured weight-loading memory (GiB)",
    srTable: "reported values", omitted: "left out on this axis"
  }
};

const NS = "http://www.w3.org/2000/svg";
const W = 560, H = 330, L = 56, R = 540, T = 20, B = 290;
const X0 = 4.7, X1 = 6.1, Y0 = 0.6, Y1 = 0.98;
const sx = (m) => L + ((m - X0) / (X1 - X0)) * (R - L);
const sy = (v) => B - ((v - Y0) / (Y1 - Y0)) * (B - T);

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "text") n.textContent = v;
    else if (v != null) n.setAttribute(k, v);
  }
  n.append(...kids.filter(Boolean));
  return n;
}
function sv(tag, attrs = {}, text) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
}
const fmt = (v, d = 3) => (v == null ? "n/a" : (v > 0 && d === 1 ? "+" : "") + v.toFixed(d)).replace("-", "−");

/* Gate logic: the same thresholds as §4 of the page (paper §3.4). */
export function memVerdict(mem) {
  if (mem.toFixed(2) === LIMIT_MEM.toFixed(2) && mem >= LIMIT_MEM) return "edge";
  return mem < LIMIT_MEM ? "pass" : "fail";
}
export function qualityFails(a) {
  const checks = [a.tier >= GATE, a.rko >= GATE, a.dacc >= GATE_D, a.dnum >= GATE_D, a.drea >= GATE_D, a.dfmt <= GATE_FMT];
  return checks.filter((ok) => !ok).length;
}

export default function mount(host, ctx) {
  const lang = ctx.lang === "en" ? "en" : "ko";
  const tx = TXT[lang];
  const state = { set: "final", metric: "tier", sel: "A81" };

  const root = el("div", { class: "bbw-fig" });

  /* controls */
  const seg = (name, label, opts) => {
    const g = el("div", { class: "bbw-seg", role: "group", "aria-label": label });
    g.append(el("span", { class: "bbw-seg__k", "aria-hidden": "true", text: label }));
    for (const [val, text] of opts) {
      const b = el("button", { type: "button", class: "bbw-seg__b", "data-k": name, "data-v": val, "aria-pressed": "false", text });
      b.addEventListener("click", () => { state[name] = val; if (name === "set") state.sel = SETS[val].arms[0].id; render(); });
      g.append(b);
    }
    return g;
  };
  const ctrl = el("div", { class: "bbw-ctrl" },
    seg("set", tx.set, [["final", "FINAL-81"], ["dev", "DEV-80"]]),
    seg("metric", tx.metric, [["tier", tx.tierS], ["rko", tx.rkoS]])
  );

  /* chart */
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, class: "bbw-chart", role: "img" });
  const svgTitle = sv("title", { id: "bbw-chart-t" });
  svg.setAttribute("aria-labelledby", "bbw-chart-t");
  const okZone = sv("rect", { class: "bbw-zone", x: L, y: T, width: sx(LIMIT_MEM) - L, height: sy(GATE) - T });
  const axes = sv("g", { class: "bbw-axes" });
  axes.append(sv("path", { d: `M${L} ${B}H${R}M${L} ${T}V${B}` }));
  for (let m = 4.8; m <= 6.01; m += 0.2) {
    const x = sx(m);
    axes.append(sv("path", { class: "bbw-tick", d: `M${x} ${B}v5` }));
    axes.append(sv("text", { x, y: B + 18, "text-anchor": "middle" }, m.toFixed(1)));
  }
  for (let v = 0.6; v <= 0.951; v += 0.05) {
    const y = sy(v);
    axes.append(sv("path", { class: "bbw-tick", d: `M${L - 5} ${y}h5` }));
    axes.append(sv("text", { x: L - 9, y: y + 4, "text-anchor": "end" }, v.toFixed(2)));
  }
  axes.append(sv("text", { class: "bbw-axis-t", x: (L + R) / 2, y: H - 4, "text-anchor": "middle" }, tx.xAxis));
  const yLabel = sv("text", { class: "bbw-axis-t", x: L + 4, y: T - 6 });
  axes.append(yLabel);
  const limit = sv("g", { class: "bbw-limit" },
  );
  limit.append(sv("path", { d: `M${sx(LIMIT_MEM)} ${T}V${B}` }), sv("text", { x: sx(LIMIT_MEM) - 4, y: B - 8, "text-anchor": "end" }, "5.98 GiB"));
  const gate = sv("g", { class: "bbw-gate-l" });
  gate.append(sv("path", { d: `M${L} ${sy(GATE)}H${R}` }), sv("text", { x: L + 6, y: sy(GATE) + 15 }, "0.90"));
  const pts = sv("g", { class: "bbw-pts" });
  svg.append(svgTitle, okZone, axes, limit, gate, pts);

  /* arm list + readout */
  const list = el("ul", { class: "bbw-arms", "aria-label": tx.arms });
  const out = el("div", { class: "bbw-read", "aria-live": "polite" });
  const side = el("div", { class: "bbw-side" }, el("p", { class: "bbw-side__k", text: tx.arms }), list, out);
  const body = el("div", { class: "bbw-fig__body" }, el("div", { class: "bbw-fig__chart" }, svg), side);
  root.append(ctrl, body);

  if (ctx.reducedMotion) root.classList.add("bbw-fig--still");

  const shown = () => SETS[state.set].arms.filter((a) => a[state.metric] != null);

  function pick(id) { state.sel = id; render(); }

  function readout(a) {
    const set = SETS[state.set];
    const mv = memVerdict(a.mem);
    const rows = [];
    const row = (k, v, verdict) => rows.push(el("div", { class: `bbw-read__row bbw-v--${verdict}` },
      el("dt", { text: k }), el("dd", {}, el("span", { class: "bbw-read__val", text: v }), el("span", { class: "bbw-read__tag", text: tx[verdict] }))));
    row(`${tx.mem} ${tx.memLimit}`, `${a.mem.toFixed(3)} GiB`, mv);
    row(`tier ≥ 0.90`, fmt(a.tier), a.tier >= GATE ? "pass" : "fail");
    if (a.rko != null) row(`r_ko ≥ 0.90`, fmt(a.rko), a.rko >= GATE ? "pass" : "fail");
    if (a.drea != null) row(`Δrea ≥ −3`, fmt(a.drea, 1), a.drea >= GATE_D ? "pass" : "fail");
    if (state.set === "final") {
      row(`TPOT ≤ 1.1×`, fmt(a.tpot), a.tpot <= GATE_TPOT ? "pass" : "fail");
    }
    let verdict;
    if (state.set === "final") {
      const qf = qualityFails(a);
      const servingOk = mv === "pass" && a.tpot <= GATE_TPOT;
      verdict = `${qf} ${tx.six} · ${tx.serving}: ${servingOk ? tx.pass : tx.fail} → ${qf === 0 && servingOk ? tx.allPass : tx.someFail}`;
    } else {
      verdict = tx.partial;
    }
    const notes = [];
    if (mv === "edge") notes.push(el("p", { class: "bbw-read__note", text: tx.edgeNote }));
    const src = a.src === "fig" ? tx.plotted : set.src[lang];
    out.replaceChildren(
      el("p", { class: "bbw-read__name" }, el("b", { lang: "en", text: a.id }), " ", el("span", { lang: "en", text: a.name })),
      el("dl", { class: "bbw-read__dl" }, ...rows),
      el("p", { class: "bbw-read__verdict", text: `${tx.verdict}: ${verdict}` }),
      ...notes,
      el("p", { class: "bbw-read__src", text: `${tx.source}: arXiv:2611.21974 v1, ${src}` })
    );
  }

  function render() {
    root.querySelectorAll(".bbw-seg__b").forEach((b) => b.setAttribute("aria-pressed", String(state[b.dataset.k] === b.dataset.v)));
    const arms = shown();
    if (!arms.some((a) => a.id === state.sel)) state.sel = arms[0].id;
    root.dataset.set = state.set;
    root.dataset.metric = state.metric;
    yLabel.textContent = tx[state.metric];
    svgTitle.textContent = `${SETS[state.set].label.en}: memory against ${state.metric === "tier" ? "tier" : "Korean retention"}, ${arms.length} arms`;

    /* points: one <g> per arm id, moved with transform */
    const keep = new Set(arms.map((a) => a.id));
    pts.querySelectorAll("g[data-id]").forEach((g) => { if (!keep.has(g.dataset.id)) g.remove(); });
    for (const a of arms) {
      let g = pts.querySelector(`g[data-id="${CSS.escape(a.id)}"]`);
      if (!g) {
        g = sv("g", { "data-id": a.id, class: "bbw-pt" });
        g.append(sv("circle", { class: "bbw-pt__hit", r: 14 }), sv("circle", { class: "bbw-pt__dot", r: 6 }), sv("text", { class: "bbw-pt__lab" }));
        g.addEventListener("click", () => pick(a.id));
        pts.append(g);
      }
      const ok = memVerdict(a.mem) === "pass" && a[state.metric] >= GATE;
      g.setAttribute("transform", `translate(${sx(a.mem).toFixed(1)} ${sy(a[state.metric]).toFixed(1)})`);
      g.setAttribute("class", `bbw-pt${ok ? " is-ok" : ""}${a.id === state.sel ? " is-sel" : ""}`);
      const t = g.querySelector("text");
      t.textContent = a.id;
      t.setAttribute("x", a.lab[0]);
      t.setAttribute("y", a.lab[1]);
    }

    /* arm buttons */
    list.replaceChildren(...SETS[state.set].arms.map((a) => {
      const missing = a[state.metric] == null;
      const b = el("button", {
        type: "button", class: "bbw-arm", "aria-pressed": String(a.id === state.sel && !missing),
        "aria-disabled": missing ? "true" : null, lang: "en"
      }, el("span", { class: "bbw-arm__id", text: a.id }), el("span", { class: "bbw-arm__v", text: missing ? "n/a" : fmt(a[state.metric]) }));
      if (missing) b.title = tx.noKo;
      else b.addEventListener("click", () => pick(a.id));
      return el("li", {}, b);
    }));
    const omitted = SETS[state.set].arms.filter((a) => a[state.metric] == null);
    if (omitted.length) list.append(el("li", { class: "bbw-arms__note", text: tx.noKo }));

    readout(arms.find((a) => a.id === state.sel));
  }

  render();
  host.append(root);
  return { dispose() { root.remove(); } };
}
