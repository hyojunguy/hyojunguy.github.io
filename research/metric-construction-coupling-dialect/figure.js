/* 그림 1: MCC 스윕 (논문 표 tab:mcc, arXiv:2610.00164 v1 §6.4).
   모든 수치는 논문 보고값을 그대로 옮긴 것이다. 보간하거나 새로 계산하지 않는다.
   (구간 폭 = 보고된 상한 - 하한의 단순 뺄셈만 한다.)
   계약: export default mount(host, ctx) -> { dispose } */

const LEVELS = [
  { mcc: "0.00", w: "0.00", gap: 0.0146, ci: [0.0084, 0.0210], rec: -54.8, ri: [-191.4, 9.5] },
  { mcc: "0.25", w: "0.37", gap: 0.0213, ci: [0.0146, 0.0281], rec: -0.9,  ri: [-70.4, 40.9] },
  { mcc: "0.50", w: "0.64", gap: 0.0281, ci: [0.0218, 0.0343], rec: 32.8,  ri: [-7.9, 63.9] },
  { mcc: "0.75", w: "0.84", gap: 0.0357, ci: [0.0301, 0.0413], rec: 58.6,  ri: [30.2, 79.6] },
  { mcc: "1.00", w: "1.00", gap: 0.0449, ci: [0.0395, 0.0500], rec: 84.8,  ri: [73.7, 96.8] }
];
const NS = "http://www.w3.org/2000/svg";
const W = 330, H = 262, X0 = 70, DX = 60, YT = 36, YB = 212;

const el = (tag, attrs = {}, text) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
};
const xOf = (i) => X0 + i * DX;
const fmtTick = (v) => `${v < 0 ? "−" : ""}${Math.abs(v)}%`;
const fmtPct = (v) => `${v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}%`;
const fmtGap = (v) => `+${v.toFixed(4)}`;

/* 한 패널: y 축 눈금, 점과 오차 막대, 선택 커서 */
function panel({ title, aria, yOf, ticks, tickFmt, point, lo, hi, refs = [] }) {
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": aria, class: "mcfig__svg" });
  svg.append(el("text", { x: 8, y: 14, class: "mcfig__title" }, title));
  ticks.forEach((t) => {
    const y = yOf(t);
    svg.append(el("line", { x1: X0 - 16, x2: W - 10, y1: y, y2: y, class: "mcfig__grid" }));
    svg.append(el("text", { x: X0 - 20, y: y + 4, "text-anchor": "end", class: "mcfig__tick" }, tickFmt(t)));
  });
  refs.forEach(({ v, label, cls, at = 0 }) => {
    const y = yOf(v);
    svg.append(el("line", { x1: X0 - 16, x2: W - 10, y1: y, y2: y, class: `mcfig__ref ${cls}` }));
    svg.append(el("text", { x: xOf(at) + 8, y: y - 5, class: `mcfig__reflabel ${cls}` }, label));
  });
  const cursor = el("rect", { x: -14, y: YT - 6, width: 28, height: YB - YT + 12, class: "mcfig__cursor" });
  svg.append(cursor);
  const marks = LEVELS.map((d, i) => {
    const g = el("g", { class: "mcfig__mark" });
    const x = xOf(i);
    g.append(el("line", { x1: x, x2: x, y1: yOf(hi(d)), y2: yOf(lo(d)), class: "mcfig__bar" }));
    g.append(el("line", { x1: x - 5, x2: x + 5, y1: yOf(hi(d)), y2: yOf(hi(d)), class: "mcfig__bar" }));
    g.append(el("line", { x1: x - 5, x2: x + 5, y1: yOf(lo(d)), y2: yOf(lo(d)), class: "mcfig__bar" }));
    g.append(el("circle", { cx: x, cy: yOf(point(d)), r: 5, class: "mcfig__dot" }));
    svg.append(g);
    svg.append(el("text", { x, y: YB + 22, "text-anchor": "middle", class: "mcfig__tick" }, d.mcc));
    return g;
  });
  svg.append(el("text", { x: (X0 + xOf(4)) / 2, y: YB + 42, "text-anchor": "middle", class: "mcfig__axis" }, "MCC"));
  return { svg, marks, cursor };
}

export default function mount(host, { lang, reducedMotion }) {
  const en = lang === "en";
  const L = en
    ? { label: "Metric-construction coverage (MCC)", t1: "SK4 dialectness recovery", t2: "Separation: arm R − base",
        a1: "SK4 dialectness recovery at five MCC levels, median and 2.5 to 97.5 percentile over 200 evaluator inventories",
        a2: "Dialectness gap between the real-data arm and base at five MCC levels, item bootstrap 95% CI",
        r100: "arm R = 100%", r0: "base = 0%", zero: "evaluator blind",
        k: ["MCC", "MCC_w", "SK4 recovery", "2.5–97.5 pct", "interval width", "arm R − base", "95% CI (items)"],
        pts: "pts" }
    : { label: "평가-구성 겹침 (MCC)", t1: "SK4 방언성 회복률", t2: "변별 폭: arm R − base",
        a1: "다섯 MCC 수준에서 SK4 의 방언성 회복률. 200 개 평가 어휘의 중앙값과 2.5–97.5 백분위",
        a2: "다섯 MCC 수준에서 실제 데이터 조건과 기반 모델의 방언성 차이. 문항 부트스트랩 95% 신뢰구간",
        r100: "arm R = 100%", r0: "base = 0%", zero: "평가기가 못 가르는 선",
        k: ["MCC", "MCC_w", "SK4 회복률", "2.5–97.5 백분위", "구간 폭", "arm R − base", "95% CI (문항)"],
        pts: "포인트" };

  const recY = (v) => YT + ((100 - v) / 300) * (YB - YT);        // [-200, 100]
  const gapY = (v) => YT + ((0.06 - v) / 0.06) * (YB - YT);       // [0, 0.06]

  const left = panel({
    title: L.t1, aria: L.a1, yOf: recY, ticks: [-200, -100], tickFmt: fmtTick,
    point: (d) => d.rec, lo: (d) => d.ri[0], hi: (d) => d.ri[1],
    refs: [{ v: 100, label: L.r100, cls: "mcfig__ref--r", at: 0 }, { v: 0, label: L.r0, cls: "mcfig__ref--b", at: 3 }]
  });
  const right = panel({
    title: L.t2, aria: L.a2, yOf: gapY, ticks: [0.02, 0.04, 0.06], tickFmt: (t) => t.toFixed(2),
    point: (d) => d.gap, lo: (d) => d.ci[0], hi: (d) => d.ci[1],
    refs: [{ v: 0, label: L.zero, cls: "mcfig__ref--b", at: 0 }]
  });
  right.svg.classList.add("mcfig__svg--gap");

  const root = document.createElement("div");
  root.className = "mcfig";
  const plots = document.createElement("div");
  plots.className = "mcfig__plots";
  plots.append(left.svg, right.svg);

  const ctrl = document.createElement("div");
  ctrl.className = "mcfig__ctrl";
  const id = "mcfig-level";
  const label = document.createElement("label");
  label.htmlFor = id;
  label.className = "mcfig__label";
  label.textContent = L.label;
  const input = document.createElement("input");
  Object.assign(input, { id, type: "range", min: "0", max: "4", step: "1", value: "2" });
  input.setAttribute("aria-describedby", "mcfig-read");
  const out = document.createElement("output");
  out.htmlFor = id;
  out.className = "mcfig__out";
  ctrl.append(label, input, out);

  const read = document.createElement("dl");
  read.className = "mcfig__read";
  read.id = "mcfig-read";
  read.setAttribute("aria-live", "polite");
  const vals = L.k.map((k, i) => {
    const row = document.createElement("div");
    row.className = `mcfig__kv${i >= 5 ? " mcfig__kv--gap" : i >= 2 ? " mcfig__kv--rec" : ""}`;
    const dt = document.createElement("dt");
    dt.textContent = k;
    const dd = document.createElement("dd");
    row.append(dt, dd);
    read.append(row);
    return dd;
  });

  const update = () => {
    const i = Math.max(0, Math.min(4, Math.round(Number(input.value))));
    const d = LEVELS[i];
    for (const p of [left, right]) {
      p.marks.forEach((m, j) => m.classList.toggle("is-on", j === i));
      p.cursor.style.transform = `translateX(${xOf(i)}px)`;
    }
    out.textContent = d.mcc;
    input.setAttribute("aria-valuetext", `MCC ${d.mcc}`);
    const width = d.ri[1] - d.ri[0];
    [d.mcc, d.w, fmtPct(d.rec), `[${fmtPct(d.ri[0])}, ${fmtPct(d.ri[1])}]`, `${width.toFixed(1)} ${L.pts}`,
      fmtGap(d.gap), `[${fmtGap(d.ci[0])}, ${fmtGap(d.ci[1])}]`].forEach((v, j) => { vals[j].textContent = v; });
  };
  input.addEventListener("input", update);

  const dur = reducedMotion ? "0ms" : "var(--dur-slow)";
  const style = document.createElement("style");
  style.textContent = `
    .mcfig { padding: clamp(1rem, 0.6rem + 1.5vw, 1.8rem); display: grid; gap: 1.1rem; }
    .mcfig__plots { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: 1rem; }
    .mcfig__svg { display: block; width: 100%; height: auto; font-family: var(--mono); }
    .mcfig__title { fill: var(--fg-2); font-size: 12px; }
    .mcfig__tick, .mcfig__axis { fill: var(--fg-3); font-size: 11px; }
    .mcfig__grid { stroke: var(--rl-rule); stroke-width: 1; }
    .mcfig__ref { stroke-width: 1.2; stroke-dasharray: 4 3; }
    line.mcfig__ref--r { stroke: var(--mc-indep); }
    line.mcfig__ref--b { stroke: var(--fg-3); }
    .mcfig__reflabel { font-size: 10.5px; }
    .mcfig__reflabel.mcfig__ref--r { fill: var(--mc-indep); }
    .mcfig__reflabel.mcfig__ref--b { fill: var(--fg-3); }
    .mcfig__cursor { fill: var(--mc-coupled-dim); transition: transform ${dur} var(--ease); }
    .mcfig__mark { opacity: 0.4; transition: opacity ${dur} var(--ease); }
    .mcfig__mark.is-on { opacity: 1; }
    .mcfig__bar { stroke: var(--mc-coupled); stroke-width: 2; }
    .mcfig__dot { fill: var(--mc-coupled); }
    .mcfig__svg--gap .mcfig__bar { stroke: var(--mc-indep); }
    .mcfig__svg--gap .mcfig__dot { fill: var(--mc-indep); }
    .mcfig__ctrl { display: grid; grid-template-columns: minmax(0, auto) minmax(0, 1fr) auto; align-items: center; gap: 0.4rem 1rem; }
    .mcfig__label, .mcfig__out { font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
    .mcfig__out { min-width: 4ch; text-align: right; color: var(--fg); font-size: var(--t-sm); }
    .mcfig input[type=range] { width: 100%; min-height: 44px; accent-color: var(--mc-coupled); }
    .mcfig__read { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr)); gap: 0.6rem 1rem; margin: 0; }
    .mcfig__kv { border-top: 1px solid var(--rl-rule); padding-top: 0.4rem; }
    .mcfig__kv--rec { border-top-color: var(--mc-coupled); }
    .mcfig__kv--gap { border-top-color: var(--mc-indep); }
    .mcfig__kv dt { font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-3); }
    .mcfig__kv dd { margin: 0.15rem 0 0; font-family: var(--mono); font-size: var(--t-sm); color: var(--fg); }
    @media (max-width: 30rem) { .mcfig__ctrl { grid-template-columns: minmax(0, 1fr) auto; } .mcfig__label { grid-column: 1 / -1; } }`;

  root.append(style, plots, ctrl, read);
  host.replaceChildren(root);
  update();

  return { dispose() { input.removeEventListener("input", update); host.replaceChildren(); } };
}
