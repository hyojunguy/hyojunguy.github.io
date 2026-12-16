/* 그림 1: 조각별 사슬 효과 · 편집 효과 · 선택도 (arXiv:2611.11965 v1).
   모든 수치는 논문 표 5 (tab:hotpot), 표 6 (tab:crossed), 표 8 (tab:real) 의 보고값을 그대로 옮긴 것이다.
   새로 계산하는 것은 CE − |EE| 뺄셈(읽는 사람에게 보여 주는 산식)과 구간 부호 판정뿐이다.
   계약: export default mount(host, ctx) -> { dispose } */

/* 행: [이름, 종류, 명목, CE, EE, Σ, Σ하한, Σ상한]  종류: t = 학습, j = 기준 판정기, x = 추가 판정기 */
const PRIMARY = ["M0 single layer", "M0-last", "M1 layer mix", "M2 set pool", "M3 set attention", "M4-R readout+LoRA", "M4-J judge+LoRA", "Zero-shot judge"];
const KIND = ["t", "t", "t", "t", "t", "t", "t", "j"];
const rows = (vals) => vals.map((v, i) => ({ name: PRIMARY[i] ?? v[0], kind: KIND[i] ?? "x", ...v }));
const R = (nom, ce, ee, s, lo, hi) => ({ nom, ce, ee, s, lo, hi });

const SLICES = {
  mtest: {
    n: "324", src: "Table 8", tier: "explore",
    rows: rows([
      R(0.968, -0.025, 0.438, -0.463, -0.528, -0.395), R(0.912, 0.120, 0.265, -0.145, -0.225, -0.065),
      R(0.971, 0.157, 0.312, -0.154, -0.226, -0.074), R(0.989, 0.176, 0.441, -0.265, -0.332, -0.221),
      R(0.992, 0.228, 0.420, -0.191, -0.258, -0.145), R(0.997, 0.343, 0.441, -0.099, -0.148, -0.049),
      R(0.994, 0.395, 0.438, -0.043, -0.089, 0.003), R(0.889, 0.312, 0.102, 0.210, 0.133, 0.287)
    ])
  },
  mconf: {
    n: "122", src: "Table 8", tier: "prereg",
    rows: rows([
      R(0.934, -0.205, 0.451, -0.656, -0.750, -0.553), R(0.902, -0.074, 0.377, -0.451, -0.561, -0.328),
      R(0.918, -0.016, 0.410, -0.426, -0.534, -0.311), R(0.926, -0.057, 0.443, -0.500, -0.603, -0.426),
      R(0.926, 0.057, 0.467, -0.410, -0.481, -0.303), R(0.963, 0.271, 0.492, -0.221, -0.303, -0.147),
      R(1.000, 0.328, 0.475, -0.147, -0.230, -0.074), R(0.943, 0.328, 0.189, 0.139, 0.025, 0.262)
    ])
  },
  wiki: {
    n: "295", src: "Table 8", tier: "prereg",
    rows: rows([
      R(0.993, 0.303, 0.381, -0.078, -0.139, -0.017), R(0.976, 0.385, 0.225, 0.159, 0.093, 0.232),
      R(0.990, 0.425, 0.314, 0.112, 0.063, 0.169), R(1.000, 0.446, 0.392, 0.054, 0.005, 0.086),
      R(1.000, 0.449, 0.371, 0.078, 0.030, 0.115), R(0.993, 0.453, 0.419, 0.034, -0.003, 0.071),
      R(0.997, 0.466, 0.446, 0.020, -0.014, 0.058), R(0.905, 0.327, 0.164, 0.163, 0.085, 0.234)
    ])
  },
  hotpot: {
    n: "2,276", src: "Table 5", tier: "confirm",
    rows: rows([
      R(0.995, 0.192, 0.432, -0.240, -0.262, -0.216), R(0.975, 0.312, 0.324, -0.012, -0.036, 0.013),
      R(0.996, 0.355, 0.358, -0.004, -0.021, 0.022), R(0.996, 0.347, 0.456, -0.108, -0.130, -0.097),
      R(0.994, 0.365, 0.436, -0.071, -0.090, -0.059), R(0.997, 0.418, 0.470, -0.052, -0.066, -0.038),
      R(0.998, 0.456, 0.474, -0.018, -0.029, -0.008), R(0.969, 0.321, 0.303, 0.018, -0.007, 0.042),
      { name: "Llama-3.1-8B-Instruct", ...R(0.729, 0.140, 0.080, 0.059, 0.025, 0.091) },
      { name: "phi-4", ...R(0.856, 0.182, 0.210, -0.027, -0.057, 0.004) },
      { name: "Qwen3-32B", ...R(0.913, 0.292, 0.167, 0.126, 0.098, 0.153) },
      { name: "Gemma-4-31B-it", ...R(0.859, 0.322, 0.046, 0.276, 0.257, 0.294) }
    ])
  },
  /* 교차 대조: cs = CS4, clo/chi = 조정 구간, ec = EC. 기준선은 구간 없음. */
  crossed: {
    n: "2,214", src: "Table 6", tier: "explore", crossed: true,
    rows: [
      ["M0 single layer", "t", 0.407, 0.396, 0.417, 0.374], ["M1 layer mix", "t", 0.481, 0.476, 0.486, 0.352],
      ["M2 set pool", "t", 0.454, 0.445, 0.461, 0.300], ["M3 set attention", "t", 0.450, 0.443, 0.459, 0.240],
      ["M4-R readout+LoRA", "t", 0.484, 0.478, 0.489, 0.327], ["M4-J judge+LoRA", "t", 0.481, 0.475, 0.487, 0.157],
      ["Zero-shot judge", "j", 0.472, 0.464, 0.480, 0.268], ["Llama-3.1-8B-Instruct", "x", 0.308, 0.290, 0.326, 0.238],
      ["phi-4", "x", 0.379, 0.365, 0.393, 0.284], ["Qwen3-32B", "x", 0.440, 0.428, 0.451, 0.240],
      ["Gemma-4-31B-it", "x", 0.441, 0.430, 0.451, 0.197],
      ["AB0 surface form", "b", 0.000, null, null, -0.022], ["AB1 char n-gram", "b", 0.000, null, null, 0.021],
      ["AB2 LM log-prob", "b", 0.000, null, null, 0.495], ["AB3 string match", "b", 0.500, null, null, 0.000]
    ].map(([name, kind, cs, clo, chi, ec]) => ({ name, kind, cs, clo, chi, ec }))
  }
};
const ORDER = ["mtest", "mconf", "wiki", "hotpot", "crossed"];

/* 축: 막대 축은 [-0.25, 0.55], Σ 축은 [-0.80, 0.35] */
const BAR = [-0.25, 0.55];
const SIG = [-0.8, 0.35];
const pct = (v, [a, b]) => ((v - a) / (b - a)) * 100;
const sgn = (v) => (v > 0 ? "+" : v < 0 ? "−" : "");
const f3 = (v) => `${sgn(v)}${Math.abs(v).toFixed(3)}`;
const u3 = (v) => `${v < 0 ? "−" : ""}${Math.abs(v).toFixed(3)}`;

const TXT = {
  ko: {
    group: "조각 선택",
    tabs: { mtest: "MuSiQue 테스트", mconf: "MuSiQue 확인", wiki: "2Wiki 재현", hotpot: "HotpotQA 독립", crossed: "교차 대조" },
    tier: { explore: "탐색", prereg: "사전 지정", confirm: "확정" },
    pairs: "쌍", src: "출처",
    axBar: "CE · EE (AUC − 0.5)", axSig: "Σ 와 95% 구간", axCs: "CS4 · EC",
    ce: "CE 사슬 효과", ee: "EE 편집 효과", cs: "CS4 교차 사슬 민감도", ec: "EC 편집 수 효과",
    pick: "행을 골라 계산을 보세요.",
    vPos: "구간 하한이 0 보다 큼: 사슬 선택적", vNeg: "구간 상한이 0 보다 작음: 편집 우세", vZero: "구간이 0 을 포함: 판정 없음",
    vCs: "조정 구간 하한이 0 보다 큼: 조작적 의미의 사슬 민감 (다리 문자열 일관성)",
    vBase: "인공물 전용 기준선: 사슬을 읽지 않음, 판정 대상 아님",
    vAb3: "문자열 하나 비교로 CS4 최댓값 0.5 에 도달",
    seed: "보고된 Σ 는 세 시드 중앙값",
    ab3: "AB3 = 0.5", zero: "0"
  },
  en: {
    group: "Choose a slice",
    tabs: { mtest: "MuSiQue test", mconf: "MuSiQue confirm", wiki: "2Wiki replication", hotpot: "HotpotQA independent", crossed: "Crossed control" },
    tier: { explore: "exploratory", prereg: "pre-specified", confirm: "confirmatory" },
    pairs: "pairs", src: "source",
    axBar: "CE · EE (AUC − 0.5)", axSig: "Σ with 95% CI", axCs: "CS4 · EC",
    ce: "CE chain effect", ee: "EE edit effect", cs: "CS4 crossed chain sensitivity", ec: "EC edit-count effect",
    pick: "Select a row to see the arithmetic.",
    vPos: "Interval lower bound above 0: chain-selective", vNeg: "Interval upper bound below 0: edit-dominated", vZero: "Interval includes 0: no verdict",
    vCs: "Adjusted lower bound above 0: chain-sensitive in the operational sense (bridge-string consistency)",
    vBase: "Artifact-only baseline: never reads the chain, carries no verdict",
    vAb3: "Reaches the CS4 maximum of 0.5 by comparing one string",
    seed: "reported Σ is a three-seed median",
    ab3: "AB3 = 0.5", zero: "0"
  }
};

const mk = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/* 0 에서 v 까지 막대: 폭 100% 요소를 왼쪽 기준으로 옮기고 늘린다 (transform 만) */
function bar(cls, v, axis) {
  const b = mk("span", `ccf__bar ${cls}`);
  const z = pct(0, axis);
  const w = (v / (axis[1] - axis[0]));
  b.style.transform = `translateX(${z}%) scaleX(${w})`;
  return b;
}
function tick(cls, v, axis, label) {
  const t = mk("span", `ccf__tick ${cls}`);
  t.style.transform = `translateX(${pct(v, axis)}%)`;
  if (label) t.append(mk("span", "ccf__ticklab", label));
  return t;
}
function interval(lo, hi, axis) {
  const wrap = mk("span", "ccf__ci");
  const seg = mk("span", "ccf__ciseg");
  seg.style.transform = `translateX(${pct(lo, axis)}%) scaleX(${(hi - lo) / (axis[1] - axis[0])})`;
  wrap.append(seg);
  return wrap;
}
function dot(v, axis, cls = "") {
  const d = mk("span", `ccf__dotpos ${cls}`);
  d.style.transform = `translateX(${pct(v, axis)}%)`;
  d.append(mk("span", "ccf__dot"));
  return d;
}

export default function mount(host, { lang }) {
  const L = TXT[lang] || TXT.ko;
  const root = mk("div", "ccf");
  const tabs = mk("div", "ccf__tabs");
  tabs.setAttribute("role", "radiogroup");
  tabs.setAttribute("aria-label", L.group);
  const meta = mk("p", "ccf__meta");
  meta.setAttribute("aria-live", "polite");
  const legend = mk("ul", "ccf__legend");
  const head = mk("div", "ccf__head");
  head.setAttribute("aria-hidden", "true");
  const list = mk("ol", "ccf__rows");
  const out = mk("output", "ccf__out");
  out.setAttribute("aria-live", "polite");
  root.append(tabs, meta, legend, head, list, out);

  let current = "hotpot";
  let picked = 7;

  const tabBtns = ORDER.map((k) => {
    const b = mk("button", "ccf__tab", L.tabs[k]);
    b.type = "button";
    b.setAttribute("role", "radio");
    b.dataset.slice = k;
    b.addEventListener("click", () => select(k, true));
    b.addEventListener("keydown", (e) => {
      const i = ORDER.indexOf(k);
      const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const next = ORDER[(i + step + ORDER.length) % ORDER.length];
      select(next, true);
      tabBtns[ORDER.indexOf(next)].focus();
    });
    tabs.append(b);
    return b;
  });

  function setLegend(crossed) {
    const items = crossed
      ? [["ccf__sw--chain", L.cs], ["ccf__sw--edit", L.ec]]
      : [["ccf__sw--chain", L.ce], ["ccf__sw--edit", L.ee], ["ccf__sw--sig", "Σ = CE − |EE|"]];
    legend.replaceChildren(...items.map(([c, t]) => {
      const li = mk("li");
      const sw = mk("span", `ccf__sw ${c}`);
      sw.setAttribute("aria-hidden", "true");
      li.append(sw, mk("span", null, t));
      return li;
    }));
    head.replaceChildren(mk("span", "ccf__h0"), mk("span", "ccf__h1", crossed ? L.axCs : L.axBar), crossed ? mk("span") : mk("span", "ccf__h2", L.axSig));
  }

  function verdictOf(r, crossed) {
    if (crossed) {
      if (r.kind === "b") return r.cs >= 0.5 ? ["base", L.vAb3] : ["base", L.vBase];
      return r.clo > 0 ? ["pos", L.vCs] : ["zero", L.vZero];
    }
    if (r.lo > 0) return ["pos", L.vPos];
    if (r.hi < 0) return ["neg", L.vNeg];
    return ["zero", L.vZero];
  }

  function explain(r, crossed) {
    const [tone, verdict] = verdictOf(r, crossed);
    out.dataset.tone = tone;
    const name = mk("b", "ccf__outname", r.name);
    name.lang = "en";
    const calc = mk("span", "ccf__calc");
    if (crossed) {
      calc.textContent = r.kind === "b"
        ? `CS4 = ${r.cs.toFixed(3)} · EC = ${f3(r.ec)}`
        : `CS4 = ${r.cs.toFixed(3)} [${r.clo.toFixed(3)}, ${r.chi.toFixed(3)}] · EC = ${f3(r.ec)}`;
    } else {
      const diff = r.ce - Math.abs(r.ee);
      const seedNote = Math.abs(diff - r.s) > 0.0015 ? ` (${L.seed}; CE − |EE| = ${f3(diff)})` : "";
      calc.textContent = `Σ = ${f3(r.ce)} − |${f3(r.ee)}| = ${f3(r.s)} [${u3(r.lo)}, ${u3(r.hi)}]${seedNote}`;
    }
    out.replaceChildren(name, calc, mk("span", "ccf__verdict", verdict));
  }

  function rowEl(r, i, crossed) {
    const li = mk("li", `ccf__row ccf__row--${r.kind}`);
    const btn = mk("button", "ccf__rowbtn");
    btn.type = "button";
    btn.setAttribute("aria-pressed", String(i === picked));
    const label = mk("span", "ccf__label", r.name);
    label.lang = "en";
    const tA = mk("span", "ccf__track");
    tA.append(tick("ccf__tick--zero", 0, BAR));
    if (crossed) {
      tA.append(bar("ccf__bar--chain", r.cs, BAR), bar("ccf__bar--edit ccf__bar--lower", r.ec, BAR));
      if (r.clo != null) tA.append(interval(r.clo, r.chi, BAR));
      tA.append(tick("ccf__tick--ref", 0.5, BAR, i === 0 ? L.ab3 : null));
      btn.append(label, tA);
    } else {
      tA.append(bar("ccf__bar--chain", r.ce, BAR), bar("ccf__bar--edit ccf__bar--lower", r.ee, BAR));
      const tB = mk("span", "ccf__track ccf__track--sig");
      tB.append(tick("ccf__tick--zero", 0, SIG, i === 0 ? L.zero : null), interval(r.lo, r.hi, SIG), dot(r.s, SIG, `ccf__dotpos--${verdictOf(r, false)[0]}`));
      btn.append(label, tA, tB);
    }
    const sr = crossed
      ? `${r.name}: CS4 ${r.cs.toFixed(3)}, EC ${f3(r.ec)}`
      : `${r.name}: CE ${f3(r.ce)}, EE ${f3(r.ee)}, Σ ${f3(r.s)} [${u3(r.lo)}, ${u3(r.hi)}]`;
    btn.setAttribute("aria-label", sr);
    btn.addEventListener("click", () => {
      picked = i;
      list.querySelectorAll(".ccf__rowbtn").forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
      explain(r, crossed);
    });
    li.append(btn);
    return li;
  }

  function select(k, user) {
    current = k;
    const s = SLICES[k];
    const crossed = !!s.crossed;
    tabBtns.forEach((b) => {
      const on = b.dataset.slice === k;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    root.dataset.slice = k;
    setLegend(crossed);
    meta.textContent = `n = ${s.n} ${L.pairs} · ${L.tier[s.tier]} · ${L.src}: arXiv:2611.11965 ${s.src}`;
    const rs = s.rows.filter(Boolean);
    if (user || picked >= rs.length) picked = crossed ? 14 : 7;
    picked = Math.min(picked, rs.length - 1);
    list.replaceChildren(...rs.map((r, i) => rowEl(r, i, crossed)));
    explain(rs[picked], crossed);
  }

  select(current, false);
  host.append(root);
  return { dispose: () => root.remove() };
}
