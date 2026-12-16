/* 그림 1: 비트 폭 사다리 + INT2 모듈 분리.
   시뮬레이션이 아니다. arXiv:2609.16391 v1 의 표 2 (균일), 표 5 오른쪽 (INT2 재구성 오차),
   표 9 (INT2 모듈 분리) 수치를 그대로 다시 그린다. 값은 세 말뭉치 평균 남은 NDCG@10 (%).
   계약: export default mount(host, ctx) -> { dispose }  (research.js mountFigure) */

const MODELS = [
  { id: "qwen", name: "Qwen3-Emb-0.6B", fam: { ko: "인과 디코더", en: "causal decoder" } },
  { id: "skr", name: "SkillRet-0.6B", fam: { ko: "짝 대조 (Qwen3 미세조정)", en: "paired control (fine-tuned Qwen3)" } },
  { id: "gemma", name: "EmbeddingGemma-300M", fam: { ko: "양방향 인코더", en: "bidirectional encoder" } },
  { id: "bge", name: "BGE-M3", fam: { ko: "XLM-R 계열 인코더", en: "XLM-R-family encoder" } },
  { id: "e5", name: "E5-base-v2", fam: { ko: "BERT 계열 인코더", en: "BERT-family encoder" } }
];

/* 표 2: 남은 NDCG@10 (%), 그룹 16 */
const UNIFORM = {
  W8: [99.8, 100.1, 100.0, 100.1, 99.9],
  W4: [100.4, 99.8, 100.1, 98.7, 99.4],
  W3: [89.6, 92.2, 97.2, 94.0, 97.3],
  W2: [1.3, 1.7, 65.9, 1.8, 44.8]
};
/* 표 5 오른쪽: INT2/g16 가중 재구성 오차 */
const RECON_W2 = [0.3292, 0.3292, 0.3373, 0.3146, 0.3195];
/* 표 9: INT2/g16 에서 한 모듈만 양자화 (All 은 표 2 와 같은 실험) */
const INT2_MOD = {
  all:   [1.3, 1.7, 65.9, 1.8, 44.8],
  embed: [99.1, 99.7, 97.6, 100.5, 97.6],
  attn:  [75.0, 74.7, 91.7, 2.7, 81.0],
  ffn:   [11.3, 9.9, 90.4, 84.9, 84.3]
};
const STOPS = ["W2", "W3", "W4", "W8"]; // range 값 1..4
const DOMAIN = 105; // 100.4 같은 100 초과값이 잘리지 않게

const COPY = {
  ko: {
    viewLadder: "비트 폭 사다리", viewMod: "INT2: 모듈 하나만",
    width: "비트 폭", group: "그룹 16",
    recon: "재구성 오차",
    half: "절반 선",
    mods: { all: "전체", embed: "임베딩만", attn: "어텐션만", ffn: "FFN만" },
    srcLadder: "출처: 표 2 · W2 재구성 오차는 표 5",
    srcMod: "출처: 표 9",
    sum: (w, lo, hi) => `${w}/g16: 다섯 체크포인트가 ${lo}%에서 ${hi}% 사이를 유지합니다.`,
    sumW2: "W2/g16: 재구성 오차 0.315~0.337 구간에서 남은 품질이 1.3%부터 65.9%까지 갈립니다.",
    sumMod: "INT2/g16에서 임베딩 테이블만 양자화하면 97.6~100.5%가 남습니다. 붕괴를 만드는 모듈은 계열마다 다릅니다.",
    aria: "다섯 체크포인트의 남은 NDCG@10 막대"
  },
  en: {
    viewLadder: "Bit-width ladder", viewMod: "INT2: one module only",
    width: "Bit width", group: "group 16",
    recon: "recon. err.",
    half: "half line",
    mods: { all: "All", embed: "Embed. only", attn: "Attn. only", ffn: "FFN only" },
    srcLadder: "Source: Table 2 · W2 reconstruction error from Table 5",
    srcMod: "Source: Table 9",
    sum: (w, lo, hi) => `${w}/g16: the five checkpoints retain between ${lo}% and ${hi}%.`,
    sumW2: "W2/g16: at reconstruction error 0.315 to 0.337, retained quality ranges from 1.3% to 65.9%.",
    sumMod: "At INT2/g16, quantizing only the embedding table retains 97.6% to 100.5%. Which module causes the collapse differs by family.",
    aria: "Retained NDCG@10 bars for five checkpoints"
  }
};

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const fmt = (v) => v.toFixed(1);
const scale = (v) => Math.max(0.004, Math.min(v, DOMAIN) / DOMAIN).toFixed(4);

export default function mount(host, { lang, reducedMotion }) {
  const L = COPY[lang] || COPY.ko;
  const root = el("div", "ptqfig");
  root.style.setProperty("--ptqfig-dur", reducedMotion ? "0ms" : "var(--dur-slow)");

  /* 보기 전환 */
  const views = el("div", "ptqfig__views");
  views.setAttribute("role", "group");
  views.setAttribute("aria-label", lang === "en" ? "Figure view" : "그림 보기");
  const bLadder = el("button", "ptqfig__view", L.viewLadder);
  const bMod = el("button", "ptqfig__view", L.viewMod);
  [bLadder, bMod].forEach((b) => { b.type = "button"; views.append(b); });

  /* 비트 폭 슬라이더 */
  const ctrl = el("div", "ptqfig__ctrl");
  const id = "ptqfig-bits";
  const label = el("label", "ptqfig__label", L.width);
  label.htmlFor = id;
  const input = document.createElement("input");
  Object.assign(input, { id, type: "range", min: "1", max: "4", step: "1", value: "1" });
  const out = el("output", "ptqfig__out");
  out.htmlFor = id;
  const ticks = el("div", "ptqfig__ticks");
  ticks.setAttribute("aria-hidden", "true");
  STOPS.forEach((s) => ticks.append(el("span", "", s)));
  ctrl.append(label, input, out, ticks);

  /* 모듈 범례 (모듈 보기에서만) */
  const legend = el("ul", "ptqfig__legend");
  legend.hidden = true;
  ["all", "embed", "attn", "ffn"].forEach((k) => {
    const li = el("li", `ptqfig__key ptqfig__key--${k}`);
    li.append(el("span", "ptqfig__swatch"), document.createTextNode(L.mods[k]));
    legend.append(li);
  });

  /* 행: 모델마다 막대 4개 (사다리 보기는 첫 막대만 쓴다) */
  const plot = el("div", "ptqfig__plot");
  plot.setAttribute("role", "img");
  plot.setAttribute("aria-label", L.aria);
  const rows = MODELS.map((m) => {
    const row = el("div", "ptqfig__row");
    row.setAttribute("aria-hidden", "true");
    const head = el("div", "ptqfig__head");
    head.append(el("span", "ptqfig__name", m.name), el("span", "ptqfig__fam", m.fam[lang] || m.fam.ko));
    const track = el("div", "ptqfig__track");
    const bars = ["all", "embed", "attn", "ffn"].map((k) => {
      const lane = el("div", `ptqfig__lane ptqfig__lane--${k}`);
      const rail = el("span", "ptqfig__rail");
      const bar = el("span", "ptqfig__bar");
      rail.append(bar);
      const val = el("span", "ptqfig__val");
      lane.append(rail, val);
      track.append(lane);
      return { lane, bar, val };
    });
    const note = el("span", "ptqfig__note");
    row.append(head, track, note);
    plot.append(row);
    return { row, bars, note };
  });
  const plotWrap = el("div", "ptqfig__plotwrap");
  const axis = el("div", "ptqfig__axis");
  axis.setAttribute("aria-hidden", "true");
  const scaleRow = el("div", "ptqfig__scale");
  const scaleRail = el("div", "ptqfig__scale-rail");
  scaleRail.append(el("span", "ptqfig__tick ptqfig__tick--0", "0"), el("span", "ptqfig__tick ptqfig__tick--50", "50%"), el("span", "ptqfig__tick ptqfig__tick--100", "100%"));
  scaleRow.append(scaleRail, el("span", "ptqfig__scale-pad"));
  axis.append(el("span", "ptqfig__axis-pad"), scaleRow);
  plotWrap.append(plot, axis);

  const summary = el("p", "ptqfig__sum");
  summary.setAttribute("aria-live", "polite");
  const src = el("p", "ptqfig__src");

  root.append(views, ctrl, legend, plotWrap, summary, src);
  host.replaceChildren(root);

  let view = "ladder";

  const paint = (bar, val, v) => {
    bar.style.transform = `scaleX(${scale(v)})`;
    bar.dataset.lost = v < 50 ? "1" : "0";
    val.textContent = `${fmt(v)}%`;
  };

  const update = () => {
    const ladder = view === "ladder";
    bLadder.setAttribute("aria-pressed", String(ladder));
    bMod.setAttribute("aria-pressed", String(!ladder));
    ctrl.hidden = !ladder;
    legend.hidden = ladder;
    root.dataset.view = view;

    if (ladder) {
      const w = STOPS[Number(input.value) - 1] || "W2";
      const vals = UNIFORM[w];
      out.textContent = `${w} · ${L.group}`;
      input.setAttribute("aria-valuetext", `${w}, ${L.group}`);
      rows.forEach((r, i) => {
        paint(r.bars[0].bar, r.bars[0].val, vals[i]);
        r.note.textContent = w === "W2" ? `${L.recon} ${RECON_W2[i].toFixed(4)}` : "";
      });
      const lo = Math.min(...vals), hi = Math.max(...vals);
      summary.textContent = w === "W2" ? L.sumW2 : L.sum(w, fmt(lo), fmt(hi));
      src.textContent = L.srcLadder;
    } else {
      rows.forEach((r, i) => {
        ["all", "embed", "attn", "ffn"].forEach((k, j) => paint(r.bars[j].bar, r.bars[j].val, INT2_MOD[k][i]));
        r.note.textContent = "";
      });
      summary.textContent = L.sumMod;
      src.textContent = L.srcMod;
    }
  };

  const toLadder = () => { view = "ladder"; update(); };
  const toMod = () => { view = "mod"; update(); };
  input.addEventListener("input", update);
  bLadder.addEventListener("click", toLadder);
  bMod.addEventListener("click", toMod);
  update();

  return {
    dispose() {
      input.removeEventListener("input", update);
      bLadder.removeEventListener("click", toLadder);
      bMod.removeEventListener("click", toMod);
      host.replaceChildren();
    }
  };
}
