/* 그림 1: 실제 그룹 대 크기 정합 무작위 귀무 (arXiv:2611.14835 v1 에 보고된 수치만).
   - 코퍼스 버튼: 실제 그룹의 교차 적합 하한 B_G^CF (점) 과 무작위 그룹 999개의 평균·95% 구간 (띠).
     논문은 귀무를 평균과 구간으로만 보고하므로 개별 귀무 표본은 그리지 않는다.
     E_G 는 논문이 보고한 arm 에만 쓴다. 보고되지 않은 arm 의 E_G 를 계산해 채우지 않는다.
   - 슬라이더: 식 (4) p = (b+1)/(M+1) 을 b = 0 (논문이 보고한 경우: 어떤 귀무도 실제 값 이상이 아님) 에서 계산.
   움직임은 transform 만. reduced motion 이면 즉시 이동. */

const NS = "http://www.w3.org/2000/svg";

const ARMS = [
  { id: "wisig", real: -0.004, mean: -0.291, lo: -0.408, hi: -0.189, eg: "+0.288", p: "0.001", m: 999, dev: 134, grp: 4, src: "§3.7, §6",
    name: { ko: "WiSig · 세대", en: "WiSig · generation" }, sub: { ko: "OFDM Wi-Fi, 등화 프리앰블", en: "OFDM Wi-Fi, equalized preambles" } },
  { id: "lora", real: 0.391, mean: -4.713, lo: -9.239, hi: -1.056, eg: "+5.104", egNote: true, p: "0.001", m: 999, dev: 15, grp: 3, src: "§8.3",
    name: { ko: "LoRa · 모델", en: "LoRa · model" }, sub: { ko: "사전등록 재현, 처프 확산 스펙트럼", en: "preregistered replication, chirp spread spectrum" } },
  { id: "lopy-model", real: 1.234, mean: -6.959, lo: -11.048, hi: -3.56, eg: null, p: "0.001", m: 999, dev: 25, grp: 4, src: "§8.5",
    name: { ko: "LoRa+LoPy4 · 모델", en: "LoRa+LoPy4 · model" }, sub: { ko: "민감도 분석, 파일 교란 있음", en: "sensitivity arm, file-confounded" } },
  { id: "lopy-chip", real: 0.996, mean: -4.468, lo: -7.897, hi: -1.628, eg: null, p: "0.001", m: 999, dev: 25, grp: 3, src: "§8.5",
    name: { ko: "LoRa+LoPy4 · 칩셋", en: "LoRa+LoPy4 · chipset" }, sub: { ko: "민감도 분석, 칩셋 재라벨", en: "sensitivity arm, relabelled by chipset" } }
];

const COPY = {
  ko: {
    arms: "코퍼스와 그룹 선택",
    real: "실제 그룹 B", nullm: "귀무 평균", ci: "귀무 95% 구간", eg: "E_G (점수 차)", p: "순열 p", dev: "기기 · 그룹", src: "출처",
    notRep: "논문에 별도 보고 없음", notCmp: "크기 비교 불가", realLbl: "실제", meanLbl: "귀무 평균", axis: "B_G^CF (비트, 잘라내지 않은 하한)", axisShort: "B_G^CF (비트)",
    aria: (a) => `${a.name.ko}: 실제 그룹 ${fmt(a.real)} 비트, 무작위 그룹 ${a.m}개 평균 ${fmt(a.mean)} 비트, 95% 구간 ${fmt(a.lo)} 에서 ${fmt(a.hi)} 비트`,
    slider: "순열 수 M", floor: "b = 0 일 때 p 의 바닥", used: "논문: M = 100 에서 바닥 0.0099, 그래서 M = 999 로 다시 실행해 바닥 0.001",
    unit: "비트"
  },
  en: {
    arms: "Choose corpus and grouping",
    real: "Real grouping B", nullm: "Null mean", ci: "Null 95% interval", eg: "E_G (score difference)", p: "Permutation p", dev: "Devices · groups", src: "Source",
    notRep: "not reported separately", notCmp: "magnitude not comparable", realLbl: "real", meanLbl: "null mean", axis: "B_G^CF (bits, unclipped lower bound)", axisShort: "B_G^CF (bits)",
    aria: (a) => `${a.name.en}: real grouping ${fmt(a.real)} bits; mean of ${a.m} random groupings ${fmt(a.mean)} bits, 95% interval ${fmt(a.lo)} to ${fmt(a.hi)} bits`,
    slider: "Permutations M", floor: "Floor of p when b = 0", used: "Paper: M = 100 has floor 0.0099, so the run was repeated at M = 999 with floor 0.001",
    unit: "bits"
  }
};

const fmt = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(3);

const el = (tag, attrs = {}, text) => {
  const n = tag.startsWith("svg:") ? document.createElementNS(NS, tag.slice(4)) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
};

function niceStep(span) {
  const raw = span / 5;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const f = raw / pow;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * pow;
}

export default function mount(host, { lang, reducedMotion, isMobile }) {
  // 좁은 화면은 viewBox 를 좁혀 글자가 읽히는 크기로 남게 한다
  const W = isMobile ? 380 : 640, X0 = isMobile ? 22 : 48, X1 = isMobile ? 358 : 600;
  const L = COPY[lang] || COPY.ko;
  const root = el("div", { class: isMobile ? "rfifig rfifig--narrow" : "rfifig" });
  root.style.setProperty("--rfifig-dur", reducedMotion ? "0ms" : "var(--dur-slow)");

  /* 코퍼스 버튼 */
  const arms = el("div", { class: "rfifig__arms", role: "group", "aria-label": L.arms });
  const buttons = ARMS.map((a, i) => {
    const b = el("button", { type: "button", class: "rfifig__arm", "aria-pressed": i === 0 ? "true" : "false", "data-arm": a.id });
    b.append(el("span", { class: "rfifig__armk" }, `CH${i + 1}`), el("span", { class: "rfifig__armn" }, a.name[lang] || a.name.en));
    arms.append(b);
    return b;
  });

  /* 플롯 */
  const plot = el("svg:svg", { viewBox: `0 0 ${W} 200`, role: "img", class: "rfifig__plot" });
  const ticks = el("svg:g", { class: "rfifig__ticks" });
  const axis = el("svg:path", { d: `M${X0} 140H${X1}`, class: "rfifig__axis" });
  const zero = el("svg:path", { d: "M0 34V148", class: "rfifig__zero" });
  const band = el("svg:rect", { x: 0, y: 84, width: 1, height: 40, class: "rfifig__band" });
  const mean = el("svg:path", { d: "M0 76V132", class: "rfifig__mean" });
  const bracket = el("svg:path", { d: "M0 64H1", class: "rfifig__bracket" });
  const real = el("svg:g", { class: "rfifig__real" });
  real.append(el("svg:path", { d: "M0 46V132" }), el("svg:circle", { cx: 0, cy: 46, r: 5.5 }));
  const realLbl = el("svg:text", { y: 30, class: "rfifig__lbl rfifig__lbl--real" });
  const meanLbl = el("svg:text", { y: 186, class: "rfifig__lbl" });
  const axisLbl = el("svg:text", { x: X0, y: 16, "text-anchor": "start", class: "rfifig__lbl rfifig__lbl--dim" }, isMobile ? L.axisShort : L.axis);
  plot.append(axisLbl, ticks, axis, band, zero, mean, bracket, real, realLbl, meanLbl);

  /* 판독 */
  const read = el("dl", { class: "rfifig__read", "aria-live": "polite" });
  const cell = (k) => {
    const d = el("div", { class: "rfifig__cell" });
    const dd = el("dd");
    d.append(el("dt", {}, k), dd);
    read.append(d);
    return dd;
  };
  const vReal = cell(L.real), vMean = cell(L.nullm), vCi = cell(L.ci), vEg = cell(L.eg), vP = cell(L.p), vDev = cell(L.dev), vSrc = cell(L.src);
  const sub = el("p", { class: "rfifig__sub" });

  /* 순열 해상도 슬라이더 */
  const sl = el("div", { class: "rfifig__perm" });
  const id = "rfifig-m";
  const label = el("label", { for: id, class: "rfifig__plab" }, L.slider);
  const input = el("input", { id, type: "range", min: "1", max: "4", step: "0.01", value: "3" });
  const outM = el("output", { for: id, class: "rfifig__pm" });
  const floorRow = el("p", { class: "rfifig__floor" });
  const floorK = el("span", { class: "rfifig__floork" }, L.floor);
  const floorV = el("span", { class: "rfifig__floorv" });
  const meter = el("span", { class: "rfifig__meter", "aria-hidden": "true" });
  const meterFill = el("span", { class: "rfifig__meterfill" });
  meter.append(meterFill);
  floorRow.append(floorK, " ", floorV, meter);
  const used = el("p", { class: "rfifig__used" }, L.used);
  sl.append(label, input, outM, floorRow, used);

  root.append(arms, plot, sub, read, sl);
  host.replaceChildren(root);

  const place = (node, x) => { node.style.transform = `translateX(${x.toFixed(2)}px)`; };
  const anchor = (node, x) => node.setAttribute("text-anchor", x < X0 + 60 ? "start" : x > X1 - 60 ? "end" : "middle");

  function show(a) {
    const lo = Math.min(a.lo, a.real, 0), hi = Math.max(a.hi, a.real, 0);
    const pad = (hi - lo) * 0.1;
    const d0 = lo - pad, d1 = hi + pad;
    const sx = (v) => X0 + ((v - d0) / (d1 - d0)) * (X1 - X0);

    const step = niceStep(d1 - d0);
    ticks.replaceChildren();
    for (let v = Math.ceil(d0 / step) * step; v <= d1 + 1e-9; v += step) {
      const x = sx(v);
      ticks.append(el("svg:path", { d: `M${x.toFixed(1)} 140v5`, class: "rfifig__tick" }));
      const t = el("svg:text", { x: x.toFixed(1), y: 160, "text-anchor": "middle", class: "rfifig__lbl rfifig__lbl--dim" },
        Math.abs(v) < 1e-9 ? "0" : (v > 0 ? "" : "−") + Math.abs(v).toFixed(step < 0.1 ? 2 : step < 1 ? 1 : 0));
      ticks.append(t);
    }

    const xLo = sx(a.lo), xHi = sx(a.hi), xM = sx(a.mean), xR = sx(a.real);
    band.style.transform = `translateX(${xLo.toFixed(2)}px) scaleX(${(xHi - xLo).toFixed(2)})`;
    bracket.style.transform = `translateX(${xM.toFixed(2)}px) scaleX(${(xR - xM).toFixed(2)})`;
    place(zero, sx(0));
    place(mean, xM);
    place(real, xR);
    realLbl.textContent = `${L.realLbl} ${fmt(a.real)}`;
    place(realLbl, xR); anchor(realLbl, xR);
    meanLbl.textContent = `${L.meanLbl} ${fmt(a.mean)}`;
    place(meanLbl, xM); anchor(meanLbl, xM);
    plot.setAttribute("aria-label", L.aria(a));

    sub.textContent = a.sub[lang] || a.sub.en;
    vReal.textContent = `${fmt(a.real)} ${L.unit}`;
    vMean.textContent = `${fmt(a.mean)} ${L.unit}`;
    vCi.textContent = `[${fmt(a.lo)}, ${fmt(a.hi)}]`;
    vEg.textContent = a.eg ? `${a.eg}${a.egNote ? ` (${L.notCmp})` : ""}` : L.notRep;
    vP.textContent = `${a.p} (M = ${a.m})`;
    vDev.textContent = `${a.dev} · ${a.grp}`;
    vSrc.textContent = `arXiv:2611.14835 ${a.src}`;
    buttons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.arm === a.id ? "true" : "false"));
  }

  function perm() {
    const M = Math.max(9, Math.round(10 ** Number(input.value)) - 1);
    const p = 1 / (M + 1);
    outM.textContent = `M = ${M.toLocaleString("en-US")}`;
    floorV.textContent = `p = 1 / ${(M + 1).toLocaleString("en-US")} = ${p < 0.001 ? p.toExponential(1) : p.toPrecision(2)}`;
    meterFill.style.transform = `scaleX(${(Math.log10(M + 1) / 4).toFixed(3)})`;
  }

  const onArm = (e) => {
    const b = e.target.closest("[data-arm]");
    if (b) show(ARMS.find((a) => a.id === b.dataset.arm));
  };
  arms.addEventListener("click", onArm);
  input.addEventListener("input", perm);
  show(ARMS[0]);
  perm();

  return {
    dispose() {
      arms.removeEventListener("click", onArm);
      input.removeEventListener("input", perm);
      host.replaceChildren();
    }
  };
}
