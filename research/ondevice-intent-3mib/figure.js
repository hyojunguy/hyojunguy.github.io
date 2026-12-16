/* 그림 1: arXiv:2610.00170 v1 의 보고값을 다시 그린다. 새로 계산한 정확도는 없다.
   위 (A) 선택적 위험: "Selective risk on real product names" 표 (n = 1,174).
   아래 (B) 방식별 단서 있음/없음: "IR baselines on real Korean product names" 표.
   계약: export default mount(host, ctx) -> { dispose }. 예외면 정적 폴백이 남는다. */

const COVERAGE = [100, 90, 80, 70, 60];
const CURVES = [
  { key: "margin", vals: [0.7504, 0.7928, 0.8296, 0.8601, 0.8977] },
  { key: "anchor", vals: [0.7504, 0.7938, 0.8328, 0.8723, 0.9048] },
  { key: "penalty", vals: [0.7504, 0.8070, 0.8317, 0.8869, 0.8807] }
];
const ARMS = [
  { key: "bm25", all: 0.6993, present: 0.8055, absent: 0.3243 },
  { key: "dense", all: 0.7300, present: 0.8164, absent: 0.4247 },
  { key: "deployed", all: 0.7504, present: 0.8350, absent: 0.4517, hero: true },
  { key: "teacher", all: 0.7751, present: 0.8175, absent: 0.6255 },
  { key: "matched", all: 0.8586, present: 0.9224, absent: 0.6332 }
];

const TXT = {
  ko: {
    aTitle: "A. 거절할수록 남은 질의의 정확도",
    bTitle: "B. 리프 이름 단서가 있을 때와 없을 때",
    slider: "답할 질의 비율",
    declined: "거절",
    margin: "점수 마진만 (헤드라인)",
    anchor: "단서 먼저, 마진으로 동점 정리",
    penalty: "+ 모델 코드 형태 벌점",
    present: "단서 있음",
    absent: "단서 없음",
    bm25: "BM25",
    dense: "밀집만 (w = 0)",
    deployed: "배포 하이브리드 (w = 0.2)",
    teacher: "교사 인코더 (421 MB)",
    matched: "과제 적응 교사",
    aria: "답할 질의 비율별 중분류 top-5 정확도 곡선 세 개",
    note: (c, d) => `${c}% 에 답하고 ${d}% 를 거절할 때`
  },
  en: {
    aTitle: "A. Accuracy on what remains as more is declined",
    bTitle: "B. With and without a leaf-name anchor",
    slider: "Share of queries answered",
    declined: "declined",
    margin: "Score margin alone (headline)",
    anchor: "Anchor first, margin breaks ties",
    penalty: "+ penalize model-code form",
    present: "anchor present",
    absent: "anchor absent",
    bm25: "BM25",
    dense: "Dense only (w = 0)",
    deployed: "Deployed hybrid (w = 0.2)",
    teacher: "Teacher encoder (421 MB)",
    matched: "Task-adapted teacher",
    aria: "Three curves of mid-category top-5 accuracy by share of queries answered",
    note: (c, d) => `Answering ${c}%, declining ${d}%`
  }
};

const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs = {}) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/* ---------- A: 선택적 위험 ---------- */
function buildPanelA(L) {
  const W = 480, H = 200, x0 = 40, x1 = 460, yTop = 16, yBot = 180;
  const lo = 0.74, hi = 0.92;
  const X = (i) => x0 + (i * (x1 - x0)) / (COVERAGE.length - 1);
  const Y = (v) => yBot - ((v - lo) / (hi - lo)) * (yBot - yTop);

  const panel = el("div", "oifig__panel");
  panel.append(el("p", "oifig__title", L.aTitle));
  const plot = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": L.aria });
  [0.75, 0.8, 0.85, 0.9].forEach((v) => {
    plot.append(svg("path", { d: `M${x0} ${Y(v)}H${x1}`, class: "oifig__grid" }));
    const t = svg("text", { x: x0 - 6, y: Y(v) + 4, "text-anchor": "end", class: "oifig__tick" });
    t.textContent = v.toFixed(2);
    plot.append(t);
  });
  CURVES.forEach((c) => {
    plot.append(svg("polyline", { points: c.vals.map((v, i) => `${X(i)},${Y(v)}`).join(" "), class: `oifig__line oifig__line--${c.key}` }));
    c.vals.forEach((v, i) => plot.append(svg("circle", { cx: X(i), cy: Y(v), r: 3.5, class: `oifig__pt oifig__pt--${c.key}` })));
  });
  const marker = svg("path", { d: `M${x0} ${yTop - 6}V${yBot}`, class: "oifig__marker" });
  plot.append(marker);
  panel.append(plot);

  const axis = el("div", "oifig__axis");
  COVERAGE.forEach((c) => axis.append(el("span", null, `${c}%`)));
  panel.append(axis);

  const id = "oifig-cov";
  const ctrl = el("div", "oifig__ctrl");
  const label = el("label", "oifig__label", L.slider);
  label.htmlFor = id;
  const input = document.createElement("input");
  Object.assign(input, { id, type: "range", min: "0", max: String(COVERAGE.length - 1), step: "1", value: "2" });
  const out = el("output", "oifig__out");
  out.htmlFor = id;
  ctrl.append(label, input, out);
  panel.append(ctrl);

  const read = el("dl", "oifig__read");
  const cells = CURVES.map((c) => {
    const row = el("div", `oifig__readrow oifig__readrow--${c.key}`);
    const dd = el("dd", "oifig__val");
    row.append(el("dt", null, L[c.key]), dd);
    read.append(row);
    return dd;
  });
  panel.append(read);

  const update = () => {
    const i = Number(input.value);
    const cov = COVERAGE[i];
    out.textContent = L.note(cov, 100 - cov);
    input.setAttribute("aria-valuetext", L.note(cov, 100 - cov));
    // 마커는 SVG 좌표계 안에서 transform 으로만 움직인다
    marker.style.transform = `translateX(${X(i) - x0}px)`;
    CURVES.forEach((c, k) => { cells[k].textContent = c.vals[i].toFixed(4); });
  };
  input.addEventListener("input", update);
  update();
  return { panel, dispose: () => input.removeEventListener("input", update) };
}

/* ---------- B: 단서 있음/없음 덤벨 ---------- */
function buildPanelB(L) {
  const lo = 0.1, hi = 1.0;
  const pct = (v) => `${(((v - lo) / (hi - lo)) * 100).toFixed(2)}%`;
  const panel = el("div", "oifig__panel");
  panel.append(el("p", "oifig__title", L.bTitle));

  const legend = el("p", "oifig__legend");
  const lp = el("span", "oifig__lg oifig__lg--present", L.present);
  const la = el("span", "oifig__lg oifig__lg--absent", L.absent);
  legend.append(lp, la);
  panel.append(legend);

  const list = el("ul", "oifig__arms");
  ARMS.forEach((a) => {
    const li = el("li", a.hero ? "oifig__arm is-hero" : "oifig__arm");
    const name = el("span", "oifig__armname", L[a.key]);
    const track = el("span", "oifig__track");
    track.setAttribute("aria-hidden", "true");
    const seg = el("span", "oifig__seg");
    seg.style.left = pct(a.absent);
    seg.style.width = `${(((a.present - a.absent) / (hi - lo)) * 100).toFixed(2)}%`;
    const dA = el("span", "oifig__dot oifig__dot--absent");
    dA.style.left = pct(a.absent);
    const dP = el("span", "oifig__dot oifig__dot--present");
    dP.style.left = pct(a.present);
    track.append(seg, dA, dP);
    const nums = el("span", "oifig__nums", `${a.present.toFixed(4)} / ${a.absent.toFixed(4)}`);
    li.append(name, track, nums);
    list.append(li);
  });
  panel.append(list);
  // 눈금 줄은 막대 줄과 같은 격자를 써서 위치가 어긋나지 않게 한다
  const scaleRow = el("div", "oifig__arm oifig__arm--scale");
  scaleRow.setAttribute("aria-hidden", "true");
  const ticks = el("span", "oifig__scale");
  [0.2, 0.4, 0.6, 0.8].forEach((v) => {
    const s = el("span", null, v.toFixed(1));
    s.style.left = pct(v);
    ticks.append(s);
  });
  scaleRow.append(el("span", "oifig__armname"), ticks, el("span", "oifig__nums oifig__ghost", "0.0000 / 0.0000"));
  panel.append(scaleRow);
  return { panel };
}

export default function mount(host, { lang, reducedMotion }) {
  const L = TXT[lang] || TXT.ko;
  const root = el("div", "oifig");
  const style = document.createElement("style");
  const dur = reducedMotion ? "0ms" : "var(--dur-slow)";
  style.textContent = `
    .oifig { padding: clamp(1rem, 0.6rem + 1.5vw, 1.8rem); display: grid; gap: 2rem; }
    .oifig__panel { display: grid; gap: 0.8rem; min-width: 0; }
    .oifig__title { font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); letter-spacing: 0.02em; }
    .oifig svg { display: block; width: 100%; max-width: 640px; height: auto; font-family: var(--mono); }
    .oifig__grid { stroke: var(--rl-rule); stroke-width: 1; }
    .oifig__tick { fill: var(--fg-3); font-size: 11px; }
    .oifig__line { fill: none; stroke-width: 2.2; }
    .oifig__line--margin { stroke: var(--rl-accent); stroke-width: 3; }
    .oifig__line--anchor { stroke: var(--am); stroke-dasharray: 6 4; }
    .oifig__line--penalty { stroke: var(--fg-3); stroke-dasharray: 2 4; }
    .oifig__pt--margin { fill: var(--rl-accent); }
    .oifig__pt--anchor { fill: var(--am); }
    .oifig__pt--penalty { fill: var(--fg-3); }
    .oifig__marker { stroke: var(--fg); stroke-width: 1.5; transform-box: view-box;
      transition: transform ${dur} var(--ease); }
    .oifig__axis { display: flex; justify-content: space-between; max-width: 640px; padding-inline: 4% 2%;
      font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-3); }
    .oifig__ctrl { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 0.3rem 1rem; max-width: 640px; }
    .oifig__label { font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
    .oifig input[type=range] { width: 100%; min-height: 44px; accent-color: var(--rl-accent); }
    .oifig__out { grid-column: 1 / -1; font-family: var(--mono); font-size: var(--t-sm); color: var(--fg); }
    .oifig__read { display: grid; gap: 0.35rem; max-width: 640px; }
    .oifig__readrow { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 1rem; align-items: baseline;
      padding: 0.35rem 0 0.35rem 0.8rem; border-left: 3px solid var(--fg-3); }
    .oifig__readrow--margin { border-left-color: var(--rl-accent); }
    .oifig__readrow--anchor { border-left-color: var(--am); }
    .oifig__readrow dt { font-size: var(--t-sm); color: var(--fg-2); }
    .oifig__val { font-family: var(--mono); font-size: 1.05rem; color: var(--fg); }
    .oifig__readrow--margin .oifig__val { font-size: 1.35rem; }
    .oifig__legend { display: flex; flex-wrap: wrap; gap: 0.4rem 1.2rem; font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
    .oifig__lg::before { content: ""; display: inline-block; width: 10px; height: 10px; margin-right: 0.45rem; vertical-align: -1px; border-radius: 50%; }
    .oifig__lg--present::before { background: var(--rl-accent); }
    .oifig__lg--absent::before { border: 2px solid var(--am); width: 6px; height: 6px; }
    .oifig__arms { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.2rem; }
    .oifig__arm { display: grid; grid-template-columns: minmax(0, 11rem) minmax(0, 1fr) auto; gap: 0.3rem 1rem; align-items: center;
      padding-block: 0.55rem; border-bottom: 1px solid var(--rl-rule); }
    .oifig__armname { font-size: var(--t-sm); color: var(--fg-2); }
    .oifig__arm.is-hero .oifig__armname { color: var(--fg); font-weight: 600; }
    .oifig__nums { font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
    .oifig__track { position: relative; height: 18px; }
    .oifig__track::before { content: ""; position: absolute; inset: 50% 0 auto; height: 1px; background: var(--rl-rule); }
    .oifig__seg { position: absolute; top: calc(50% - 1.5px); height: 3px; background: var(--fg-3); }
    .oifig__arm.is-hero .oifig__seg { background: var(--rl-accent); }
    .oifig__dot { position: absolute; top: 50%; width: 12px; height: 12px; border-radius: 50%; transform: translate(-50%, -50%); }
    .oifig__dot--present { background: var(--rl-accent); }
    .oifig__dot--absent { background: var(--rl-paper); border: 2px solid var(--am); }
    .oifig__arm--scale { border-bottom: 0; padding-top: 0.2rem; }
    .oifig__scale { position: relative; height: 1.2rem; font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-3); }
    .oifig__ghost { visibility: hidden; }
    .oifig__scale span { position: absolute; transform: translateX(-50%); }
    @media (max-width: 640px) {
      .oifig__arm { grid-template-columns: minmax(0, 1fr) auto; }
      .oifig__track { grid-column: 1 / -1; grid-row: 2; }
      .oifig__arm--scale .oifig__armname, .oifig__arm--scale .oifig__ghost { display: none; }
      .oifig__arm--scale .oifig__scale { grid-column: 1 / -1; grid-row: 1; }
    }`;
  const a = buildPanelA(L);
  const b = buildPanelB(L);
  root.append(style, a.panel, b.panel);
  host.replaceChildren(root);
  return { dispose() { a.dispose(); host.replaceChildren(); } };
}
