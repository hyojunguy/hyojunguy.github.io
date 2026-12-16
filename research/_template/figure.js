/* 템플릿 그림: 온도 τ 에 따른 softmax 분포 (식 1).
   결과 수치가 아니라 수식의 동작을 보여주는 예시다.

   그림 모듈 계약 (research.js 의 mountFigure 가 부른다):
     export default function mount(host, ctx) -> { dispose?() }  (async 가능)
     host = .rl-figure__mount (빈 칸). 여기에만 그린다.
     ctx  = { lang, t, reducedMotion, isMobile, color(varName) -> "#rrggbb", loadThree() -> THREE | null }
   예외를 던지면 정적 폴백(.rl-figure__fallback)이 그대로 남는다. */

const LOGITS = [1.2, 0.4, 2.6, -0.1, 1.9, -0.6];
const NS = "http://www.w3.org/2000/svg";

function softmax(z, tau) {
  const m = Math.max(...z.map((v) => v / tau));
  const e = z.map((v) => Math.exp(v / tau - m));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
}
const entropy = (p) => -p.reduce((a, v) => a + (v > 0 ? v * Math.log(v) : 0), 0);

const svg = (tag, attrs = {}) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

export default function mount(host, { lang, reducedMotion }) {
  const L = lang === "en"
    ? { label: "Temperature τ", entropy: "Entropy H(p)", max: "max log K", aria: "Softmax probability for each of six logits" }
    : { label: "온도 τ", entropy: "엔트로피 H(p)", max: "최댓값 log K", aria: "여섯 개 로짓 각각의 softmax 확률" };

  const W = 480, H = 200, base = 170, top = 18, x0 = 60, step = 68, bw = 44;
  const root = document.createElement("div");
  root.className = "tplfig";

  const plot = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": L.aria });
  plot.append(svg("path", { d: `M40 ${base}H460`, class: "arch-zone" }));
  const bars = LOGITS.map((_, i) => {
    const r = svg("rect", { x: x0 + i * step, y: top, width: bw, height: base - top, class: "tplfig__bar" });
    plot.append(r);
    const lbl = svg("text", { x: x0 + i * step + bw / 2, y: base + 18, "text-anchor": "middle", class: "arch-sub" });
    lbl.textContent = `z${i + 1}`;
    plot.append(lbl);
    return r;
  });

  const ctrl = document.createElement("div");
  ctrl.className = "tplfig__ctrl";
  const id = "tplfig-tau";
  ctrl.innerHTML = `
    <label for="${id}" class="tplfig__label"></label>
    <input id="${id}" type="range" min="0.15" max="5" step="0.05" value="1">
    <output for="${id}" class="tplfig__out"></output>
    <p class="tplfig__h"><span class="tplfig__hk"></span> <span class="tplfig__hv"></span></p>`;
  ctrl.querySelector("label").textContent = L.label;
  ctrl.querySelector(".tplfig__hk").textContent = L.entropy;
  const input = ctrl.querySelector("input");
  const out = ctrl.querySelector("output");
  const hv = ctrl.querySelector(".tplfig__hv");

  const update = () => {
    const tau = Number(input.value);
    const p = softmax(LOGITS, tau);
    // 막대는 transform 으로만 움직인다 (높이 애니메이션 금지)
    p.forEach((v, i) => { bars[i].style.transform = `scaleY(${Math.max(0.004, v).toFixed(4)})`; });
    out.textContent = tau.toFixed(2);
    hv.textContent = `${entropy(p).toFixed(3)} / ${L.max} = ${Math.log(LOGITS.length).toFixed(3)}`;
  };
  input.addEventListener("input", update);

  const style = document.createElement("style");
  style.textContent = `
    .tplfig { padding: clamp(1rem, 0.6rem + 1.5vw, 1.8rem); display: grid; gap: 1rem; }
    .tplfig svg { display: block; width: 100%; max-width: 640px; height: auto; margin-inline: auto; font-family: var(--mono); }
    .tplfig__bar { fill: var(--rl-accent); transform-box: fill-box; transform-origin: 50% 100%;
      transition: transform ${reducedMotion ? "0ms" : "var(--dur-slow)"} var(--ease); }
    .tplfig__ctrl { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 0.4rem 1rem; }
    .tplfig__label, .tplfig__out { font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
    .tplfig__out { min-width: 3.5ch; text-align: right; color: var(--fg); }
    .tplfig input[type=range] { width: 100%; min-height: 44px; accent-color: var(--rl-accent); }
    .tplfig__h { grid-column: 1 / -1; font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-3); }
    .tplfig__hv { color: var(--fg-2); }`;
  root.append(style, plot, ctrl);
  host.replaceChildren(root);
  update();

  return { dispose() { input.removeEventListener("input", update); host.replaceChildren(); } };
}
