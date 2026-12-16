/* 그림 1: 용량을 맞춘 비교 (arXiv:2610.27397 Table 1, tab:dose).
   모델과 D_func 구간을 고르면 그 구간에 떨어진 궤적 점들의 평균 변화(pp)를
   랭킹 목적(LambdaRank)과 레이블 없는 코사인 목적으로 나란히 보여준다.
   아래 숫자는 논문 표를 그대로 옮긴 것이고, 이 모듈은 아무것도 계산해 내지 않는다
   (gap 열만 표의 두 값의 차이로 다시 확인한다).

   그림 모듈 계약: export default mount(host, ctx) -> { dispose } */

const NS = "http://www.w3.org/2000/svg";

/* Table 1 (tab:dose). gap 은 표가 인쇄한 값이며 수치상 cosine − ranking 이다. */
const BINS = [[0, 0.05], [0.05, 0.10], [0.10, 0.20], [0.20, 0.35], [0.35, 0.50], [0.50, 0.75], [0.75, 1.01]];
const MODELS = {
  gemma: {
    name: "EmbeddingGemma-300m",
    rank: [0.88, 1.27, 0.09, -3.53, -12.18, -26.09, -71.63],
    cos: [1.19, 1.08, -3.97, -11.77, -13.55, -23.62, -69.52],
    gap: [0.31, -0.19, -4.07, -8.24, -1.37, 2.48, 2.11],
    tol: 1.51, verdict: "not_retrieval_specific", y: [5, -75], ticks: [0, -25, -50, -75], start: 6
  },
  e5: {
    name: "e5-base-v2",
    rank: [2.36, 5.60, 3.22],
    cos: [3.23, 5.23, -9.83],
    gap: [0.88, -0.37, -13.05],
    tol: 0.58, verdict: "control_worse", y: [7.5, -12.5], ticks: [5, 0, -5, -10], start: 2
  },
  bge: {
    name: "BGE-M3",
    rank: [1.85, 2.24, 3.91, 2.46],
    cos: [1.92, 3.22, 5.36, 5.35],
    gap: [0.07, 0.97, 1.45, 2.89],
    tol: 0.92, verdict: "retrieval_specific", y: [7, -1], ticks: [6, 4, 2, 0], start: 3
  }
};

const TXT = {
  ko: {
    aria: "선택한 모델의 D_func 구간별 평균 NDCG@10 변화. 랭킹 목적과 코사인 목적",
    model: "모델", dose: "용량 구간 (D_func)",
    rank: "랭킹 (LambdaRank)", cos: "코사인 (레이블 없음)", gap: "cosine − ranking", tol: "허용폭 (3σ_opt)",
    verdict: "비교기 판정 (모델 단위, 슬레이트 0)", none: "이 모델은 이 구간까지 측정되지 않았습니다", noneShort: "측정 안 함",
    xAxis: "D_func (보정 전 양자화 모델에서 움직인 거리)", yAxis: "NDCG@10 변화 (pp)",
    note: "D_func 는 모델끼리 비교할 수 없습니다. 모델마다 자기 축입니다."
  },
  en: {
    aria: "Mean NDCG@10 change per D_func bin for the selected model, ranking objective and cosine objective",
    model: "Model", dose: "Dose bin (D_func)",
    rank: "Ranking (LambdaRank)", cos: "Cosine (label-free)", gap: "cosine − ranking", tol: "Tolerance (3σ_opt)",
    verdict: "Comparator verdict (model, slate 0)", none: "This model was not measured out to this bin", noneShort: "not measured",
    xAxis: "D_func (distance moved from the uncalibrated quantized model)", yAxis: "NDCG@10 change (pp)",
    note: "D_func is not comparable across models. Each model is its own scale."
  }
};

const X0 = 64, X1 = 540, Y0 = 24, Y1 = 250, DMAX = 1.01;
const xOf = (d) => X0 + ((X1 - X0) * d) / DMAX;
const fmt = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2);

const el = (tag, attrs = {}, text) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
};

export default function mount(host, { lang, reducedMotion, isMobile }) {
  const L = TXT[lang] || TXT.ko;
  let key = "gemma";

  const root = document.createElement("div");
  root.className = "pcdfig";

  /* 모델 선택 */
  const pick = document.createElement("div");
  pick.className = "pcdfig__pick";
  pick.setAttribute("role", "group");
  pick.setAttribute("aria-label", L.model);
  const buttons = Object.entries(MODELS).map(([k, m]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pcdfig__model";
    b.dataset.model = k;
    b.textContent = m.name;
    pick.append(b);
    return b;
  });

  /* 그림 */
  const svg = el("svg", { viewBox: "0 0 560 300", role: "img", "aria-label": L.aria });
  const gBands = el("g", { class: "pcdfig__bands" });
  const gGrid = el("g", { class: "pcdfig__grid" });
  const cursor = el("rect", { x: 0, y: Y0, width: 1, height: Y1 - Y0, class: "pcdfig__cursor" });
  const gUnmeasured = el("g", { class: "pcdfig__void" });
  const zero = el("path", { class: "pcdfig__zero" });
  const harm = el("rect", { class: "pcdfig__harm", x: X0, width: X1 - X0 });
  const lineCos = el("polyline", { class: "pcdfig__line pcdfig__line--cos" });
  const lineRank = el("polyline", { class: "pcdfig__line pcdfig__line--rank" });
  const gDots = el("g");
  const xAxis = el("text", { x: X1, y: 292, "text-anchor": "end", class: "pcdfig__ax" }, isMobile ? "D_func" : L.xAxis);
  const yAxis = el("text", { x: 8, y: 14, class: "pcdfig__ax" }, isMobile ? "Δ NDCG@10 (pp)" : L.yAxis);
  svg.append(harm, gBands, cursor, gGrid, zero, gUnmeasured, lineCos, lineRank, gDots, xAxis, yAxis);
  BINS.forEach(([a]) => gBands.append(el("path", { d: `M${xOf(a).toFixed(1)} ${Y0}V${Y1}` })));
  gBands.append(el("path", { d: `M${X1} ${Y0}V${Y1}` }));
  [0, 0.25, 0.5, 0.75, 1].forEach((d) => {
    gBands.append(el("text", { x: xOf(d).toFixed(1), y: Y1 + 16, "text-anchor": "middle", class: "pcdfig__tick" }, d.toFixed(2)));
  });

  /* 범례 */
  const legend = document.createElement("ul");
  legend.className = "pcdfig__legend";
  legend.innerHTML = '<li data-s="rank"></li><li data-s="cos"></li>';
  legend.children[0].textContent = L.rank;
  legend.children[1].textContent = L.cos;

  /* 용량 슬라이더 + 판독 */
  const ctrl = document.createElement("div");
  ctrl.className = "pcdfig__ctrl";
  const id = "pcdfig-dose";
  ctrl.innerHTML = `
    <label for="${id}" class="pcdfig__label"></label>
    <input id="${id}" type="range" min="0" max="6" step="1" value="6">
    <output for="${id}" class="pcdfig__out"></output>`;
  ctrl.querySelector("label").textContent = L.dose;
  const input = ctrl.querySelector("input");
  const out = ctrl.querySelector("output");

  const read = document.createElement("dl");
  read.className = "pcdfig__read";
  read.setAttribute("aria-live", "polite");
  const rows = {};
  for (const k of ["rank", "cos", "gap", "tol", "verdict"]) {
    const d = document.createElement("div");
    d.className = "pcdfig__cell";
    d.dataset.k = k;
    const dt = document.createElement("dt");
    dt.textContent = L[k];
    const dd = document.createElement("dd");
    d.append(dt, dd);
    read.append(d);
    rows[k] = dd;
  }

  const note = document.createElement("p");
  note.className = "pcdfig__note";
  note.textContent = L.note;

  root.append(pick, svg, legend, ctrl, read, note);
  host.replaceChildren(root);

  let yOf = () => 0;

  const drawModel = () => {
    const m = MODELS[key];
    const [ymax, ymin] = m.y;
    yOf = (v) => Y0 + ((Y1 - Y0) * (ymax - v)) / (ymax - ymin);
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.model === key)));
    gGrid.replaceChildren(...m.ticks.flatMap((v) => [
      el("path", { d: `M${X0} ${yOf(v).toFixed(1)}H${X1}` }),
      el("text", { x: X0 - 8, y: (yOf(v) + 4).toFixed(1), "text-anchor": "end", class: "pcdfig__tick" }, v === 0 ? "0" : fmt(v).replace(".00", ""))
    ]));
    const z = yOf(0).toFixed(1);
    zero.setAttribute("d", `M${X0} ${z}H${X1}`);
    harm.setAttribute("y", z);
    harm.setAttribute("height", Math.max(0, Y1 - Number(z)).toFixed(1));
    const n = m.rank.length;
    const mid = BINS.slice(0, n).map(([a, b]) => xOf((a + b) / 2));
    lineRank.setAttribute("points", mid.map((x, i) => `${x.toFixed(1)},${yOf(m.rank[i]).toFixed(1)}`).join(" "));
    lineCos.setAttribute("points", mid.map((x, i) => `${x.toFixed(1)},${yOf(m.cos[i]).toFixed(1)}`).join(" "));
    gDots.replaceChildren(...mid.flatMap((x, i) => [
      el("circle", { cx: x.toFixed(1), cy: yOf(m.cos[i]).toFixed(1), r: 4, class: "pcdfig__dot pcdfig__dot--cos" }),
      el("circle", { cx: x.toFixed(1), cy: yOf(m.rank[i]).toFixed(1), r: 4.5, class: "pcdfig__dot pcdfig__dot--rank" })
    ]));
    gUnmeasured.replaceChildren();
    if (n < BINS.length) {
      const xa = xOf(BINS[n][0]);
      gUnmeasured.append(
        el("rect", { x: xa.toFixed(1), y: Y0, width: (X1 - xa).toFixed(1), height: Y1 - Y0 }),
        el("text", { x: ((xa + X1) / 2).toFixed(1), y: (Y0 + Y1) / 2, "text-anchor": "middle", class: "pcdfig__tick" }, isMobile ? L.noneShort : L.none)
      );
    }
    input.max = String(n - 1);
    rows.tol.textContent = `${m.tol.toFixed(2)} pp`;
    rows.verdict.textContent = m.verdict;
  };

  const drawDose = () => {
    const m = MODELS[key];
    const i = Math.min(Number(input.value), m.rank.length - 1);
    const [a, b] = BINS[i];
    out.textContent = `${a.toFixed(2)}–${b.toFixed(2)}`;
    cursor.style.transform = `translateX(${xOf(a).toFixed(1)}px) scaleX(${(xOf(b) - xOf(a)).toFixed(1)})`;
    rows.rank.textContent = `${fmt(m.rank[i])} pp`;
    rows.cos.textContent = `${fmt(m.cos[i])} pp`;
    rows.gap.textContent = `${fmt(m.gap[i])} pp`;
    gDots.querySelectorAll("circle").forEach((c, k) => c.classList.toggle("is-on", Math.floor(k / 2) === i));
  };

  const onPick = (e) => {
    const b = e.target.closest("[data-model]");
    if (!b || b.dataset.model === key) return;
    key = b.dataset.model;
    drawModel();
    input.value = String(MODELS[key].start);
    drawDose();
  };
  pick.addEventListener("click", onPick);
  input.addEventListener("input", drawDose);

  const style = document.createElement("style");
  const dur = reducedMotion ? "0ms" : "var(--dur)";
  style.textContent = `
    .pcdfig { padding: clamp(1rem, 0.6rem + 1.5vw, 1.8rem); display: grid; gap: 1rem; }
    .pcdfig__pick { display: flex; flex-wrap: wrap; gap: 0.4rem; }
    .pcdfig__model { min-height: 44px; padding: 0 1rem; border: 1px solid var(--rl-rule-strong); border-radius: 999px;
      background: transparent; color: var(--fg-2); font: inherit; font-family: var(--mono); font-size: var(--t-xs); cursor: pointer;
      transition: background-color ${dur} var(--ease), color ${dur} var(--ease), border-color ${dur} var(--ease); }
    .pcdfig__model:hover { color: var(--fg); border-color: var(--fg-3); }
    .pcdfig__model:focus-visible { outline: 2px solid var(--rl-accent); outline-offset: 2px; }
    .pcdfig__model[aria-pressed="true"] { background: var(--rl-accent); border-color: var(--rl-accent); color: var(--on-accent); }
    .pcdfig svg { display: block; width: 100%; height: auto; font-family: var(--mono); overflow: visible; }
    .pcdfig__bands path { stroke: var(--rl-rule); stroke-width: 1; stroke-dasharray: 2 4; }
    .pcdfig__grid path { stroke: var(--rl-rule); stroke-width: 1; }
    .pcdfig__tick, .pcdfig__ax { fill: var(--fg-3); font-size: 11px; }
    .pcdfig__ax { fill: var(--fg-2); }
    .pcdfig__zero { stroke: var(--fg-2); stroke-width: 1.2; }
    .pcdfig__harm { fill: var(--pcd-harm, var(--am)); opacity: 0.07; }
    .pcdfig__void rect { fill: var(--rl-paper-2); }
    .pcdfig__cursor { fill: var(--rl-accent); opacity: 0.13; transform-box: view-box; transform-origin: 0 0;
      transition: transform ${dur} var(--ease); }
    .pcdfig__line { fill: none; stroke-width: 2; stroke-linejoin: round; }
    .pcdfig__line--rank { stroke: var(--rl-accent); }
    .pcdfig__line--cos { stroke: var(--cy); stroke-dasharray: 5 4; }
    .pcdfig__dot { stroke: var(--rl-paper); stroke-width: 2; transform-box: fill-box; transform-origin: center;
      transition: transform ${dur} var(--ease); }
    .pcdfig__dot--rank { fill: var(--rl-accent); }
    .pcdfig__dot--cos { fill: var(--cy); }
    .pcdfig__dot.is-on { transform: scale(1.6); }
    .pcdfig__legend { display: flex; flex-wrap: wrap; gap: 0.4rem 1.4rem; margin: 0; padding: 0; list-style: none;
      font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
    .pcdfig__legend li::before { content: ""; display: inline-block; width: 1.4rem; height: 0; margin-right: 0.5rem;
      vertical-align: middle; border-top: 2px solid var(--rl-accent); }
    .pcdfig__legend li[data-s="cos"]::before { border-top: 2px dashed var(--cy); }
    .pcdfig__ctrl { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 0.4rem 1rem; }
    .pcdfig__label, .pcdfig__out { font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
    .pcdfig__out { min-width: 9ch; text-align: right; color: var(--fg); }
    .pcdfig input[type=range] { width: 100%; min-height: 44px; accent-color: var(--rl-accent); }
    .pcdfig__read { display: grid; grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr)); gap: 0; margin: 0;
      border-top: 1px solid var(--rl-rule-strong); }
    .pcdfig__cell { padding: 0.7rem 0.9rem 0.7rem 0; border-bottom: 1px solid var(--rl-rule); }
    .pcdfig__cell dt { font-family: var(--mono); font-size: var(--t-2xs, 0.72rem); letter-spacing: 0.06em; color: var(--fg-3); }
    .pcdfig__cell dd { margin: 0.2rem 0 0; font-family: var(--mono); font-size: var(--t-sm); color: var(--fg); font-variant-numeric: tabular-nums; }
    .pcdfig__cell[data-k="rank"] dd { color: var(--rl-accent); }
    .pcdfig__cell[data-k="cos"] dd { color: var(--cy); }
    .pcdfig__note { margin: 0; font-size: var(--t-xs); color: var(--fg-3); }
    @media (max-width: 599px) { .pcdfig__tick, .pcdfig__ax { font-size: 19px; } }
    @media (max-width: 479px) { .pcdfig__ctrl { grid-template-columns: minmax(0, 1fr) auto; } .pcdfig__label { grid-column: 1 / -1; } }`;
  root.prepend(style);

  drawModel();
  drawDose();

  return {
    dispose() {
      pick.removeEventListener("click", onPick);
      input.removeEventListener("input", drawDose);
      host.replaceChildren();
    }
  };
}
