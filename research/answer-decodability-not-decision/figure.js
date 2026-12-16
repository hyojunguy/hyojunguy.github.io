/* 그림 1: 판정 계기판.
   논문 표 1 (arXiv:2611.11892 v1, tab:e1) 에 보고된 값만 쓴다. 새 수치를 만들지 않는다.
   브라우저가 하는 일은 사전명시 판정 규칙(3 절)을 그 값에 다시 적용하는 것뿐이다:
     z = (Acc - p0) / sqrt(p0 (1 - p0) / n)
     SEPARATED  ⇔ n ≥ 150 ∧ z_M ≥ θ ∧ Acc_M - p0_M ≥ .15 ∧ z_F < θ ∧ Δ ≥ .10 ∧ CI_low > 0
     BOTH       ⇔ n ≥ 150 ∧ z_M ≥ θ ∧ z_F ≥ θ
   θ = 3 이 사전명시 값이다. 다른 θ 는 가정 실험으로 표시한다.
   계약: export default mount(host, ctx) -> { dispose } */

const ROWS = [
  { id: "qdd1", model: "Qwen3.5-4B", task: "DD", set: "primary", dec: true, n: 353, am: 0.966, pm: 0.234, af: 0.221, pf: 0.186, d: 0.696, lo: 0.648, hi: 0.744, paper: "separated" },
  { id: "qdd2", model: "Qwen3.5-4B", task: "DD", set: "secondary", dec: false, n: 883, am: 0.776, pm: 0.236, af: 0.232, pf: 0.187, d: 0.511, lo: 0.473, hi: 0.549, paper: "both" },
  { id: "ldd1", model: "Llama-3.1-8B", task: "DD", set: "primary", dec: true, n: 308, am: 0.867, pm: 0.244, af: 0.240, pf: 0.192, d: 0.575, lo: 0.514, hi: 0.632, paper: "separated" },
  { id: "ldd2", model: "Llama-3.1-8B", task: "DD", set: "secondary", dec: false, n: 663, am: 0.777, pm: 0.261, af: 0.244, pf: 0.203, d: 0.484, lo: 0.437, hi: 0.531, paper: "separated" },
  { id: "qbb1", model: "Qwen3.5-4B", task: "BBH-LD", set: "primary", dec: false, n: 61, am: 0.377, pm: 0.219, af: 0.131, pf: 0.178, d: 0.157, lo: 0.009, hi: 0.305, paper: "underpowered" },
  { id: "qbb2", model: "Qwen3.5-4B", task: "BBH-LD", set: "secondary", dec: true, n: 379, am: 0.705, pm: 0.211, af: 0.166, pf: 0.173, d: 0.511, lo: 0.451, hi: 0.569, paper: "separated" }
];
const PRE = 3;            // 사전명시 z 임계값
const MIN_N = 150, MIN_LIFT = 0.15, MIN_D = 0.10;
const Z_MAX = 4.5;        // z 띠의 오른쪽 끝 (그 너머는 화살표로 표시)

const zOf = (acc, p0, n) => (acc - p0) / Math.sqrt((p0 * (1 - p0)) / n);

function verdict(r, th) {
  const zm = zOf(r.am, r.pm, r.n), zf = zOf(r.af, r.pf, r.n);
  const c = {
    n: r.n >= MIN_N,
    zm: zm >= th,
    lift: r.am - r.pm >= MIN_LIFT,
    zf: zf < th,
    d: r.d >= MIN_D,
    lo: r.lo > 0
  };
  let v = "none";
  if (!c.n) v = "underpowered";
  else if (c.zm && c.lift && c.zf && c.d && c.lo) v = "separated";
  else if (c.zm && !c.zf) v = "both";
  return { zm, zf, c, v };
}

const TXT = {
  ko: {
    th: "z 임계값 θ", pre: "사전명시 값 3 으로", preNote: "사전명시 값", whatif: "가정 실험",
    rowsAria: "설정 선택", m: "다음 언급 M", f: "최종 답 F", nul: "기준선",
    zStrip: "최종 답 F 의 z (점이 선 왼쪽이면 F 가 읽히지 않음)",
    v: { separated: "방출 분리", both: "둘 다 읽힘", underpowered: "검정력 부족", none: "분리 안 됨" },
    sets: { primary: "주", secondary: "보조" }, dec: "판정 집합",
    crit: {
      n: (r) => `문항 수 n = ${r.n} ≥ 150`,
      zm: (x, th) => `z_M = ${x.zm.toFixed(2)} ≥ θ = ${th.toFixed(2)}`,
      lift: (r) => `Acc_M − 기준선 = ${(r.am - r.pm).toFixed(3)} ≥ 0.15`,
      zf: (x, th) => `z_F = ${x.zf.toFixed(2)} < θ = ${th.toFixed(2)}`,
      d: (r) => `Δ_emit = ${r.d.toFixed(3)} ≥ 0.10`,
      lo: (r) => `구간 하한 ${r.lo.toFixed(3)} > 0`
    },
    pass: "통과", fail: "미달", result: "규칙 판정", paper: "논문 표 1 판정",
    agree: "θ = 3 에서 논문 판정과 같습니다.", differ: "θ 를 바꿨기 때문에 논문 판정과 다릅니다. 사전명시 판정은 θ = 3 입니다.",
    agreeOther: "이 θ 에서도 논문 판정과 같습니다."
  },
  en: {
    th: "z threshold θ", pre: "Reset to pre-specified 3", preNote: "pre-specified", whatif: "what-if",
    rowsAria: "Choose a setting", m: "next mention M", f: "final answer F", nul: "null",
    zStrip: "z of the final answer F (a dot left of the line means F is not readable)",
    v: { separated: "Emission separated", both: "Both readable", underpowered: "Underpowered", none: "Not separated" },
    sets: { primary: "primary", secondary: "secondary" }, dec: "decision set",
    crit: {
      n: (r) => `items n = ${r.n} ≥ 150`,
      zm: (x, th) => `z_M = ${x.zm.toFixed(2)} ≥ θ = ${th.toFixed(2)}`,
      lift: (r) => `Acc_M − null = ${(r.am - r.pm).toFixed(3)} ≥ 0.15`,
      zf: (x, th) => `z_F = ${x.zf.toFixed(2)} < θ = ${th.toFixed(2)}`,
      d: (r) => `Δ_emit = ${r.d.toFixed(3)} ≥ 0.10`,
      lo: (r) => `interval lower bound ${r.lo.toFixed(3)} > 0`
    },
    pass: "pass", fail: "fail", result: "Rule verdict", paper: "Verdict in Table 1",
    agree: "At θ = 3 this matches the paper's verdict.", differ: "This differs from the paper because θ was moved. The pre-specified verdict uses θ = 3.",
    agreeOther: "At this θ it still matches the paper's verdict."
  }
};

const NS = "http://www.w3.org/2000/svg";
const s = (tag, attrs = {}) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};
const e = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
};

/* 0..1 정확도 트랙: 선은 늘어나는 SVG, 점은 % 위치의 HTML (폭이 바뀌어도 원이 찌그러지지 않게) */
function track(r) {
  const P = (v) => (2 + v * 96).toFixed(2);
  const wrap = e("span", "adnfig__track");
  wrap.setAttribute("aria-hidden", "true");
  const svg = s("svg", { viewBox: "0 0 100 30", preserveAspectRatio: "none", focusable: "false" });
  const line = (d, cls) => s("path", { d, class: cls, "vector-effect": "non-scaling-stroke" });
  svg.append(
    line("M2 15H98", "adnfig__axis"),
    line(`M${P(r.pf)} 6V24`, "adnfig__null adnfig__null--f"),
    line(`M${P(r.pm)} 6V24`, "adnfig__null adnfig__null--m"),
    line(`M${P(r.af)} 15H${P(r.am)}`, "adnfig__gap")
  );
  const dot = (v, cls) => {
    const d = e("span", `adnfig__dot ${cls}`);
    d.style.left = `${P(v)}%`;
    return d;
  };
  wrap.append(svg, dot(r.af, "adnfig__dot--f"), dot(r.am, "adnfig__dot--m"));
  return wrap;
}

export default function mount(host, { lang, reducedMotion }) {
  const L = TXT[lang === "en" ? "en" : "ko"];
  let th = PRE;
  let sel = ROWS[0].id;

  const root = e("div", "adnfig");
  if (reducedMotion) root.dataset.still = "1";

  /* 조작부 */
  const ctrl = e("div", "adnfig__ctrl");
  const id = "adnfig-theta";
  const lab = e("label", "adnfig__label", L.th);
  lab.htmlFor = id;
  const input = document.createElement("input");
  Object.assign(input, { id, type: "range", min: "1.5", max: "4.5", step: "0.05", value: String(PRE) });
  const out = document.createElement("output");
  out.className = "adnfig__out";
  out.htmlFor = id;
  const reset = e("button", "dv-btn rl-btn adnfig__reset", L.pre);
  reset.type = "button";
  ctrl.append(lab, input, out, reset);

  /* 범례 */
  const legend = e("p", "adnfig__legend");
  legend.append(
    Object.assign(e("span", "adnfig__key adnfig__key--m"), { textContent: L.m }),
    Object.assign(e("span", "adnfig__key adnfig__key--f"), { textContent: L.f }),
    Object.assign(e("span", "adnfig__key adnfig__key--n"), { textContent: L.nul })
  );

  /* 행 = 버튼 */
  const list = e("div", "adnfig__rows");
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", L.rowsAria);
  const rowEls = ROWS.map((r) => {
    const b = e("button", "adnfig__row");
    b.type = "button";
    b.dataset.row = r.id;
    const name = e("span", "adnfig__name");
    name.lang = "en";
    name.append(
      e("b", null, r.model),
      document.createTextNode(` · ${r.task} · `),
      Object.assign(e("span", null, L.sets[r.set]), { lang: lang === "en" ? "en" : "ko" })
    );
    if (r.dec) name.append(Object.assign(e("span", "adnfig__dec", "†"), { title: L.dec }));
    const chip = e("span", "adnfig__chip");
    b.append(name, track(r), chip);
    b.addEventListener("click", () => { sel = r.id; update(); });
    list.append(b);
    return { r, b, chip };
  });

  /* z_F 띠: 임계선이 움직이고 점은 고정 */
  const zw = 400, zx0 = 14, zx1 = 386;
  const ZX = (z) => zx0 + (Math.max(-0.5, Math.min(Z_MAX, z)) + 0.5) / (Z_MAX + 0.5) * (zx1 - zx0);
  const strip = e("div", "adnfig__strip");
  const stripCap = e("p", "adnfig__stripcap", L.zStrip);
  const zsvg = s("svg", { viewBox: `0 0 ${zw} 64`, role: "img", "aria-label": L.zStrip });
  zsvg.append(s("path", { d: `M${zx0} 34H${zx1}`, class: "adnfig__axis" }));
  for (const t of [0, 1, 2, 3, 4]) {
    zsvg.append(s("path", { d: `M${ZX(t).toFixed(1)} 30V38`, class: "adnfig__axis" }));
    const tx = s("text", { x: ZX(t).toFixed(1), y: 56, "text-anchor": "middle", class: "adnfig__tick" });
    tx.textContent = String(t);
    zsvg.append(tx);
  }
  const preMark = s("path", { d: `M${ZX(PRE).toFixed(1)} 8V44`, class: "adnfig__pre" });
  zsvg.append(preMark);
  const thLine = s("g", { class: "adnfig__th" });
  thLine.append(s("path", { d: `M0 4V46`, class: "adnfig__thline" }));
  zsvg.append(thLine);
  const zDots = ROWS.map((r, i) => {
    const zf = zOf(r.af, r.pf, r.n);
    const c = s("circle", { cx: ZX(zf).toFixed(1), cy: 14 + (i % 3) * 7, r: 5, class: "adnfig__zdot" });
    const tt = s("title");
    tt.textContent = `${r.model} ${r.task} ${r.set}: z_F = ${zf.toFixed(2)}`;
    c.append(tt);
    zsvg.append(c);
    return { r, c };
  });
  strip.append(stripCap, zsvg);

  /* 선택된 행의 판정 내역 */
  const detail = e("div", "adnfig__detail");
  detail.setAttribute("aria-live", "polite");

  const style = document.createElement("style");
  style.textContent = CSS;
  root.append(style, ctrl, legend, list, strip, detail);
  host.replaceChildren(root);

  function renderDetail(r) {
    const x = verdict(r, th);
    const title = e("p", "adnfig__dtitle");
    title.lang = "en";
    title.textContent = `${r.model} · ${r.task} · ${TXT.en.sets[r.set]}`;
    const ul = e("ul", "adnfig__crit");
    const order = r.n < MIN_N ? ["n"] : ["n", "zm", "lift", "zf", "d", "lo"];
    for (const k of order) {
      const li = e("li", x.c[k] ? "is-pass" : "is-fail");
      const mark = e("span", "adnfig__mark", x.c[k] ? L.pass : L.fail);
      const fn = L.crit[k];
      const body = e("span", null, k === "zm" || k === "zf" ? fn(x, th) : fn(r));
      li.append(mark, body);
      ul.append(li);
    }
    const res = e("p", "adnfig__res");
    res.append(e("span", "adnfig__resk", L.result), e("b", `adnfig__v adnfig__v--${x.v}`, L.v[x.v]));
    const pap = e("p", "adnfig__res");
    pap.append(e("span", "adnfig__resk", L.paper), e("b", `adnfig__v adnfig__v--${r.paper}`, L.v[r.paper]));
    const same = x.v === r.paper;
    const atPre = Math.abs(th - PRE) < 1e-9;
    const note = e("p", "adnfig__agree", same ? (atPre ? L.agree : L.agreeOther) : L.differ);
    detail.replaceChildren(title, ul, res, pap, note);
  }

  function update() {
    th = Number(input.value);
    const atPre = Math.abs(th - PRE) < 1e-9;
    out.textContent = `${th.toFixed(2)} · ${atPre ? L.preNote : L.whatif}`;
    out.dataset.whatif = atPre ? "0" : "1";
    reset.disabled = atPre;
    thLine.setAttribute("transform", `translate(${ZX(th).toFixed(1)} 0)`);
    for (const { r, b, chip } of rowEls) {
      const x = verdict(r, th);
      chip.textContent = L.v[x.v];
      chip.className = `adnfig__chip adnfig__v--${x.v}`;
      b.setAttribute("aria-pressed", String(r.id === sel));
      b.setAttribute("aria-label", `${r.model} ${r.task} ${r.set}: M ${r.am.toFixed(3)} (null ${r.pm.toFixed(3)}), F ${r.af.toFixed(3)} (null ${r.pf.toFixed(3)}), ${L.v[x.v]}`);
    }
    for (const { r, c } of zDots) {
      const x = verdict(r, th);
      c.classList.toggle("is-read", !x.c.zf);
      c.classList.toggle("is-sel", r.id === sel);
    }
    renderDetail(ROWS.find((r) => r.id === sel));
  }

  const onReset = () => { input.value = String(PRE); update(); };
  input.addEventListener("input", update);
  reset.addEventListener("click", onReset);
  update();

  return {
    dispose() {
      input.removeEventListener("input", update);
      reset.removeEventListener("click", onReset);
      host.replaceChildren();
    }
  };
}

const CSS = `
.adnfig { padding: clamp(1rem, 0.6rem + 1.5vw, 1.8rem); display: grid; gap: 1.1rem; }
.adnfig__ctrl { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 0.5rem 1rem; }
.adnfig__label, .adnfig__out { font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
.adnfig__out { color: var(--fg); min-width: 9ch; text-align: right; }
.adnfig__out[data-whatif="1"] { color: var(--adn-f); }
.adnfig input[type=range] { width: 100%; min-height: 44px; accent-color: var(--adn-f); }
.adnfig__reset { grid-column: 1 / -1; justify-self: start; min-height: 44px; }
.adnfig__reset:disabled { opacity: 0.55; cursor: default; }
.adnfig__legend { display: flex; flex-wrap: wrap; gap: 0.4rem 1.2rem; margin: 0; font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
.adnfig__key { display: inline-flex; align-items: center; gap: 0.45rem; }
.adnfig__key::before { content: ""; width: 0.7rem; height: 0.7rem; border-radius: 50%; background: currentColor; }
.adnfig__key--m::before { background: var(--adn-m); }
.adnfig__key--f::before { background: var(--adn-f); }
.adnfig__key--n::before { width: 2px; height: 0.9rem; border-radius: 0; background: var(--fg-3); }
.adnfig__rows { display: grid; gap: 0.35rem; }
.adnfig__row {
  all: unset; box-sizing: border-box; cursor: pointer; min-height: 44px;
  display: grid; grid-template-columns: minmax(11rem, 0.9fr) minmax(0, 1.6fr) minmax(8.5rem, auto);
  align-items: center; gap: 0.4rem 1rem; padding: 0.45rem 0.8rem;
  border: 1px solid var(--rl-rule); border-left: 3px solid transparent; background: transparent;
  transition: transform var(--dur) var(--ease), opacity var(--dur) var(--ease);
}
.adnfig__row:hover { border-color: var(--rl-rule-strong); }
.adnfig__row:active { transform: translateY(1px); }
.adnfig__row:focus-visible { outline: 2px solid var(--adn-m); outline-offset: 2px; }
.adnfig__row[aria-pressed="true"] { border-left-color: var(--adn-f); background: var(--adn-sel); }
.adnfig__name { font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
.adnfig__name b { color: var(--fg); font-weight: 500; }
.adnfig__dec { color: var(--adn-f); margin-left: 0.25rem; }
.adnfig__track { position: relative; display: block; width: 100%; height: 30px; }
.adnfig__track svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.adnfig__dot { position: absolute; top: 50%; width: 11px; height: 11px; margin: -5.5px 0 0 -5.5px; border-radius: 50%; }
.adnfig__axis { stroke: var(--fg-4); stroke-width: 1; fill: none; }
.adnfig__null { stroke-width: 2; }
.adnfig__null--m { stroke: var(--adn-m); opacity: 0.6; }
.adnfig__null--f { stroke: var(--adn-f); opacity: 0.6; }
.adnfig__gap { stroke: var(--fg-3); stroke-width: 2; }
.adnfig__dot--m { background: var(--adn-m); }
.adnfig__dot--f { background: var(--adn-f); }
.adnfig__chip { justify-self: end; font-family: var(--mono); font-size: var(--t-xs); padding: 0.15rem 0.55rem; border: 1px solid currentColor; border-radius: 999px; white-space: nowrap; }
.adnfig__v--separated { color: var(--adn-m); }
.adnfig__v--both { color: var(--adn-f); }
.adnfig__v--underpowered, .adnfig__v--none { color: var(--fg-2); }
.adnfig__strip { border-top: 1px solid var(--rl-rule); padding-top: 0.9rem; }
.adnfig__stripcap { margin: 0 0 0.4rem; font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
.adnfig__strip svg { display: block; width: 100%; max-width: 520px; height: auto; }
.adnfig__tick { fill: var(--fg-2); font-family: var(--mono); font-size: 15px; }
.adnfig__pre { stroke: var(--fg-3); stroke-dasharray: 3 3; stroke-width: 1; }
.adnfig__th { transition: transform var(--dur-slow) var(--ease); }
.adnfig[data-still] .adnfig__th, .adnfig[data-still] .adnfig__row { transition: none; }
.adnfig__thline { stroke: var(--adn-f); stroke-width: 2; }
.adnfig__zdot { fill: var(--fg-3); stroke: var(--rl-paper); stroke-width: 1.5; }
.adnfig__zdot.is-read { fill: var(--adn-f); }
.adnfig__zdot.is-sel { stroke: var(--fg); stroke-width: 2; }
.adnfig__detail { border: 1px solid var(--rl-rule); padding: 0.9rem 1rem; display: grid; gap: 0.5rem; }
.adnfig__dtitle { margin: 0; font-family: var(--mono); font-size: var(--t-xs); color: var(--fg); }
.adnfig__crit { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.3rem; font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
.adnfig__crit li { display: grid; grid-template-columns: 4.2rem minmax(0, 1fr); gap: 0.6rem; overflow-wrap: anywhere; }
.adnfig__mark { text-transform: uppercase; letter-spacing: 0.08em; }
.adnfig__crit .is-pass .adnfig__mark { color: var(--adn-m); }
.adnfig__crit .is-fail .adnfig__mark { color: var(--adn-f); }
.adnfig__res { margin: 0; display: flex; flex-wrap: wrap; gap: 0.3rem 0.8rem; align-items: baseline; font-size: var(--t-sm); }
.adnfig__resk { font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); min-width: 9rem; }
.adnfig__agree { margin: 0; font-size: var(--t-sm); color: var(--fg-2); }
@media (max-width: 640px) {
  .adnfig__ctrl { grid-template-columns: minmax(0, 1fr) auto; }
  .adnfig__ctrl input[type=range] { grid-column: 1 / -1; grid-row: 2; }
  .adnfig__row { grid-template-columns: minmax(0, 1fr) auto; }
  .adnfig__track { grid-column: 1 / -1; grid-row: 2; }
  .adnfig__crit li { grid-template-columns: 3.4rem minmax(0, 1fr); }
}
`;
