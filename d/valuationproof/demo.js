/* ValuationProof · 브라우저 DCF 예시 (illustrative)
   교과서식 5년 DCF. 실제 엔진이 아니라 같은 아이디어(모든 숫자에 추적)를 보여 주는 장난감이다.
   출력마다 trace(식 + 입력 + 출처 태그)를 붙이고, 줄을 누르면 펼친다. */

const BASE = { rev0: 1000, da: 0.03, capex: 0.04, nwc: 0.10, tax: 0.22, netDebt: 180 };
const DEFAULTS = { growth: 8, margin: 18, wacc: 10, g: 2, mult: 8, method: "gordon" };

const T = {
  ko: {
    pvSum: "Σ 현재가치 FCF 1–5", pvTv: "현재가치 · 잔존가치", ev: "기업가치 (EV)", nd: "− 순차입금", eq: "주주가치",
    fcf: (y) => `FCF ${y}년차`, input: "입력", src: "출처", formula: "식",
    sliders: "슬라이더", synth: "가상 손익계산서 r.4 (기준 매출)", fixed: "고정 가정",
    ndSrc: "가상 차입금 명세 − 현금 (실사 엔진의 순차입금 정의)",
    impliedMult: (m) => `교차 확인 · 내재 출구 배수 ${m}x`, impliedG: (g) => `교차 확인 · 내재 영구성장률 ${g}%`,
    tvShare: (s) => `잔존가치 비중 ${s}%`, invalid: "WACC ≤ g: 영구성장 모형이 성립하지 않습니다",
    pick: "계산서의 줄을 누르면 그 숫자의 식과 입력이 여기에 펼쳐집니다.",
    gHead: "g →", mHead: "배수 →", wHead: "WACC ↓", na: "성립 안 함",
    sensG: "민감도 · 주주가치 (WACC × g)", sensM: "민감도 · 주주가치 (WACC × 출구 배수)",
    tvSrc: (m) => `슬라이더 (${m === "exit" ? "출구 배수" : "영구성장률"}, WACC)`
  },
  en: {
    pvSum: "Σ PV of FCF, years 1–5", pvTv: "PV of terminal value", ev: "Enterprise value (EV)", nd: "− Net debt", eq: "Equity value",
    fcf: (y) => `FCF year ${y}`, input: "input", src: "source", formula: "formula",
    sliders: "slider", synth: "synthetic income statement r.4 (base revenue)", fixed: "fixed assumption",
    ndSrc: "synthetic debt schedule − cash (net debt as the DD engine defines it)",
    impliedMult: (m) => `Cross-check · implied exit multiple ${m}x`, impliedG: (g) => `Cross-check · implied perpetual growth ${g}%`,
    tvShare: (s) => `terminal value share ${s}%`, invalid: "WACC ≤ g: the perpetual growth model does not hold",
    pick: "Press any line in the statement to unfold the formula and inputs behind that number.",
    gHead: "g →", mHead: "multiple →", wHead: "WACC ↓", na: "invalid",
    sensG: "Sensitivity · equity value (WACC × g)", sensM: "Sensitivity · equity value (WACC × exit multiple)",
    tvSrc: (m) => `slider (${m === "exit" ? "exit multiple" : "perpetual growth"}, WACC)`
  }
};

export function model(a) {
  const w = a.wacc / 100, g = a.g / 100, gr = a.growth / 100, m = a.margin / 100;
  const years = [];
  let prev = BASE.rev0;
  for (let y = 1; y <= 5; y++) {
    const rev = BASE.rev0 * Math.pow(1 + gr, y);
    const ebitda = rev * m;
    const da = rev * BASE.da;
    const ebit = ebitda - da;
    const nopat = ebit * (1 - BASE.tax);
    const capex = rev * BASE.capex;
    const dNwc = (rev - prev) * BASE.nwc;
    const fcf = nopat + da - capex - dNwc;
    const df = Math.pow(1 + w, y);
    years.push({ y, rev, ebitda, da, ebit, nopat, capex, dNwc, fcf, df, pv: fcf / df });
    prev = rev;
  }
  const last = years[4];
  const tvGordon = w > g ? last.fcf * (1 + g) / (w - g) : NaN;
  const tvExit = last.ebitda * a.mult;
  const tv = a.method === "exit" ? tvExit : tvGordon;
  const pvTv = tv / last.df;
  const pvSum = years.reduce((s, r) => s + r.pv, 0);
  const ev = pvSum + pvTv;
  const eq = ev - BASE.netDebt;
  // 교차 확인: 출구 배수 ↔ 내재 성장률
  const impliedMult = tvGordon / last.ebitda;
  const impliedG = (tvExit * w - last.fcf) / (tvExit + last.fcf);
  return { years, tv, pvTv, pvSum, ev, eq, impliedMult, impliedG, valid: Number.isFinite(ev) };
}

const fmt = (n, d = 0) => Number.isFinite(n) ? n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—";
const pct = (n) => (n * 100).toFixed(1);

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

export function createDemo(root, { lang = "ko", onChange } = {}) {
  if (!root) return null;
  const L = T[lang] || T.ko;
  const $ = (s) => root.querySelector(s);
  const inputs = { growth: $("#in-growth"), margin: $("#in-margin"), wacc: $("#in-wacc"), g: $("#in-g"), mult: $("#in-mult") };
  const outs = { growth: $("#out-growth"), margin: $("#out-margin"), wacc: $("#out-wacc"), g: $("#out-g"), mult: $("#out-mult") };
  const segBtns = [...root.querySelectorAll(".vp-seg__b")];
  const state = { ...DEFAULTS };
  let selected = "ev";
  let r = null;

  const traces = {
    ev: () => ({
      title: L.ev,
      lines: [
        [L.formula, `EV = Σ PV(FCF) + PV(TV) = ${fmt(r.pvSum, 1)} + ${fmt(r.pvTv, 1)} = ${fmt(r.ev, 1)}`]
      ],
      links: ["pvSum", "pvTv"]
    }),
    pvSum: () => ({
      title: L.pvSum,
      lines: r.years.map((y) => [L.fcf(y.y), `${fmt(y.fcf, 1)} ÷ (1 + ${state.wacc}%)^${y.y} = ${fmt(y.pv, 1)}`]),
      links: ["fcf5"]
    }),
    fcf5: () => {
      const y = r.years[4];
      return {
        title: L.fcf(5),
        lines: [
          [L.formula, `FCF = EBIT×(1−t) + D&A − CapEx − ΔNWC`],
          ["", `= ${fmt(y.ebit, 1)}×0.78 + ${fmt(y.da, 1)} − ${fmt(y.capex, 1)} − ${fmt(y.dNwc, 1)} = ${fmt(y.fcf, 1)}`],
          [L.input, `rev₅ = 1,000 × (1 + ${state.growth}%)^5 = ${fmt(y.rev, 1)} · EBITDA ${state.margin}% → ${fmt(y.ebitda, 1)}`],
          [L.src, `${L.synth} · ${L.sliders} · ${L.fixed}`]
        ]
      };
    },
    pvTv: () => {
      const y = r.years[4];
      const lines = state.method === "exit"
        ? [[L.formula, `TV = EBITDA₅ × ${state.mult}x = ${fmt(y.ebitda, 1)} × ${state.mult} = ${fmt(r.tv, 1)}`]]
        : [[L.formula, `TV = FCF₅ × (1 + g) ÷ (WACC − g) = ${fmt(y.fcf, 1)} × ${(1 + state.g / 100).toFixed(4)} ÷ ${((state.wacc - state.g) / 100).toFixed(4)} = ${fmt(r.tv, 1)}`]];
      lines.push(["", `PV(TV) = ${fmt(r.tv, 1)} ÷ ${y.df.toFixed(4)} = ${fmt(r.pvTv, 1)} · ${L.tvShare(Math.round(r.pvTv / r.ev * 100))}`]);
      lines.push([L.src, L.tvSrc(state.method)]);
      return { title: L.pvTv, lines, links: ["fcf5"] };
    },
    nd: () => ({ title: L.nd.replace("− ", ""), lines: [[L.input, fmt(BASE.netDebt, 1)], [L.src, L.ndSrc]] }),
    eq: () => ({ title: L.eq, lines: [[L.formula, `Equity = EV − net debt = ${fmt(r.ev, 1)} − ${fmt(BASE.netDebt, 1)} = ${fmt(r.eq, 1)}`]], links: ["ev", "nd"] })
  };

  // 계산서 줄
  const calc = $("#calc");
  const rows = [
    ["pvSum", L.pvSum, ""], ["pvTv", L.pvTv, ""], ["ev", L.ev, "total"], ["nd", L.nd, ""], ["eq", L.eq, "grand"]
  ];
  const rowBtns = {};
  rows.forEach(([key, label, kind]) => {
    const li = el("li", "vp-calc__row" + (kind ? ` vp-calc__row--${kind}` : ""));
    const b = el("button", "vp-calc__b");
    b.type = "button";
    b.dataset.key = key;
    b.append(el("span", "vp-calc__l", label), el("span", "vp-calc__v", "0"));
    b.addEventListener("click", () => select(key));
    li.append(b);
    calc.append(li);
    rowBtns[key] = b;
  });

  const traceBody = $("#trace-body");
  function renderTrace() {
    if (!r) return;
    const tr = traces[selected]?.();
    traceBody.replaceChildren();
    if (!tr || !r.valid) { traceBody.append(el("p", "vp-trace__hint", r.valid ? L.pick : L.invalid)); return; }
    traceBody.append(el("p", "vp-trace__t", tr.title));
    const dl = el("dl", "vp-trace__dl");
    tr.lines.forEach(([k, v]) => { dl.append(el("dt", null, k), el("dd", null, v)); });
    traceBody.append(dl);
    if (tr.links?.length) {
      const nav = el("p", "vp-trace__links");
      tr.links.forEach((k) => {
        const lb = el("button", "vp-trace__go", "↳ " + (k === "fcf5" ? L.fcf(5) : traces[k]().title));
        lb.type = "button";
        lb.addEventListener("click", () => select(k));
        nav.append(lb);
      });
      traceBody.append(nav);
    }
  }
  function select(key) {
    selected = key;
    Object.entries(rowBtns).forEach(([k, b]) => b.setAttribute("aria-pressed", String(k === key)));
    renderTrace();
  }

  // 가치 브리지 (SVG 폭포)
  const NS = "http://www.w3.org/2000/svg";
  const bars = $("#bridge-bars");
  function renderBridge() {
    bars.replaceChildren();
    if (!r.valid) return;
    const items = [
      ...r.years.map((y) => ({ v: y.pv, k: `${y.y}`, cls: "fcf" })),
      { v: r.pvTv, k: "TV", cls: "tv" },
      { v: r.ev, k: "EV", cls: "ev", total: true },
      { v: -BASE.netDebt, k: "ND", cls: "nd" },
      { v: r.eq, k: "EQ", cls: "eq", total: true }
    ];
    const max = Math.max(r.ev, 1);
    const H = 130, top = 12, colW = 480 / items.length;
    let run = 0;
    items.forEach((it, i) => {
      let y0, y1;
      if (it.total) { y0 = 0; y1 = it.v; run = it.v; }
      else { y0 = run; y1 = run + it.v; run = y1; }
      const lo = Math.min(y0, y1), hi = Math.max(y0, y1);
      const rect = document.createElementNS(NS, "rect");
      rect.setAttribute("x", (i * colW + colW * 0.18).toFixed(1));
      rect.setAttribute("width", (colW * 0.64).toFixed(1));
      rect.setAttribute("y", (top + H - (hi / max) * H).toFixed(1));
      rect.setAttribute("height", Math.max(1, ((hi - lo) / max) * H).toFixed(1));
      rect.setAttribute("class", `vp-bar vp-bar--${it.cls}`);
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", (i * colW + colW / 2).toFixed(1));
      t.setAttribute("y", "164");
      t.setAttribute("class", "vp-bar__k");
      t.textContent = it.k;
      bars.append(rect, t);
    });
  }

  // 민감도 표
  const sens = $("#sens");
  function renderSens() {
    const exit = state.method === "exit";
    const ws = [-2, -1, 0, 1, 2].map((d) => state.wacc + d);
    const cs = exit
      ? [-2, -1, 0, 1, 2].map((d) => state.mult + d)
      : [-1, -0.5, 0, 0.5, 1].map((d) => +(state.g + d).toFixed(2));
    const sensTitle = $("#sens-title");
    if (sensTitle) sensTitle.textContent = exit ? L.sensM : L.sensG;
    sens.replaceChildren();
    const head = el("tr");
    head.append(el("th", "vp-sens__corner", `${L.wHead} ${exit ? L.mHead : L.gHead}`));
    cs.forEach((c) => { const th = el("th", null, exit ? `${c.toFixed(1)}x` : `${c.toFixed(1)}%`); th.scope = "col"; head.append(th); });
    const thead = el("thead"); thead.append(head);
    const tbody = el("tbody");
    ws.forEach((w) => {
      const tr = el("tr");
      const th = el("th", null, `${w.toFixed(1)}%`); th.scope = "row"; tr.append(th);
      cs.forEach((c) => {
        const m = model(exit ? { ...state, wacc: w, mult: c } : { ...state, wacc: w, g: c, method: "gordon" });
        const ok = m.valid && (exit ? c > 0 : w > c);
        const td = el("td", null, ok ? fmt(m.eq) : "—");
        if (!ok) td.title = L.na;
        if (w === state.wacc && c === (exit ? state.mult : state.g)) td.className = "is-base";
        tr.append(td);
      });
      tbody.append(tr);
    });
    sens.append(thead, tbody);
  }

  function update() {
    for (const k of Object.keys(inputs)) state[k] = parseFloat(inputs[k].value);
    outs.growth.value = `${state.growth.toFixed(1)}%`;
    outs.margin.value = `${state.margin.toFixed(1)}%`;
    outs.wacc.value = `${state.wacc.toFixed(1)}%`;
    outs.g.value = `${state.g.toFixed(2)}%`;
    outs.mult.value = `${state.mult.toFixed(1)}x`;
    root.dataset.method = state.method;
    segBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.method === state.method)));

    r = model(state);
    $("#big-equity").textContent = r.valid ? fmt(r.eq) : "—";
    const mini = $("#mini-equity");
    if (mini) mini.textContent = r.valid ? fmt(r.eq) : "—";
    $("#cross").textContent = !r.valid ? L.invalid
      : state.method === "exit" ? L.impliedG(pct(r.impliedG)) : L.impliedMult(r.impliedMult.toFixed(1));
    const vals = { pvSum: r.pvSum, pvTv: r.pvTv, ev: r.ev, nd: BASE.netDebt, eq: r.eq };
    Object.entries(vals).forEach(([k, v]) => { rowBtns[k].querySelector(".vp-calc__v").textContent = fmt(v, 1); });
    renderBridge();
    renderSens();
    renderTrace();
    if (r.valid) onChange?.({ pv: r.years.map((y) => y.pv), pvTv: r.pvTv, ev: r.ev, netDebt: BASE.netDebt });
  }

  Object.values(inputs).forEach((i) => i.addEventListener("input", update));
  segBtns.forEach((b) => b.addEventListener("click", () => { state.method = b.dataset.method; update(); }));
  $(".vp-reset").addEventListener("click", () => {
    for (const k of Object.keys(inputs)) inputs[k].value = DEFAULTS[k];
    state.method = DEFAULTS.method;
    update();
  });

  select("ev");
  update();
  return { get result() { return r; } };
}
