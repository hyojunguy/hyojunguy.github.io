/*
 * 답변 점유율 시뮬레이터 (예시 데이터, 실제 엔진 아님).
 * 진짜인 것은 계산뿐이다: 수요 가중 노출률 + 계층 부트스트랩(질문 → 실행 재표집) 95% 구간.
 */
import { DEMO } from "./content.js";

const WEIGHTS = [30, 14, 8, 6, 12, 10, 12, 8];
// 질문 × 엔진 기본 로짓 (우리 브랜드 언급)
const BASE = [
  [-0.9, -1.4, -0.6], [-1.2, -1.6, -1.0], [0.2, -0.3, 0.4], [-0.4, -0.9, -0.2],
  [-1.6, -1.9, -1.3], [-1.1, -1.5, -0.8], [-1.4, -1.7, -1.2], [-1.0, -1.3, -0.9]
];
const RIVAL = [0.6, 0.2, 0.9, -1.5, 0.1, 0.4, 0.0, 0.3];
const GENERIC = [0, 1, 4, 5, 6, 7];
const RUNS = 3;
const BOOT = 500;

// 레버 효과: [질문 인덱스 집합, 엔진별 로짓 증가]
const LEVERS = {
  truth: (i) => (i === 2 || i === 3 ? [1.4, 1.4, 1.4] : [0.15, 0.15, 0.15]),
  compare: (i) => (i === 0 || i === 2 || i === 5 ? [0.9, 0.4, 0.9] : [0, 0, 0]),
  review: (i) => (GENERIC.includes(i) ? [0.5, 0.9, 0.3] : [0, 0, 0])
};

const sig = (x) => 1 / (1 + Math.exp(-x));
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

function sample(on, seed) {
  const r = rng(seed);
  const obs = []; // obs[i][e] = [0/1 x RUNS]
  const rival = [];
  const src = [0, 0, 0, 0];
  for (let i = 0; i < WEIGHTS.length; i++) {
    obs.push([]);
    let lift = 0;
    for (let e = 0; e < 3; e++) {
      let x = BASE[i][e];
      for (const k of Object.keys(LEVERS)) if (on[k]) x += LEVERS[k](i)[e];
      lift += x - BASE[i][e];
      const p = sig(x);
      obs[i].push(Array.from({ length: RUNS }, () => (r() < p ? 1 : 0)));
      // 인용 출처 유형: 레버에 따라 분포가 기운다
      const w = [1 + (on.truth ? 1.2 : 0), 1 + (on.review ? 1.6 : 0), 0.8 + (on.compare ? 1.4 : 0), 1];
      const tot = w.reduce((a, b) => a + b, 0);
      for (let n = 0; n < RUNS; n++) {
        let u = r() * tot, t = 0;
        while (u > w[t]) { u -= w[t]; t++; }
        src[t]++;
      }
    }
    const rp = sig(RIVAL[i] - lift * 0.12);
    rival.push(Array.from({ length: 3 * RUNS }, () => (r() < rp ? 1 : 0)));
  }
  return { obs, rival, src };
}

const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

function visibility(obs, prompts, runsPick, engines = [0, 1, 2]) {
  let num = 0, den = 0;
  prompts.forEach((i, n) => {
    const vals = [];
    engines.forEach((e) => runsPick[n][e].forEach((k) => vals.push(obs[i][e][k])));
    num += WEIGHTS[i] * mean(vals);
    den += WEIGHTS[i];
  });
  return num / den;
}

const allRuns = () => WEIGHTS.map(() => [0, 1, 2].map(() => [...Array(RUNS).keys()]));
const idx = WEIGHTS.map((_, i) => i);

// 한 번 뽑은 질문·실행 재표집을 기준선과 레버 적용 양쪽에 같이 쓴다 (짝지은 차이)
function draw(r) {
  const ps = idx.map(() => (r() * idx.length) | 0);
  const runs = ps.map(() => [0, 1, 2].map(() => Array.from({ length: RUNS }, () => (r() * RUNS) | 0)));
  return { ps, runs };
}

const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };

export function mountLab(root, lang) {
  if (!root) return;
  const L = DEMO[lang] || DEMO.ko;
  const $ = (s) => root.querySelector(s);
  let seed = 1;

  // 질문 표
  const tbody = $(".pg-lab__q tbody");
  WEIGHTS.forEach((w, i) => {
    const tr = document.createElement("tr");
    const td1 = document.createElement("td");
    td1.textContent = L.prompts[i];
    const td2 = document.createElement("td");
    td2.textContent = String(w);
    tr.append(td1, td2);
    tbody.append(tr);
  });
  // 엔진 막대 라벨
  root.querySelectorAll("[data-eng]").forEach((el) => { el.textContent = L.engines[+el.dataset.eng]; });
  root.querySelectorAll("[data-src]").forEach((el) => { el.querySelector(".pg-src__k").textContent = L.sources[+el.dataset.src]; });

  const setBar = (el, v) => { el.style.transform = `scaleX(${Math.max(0.002, v).toFixed(4)})`; };
  const setRange = (el, lo, hi) => { el.style.transform = `translateX(${(lo * 100).toFixed(2)}%) scaleX(${Math.max(0.004, hi - lo).toFixed(4)})`; };
  const f = (v) => (v * 100).toFixed(0);

  function run() {
    const on = {
      truth: $("#lv-truth").checked,
      compare: $("#lv-compare").checked,
      review: $("#lv-review").checked
    };
    const base = sample({}, 9000 + seed * 31);
    const now = sample(on, 17 + seed * 131);
    const r = rng(4242 + seed);
    const bB = [], bN = [], bD = [];
    for (let b = 0; b < BOOT; b++) {
      const { ps, runs } = draw(r);
      const x = visibility(base.obs, ps, runs), y = visibility(now.obs, ps, runs);
      bB.push(x); bN.push(y); bD.push(y - x);
    }
    const vB = visibility(base.obs, idx, allRuns());
    const vN = visibility(now.obs, idx, allRuns());

    $(".pg-lab__big").textContent = f(vN) + "%";
    $(".pg-lab__ci").textContent = L.ci(f(pct(bN, 0.025)), f(pct(bN, 0.975)));
    $(".pg-lab__seed").textContent = L.seed(seed);
    $("[data-v='base']").textContent = f(vB) + "%";
    $("[data-v='now']").textContent = f(vN) + "%";
    setRange($(".pg-range--base i"), pct(bB, 0.025), pct(bB, 0.975));
    setRange($(".pg-range--now i"), pct(bN, 0.025), pct(bN, 0.975));
    setBar($(".pg-range--base b"), vB);
    setBar($(".pg-range--now b"), vN);

    [0, 1, 2].forEach((e) => {
      const v = visibility(now.obs, idx, allRuns(), [e]);
      setBar($(`[data-bar='${e}']`), v);
      $(`[data-val='${e}']`).textContent = f(v) + "%";
    });
    let rn = 0, rd = 0;
    now.rival.forEach((a, i) => { rn += WEIGHTS[i] * mean(a); rd += WEIGHTS[i]; });
    setBar($("[data-bar='rival']"), rn / rd);
    $("[data-val='rival']").textContent = f(rn / rd) + "%";

    const total = now.src.reduce((a, b) => a + b, 0);
    root.querySelectorAll("[data-src]").forEach((el) => {
      const n = now.src[+el.dataset.src];
      el.querySelector(".pg-src__n").textContent = String(n);
      el.style.setProperty("--share", (n / total).toFixed(3));
    });

    const anyOn = on.truth || on.compare || on.review;
    const d = (vN - vB) * 100, lo = pct(bD, 0.025) * 100, hi = pct(bD, 0.975) * 100;
    const fx = (v) => { const q = +v.toFixed(1); return (q < 0 ? "\u2212" : "") + Math.abs(q).toFixed(1); };
    const sd = (v) => (+v.toFixed(1) > 0 ? "+" : "") + fx(v);
    const verdict = $(".pg-lab__verdict");
    verdict.textContent = !anyOn ? L.off : lo > 0 ? L.up(sd(d), fx(lo), fx(hi)) : L.unsure(sd(d), fx(lo), fx(hi));
    verdict.dataset.state = !anyOn ? "off" : lo > 0 ? "up" : "unsure";
  }

  root.querySelectorAll("input[type=checkbox]").forEach((c) => c.addEventListener("change", run));
  $(".pg-lab__resample").addEventListener("click", () => { seed += 1; run(); });
  run();
}
