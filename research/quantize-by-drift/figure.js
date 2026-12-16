/* 그림 1: 같은 패킹 예산에서 네 배분의 완전 정밀도 대비 보존율.
   시뮬레이션이 아니다. arXiv:2610.09227 v1 의 보고값을 그대로 다시 그린다.
     봉인 모델 B₂↔₃ · B₃  : 표 5 (NDCG@10, FP32 포함)
     개발 모델 B₃         : 표 3 (NDCG@10, FP32 포함)
     개발 모델 B₂↔₃       : 표 22 (보존율만, 균일과 표류만 보고됨)
   보존율 = 보고된 NDCG@10 / 같은 표의 FP32 NDCG@10.
   계약: export default mount(host, ctx) -> { dispose }  (research.js mountFigure) */

const ARMS = ["u", "ls", "la", "d"];

/* 값: NDCG@10 (점). null = 그 표에 보고되지 않음 */
const SEALED = {
  b23: [
    { name: "mxbai-large", fp: 38.40, v: [5.30, 27.99, 27.99, 28.84], stratum: "graded" },
    { name: "MPNet-base", fp: 33.57, v: [1.04, 7.61, 7.61, 6.09], stratum: "dead" },
    { name: "GTE-base", fp: 36.02, v: [1.42, 1.01, 0.79, 2.44], stratum: "dead" }
  ],
  b3: [
    { name: "mxbai-large", fp: 38.40, v: [37.41, 34.83, 37.41, 36.42], stratum: "graded" },
    { name: "MPNet-base", fp: 33.57, v: [30.52, 16.75, 16.75, 29.67], stratum: "cliff" },
    { name: "GTE-base", fp: 36.02, v: [28.87, 1.21, 27.51, 27.85], stratum: "cliff" }
  ]
};
const DEV = {
  /* 표 22: 보존율 (FP32 대비 비율) */
  b23: [
    { name: "E5-base", fp: 34.58, r: [0.047, null, null, 0.197] },
    { name: "BGE-M3", fp: 31.50, r: [0.031, null, null, 0.754] },
    { name: "EmbGemma", fp: 38.52, r: [0.039, null, null, 0.879] },
    { name: "Qwen3-0.6B", fp: 34.97, r: [0.028, null, null, 0.097] },
    { name: "SKILLRET", fp: 33.74, r: [0.045, null, null, 0.182] }
  ],
  /* 표 3: NDCG@10 */
  b3: [
    { name: "E5-base", fp: 34.58, v: [31.24, 24.40, 31.24, 32.29] },
    { name: "BGE-M3", fp: 31.50, v: [27.67, 0.96, 21.38, 30.15] },
    { name: "EmbGemma", fp: 38.52, v: [36.13, 36.13, 36.13, 37.12] },
    { name: "Qwen3-0.6B", fp: 34.97, v: [31.00, 1.31, 27.05, 31.31] },
    { name: "SKILLRET", fp: 33.74, v: [29.01, 1.20, 29.01, 30.62] }
  ]
};

const COPY = {
  ko: {
    group: "그림 보기",
    sealed: "봉인 모델 (확인)", dev: "개발 모델 (탐색)",
    budget: "예산 압박",
    stops: ["B₃ 건강", "B₂↔₃ 압박"],
    arms: { u: "균일", ls: "LieQ-signed", la: "LieQ-abs", d: "표류 (제안)" },
    half: "사용 가능선 50%",
    strata: { graded: "경사", cliff: "절벽", dead: "전멸" },
    stratum: "층위",
    none: "보고 없음",
    sum: {
      "sealed-b3": "B₃: 표류는 세 모델 모두 LieQ-signed보다 높고 사용 가능선 위에 있지만, 균일보다 0.99, 0.85, 1.01점 낮습니다.",
      "sealed-b23": "B₂↔₃: MPNet-base와 GTE-base는 모든 배분이 사용 가능선 아래입니다. mxbai-large에서는 균일이 5.30으로 무너지고 표류는 28.84, LieQ-signed는 27.99를 지킵니다.",
      "dev-b3": "개발 B₃: 표류가 다섯 모델 모두에서 균일보다 높습니다. LieQ-signed는 BGE-M3, Qwen3-0.6B, SKILLRET에서 사용 가능선 아래로 떨어집니다.",
      "dev-b23": "개발 B₂↔₃: 균일은 다섯 모델 모두 5% 미만만 남깁니다. 표류는 BGE-M3와 EmbGemma에서 사용 가능하고 나머지 셋에서는 무너집니다."
    },
    src: { "sealed": "출처: 표 5", "dev-b3": "출처: 표 3", "dev-b23": "출처: 표 22 (균일과 표류만 보고)" },
    aria: "모델별 네 배분의 보존율 점 그림"
  },
  en: {
    group: "Figure view",
    sealed: "Sealed models (confirmation)", dev: "Development models (exploratory)",
    budget: "Budget pressure",
    stops: ["B₃ healthy", "B₂↔₃ stressed"],
    arms: { u: "Uniform", ls: "LieQ-signed", la: "LieQ-abs", d: "Drift (ours)" },
    half: "usability line 50%",
    strata: { graded: "graded", cliff: "cliff", dead: "dead" },
    stratum: "stratum",
    none: "not reported",
    sum: {
      "sealed-b3": "B₃: drift is above LieQ-signed and above the usability line on all three models, but below uniform by 0.99, 0.85 and 1.01 points.",
      "sealed-b23": "B₂↔₃: on MPNet-base and GTE-base every allocation is below the usability line. On mxbai-large uniform collapses to 5.30 while drift keeps 28.84 and LieQ-signed 27.99.",
      "dev-b3": "Development B₃: drift is above uniform on all five models. LieQ-signed falls below the usability line on BGE-M3, Qwen3-0.6B and SKILLRET.",
      "dev-b23": "Development B₂↔₃: uniform keeps under 5% on all five models. Drift is usable on BGE-M3 and EmbGemma and collapses on the other three."
    },
    src: { "sealed": "Source: Table 5", "dev-b3": "Source: Table 3", "dev-b23": "Source: Table 22 (uniform and drift only)" },
    aria: "Retention dot plot of four allocations per model"
  }
};

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const pct = (r) => `${(r * 100).toFixed(1)}%`;

function rowsFor(view, budget) {
  if (view === "sealed") {
    return SEALED[budget].map((m) => ({ ...m, r: m.v.map((x) => x / m.fp) }));
  }
  if (budget === "b3") return DEV.b3.map((m) => ({ ...m, r: m.v.map((x) => x / m.fp) }));
  return DEV.b23.map((m) => ({ ...m, v: null }));
}

export default function mount(host, { lang, reducedMotion }) {
  const L = COPY[lang] || COPY.ko;
  const state = { view: "sealed", budget: "b3" };
  const root = el("div", "qbdfig");
  root.style.setProperty("--qbdfig-dur", reducedMotion ? "0ms" : "var(--dur-slow)");

  /* 보기 전환 */
  const views = el("div", "qbdfig__views");
  views.setAttribute("role", "group");
  views.setAttribute("aria-label", L.group);
  const bSealed = el("button", "qbdfig__view", L.sealed);
  const bDev = el("button", "qbdfig__view", L.dev);
  [bSealed, bDev].forEach((b) => { b.type = "button"; views.append(b); });

  /* 예산 슬라이더 */
  const ctrl = el("div", "qbdfig__ctrl");
  const id = "qbdfig-budget";
  const label = el("label", "qbdfig__label", L.budget);
  label.htmlFor = id;
  const input = document.createElement("input");
  Object.assign(input, { id, type: "range", min: "0", max: "4", step: "4", value: "0" });
  const out = el("output", "qbdfig__out");
  out.htmlFor = id;
  const ticks = el("div", "qbdfig__ticks");
  ticks.setAttribute("aria-hidden", "true");
  L.stops.forEach((s) => ticks.append(el("span", "", s)));
  ctrl.append(label, input, out, ticks);

  /* 범례 */
  const legend = el("ul", "qbdfig__legend");
  ARMS.forEach((a) => {
    const li = el("li", `qbdfig__key qbdfig__key--${a}`);
    li.append(el("span", `qbdfig__mark qbdfig__mark--${a}`), el("span", "", L.arms[a]));
    legend.append(li);
  });
  const halfKey = el("li", "qbdfig__key qbdfig__key--half");
  halfKey.append(el("span", "qbdfig__mark qbdfig__mark--half"), el("span", "", L.half));
  legend.append(halfKey);

  /* 행 */
  const list = el("ul", "qbdfig__rows");
  list.setAttribute("aria-label", L.aria);

  const summary = el("p", "qbdfig__sum");
  summary.setAttribute("aria-live", "polite");
  const src = el("p", "qbdfig__src");

  root.append(views, ctrl, legend, list, summary, src);
  host.append(root);

  /* 같은 개수의 행은 DOM 을 다시 만들지 않고 transform 만 바꾼다 */
  let built = { view: null, nodes: [] };

  function buildRows(rows) {
    list.replaceChildren();
    built.nodes = rows.map(() => {
      const li = el("li", "qbdfig__row");
      const head = el("div", "qbdfig__head");
      const name = el("span", "qbdfig__name");
      name.lang = "en";
      const meta = el("span", "qbdfig__meta");
      head.append(name, meta);
      const track = el("div", "qbdfig__track");
      track.setAttribute("aria-hidden", "true");
      track.append(el("span", "qbdfig__halfline"));
      const lanes = ARMS.map((a) => {
        const lane = el("div", `qbdfig__lane qbdfig__lane--${a}`);
        const rail = el("div", "qbdfig__rail");
        rail.append(el("span", `qbdfig__mark qbdfig__mark--${a}`));
        const stem = el("span", "qbdfig__stem");
        lane.append(stem, rail);
        track.append(lane);
        return { lane, rail, stem };
      });
      const vals = el("ul", "qbdfig__vals");
      const valNodes = ARMS.map((a) => {
        const v = el("li", `qbdfig__val qbdfig__val--${a}`);
        vals.append(v);
        return v;
      });
      li.append(head, track, vals);
      list.append(li);
      return { name, meta, lanes, valNodes };
    });
  }

  function render() {
    const key = `${state.view}-${state.budget}`;
    const rows = rowsFor(state.view, state.budget);
    if (built.view !== state.view) {
      buildRows(rows);
      built.view = state.view;
    }
    bSealed.setAttribute("aria-pressed", String(state.view === "sealed"));
    bDev.setAttribute("aria-pressed", String(state.view === "dev"));
    out.textContent = L.stops[state.budget === "b3" ? 0 : 1];
    input.setAttribute("aria-valuetext", out.textContent);

    rows.forEach((m, i) => {
      const n = built.nodes[i];
      n.name.textContent = m.name;
      const meta = [`FP32 ${m.fp.toFixed(2)}`];
      if (m.stratum) meta.push(`${L.stratum} ${L.strata[m.stratum]}`);
      n.meta.textContent = meta.join(" · ");
      ARMS.forEach((a, j) => {
        const r = m.r[j];
        const { lane, rail, stem } = n.lanes[j];
        const has = r != null;
        lane.dataset.empty = has ? "0" : "1";
        lane.dataset.below = has && r < 0.5 ? "1" : "0";
        const x = has ? Math.max(0, Math.min(r, 1)) : 0;
        rail.style.transform = `translateX(${(x * 100).toFixed(2)}%)`;
        stem.style.transform = `scaleX(${x.toFixed(4)})`;
        const valText = !has ? L.none : m.v ? `${pct(r)} (${m.v[j].toFixed(2)})` : pct(r);
        n.valNodes[j].textContent = `${L.arms[a]} ${valText}`;
        n.valNodes[j].dataset.below = lane.dataset.below;
      });
    });
    summary.textContent = L.sum[key];
    src.textContent = state.view === "sealed" ? L.src.sealed : L.src[key];
  }

  const onInput = () => { state.budget = input.value === "0" ? "b3" : "b23"; render(); };
  const onSealed = () => { state.view = "sealed"; render(); };
  const onDev = () => { state.view = "dev"; render(); };
  input.addEventListener("input", onInput);
  bSealed.addEventListener("click", onSealed);
  bDev.addEventListener("click", onDev);
  render();

  return {
    dispose() {
      input.removeEventListener("input", onInput);
      bSealed.removeEventListener("click", onSealed);
      bDev.removeEventListener("click", onDev);
      root.remove();
    }
  };
}
