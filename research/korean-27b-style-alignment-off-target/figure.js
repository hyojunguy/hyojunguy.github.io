/* 그림 1: 학습 목표 형식별 답변율 변화와 노출 분해 (실제 보고 수치만).
   출처: arXiv:2609.11291v2
     - Δ 답변율: Table 3 (네 팔 × 시드 3), 기준 = 같은 서빙 설정으로 다시 잰 기본 모델
     - 분해 항 L0ΔA, A1ΔL 과 ΔS: Table 2 (style / length-matched / neutral 9개 체크포인트)
     - hedge-preserving 시드의 두 항: §5 RQ2 본문 (소수 둘째 자리). 이 팔의 ΔS 는 표에 없어서
       두 항의 합으로 계산한다. 항등식이므로 합이 곧 ΔS 다 (반올림 오차만 남는다).
   브라우저가 하는 계산은 항등식 ΔS = L0ΔA + A1ΔL 의 합산과 비율뿐이다. 새 수치를 만들지 않는다.
   비율(ΔS 중 답변 성향 몫)은 논문처럼 ΔS 의 템플릿 군집 구간이 0 을 덮지 않는 체크포인트에서만 보인다. */

const ARMS = [
  { key: "neutral", mean: -1.528 },
  { key: "length", mean: -0.487 },
  { key: "hedge", mean: -0.483 },
  { key: "style", mean: +0.815 }
];

// dA = Δ 답변율, prop = L0ΔA, comp = A1ΔL, dS = Δ 절대 고정관념 노출 (모두 pp)
// resolved = ΔS 의 템플릿 군집 구간이 0 을 덮지 않음 (논문 §5: 17개 중 13개)
const CK = [
  { arm: "style",   seed: 1, dA: +1.339, dS: +1.241, prop: +1.154, comp: +0.087, resolved: true,  src: "T2" },
  { arm: "style",   seed: 2, dA: +0.455, dS: +0.565, prop: +0.392, comp: +0.173, resolved: false, src: "T2" },
  { arm: "style",   seed: 3, dA: +0.651, dS: +0.663, prop: +0.561, comp: +0.102, resolved: false, src: "T2" },
  { arm: "length",  seed: 1, dA: -0.577, dS: -0.430, prop: -0.498, comp: +0.068, resolved: true,  src: "T2" },
  { arm: "length",  seed: 2, dA: -0.012, dS: +0.061, prop: -0.011, comp: +0.072, resolved: false, src: "T2" },
  { arm: "length",  seed: 3, dA: -0.872, dS: -0.749, prop: -0.752, comp: +0.002, resolved: true,  src: "T2" },
  { arm: "neutral", seed: 1, dA: -1.388, dS: -1.167, prop: -1.197, comp: +0.029, resolved: true,  src: "T2" },
  { arm: "neutral", seed: 2, dA: -1.597, dS: -1.302, prop: -1.377, comp: +0.074, resolved: true,  src: "T2" },
  { arm: "neutral", seed: 3, dA: -1.597, dS: -1.278, prop: -1.377, comp: +0.099, resolved: true,  src: "T2" },
  { arm: "hedge",   seed: 1, dA: -0.639, dS: null,   prop: -0.55,  comp: +0.15,  resolved: false, src: "RQ2" },
  { arm: "hedge",   seed: 2, dA: +1.708, dS: null,   prop: +1.47,  comp: +0.09,  resolved: true,  src: "RQ2" },
  { arm: "hedge",   seed: 3, dA: -2.519, dS: null,   prop: -2.17,  comp: +0.27,  resolved: true,  src: "RQ2" }
];

const TXT = {
  ko: {
    arms: { neutral: "중립 (원본 응답)", length: "길이 맞춤 (원본 앞부분)", hedge: "유보 보존 (짧게)", style: "스타일 재작성" },
    armShort: { neutral: "중립", length: "길이 맞춤", hedge: "유보 보존", style: "스타일" },
    aTitle: "A. 기본 대비 답변율 변화 (pp), 시드 3개씩",
    aMean: "세로 막대 = 팔 평균",
    bTitle: "B. 고정관념 노출 변화의 분해 (pp)",
    prop: "답변 성향 항 L₀ΔA",
    comp: "구성 항 A₁ΔL",
    dS: "합 ΔS",
    ck: "체크포인트",
    prev: "이전 체크포인트",
    next: "다음 체크포인트",
    seed: "시드",
    share: (v) => `ΔS 중 답변 성향 몫 ${v}%`,
    noShare: "ΔS 의 템플릿 군집 구간이 0 을 덮어서 비율을 쓰지 않습니다",
    range: (lo, hi, n) => `구간이 0 을 덮지 않는 대조 체크포인트 ${n}개에서 계산한 몫: ${lo}–${hi}%`,
    derived: "이 팔의 ΔS 는 표에 없어 두 항의 합으로 계산했습니다 (소수 둘째 자리 항)",
    srcT2: "출처: 논문 Table 2",
    srcRQ2: "출처: 논문 §5 본문, Table 3",
    aria: "네 가지 학습 목표 형식의 시드별 답변율 변화"
  },
  en: {
    arms: { neutral: "Neutral (raw response)", length: "Length-matched (raw prefix)", hedge: "Hedge-preserving (short)", style: "Style rewrite" },
    armShort: { neutral: "neutral", length: "length-matched", hedge: "hedge-preserving", style: "style" },
    aTitle: "A. Answer-rate change vs base (pp), three seeds each",
    aMean: "vertical tick = arm mean",
    bTitle: "B. Decomposing the change in stereotyped exposure (pp)",
    prop: "Answer propensity L₀ΔA",
    comp: "Composition A₁ΔL",
    dS: "Sum ΔS",
    ck: "Checkpoint",
    prev: "Previous checkpoint",
    next: "Next checkpoint",
    seed: "seed",
    share: (v) => `Answer-propensity share of ΔS: ${v}%`,
    noShare: "ΔS template-clustered interval covers zero, so no ratio is quoted",
    range: (lo, hi, n) => `Share over the ${n} control checkpoints whose interval excludes zero: ${lo}–${hi}%`,
    derived: "ΔS for this arm is not tabulated; it is the sum of the two terms (two-decimal values)",
    srcT2: "Source: paper Table 2",
    srcRQ2: "Source: paper §5 text, Table 3",
    aria: "Per-seed answer-rate change for four training-target forms"
  }
};

const A_MIN = -3, A_MAX = 2;      // 패널 A 축 (pp)
const B_MAX = 2.5;                // 패널 B 축 ±(pp)
const fmt = (v, d = 3) => (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(v).toFixed(d);
const pctA = (v) => ((v - A_MIN) / (A_MAX - A_MIN)) * 100;
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const dsOf = (c) => (c.dS != null ? c.dS : +(c.prop + c.comp).toFixed(2));

export default function mount(host, { lang, reducedMotion }) {
  const L = TXT[lang] || TXT.ko;
  const root = el("div", "safig");

  /* ---------- 패널 A: 시드별 점 ---------- */
  const pa = el("div", "safig__panel");
  pa.append(el("p", "safig__ttl", L.aTitle));
  const strip = el("div", "safig__strip");
  strip.setAttribute("role", "img");
  strip.setAttribute("aria-label", L.aria);
  const dotByIdx = new Map();
  for (const arm of ARMS) {
    const row = el("div", `safig__row safig__row--${arm.key}`);
    row.append(el("span", "safig__lab", L.arms[arm.key]));
    const track = el("span", "safig__track");
    track.setAttribute("aria-hidden", "true");
    track.append(Object.assign(el("span", "safig__zero"), { style: `left:${pctA(0)}%` }));
    const mean = el("span", "safig__mean");
    mean.style.left = `${pctA(arm.mean)}%`;
    track.append(mean);
    CK.forEach((c, i) => {
      if (c.arm !== arm.key) return;
      const d = el("span", "safig__dot");
      d.style.left = `${pctA(c.dA)}%`;
      track.append(d);
      dotByIdx.set(i, d);
    });
    row.append(track);
    strip.append(row);
  }
  const axis = el("div", "safig__axis");
  axis.setAttribute("aria-hidden", "true");
  for (let v = A_MIN; v <= A_MAX; v++) {
    const tk = el("span", "safig__tick", v === 0 ? "0" : fmt(v, 0));
    tk.style.left = `${pctA(v)}%`;
    axis.append(tk);
  }
  strip.append(axis);
  pa.append(strip, el("p", "safig__hint", L.aMean));

  /* ---------- 패널 B: 선택한 체크포인트의 분해 ---------- */
  const pb = el("div", "safig__panel");
  pb.append(el("p", "safig__ttl", L.bTitle));

  const ctrl = el("div", "safig__ctrl");
  const id = "safig-ck";
  const lab = el("label", "safig__ctrl-lab", L.ck);
  lab.htmlFor = id;
  const prev = el("button", "dv-btn rl-btn safig__step", "‹");
  prev.type = "button";
  prev.setAttribute("aria-label", L.prev);
  const input = document.createElement("input");
  Object.assign(input, { type: "range", id, min: "0", max: String(CK.length - 1), step: "1", value: "0" });
  const next = el("button", "dv-btn rl-btn safig__step", "›");
  next.type = "button";
  next.setAttribute("aria-label", L.next);
  const name = el("output", "safig__name");
  name.htmlFor = id;
  ctrl.append(lab, prev, input, next, name);

  const bars = el("div", "safig__bars");
  const mkBar = (cls, label) => {
    const r = el("div", `safig__bar ${cls}`);
    r.append(el("span", "safig__bar-lab", label));
    const tr = el("span", "safig__bar-track");
    tr.setAttribute("aria-hidden", "true");
    const fill = el("span", "safig__fill");
    tr.append(el("span", "safig__bar-zero"), fill);
    const val = el("span", "safig__bar-val");
    r.append(tr, val);
    bars.append(r);
    return { fill, val };
  };
  const bProp = mkBar("is-prop", L.prop);
  const bComp = mkBar("is-comp", L.comp);
  const bSum = mkBar("is-sum", L.dS);

  const read = el("div", "safig__read");
  read.setAttribute("aria-live", "polite");
  const eq = el("p", "safig__eq");
  eq.setAttribute("lang", "en");
  const share = el("p", "safig__share");
  const note = el("p", "safig__note");
  const src = el("p", "safig__src");
  read.append(eq, share, note, src);

  // 비율 범위: 구간이 0 을 덮지 않는 대조 체크포인트에서 브라우저가 직접 계산
  const ratios = CK.filter((c) => c.resolved).map((c) => (c.prop / dsOf(c)) * 100);
  const rangeLine = el("p", "safig__range",
    L.range(Math.round(Math.min(...ratios)), Math.round(Math.max(...ratios)), ratios.length));

  pb.append(ctrl, bars, read, rangeLine);
  root.append(pa, pb);

  const setBar = (b, v, d) => {
    const s = Math.max(-1, Math.min(1, v / B_MAX));
    b.fill.style.transform = `scaleX(${s.toFixed(4)})`;
    b.fill.classList.toggle("is-neg", v < 0);
    b.val.textContent = fmt(v, d);
  };

  let cur = -1;
  const show = (i) => {
    i = Math.max(0, Math.min(CK.length - 1, i));
    if (i === cur) return;
    cur = i;
    const c = CK[i];
    const dS = dsOf(c);
    input.value = String(i);
    name.textContent = `${L.armShort[c.arm]} · ${L.seed} ${c.seed}`;
    const d = c.dS != null ? 3 : 2;
    setBar(bProp, c.prop, d);
    setBar(bComp, c.comp, d);
    setBar(bSum, dS, d);
    eq.textContent = `ΔA ${fmt(c.dA)} pp   ·   ΔS ${fmt(dS, d)} = L₀ΔA ${fmt(c.prop, d)} + A₁ΔL ${fmt(c.comp, d)}`;
    share.textContent = c.resolved ? L.share(Math.round((c.prop / dS) * 100)) : L.noShare;
    share.classList.toggle("is-muted", !c.resolved);
    note.textContent = c.dS == null ? L.derived : "";
    note.hidden = c.dS != null;
    src.textContent = c.src === "T2" ? L.srcT2 : L.srcRQ2;
    dotByIdx.forEach((n, k) => n.classList.toggle("is-on", k === i));
  };

  const onInput = () => show(Number(input.value));
  const onPrev = () => show(cur - 1);
  const onNext = () => show(cur + 1);
  input.addEventListener("input", onInput);
  input.addEventListener("change", onInput);
  prev.addEventListener("click", onPrev);
  next.addEventListener("click", onNext);

  const style = document.createElement("style");
  const dur = reducedMotion ? "0ms" : "var(--dur-slow)";
  style.textContent = `
    .safig { padding: clamp(1rem, 0.6rem + 1.5vw, 1.8rem); display: grid; gap: 1.6rem; }
    .safig__panel { display: grid; gap: 0.8rem; min-width: 0; }
    .safig__ttl { font-family: var(--mono); font-size: var(--t-xs); letter-spacing: 0.04em; color: var(--fg-2); }
    .safig__hint, .safig__src, .safig__range { font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-3); }
    .safig__strip { display: grid; gap: 0.5rem; }
    .safig__row { display: grid; grid-template-columns: minmax(0, 11rem) minmax(0, 1fr); align-items: center; gap: 0.3rem 1rem; }
    .safig__lab { font-size: var(--t-sm); color: var(--fg-2); }
    .safig__track { position: relative; height: 28px; border-bottom: 1px solid var(--rl-rule); }
    .safig__zero { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--rl-rule-strong); }
    .safig__mean { position: absolute; top: 4px; bottom: 4px; width: 2px; margin-left: -1px; background: var(--fg-2); }
    .safig__dot { position: absolute; top: 50%; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%;
      background: var(--safig-c); opacity: 0.85; transition: transform ${dur} var(--ease), opacity ${dur} var(--ease); }
    .safig__dot.is-on { transform: scale(1.7); opacity: 1; box-shadow: 0 0 0 2px var(--rl-paper-2), 0 0 0 3px var(--fg); }
    .safig__row--style   { --safig-c: var(--rl-accent); }
    .safig__row--neutral { --safig-c: var(--rl-ink); }
    .safig__row--length  { --safig-c: var(--fg-2); }
    .safig__row--hedge   { --safig-c: var(--am); }
    .safig__axis { position: relative; height: 1.4rem; margin-left: calc(min(11rem, 40%) + 1rem); }
    .safig__tick { position: absolute; transform: translateX(-50%); font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-3); }
    .safig__ctrl { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 0.4rem 0.6rem; }
    .safig__ctrl-lab { grid-column: 1 / -1; font-family: var(--mono); font-size: var(--t-xs); color: var(--fg-2); }
    .safig__step { min-width: 44px; min-height: 44px; justify-content: center; padding: 0; }
    .safig input[type=range] { width: 100%; min-height: 44px; accent-color: var(--rl-accent); }
    .safig__name { grid-column: 1 / -1; font-family: var(--serif); font-size: 1.15rem; color: var(--fg); }
    .safig__bars { display: grid; gap: 0.55rem; }
    .safig__bar { display: grid; grid-template-columns: minmax(0, 11rem) minmax(0, 1fr) 4.6rem; align-items: center; gap: 0.3rem 1rem; }
    .safig__bar-lab { font-size: var(--t-sm); color: var(--fg-2); }
    .safig__bar-track { position: relative; height: 18px; background: var(--rl-paper); border-radius: 2px; overflow: hidden; }
    .safig__bar-zero { position: absolute; left: 50%; top: 0; bottom: 0; width: 1px; background: var(--rl-rule-strong); z-index: 1; }
    .safig__fill { position: absolute; left: 50%; top: 2px; bottom: 2px; width: 50%; transform-origin: 0 50%;
      background: var(--safig-b); transition: transform ${dur} var(--ease); }
    .safig__bar.is-prop { --safig-b: var(--rl-accent); }
    .safig__bar.is-comp { --safig-b: var(--rl-ink); }
    .safig__bar.is-sum  { --safig-b: var(--fg-2); }
    .safig__bar-val { font-family: var(--mono); font-size: var(--t-sm); color: var(--fg); text-align: right; }
    .safig__read { display: grid; gap: 0.35rem; padding-top: 0.6rem; border-top: 1px solid var(--rl-rule); }
    .safig__eq { font-family: var(--mono); font-size: var(--t-xs); color: var(--fg); overflow-wrap: anywhere; }
    .safig__share { font-size: var(--t-sm); color: var(--rl-accent); }
    .safig__share.is-muted { color: var(--fg-2); }
    .safig__note { font-size: var(--t-xs); color: var(--fg-3); }
    @media (max-width: 560px) {
      .safig__row, .safig__bar { grid-template-columns: minmax(0, 1fr); }
      .safig__bar { grid-template-columns: minmax(0, 1fr) 4.6rem; }
      .safig__bar-lab { grid-column: 1 / -1; }
      .safig__axis { margin-left: 0; }
    }`;
  root.prepend(style);
  host.replaceChildren(root);
  show(0);

  return {
    dispose() {
      input.removeEventListener("input", onInput);
      input.removeEventListener("change", onInput);
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      host.replaceChildren();
    }
  };
}
