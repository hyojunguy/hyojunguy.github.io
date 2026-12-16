/* 그림 1: arXiv:2610.17643 v1 의 보고값을 다시 그린다. 새로 계산한 수치는 없다.
   셀 값과 차이(pp)·구간은 논문이 인쇄한 값을 그대로 옮겼다. 차이를 셀에서 다시 빼지 않는다
   (논문의 차이는 반올림 전 값에서 계산되어 셀끼리 뺀 값과 0.1pp 어긋날 수 있다).
   보기 A: 표 2 (§5) 출력 형식 x 추론, 봉인 벤치마크 300문항, 한 체크포인트의 단일 실행.
   보기 B: 표 5 (§7) 학습 x 추론, 3 시드, 같은 300문항.
   보기 C: 표 4 (§7) 구성 비교, 다수결 기준선은 §4.
   계약: export default mount(host, ctx) -> { dispose }. 예외면 정적 폴백이 남는다. */

import { h } from "/research/research.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const VIEWS = {
  format: {
    metrics: {
      exact: {
        lines: [
          { key: "json", cls: "a", off: 70.7, on: 85.3 },
          { key: "tok", cls: "b", off: 70.7, on: 88.0 }
        ],
        est: [
          { key: "gainTok", d: "+17.3", ci: "[+12.3, +23.0]", v: "clear" },
          { key: "gainJson", d: "+14.7", ci: "[+10.0, +19.7]", v: "clear" },
          { key: "fmtOff", d: "0.0", ci: "[−4.3, +4.0]", v: "null" },
          { key: "fmtOn", d: "+2.7", ci: "[−0.7, +6.0]", v: "confounded" }
        ],
        src: "srcFormat"
      },
      cf: {
        lines: [
          { key: "json", cls: "a", off: 46.7, on: 76.7 },
          { key: "tok", cls: "b", off: 36.7, on: 80.0 }
        ],
        est: [
          { key: "gainTok", d: "+43.3", ci: "[+23.3, +63.3]", v: "clear" },
          { key: "fmtOff", d: "−10.0", ci: "[−20.0, 0.0]", v: "inconclusive" }
        ],
        src: "srcFormatCf"
      }
    }
  },
  training: {
    lines: [
      { key: "random", cls: "a", off: 72.1, on: 88.7 },
      { key: "targeted", cls: "b", off: 75.2, on: 86.9 }
    ],
    est: [
      { key: "e1", d: "+11.7", ci: "[8.1, 15.4]", v: "stable" },
      { key: "e2", d: "+16.6", ci: "[12.1, 21.0]", v: "stable" },
      { key: "e3", d: "−1.8", ci: "[−3.6, −0.1]", v: "indeterminate" },
      { key: "e4", d: "−4.9", ci: "[−8.1, −1.7]", v: "stable" }
    ],
    src: "srcTraining"
  },
  ladder: {
    bars: [
      { key: "lTok", v: 70.7, pass: "single" },
      { key: "lPtr", v: 74.6, pass: "single" },
      { key: "lRand", v: 74.4, pass: "single" },
      { key: "lTarg", v: 79.2, pass: "single" },
      { key: "lThink", v: 88.0, pass: "think" }
    ],
    floor: 29.7,
    src: "srcLadder"
  }
};

const TXT = {
  ko: {
    aria: "논문이 보고한 정책 결정 정확도를 세 가지 비교로 다시 그린 그림",
    viewLabel: "비교 선택",
    vFormat: "형식 × 추론",
    vTraining: "학습 × 추론",
    vLadder: "구성 비교",
    metricLabel: "지표",
    mExact: "정확한 행동",
    mCf: "반사실 쌍 둘 다 정답",
    off: "추론 끔",
    on: "추론 켬",
    json: "JSON 생성",
    tok: "제약 단일 토큰",
    random: "무작위 데이터 (토큰 예산 일치)",
    targeted: "경계 겨냥 데이터",
    gainTok: "추론 효과, 단일 토큰 열",
    gainJson: "추론 효과, JSON 열",
    fmtOff: "형식 효과, 추론 끔 (단일 토큰 − JSON)",
    fmtOn: "형식 효과, 추론 켬",
    e1: "E1 추론 효과, 경계 겨냥 쪽",
    e2: "E2 추론 효과, 무작위 쪽",
    e3: "E3 겨냥 − 무작위, 추론 켬",
    e4: "E4 상호작용 (E1 − E2)",
    clear: "구간이 0 을 제외",
    null: "차이 검출 못 함 (동등성 아님)",
    confounded: "추론 프롬프트가 달라 미해결",
    inconclusive: "구간이 0 에 닿음, 결론 없음",
    stable: "안정 (3 시드 부호 일치 + 구간이 0 제외)",
    indeterminate: "불확정 (시드 부호 불일치)",
    lTok: "추론 없음, 제약 단일 토큰",
    lPtr: "추론 없음, LoRA 포인터 헤드",
    lRand: "무작위 데이터로 학습",
    lTarg: "경계 겨냥 데이터로 학습",
    lThink: "항상 추론, 제약 단일 토큰",
    floor: "다수결 기준선",
    single: "한 번의 순전파",
    think: "추론 사용",
    ladderNote: "누적 단계가 아니라 서로 경쟁하는 구성입니다. 두 하니스에서 측정했습니다.",
    estHead: "논문이 보고한 추정치 (pp, 95% 구간)",
    unit: "정확도 %",
    srcFormat: "출처: 논문 표 2 와 그림 2 캡션 (§5). 300문항, 한 체크포인트의 단일 실행.",
    srcFormatCf: "출처: 논문 표 2 와 그림 3 캡션 (§5). 반사실 30쌍이라 1쌍이 3.3pp 입니다.",
    srcTraining: "출처: 논문 표 5 (§7). 팔마다 3 시드, 300문항, 같은 서빙 하니스.",
    srcLadder: "출처: 논문 표 4 (§7), 다수결 기준선은 §4."
  },
  en: {
    aria: "Policy-decision accuracy reported in the paper, re-plotted as three comparisons",
    viewLabel: "Choose a comparison",
    vFormat: "Format × reasoning",
    vTraining: "Training × reasoning",
    vLadder: "Configurations",
    metricLabel: "Metric",
    mExact: "Exact action",
    mCf: "Both correct, CF pairs",
    off: "Reasoning off",
    on: "Reasoning on",
    json: "Generated JSON",
    tok: "Constrained single token",
    random: "Random data (token-budget matched)",
    targeted: "Boundary-targeted data",
    gainTok: "Reasoning effect, single-token column",
    gainJson: "Reasoning effect, JSON column",
    fmtOff: "Format effect, reasoning off (single token − JSON)",
    fmtOn: "Format effect, reasoning on",
    e1: "E1 reasoning gain, targeted arm",
    e2: "E2 reasoning gain, random arm",
    e3: "E3 targeted − random, reasoning on",
    e4: "E4 interaction (E1 − E2)",
    clear: "interval excludes zero",
    null: "not detected (not an equivalence result)",
    confounded: "unresolved: reasoning prompts differ",
    inconclusive: "interval touches zero, inconclusive",
    stable: "stable (3 seed signs agree, interval excludes zero)",
    indeterminate: "indeterminate (seed signs disagree)",
    lTok: "No reasoning, constrained single token",
    lPtr: "No reasoning, LoRA pointer head",
    lRand: "Trained on random in-domain data",
    lTarg: "Trained on boundary-targeted data",
    lThink: "Always reasoning, constrained single token",
    floor: "majority baseline",
    single: "single forward pass",
    think: "uses reasoning",
    ladderNote: "Competing configurations, not a cumulative progression, measured on two harnesses.",
    estHead: "Estimates reported in the paper (pp, 95% interval)",
    unit: "accuracy %",
    srcFormat: "Source: paper Table 2 and the Figure 2 caption (§5). 300 items, single runs of one checkpoint.",
    srcFormatCf: "Source: paper Table 2 and the Figure 3 caption (§5). With 30 counterfactual pairs, one pair is 3.3 pp.",
    srcTraining: "Source: paper Table 5 (§7). Three seeds per arm, 300 items, one serving harness.",
    srcLadder: "Source: paper Table 4 (§7); majority baseline from §4."
  }
};

function svg(tag, attrs = {}, text) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (text != null) n.textContent = text;
  return n;
}

function segmented(label, options, current, onPick) {
  const group = h("div", { class: "epl-seg", role: "group", "aria-label": label });
  const buttons = options.map(([value, text]) => {
    const b = h("button", { type: "button", class: "epl-seg__btn", text, "aria-pressed": String(value === current) });
    b.addEventListener("click", () => {
      buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      onPick(value);
    });
    return b;
  });
  group.append(...buttons);
  return group;
}

/* 두 줄 상호작용 그림: x = 추론 끔/켬, y = 정확도 */
function drawInteraction(root, lines, s, { W, H, compact }) {
  const pad = { l: compact ? 34 : 44, r: compact ? 20 : 60, t: 22, b: 40 };
  const y0 = 30, y1 = 100;
  const xa = pad.l + (compact ? 60 : 130), xb = W - pad.r - (compact ? 60 : 130);
  const x = (i) => (i ? xb : xa);
  const y = (v) => pad.t + (1 - (v - y0) / (y1 - y0)) * (H - pad.t - pad.b);
  const g = svg("g", { class: "epl-plot" });
  for (const v of [40, 60, 80, 100]) {
    g.append(svg("line", { class: "epl-grid", x1: pad.l, x2: W - pad.r, y1: y(v), y2: y(v) }));
    g.append(svg("text", { class: "epl-tick", x: pad.l - 8, y: y(v) + 4, "text-anchor": "end" }, String(v)));
  }
  g.append(svg("text", { class: "epl-tick", x: x(0), y: H - 12, "text-anchor": "middle" }, s.off));
  g.append(svg("text", { class: "epl-tick", x: x(1), y: H - 12, "text-anchor": "middle" }, s.on));
  lines.forEach((ln, i) => {
    const lg = svg("g", { class: `epl-line epl-line--${ln.cls}` });
    lg.append(svg("line", { x1: x(0), y1: y(ln.off), x2: x(1), y2: y(ln.on) }));
    lg.append(svg("circle", { cx: x(0), cy: y(ln.off), r: 5 }));
    lg.append(svg("circle", { cx: x(1), cy: y(ln.on), r: 5 }));
    const other = lines[1 - i];
    const sep = (va, vb) => (Math.abs(y(va) - y(vb)) < 16 ? (va >= vb ? -8 : 8) : 0);
    const offShift = other && other.off === ln.off ? (i ? 9 : -9) : sep(ln.off, other?.off ?? -1e3);
    lg.append(svg("text", { class: "epl-val", x: x(0) - 12, y: y(ln.off) + 4 + offShift, "text-anchor": "end" }, ln.off.toFixed(1)));
    lg.append(svg("text", { class: "epl-val", x: x(1) + 12, y: y(ln.on) + 4 + sep(ln.on, other?.on ?? -1e3), "text-anchor": "start" }, ln.on.toFixed(1)));
    g.append(lg);
  });
  root.append(g);
}

/* 구성 비교 막대 */
function drawLadder(root, view, s, { W, compact }) {
  const labW = compact ? 0 : 250;
  const rowH = compact ? 46 : 34;
  const top = 18;
  const x0 = labW + 8, x1 = W - 52;
  const x = (v) => x0 + (v / 100) * (x1 - x0);
  const g = svg("g", { class: "epl-plot" });
  view.bars.forEach((b, i) => {
    const yy = top + i * rowH + (i === view.bars.length - 1 ? 12 : 0);
    if (compact) g.append(svg("text", { class: "epl-lab", x: x0, y: yy + 4 }, s[b.key]));
    else g.append(svg("text", { class: "epl-lab", x: labW, y: yy + 17, "text-anchor": "end" }, s[b.key]));
    const by = compact ? yy + 10 : yy + 4;
    g.append(svg("rect", { class: `epl-bar epl-bar--${b.pass}`, x: x0, y: by, width: x(b.v) - x0, height: 18 }));
    g.append(svg("text", { class: "epl-val", x: x(b.v) + 6, y: by + 14 }, b.v.toFixed(1)));
  });
  const h0 = top + view.bars.length * rowH + 12;
  const fx = x(view.floor);
  g.append(svg("line", { class: "epl-floor", x1: fx, x2: fx, y1: top - 6, y2: h0 }));
  g.append(svg("text", { class: "epl-tick", x: fx + 5, y: h0 + 14 }, `${s.floor} ${view.floor.toFixed(1)}`));
  root.append(g);
  return h0 + 24;
}

export default function mount(host, ctx) {
  const s = TXT[ctx.lang] || TXT.ko;
  const compact = ctx.isMobile;
  const state = { view: "format", metric: "exact" };

  const metricWrap = h("div", { class: "epl-fig__metric" });
  const plot = svg("svg", { class: "epl-fig__svg", role: "img", "aria-label": s.aria });
  const legend = h("ul", { class: "epl-fig__legend" });
  const est = h("dl", { class: "epl-est" });
  const note = h("p", { class: "epl-fig__note" });
  const src = h("p", { class: "epl-fig__src" });
  const estWrap = h("div", { class: "epl-fig__est" }, h("p", { class: "epl-fig__label", text: s.estHead }), est);

  const render = () => {
    const W = compact ? 340 : 640;
    plot.replaceChildren();
    legend.replaceChildren();
    note.textContent = "";
    let H = compact ? 260 : 300;
    let lines = null, estimates = [], srcKey;
    if (state.view === "ladder") {
      const v = VIEWS.ladder;
      H = drawLadder(plot, v, s, { W, compact });
      srcKey = v.src;
      note.textContent = s.ladderNote;
      legend.append(
        h("li", { class: "epl-key epl-key--single", text: s.single }),
        h("li", { class: "epl-key epl-key--think", text: s.think })
      );
    } else {
      const v = state.view === "format" ? VIEWS.format.metrics[state.metric] : VIEWS.training;
      lines = v.lines; estimates = v.est; srcKey = v.src;
      drawInteraction(plot, lines, s, { W, H, compact });
      lines.forEach((ln) => legend.append(h("li", { class: `epl-key epl-key--${ln.cls}`, text: s[ln.key] })));
    }
    plot.setAttribute("viewBox", `0 0 ${W} ${H}`);
    est.replaceChildren(...estimates.map((e) => h("div", { class: "epl-est__row", dataset: { verdict: e.v } },
      h("dt", { text: s[e.key] }),
      h("dd", {},
        h("span", { class: "epl-est__d", text: e.d }),
        h("span", { class: "epl-est__ci", text: e.ci }),
        h("span", { class: "epl-est__v", text: s[e.v] })))));
    estWrap.hidden = !estimates.length;
    src.textContent = s[srcKey];
    metricWrap.hidden = state.view !== "format";
  };

  metricWrap.append(
    h("span", { class: "epl-fig__label", text: s.metricLabel }),
    segmented(s.metricLabel, [["exact", s.mExact], ["cf", s.mCf]], state.metric, (m) => { state.metric = m; render(); })
  );
  const controls = h("div", { class: "epl-fig__controls" },
    h("div", { class: "epl-fig__view" },
      h("span", { class: "epl-fig__label", text: s.viewLabel }),
      segmented(s.viewLabel, [["format", s.vFormat], ["training", s.vTraining], ["ladder", s.vLadder]], state.view, (v) => { state.view = v; render(); })),
    metricWrap);

  host.replaceChildren(h("div", { class: "epl-fig" },
    controls,
    h("div", { class: "epl-fig__stage" }, plot, legend),
    note,
    estWrap,
    src));
  render();
  return { dispose: () => host.replaceChildren() };
}
