/* 그림 1: 성분 분해 숲 그림 (forest plot) + 식 (6) 의 분포 이탈 상한.
   데이터는 arXiv 2610.19343 표 1(tab:verdict) 의 값을 그대로 옮긴 것이다. 새 측정이 아니다.
   판정 표시(채운 원 / 회색 원 / 빈 사각)는 논문의 사전 규칙을 브라우저에서 그대로 다시 계산한다:
     point    = |mean| > δ
     interval = CI 하한 > δ 의 구간 상한 (음수 쪽은 대칭)
   τ 슬라이더는 보조정리의 상한 TV ≤ τ/(1-τ) 를 계산한다. */

const NS = "http://www.w3.org/2000/svg";

/* 표 1 원문 값. ci = 95% 계층 부트스트랩, delta = [점, 하한, 상한], signs = n+/n-/n0 */
const PANELS = {
  en: {
    domain: [-12, 36], ticks: [-10, 0, 10, 20, 30], n: 30,
    rows: [
      { k: "E", mean: 29.7, ci: [26.8, 32.9], signs: "30/0/0", delta: [14.0, 13, 17] },
      { k: "S", mean: -0.0, ci: [-2.3, 2.2], signs: "13/15/2", delta: [6.0, 5, 8] },
      { k: "I", mean: -0.5, ci: [-3.8, 2.9], signs: "16/13/1", delta: [7.0, 6, 11] },
      { k: "ΔG", mean: 29.2, ci: [26.1, 32.6], signs: "30/0/0", delta: null }
    ]
  },
  ja: {
    domain: [-4, 10], ticks: [-4, -2, 0, 2, 4, 6, 8, 10], n: 30,
    rows: [
      { k: "E", mean: 5.6, ci: [3.9, 7.3], signs: "30/0/0", delta: [5.0, 4, 6] },
      { k: "S", mean: -0.2, ci: [-0.8, 0.5], signs: "9/13/8", delta: [2.0, 2, 3] },
      { k: "I", mean: -0.2, ci: [-1.6, 1.0], signs: "13/13/4", delta: [3.0, 2, 3] },
      { k: "ΔG", mean: 5.2, ci: [4.0, 6.4], signs: "30/0/0", delta: null }
    ]
  },
  conf: {
    domain: [-12, 36], ticks: [-10, 0, 10, 20, 30], n: 9,
    rows: [
      { k: "E", mean: 27.3, ci: [24.4, 30.3], signs: "9/0/0", delta: [14.0, 13, 16] },
      { k: "S", mean: 0.1, ci: [-4.1, 3.4], signs: "5/3/1", delta: [6.0, 5, 8] },
      { k: "I", mean: -2.7, ci: [-7.0, 1.6], signs: "4/5/0", delta: [8.1, 7, 10] },
      { k: "ΔG", mean: 24.8, ci: [21.0, 27.6], signs: "9/0/0", delta: null }
    ]
  }
};

/* 논문의 판정 규칙. 결과는 "interval" | "point" | "none" | "total" */
export function verdict(row) {
  if (!row.delta) return "total";
  const [d, , dHi] = row.delta;
  if (Math.abs(row.mean) <= d) return "none";
  const clears = row.mean > 0 ? row.ci[0] > dHi : row.ci[1] < -dHi;
  return clears ? "interval" : "point";
}

/* 보조정리: 총 예산 허용오차 τ 가 실현 분포 이탈(TV)에 거는 상한 */
export const tvBound = (tau) => tau / (1 - tau);

const TXT = {
  ko: {
    panels: { en: "한-영 · 검증기 게이트", ja: "한-일 · 검증기 게이트", conf: "한-영 · 확신도 게이트" },
    group: "패널 선택",
    aria: "성분별 평균과 95% 신뢰구간, 그리고 보정된 귀무 밴드 ±δ",
    axis: "홀드아웃 문항 수",
    band: "±δ 귀무 밴드",
    verdict: { interval: "점 + 구간 기준 통과", point: "점 기준만 통과 (경계)", none: "해상 안 됨 (검정력 부족)", total: "총효과 · 밴드 없음" },
    reps: (n) => `반복 ${n}회`,
    tau: "허용오차 τ",
    tvk: "분포 이탈 상한 TV ≤ τ/(1−τ)",
    tvnote: "논문이 미리 고정한 값은 τ = 0.5% 입니다."
  },
  en: {
    panels: { en: "ko-en · verifier gate", ja: "ko-ja · verifier gate", conf: "ko-en · confidence gate" },
    group: "Choose panel",
    aria: "Component means with 95% intervals and the calibrated null band ±δ",
    axis: "holdout items",
    band: "±δ null band",
    verdict: { interval: "clears point + interval rule", point: "clears point rule only (marginal)", none: "unresolved (power)", total: "total · no band" },
    reps: (n) => `${n} replicates`,
    tau: "Tolerance τ",
    tvk: "Support drift bound TV ≤ τ/(1−τ)",
    tvnote: "The paper fixes τ = 0.5% in advance."
  }
};

const el = (tag, attrs = {}, ns = NS) => {
  const n = document.createElementNS(ns, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};
const fmt = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1);

/* 두 배치: 넓은 화면은 값 라벨을 오른쪽 칸에, 좁은 화면은 행 위에 둔다 (글자가 읽히는 크기로). */
const LAYOUT = {
  wide: { W: 760, H: 262, X0: 70, X1: 530, rowY: [46, 92, 138, 196], sepY: 167, axisY: 230, kx: 14,
    val: (y) => ({ x: 548, y: y + 4, anchor: "start" }) },
  narrow: { W: 360, H: 330, X0: 34, X1: 346, rowY: [62, 124, 186, 258], sepY: 220, axisY: 292, kx: 4,
    val: (y) => ({ x: 34, y: y - 22, anchor: "start" }) }
};

export default function mount(host, { lang, reducedMotion }) {
  const L = TXT[lang === "en" ? "en" : "ko"];
  const root = document.createElement("div");
  root.className = "cgfig";
  if (reducedMotion) root.classList.add("cgfig--still");

  /* 패널 버튼 */
  const seg = document.createElement("div");
  seg.className = "cgfig__seg";
  seg.setAttribute("role", "group");
  seg.setAttribute("aria-label", L.group);
  const buttons = Object.keys(PANELS).map((key) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "cgfig__tab";
    b.dataset.panel = key;
    b.textContent = L.panels[key];
    seg.append(b);
    return b;
  });

  /* 숲 그림 */
  const plotWrap = document.createElement("div");
  plotWrap.className = "cgfig__plotwrap";
  let G = null;
  const buildPlot = (lay) => {
    const { W, H, X0, X1, rowY, sepY, axisY, kx } = lay;
    const plot = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": L.aria, class: `cgfig__plot cgfig__plot--${lay === LAYOUT.wide ? "wide" : "narrow"}` });
    const gAxis = el("g", { class: "cgfig__axis" });
    const gBands = el("g");
    const gRows = el("g");
    plot.append(gBands, gAxis, gRows);
    const zero = el("line", { y1: rowY[0] - 26, y2: axisY, class: "cgfig__zero" });
    gAxis.append(zero, el("line", { x1: X0, x2: X1, y1: axisY, y2: axisY, class: "cgfig__base" }));
    const axisLabel = el("text", { x: X1, y: H - 4, "text-anchor": "end", class: "cgfig__lbl" });
    axisLabel.textContent = L.axis;
    const tickG = el("g");
    gAxis.append(axisLabel, tickG, el("line", { x1: kx, x2: X1, y1: sepY, y2: sepY, class: "cgfig__sep" }));
    const rows = rowY.map((y) => {
      const band = el("rect", { x: 0, y: y - 17, width: 1, height: 34, class: "cgfig__band" });
      const bandHi = el("rect", { x: 0, y: y - 17, width: 1, height: 34, class: "cgfig__bandhi" });
      gBands.append(bandHi, band);
      const g = el("g");
      const name = el("text", { x: kx, y: y + 5, class: "cgfig__k" });
      const ci = el("rect", { x: 0, y: y - 1.5, width: 1, height: 3, class: "cgfig__ci" });
      const mark = el("g", { class: "cgfig__mark" });
      const v = lay.val(y);
      const val = el("text", { x: v.x, y: v.y, "text-anchor": v.anchor, class: "cgfig__val" });
      g.append(name, ci, mark, val);
      gRows.append(g);
      return { y, band, bandHi, name, ci, mark, val };
    });
    plotWrap.replaceChildren(plot);
    G = { lay, zero, tickG, rows };
  };

  /* 범례 + 판정 요약 */
  const legend = document.createElement("ul");
  legend.className = "cgfig__legend";
  for (const key of ["interval", "point", "none", "total"]) {
    const li = document.createElement("li");
    const sw = el("svg", { viewBox: "0 0 16 16", width: 16, height: 16, "aria-hidden": "true" });
    sw.append(markShape(key, 8, 8));
    li.append(sw, document.createTextNode(L.verdict[key]));
    legend.append(li);
  }
  const bandLi = document.createElement("li");
  bandLi.innerHTML = `<span class="cgfig__bandsw" aria-hidden="true"></span>`;
  bandLi.append(document.createTextNode(L.band));
  legend.append(bandLi);

  const summary = document.createElement("p");
  summary.className = "cgfig__sum";
  summary.setAttribute("aria-live", "polite");

  /* τ 슬라이더 (보조정리) */
  const tv = document.createElement("div");
  tv.className = "cgfig__tv";
  const id = "cgfig-tau";
  tv.innerHTML = `
    <label for="${id}" class="cgfig__tvk"></label>
    <input id="${id}" type="range" min="1" max="50" step="1" value="5">
    <output for="${id}" class="cgfig__tvo"></output>
    <p class="cgfig__tvr"><span class="cgfig__tvrk"></span> <b class="cgfig__tvrv"></b></p>
    <div class="cgfig__gauge" aria-hidden="true"><span class="cgfig__gtau"></span><span class="cgfig__gtv"></span></div>
    <p class="cgfig__tvn"></p>`;
  tv.querySelector("label").textContent = L.tau;
  tv.querySelector(".cgfig__tvrk").textContent = L.tvk;
  tv.querySelector(".cgfig__tvn").textContent = L.tvnote;
  const input = tv.querySelector("input");
  const out = tv.querySelector("output");
  const tvv = tv.querySelector(".cgfig__tvrv");
  const gTau = tv.querySelector(".cgfig__gtau");
  const gTv = tv.querySelector(".cgfig__gtv");

  const updateTv = () => {
    const tau = Number(input.value) / 1000; // 0.1% ~ 5.0%
    const b = tvBound(tau);
    out.textContent = `${(tau * 100).toFixed(1)}%`;
    tvv.textContent = `${(b * 100).toFixed(3)}%`;
    // 게이지 스케일 = 6% (τ 최대 5% 의 상한 5.26% 가 들어간다)
    gTau.style.transform = `scaleX(${(tau / 0.06).toFixed(4)})`;
    gTv.style.transform = `scaleX(${(b / 0.06).toFixed(4)})`;
  };
  input.addEventListener("input", updateTv);

  let current = "en";
  const draw = (key) => {
    current = key;
    const P = PANELS[key];
    const [lo, hi] = P.domain;
    const { X0, X1, axisY } = G.lay;
    const { zero, tickG, rows } = G;
    const sx = (v) => X0 + ((v - lo) / (hi - lo)) * (X1 - X0);
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.panel === key)));
    zero.setAttribute("x1", sx(0));
    zero.setAttribute("x2", sx(0));
    tickG.replaceChildren(...P.ticks.flatMap((t) => {
      const x = sx(t);
      const tl = el("line", { x1: x, x2: x, y1: axisY, y2: axisY + 5, class: "cgfig__base" });
      const tx = el("text", { x, y: axisY + 18, "text-anchor": "middle", class: "cgfig__lbl" });
      tx.textContent = t > 0 ? `+${t}` : t < 0 ? `−${-t}` : "0";
      return [tl, tx];
    }));
    const lines = [];
    P.rows.forEach((r, i) => {
      const R = rows[i];
      R.name.textContent = r.k;
      const v = verdict(r);
      if (r.delta) {
        const [d, , dHi] = r.delta;
        R.band.style.transform = `translate(${sx(-d)}px, 0) scaleX(${sx(d) - sx(-d)})`;
        R.bandHi.style.transform = `translate(${sx(-dHi)}px, 0) scaleX(${sx(dHi) - sx(-dHi)})`;
        R.band.classList.remove("is-off");
        R.bandHi.classList.remove("is-off");
      } else {
        R.band.classList.add("is-off");
        R.bandHi.classList.add("is-off");
      }
      R.ci.style.transform = `translate(${sx(r.ci[0])}px, 0) scaleX(${sx(r.ci[1]) - sx(r.ci[0])})`;
      R.mark.style.transform = `translate(${sx(r.mean)}px, ${R.y}px)`;
      R.mark.replaceChildren(markShape(v, 0, 0));
      R.val.textContent = `${fmt(r.mean)} [${fmt(r.ci[0])}, ${fmt(r.ci[1])}]` + (r.delta ? ` · δ ${r.delta[0]}` : "");
      lines.push(`${r.k} ${fmt(r.mean)} [${fmt(r.ci[0])}, ${fmt(r.ci[1])}] → ${L.verdict[v]}`);
    });
    summary.textContent = `${L.panels[key]} · ${L.reps(P.n)} · ${lines.join(" · ")}`;
  };

  const onClick = (e) => {
    const b = e.target.closest("[data-panel]");
    if (b) draw(b.dataset.panel);
  };
  seg.addEventListener("click", onClick);

  root.append(seg, plotWrap, legend, summary, tv);
  host.replaceChildren(root);
  const mq = window.matchMedia("(max-width: 600px)");
  const relayout = () => { buildPlot(mq.matches ? LAYOUT.narrow : LAYOUT.wide); draw(current); };
  mq.addEventListener("change", relayout);
  relayout();
  updateTv();

  return {
    dispose() {
      seg.removeEventListener("click", onClick);
      mq.removeEventListener("change", relayout);
      input.removeEventListener("input", updateTv);
      host.replaceChildren();
    }
  };
}

function markShape(kind, x, y) {
  if (kind === "interval") return el("circle", { cx: x, cy: y, r: 6.5, class: "cgfig__m cgfig__m--interval" });
  if (kind === "point") return el("circle", { cx: x, cy: y, r: 6.5, class: "cgfig__m cgfig__m--point" });
  if (kind === "total") return el("path", { d: `M${x} ${y - 7.5}L${x + 7.5} ${y}L${x} ${y + 7.5}L${x - 7.5} ${y}Z`, class: "cgfig__m cgfig__m--total" });
  return el("rect", { x: x - 5.5, y: y - 5.5, width: 11, height: 11, class: "cgfig__m cgfig__m--none" });
}
