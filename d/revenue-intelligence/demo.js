/* Revenue Intelligence — 인터랙티브 데모 두 개.
   A. 하드 제약 게이트 + MMR 재정렬 (가상 카탈로그 12개)
   B. 오목 반응 곡선 위의 탐욕적 예산 배분 (가상 세그먼트 5개, 1개는 홀드아웃)
   로직은 실제로 돈다. 데이터는 설명용 합성값이다. */

// 가상 베이커리 카탈로그. gf / vegan / gift 의 null = 속성 미상 → 필수 조건이면 fail-closed.
const CATALOG = [
  { ko: "버터 크루아상 6입 선물 상자", en: "Butter croissant gift box (6)", price: 24000, gf: false, vegan: false, gift: true, cat: "viennoiserie", rel: 0.93, v: [0.9, 0.2, 0.1] },
  { ko: "크루아상 · 뺑오쇼콜라 믹스 세트", en: "Croissant and pain au chocolat set", price: 28000, gf: false, vegan: false, gift: true, cat: "viennoiserie", rel: 0.91, v: [0.88, 0.25, 0.12] },
  { ko: "쌀가루 카스텔라 선물 세트", en: "Rice-flour castella gift set", price: 26000, gf: true, vegan: false, gift: true, cat: "cake", rel: 0.86, v: [0.3, 0.85, 0.2] },
  { ko: "통밀 캄파뉴 2입", en: "Whole-wheat campagne (2)", price: 14000, gf: false, vegan: true, gift: false, cat: "bread", rel: 0.62, v: [0.4, 0.1, 0.9] },
  { ko: "비건 쿠키 틴 케이스", en: "Vegan cookie tin", price: 19000, gf: false, vegan: true, gift: true, cat: "cookie", rel: 0.8, v: [0.2, 0.5, 0.6] },
  { ko: "글루텐 프리 마들렌 12입", en: "Gluten-free madeleines (12)", price: 22000, gf: true, vegan: false, gift: true, cat: "cookie", rel: 0.84, v: [0.25, 0.6, 0.5] },
  { ko: "프리미엄 파운드케이크 3종", en: "Premium pound cake trio", price: 38000, gf: false, vegan: false, gift: true, cat: "cake", rel: 0.88, v: [0.35, 0.9, 0.15] },
  { ko: "수제 잼 · 스콘 브런치 박스", en: "Jam and scone brunch box", price: 32000, gf: false, vegan: false, gift: true, cat: "bread", rel: 0.82, v: [0.5, 0.45, 0.6] },
  { ko: "현미 비건 브레드 세트", en: "Brown-rice vegan bread set", price: 27000, gf: true, vegan: true, gift: null, cat: "bread", rel: 0.74, v: [0.35, 0.3, 0.88] },
  { ko: "아몬드 피낭시에 10입", en: "Almond financiers (10)", price: 21000, gf: null, vegan: false, gift: true, cat: "cookie", rel: 0.79, v: [0.22, 0.58, 0.52] },
  { ko: "제철 과일 타르트 홀", en: "Seasonal fruit tart (whole)", price: 45000, gf: false, vegan: false, gift: true, cat: "cake", rel: 0.9, v: [0.32, 0.92, 0.2] },
  { ko: "식빵 정기배송 1회분", en: "Sandwich loaf subscription (1 delivery)", price: 9000, gf: false, vegan: null, gift: false, cat: "bread", rel: 0.4, v: [0.45, 0.05, 0.85] }
];

const SEGMENTS = [
  { ko: "신규 · 첫 구매", en: "New · first order", a: 34, k: 14 },
  { ko: "재구매 주기 도래", en: "Repurchase due", a: 52, k: 22 },
  { ko: "휴면 위험", en: "At risk of dormancy", a: 40, k: 30 },
  { ko: "고빈도 단골", en: "High-frequency regulars", a: 18, k: 10 },
  { ko: "홀드아웃 (대조군)", en: "Holdout (control)", a: 0, k: 1, hold: true }
];

const UI = {
  ko: {
    price: "가격 상한 초과", gf: "글루텐 포함", vegan: "비건 아님", gift: "포장 불가",
    unknown: "속성 미상 → fail-closed", empty: "조건을 모두 통과한 상품이 없습니다. 게이트는 억지로 채우지 않습니다.",
    noneGated: "탈락한 후보 없음", won: "원", hold: "예산 없음",
    unspent: (n) => `세그먼트 상한 × 받을 수 있는 세그먼트 수가 예산보다 작아 ${n}단위는 배정되지 않고 남습니다.`,
    perSeg: "세그먼트당", units: "단위"
  },
  en: {
    price: "over price cap", gf: "contains gluten", vegan: "not vegan", gift: "no gift wrap",
    unknown: "attribute unknown → fail-closed", empty: "No product passes every constraint. The gate does not pad the list.",
    noneGated: "No candidate gated", won: " KRW", hold: "no budget",
    unspent: (n) => `Cap × eligible segments is below the budget, so ${n} units stay unspent.`,
    perSeg: "per segment", units: "units"
  }
};

const ATTR = { gf: "gf", vegan: "vegan", gift: "gift" };
const fmt = (n, lang) => n.toLocaleString(lang === "en" ? "en-US" : "ko-KR");
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

function cosine(a, b) {
  let d = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return d / Math.sqrt(na * nb);
}

/* 게이트: 위반은 점수 -inf. 필수 조건인데 속성이 null 이면 통과시키지 않는다. */
export function gate(items, { cap, flags }) {
  const pass = [], gated = [];
  for (const it of items) {
    const why = [];
    if (it.price > cap) why.push("price");
    for (const f of Object.keys(ATTR)) {
      if (!flags[f]) continue;
      if (it[f] === null) why.push("unknown");
      else if (!it[f]) why.push(f);
    }
    (why.length ? gated : pass).push({ it, why });
  }
  return { pass, gated };
}

/* MMR: (1-λ)·관련도 − λ·이미 고른 것과의 최대 유사도 */
export function mmr(items, lambda, k = 5) {
  const pool = [...items];
  const out = [];
  while (out.length < k && pool.length) {
    let best = -Infinity, bi = 0;
    pool.forEach((c, i) => {
      const sim = out.length ? Math.max(...out.map((o) => cosine(c.v, o.it.v))) : 0;
      const s = (1 - lambda) * c.rel - lambda * sim;
      if (s > best) { best = s; bi = i; }
    });
    out.push({ it: pool[bi], score: best });
    pool.splice(bi, 1);
  }
  return out;
}

/* 오목 반응 r(b) = a(1 − e^{−b/k}). 오목 함수 합 최대화는 단위 탐욕이 최적이다. */
export function allocate(segments, budget, capFrac) {
  const cap = Math.floor(budget * capFrac);
  const r = (s, b) => s.a * (1 - Math.exp(-b / s.k));
  const alloc = segments.map(() => 0);
  let lastMarg = 0;
  for (let u = 0; u < budget; u++) {
    let best = -1, bi = -1;
    segments.forEach((s, i) => {
      if (s.hold || alloc[i] >= cap) return;
      const m = r(s, alloc[i] + 1) - r(s, alloc[i]);
      if (m > best) { best = m; bi = i; }
    });
    if (bi < 0) break;
    alloc[bi]++;
    lastMarg = best;
  }
  const lift = segments.reduce((acc, s, i) => acc + (s.hold ? 0 : r(s, alloc[i])), 0);
  return { alloc, cap, lift, lastMarg, spent: alloc.reduce((a, b) => a + b, 0) };
}

function mountRanker(lang) {
  const ui = UI[lang] || UI.ko;
  const price = document.getElementById("ri-price");
  const lam = document.getElementById("ri-mmr");
  const rankEl = document.getElementById("ri-rank");
  const gatedEl = document.getElementById("ri-gated");
  const toggles = [...document.querySelectorAll(".ri-toggle[data-flag]")];
  if (!price || !lam || !rankEl || !gatedEl) return;

  const draw = () => {
    const cap = +price.value;
    const lambda = +lam.value;
    document.getElementById("ri-price-v").textContent = fmt(cap, lang);
    document.getElementById("ri-mmr-v").textContent = lambda.toFixed(2);
    price.setAttribute("aria-valuetext", `${fmt(cap, lang)}${ui.won}`);
    lam.setAttribute("aria-valuetext", `λ ${lambda.toFixed(2)}`);
    const flags = Object.fromEntries(toggles.map((b) => [b.dataset.flag, b.getAttribute("aria-pressed") === "true"]));
    const { pass, gated } = gate(CATALOG, { cap, flags });
    const ranked = mmr(pass.map((p) => p.it), lambda);

    rankEl.replaceChildren();
    if (!ranked.length) rankEl.append(el("li", "ri-empty", ui.empty));
    ranked.forEach((r, i) => {
      const li = el("li");
      li.append(el("span", "ri-rank__no", String(i + 1).padStart(2, "0")));
      const name = el("span", "ri-rank__name", r.it[lang] || r.it.ko);
      name.append(el("span", "ri-rank__meta", `${fmt(r.it.price, lang)}${ui.won} · ${r.it.cat}`));
      li.append(name, el("span", "ri-rank__score", r.it.rel.toFixed(2)));
      rankEl.append(li);
    });

    gatedEl.replaceChildren();
    if (!gated.length) gatedEl.append(el("li", "ri-empty", ui.noneGated));
    gated.forEach((g) => {
      const li = el("li");
      li.append(el("span", "ri-rank__name", g.it[lang] || g.it.ko));
      li.append(el("span", "ri-why", [...new Set(g.why)].map((w) => ui[w]).join(" · ")));
      gatedEl.append(li);
    });
  };

  price.addEventListener("input", draw);
  lam.addEventListener("input", draw);
  toggles.forEach((b) => b.addEventListener("click", () => {
    b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
    draw();
  }));
  draw();
}

function mountAllocator(lang) {
  const ui = UI[lang] || UI.ko;
  const budget = document.getElementById("ri-budget");
  const capIn = document.getElementById("ri-cap");
  const list = document.getElementById("ri-alloc");
  const unspentEl = document.getElementById("ri-unspent");
  if (!budget || !capIn || !list) return;

  const rows = SEGMENTS.map((s) => {
    const li = el("li", s.hold ? "is-hold" : "");
    const track = el("span", "ri-alloc__track");
    const fill = el("span", "ri-alloc__fill");
    const capMark = el("span", "ri-alloc__cap");
    track.append(fill, capMark);
    const v = el("span", "ri-alloc__v", "0");
    li.append(el("span", "ri-alloc__name", s[lang] || s.ko), track, v);
    list.append(li);
    return { fill, capMark, v, s };
  });

  const draw = () => {
    const B = +budget.value;
    const capFrac = +capIn.value / 100;
    document.getElementById("ri-budget-v").textContent = String(B);
    document.getElementById("ri-cap-v").textContent = `${capIn.value}%`;
    budget.setAttribute("aria-valuetext", `${B} ${ui.units}`);
    capIn.setAttribute("aria-valuetext", `${capIn.value}% ${ui.perSeg}`);
    const res = allocate(SEGMENTS, B, capFrac);
    const scale = Math.max(1, B);
    rows.forEach((row, i) => {
      row.fill.style.transform = `scaleX(${(res.alloc[i] / scale).toFixed(4)})`;
      row.capMark.style.left = `${Math.min(100, (res.cap / scale) * 100).toFixed(2)}%`;
      row.capMark.hidden = row.s.hold;
      row.v.textContent = row.s.hold ? ui.hold : String(res.alloc[i]);
    });
    document.getElementById("ri-spent").textContent = `${res.spent} / ${B}`;
    document.getElementById("ri-lift").textContent = res.lift.toFixed(1);
    document.getElementById("ri-marg").textContent = res.lastMarg.toFixed(2);
    const left = B - res.spent;
    if (unspentEl) { unspentEl.hidden = left <= 0; unspentEl.textContent = left > 0 ? ui.unspent(left) : ""; }
  };

  budget.addEventListener("input", draw);
  capIn.addEventListener("input", draw);
  draw();
}

export function mountDemo({ lang = "ko" } = {}) {
  mountRanker(lang);
  mountAllocator(lang);
}
