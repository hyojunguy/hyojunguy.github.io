/* 런웨이 랩: Calculator Lab 의 런웨이 계산기(S01) 핵심 수식을 브라우저로 옮긴 축약판.
   원본과 같은 규칙: 사용 가능 현금 = 잔액 − 사용제한 자금, 월별 잔액을 누적하고
   런웨이 = 잔액이 처음 0 아래로 내려가기 전까지의 개월 수, 필요 자금 = 목표 기간 안 최저 잔액의 부호 반전,
   필요 감축액 = max_t ceil(−잔액_t ÷ t). 프리셋은 원본 사양서의 검증 예제 가운데 5개를 그대로 옮겼고
   화면에 기대값과 계산값을 나란히 보여준다. 이벤트 표·스트레스·몬테카를로·엑셀 보고서는 원본에만 있다. */

const H = 36;
const M = 1_000_000;

const FIELDS = [
  { k: "cashTotal", min: 0, max: 1000, step: 10, unit: "m" },
  { k: "restricted", min: 0, max: 300, step: 10, unit: "m" },
  { k: "revenue", min: 0, max: 100, step: 1, unit: "m" },
  { k: "growth", min: 0, max: 10, step: 0.5, unit: "pct" },
  { k: "opex", min: 0, max: 150, step: 1, unit: "m" },
  { k: "revDelay", min: 0, max: 12, step: 1, unit: "mo" },
  { k: "raise", min: 0, max: 2000, step: 50, unit: "m" },
  { k: "raiseMonth", min: 1, max: 36, step: 1, unit: "mo" },
  { k: "raiseDelay", min: 0, max: 12, step: 1, unit: "mo" },
  { k: "target", min: 1, max: 36, step: 1, unit: "mo" }
];

const BASE = { cashTotal: 350, restricted: 50, revenue: 10, growth: 0, opex: 35, revDelay: 0, raise: 0, raiseMonth: 6, raiseDelay: 0, target: 18 };

/* 원본 사양서 예제 (입력은 BASE 와의 차이, expect 는 사양서에 적힌 값) */
const PRESETS = [
  { id: "spec", inputs: {}, expect: { runway: 12, need: 150 * M, cut: 8_333_334 } },
  { id: "hire", inputs: { opex: 53, target: 12 }, expect: { runway: 6, need: 216 * M, cut: 18 * M } },
  { id: "seed", inputs: { raise: 500 }, expect: { runway: 32, need: 0 } },
  { id: "late", inputs: { raise: 500, raiseDelay: 8 }, expect: { runway: 12, need: 25 * M } },
  { id: "revdelay", inputs: { revDelay: 3 }, expect: { runway: 10, burn: 35 * M } }
];

const TXT = {
  ko: {
    cashTotal: "통장 잔액", restricted: "사용제한 자금", revenue: "월 매출", growth: "월 매출 성장률",
    opex: "월 비용 합계", revDelay: "매출 시작 지연", raise: "투자금", raiseMonth: "투자금 입금 월", raiseDelay: "투자금 지연", target: "목표 런웨이",
    mo: (n) => `${n}개월`, moShort: (n) => `${n}개월차`,
    runway: "런웨이", runwayCap: (n) => `${n}개월 이상`,
    burn: "1개월차 순소진", need: "목표까지 필요한 추가 자금", cut: "또는 월 비용 감축", met: "목표 달성",
    none: "없음", short: (m) => `${m}개월차에 현금이 바닥납니다`, ok: (n) => `${n}개월 동안 현금이 남습니다`,
    check: "사양서 예제 검증", custom: "직접 입력한 값입니다. 사양서 예제와 비교하지 않습니다.",
    expect: "기대", got: "계산", pass: "일치", fail: "불일치",
    chart: (r, t) => `36개월 월별 현금 잔액 막대그래프. 런웨이 ${r}, 목표 ${t}개월.`,
    target: "목표"
  },
  en: {
    cashTotal: "Bank balance", restricted: "Restricted cash", revenue: "Monthly revenue", growth: "Monthly revenue growth",
    opex: "Monthly costs, total", revDelay: "Revenue start delay", raise: "Fundraise", raiseMonth: "Raise lands in month", raiseDelay: "Raise delay", target: "Target runway",
    mo: (n) => `${n} mo`, moShort: (n) => `month ${n}`,
    runway: "Runway", runwayCap: (n) => `${n}+ months`,
    burn: "Month-1 net burn", need: "Extra funding to reach target", cut: "or monthly cost cut", met: "Target met",
    none: "none", short: (m) => `Cash runs out in month ${m}`, ok: (n) => `Cash lasts all ${n} months`,
    check: "Spec example check", custom: "Your own inputs. Not compared against a spec example.",
    expect: "expected", got: "computed", pass: "match", fail: "mismatch",
    chart: (r, t) => `Bar chart of monthly cash balance over 36 months. Runway ${r}, target ${t} months.`,
    target: "target"
  }
};

/* ---------- 계산 (원본 S01 과 같은 규칙) ---------- */
export function simulate(v) {
  const won = (x) => Math.round(x * M);
  const usable = won(v.cashTotal) - won(v.restricted);
  const opex = won(v.opex);
  const revAt = (t) => (t <= v.revDelay ? 0 : Math.round(won(v.revenue) * (1 + v.growth / 100) ** (t - 1 - v.revDelay)));
  const raiseAt = v.raiseMonth + v.raiseDelay;
  const path = [];
  let bal = usable;
  for (let t = 1; t <= H; t++) {
    bal += revAt(t) - opex + (v.raise > 0 && t === raiseAt ? won(v.raise) : 0);
    path.push(bal);
  }
  const firstNeg = path.findIndex((b) => b < 0);
  const runway = firstNeg < 0 ? H : firstNeg;
  const T = Math.min(v.target, H);
  const minT = Math.min(0, ...path.slice(0, T));
  const need = minT < 0 ? -minT : 0;
  let cut = 0;
  for (let t = 1; t <= T; t++) if (path[t - 1] < 0) cut = Math.max(cut, Math.ceil(-path[t - 1] / t - 1e-9));
  return { path, runway, need, cut, burn: opex - revAt(1), usable, T };
}

/* ---------- 표기 ---------- */
function money(x, lang) {
  const a = Math.abs(x);
  const sign = x < 0 ? "−" : "";
  if (lang === "en") {
    const m = a / M;
    return `${sign}₩${m >= 100 ? Math.round(m).toLocaleString("en-US") : m.toLocaleString("en-US", { maximumFractionDigits: 2 })}M`;
  }
  if (a >= 1e8) return `${sign}${(a / 1e8).toLocaleString("ko-KR", { maximumFractionDigits: 2 })}억원`;
  return `${sign}${Math.round(a / 1e4).toLocaleString("ko-KR")}만원`;
}
function fieldValue(f, val, lang, L) {
  if (f.unit === "pct") return `${val}%`;
  if (f.unit === "mo") return f.k === "raiseMonth" ? L.moShort(val) : L.mo(val);
  return money(val * M, lang);
}

/* ---------- 화면 ---------- */
export function initRunwayLab(root, lang) {
  if (!root) return;
  const L = TXT[lang] || TXT.ko;
  const state = { ...BASE };
  let preset = PRESETS[0];

  const inputs = root.querySelector("[data-inputs]");
  inputs.innerHTML = FIELDS.map((f) => `
    <div class="fe-field" data-k="${f.k}">
      <label class="fe-field__k" for="fe-${f.k}">${L[f.k]}</label>
      <output class="fe-field__v" id="fe-${f.k}-v" for="fe-${f.k}"></output>
      <input class="fe-field__r" id="fe-${f.k}" type="range" min="${f.min}" max="${f.max}" step="${f.step}" aria-describedby="fe-${f.k}-v">
    </div>`).join("");

  const el = (s) => root.querySelector(s);
  const out = {
    runway: el("[data-o=runway]"), runwayNote: el("[data-o=runwayNote]"), burn: el("[data-o=burn]"),
    need: el("[data-o=need]"), cut: el("[data-o=cut]"), check: el("[data-o=check]"), chart: el("[data-o=chart]")
  };
  const presetBtns = [...root.querySelectorAll("[data-preset]")];

  const sync = () => {
    FIELDS.forEach((f) => {
      const r = root.querySelector(`#fe-${f.k}`);
      r.value = String(state[f.k]);
      root.querySelector(`#fe-${f.k}-v`).textContent = fieldValue(f, state[f.k], lang, L);
      r.setAttribute("aria-valuetext", fieldValue(f, state[f.k], lang, L));
    });
    root.querySelectorAll(".fe-field[data-k=raiseMonth], .fe-field[data-k=raiseDelay]").forEach((n) => n.classList.toggle("is-off", state.raise === 0));
  };

  const draw = (res) => {
    const W = 360, Hh = 170, pad = 6, zeroBand = 2;
    const max = Math.max(1, ...res.path.map((b) => Math.abs(b)));
    const hasNeg = res.path.some((b) => b < 0);
    const zeroY = hasNeg ? Hh * 0.58 : Hh - 14;
    const upH = zeroY - pad, dnH = Hh - zeroY - 14;
    const bw = (W - pad * 2) / H;
    const bars = res.path.map((b, i) => {
      const x = pad + i * bw + 0.8;
      const h = b >= 0 ? (b / max) * upH : (-b / max) * dnH;
      const y = b >= 0 ? zeroY - h : zeroY + zeroBand / 2;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 1.6).toFixed(1)}" height="${Math.max(0.5, h).toFixed(1)}" class="${b >= 0 ? "fe-bar" : "fe-bar fe-bar--neg"}"/>`;
    }).join("");
    const tx = pad + res.T * bw;
    out.chart.innerHTML = `
      <svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${L.chart(res.runway >= H ? L.runwayCap(H) : L.mo(res.runway), res.T)}">
        <line x1="${pad}" x2="${W - pad}" y1="${zeroY}" y2="${zeroY}" class="fe-axis"/>
        ${bars}
        <line x1="${tx}" x2="${tx}" y1="4" y2="${Hh - 12}" class="fe-target"/>
        <text x="${Math.min(tx + 3, W - 40)}" y="12" class="fe-chart__t">${L.target} ${res.T}</text>
        <text x="${pad}" y="${Hh - 1}" class="fe-chart__t">1</text>
        <text x="${W - pad}" y="${Hh - 1}" class="fe-chart__t" text-anchor="end">36</text>
      </svg>`;
  };

  const render = () => {
    const res = simulate(state);
    sync();
    out.runway.textContent = res.runway >= H ? L.runwayCap(H) : L.mo(res.runway);
    out.runway.closest("[data-tone]").dataset.tone = res.runway < res.T ? "short" : "ok";
    out.runwayNote.textContent = res.runway >= H ? L.ok(H) : L.short(res.runway + 1);
    out.burn.textContent = money(res.burn, lang);
    out.need.textContent = res.need === 0 ? L.met : money(res.need, lang);
    out.cut.textContent = res.cut === 0 ? L.none : `${money(res.cut, lang)} · ${res.cut.toLocaleString(lang === "en" ? "en-US" : "ko-KR")}${lang === "en" ? " KRW" : "원"}`;

    if (preset) {
      const rows = Object.entries(preset.expect).map(([k, e]) => {
        const g = res[k];
        const fmt = (x) => (k === "runway" ? L.mo(x) : x === 0 ? "0" : money(x, lang));
        return `<li class="${g === e ? "is-ok" : "is-bad"}"><span class="fe-check__k">${k === "runway" ? L.runway : k === "need" ? L.need : k === "burn" ? L.burn : L.cut}</span><span>${L.expect} ${fmt(e)} · ${L.got} ${fmt(g)}</span><span class="fe-check__m">${g === e ? L.pass : L.fail}</span></li>`;
      }).join("");
      out.check.innerHTML = `<p class="fe-check__h">${L.check}</p><ul>${rows}</ul>`;
    } else {
      out.check.innerHTML = `<p class="fe-check__h">${L.custom}</p>`;
    }
    draw(res);
  };

  const applyPreset = (p) => {
    preset = p;
    Object.assign(state, BASE, p.inputs);
    presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === p.id)));
    render();
  };

  presetBtns.forEach((b) => b.addEventListener("click", () => applyPreset(PRESETS.find((p) => p.id === b.dataset.preset))));
  inputs.addEventListener("input", (e) => {
    const r = e.target.closest("input[type=range]");
    if (!r) return;
    state[r.id.slice(3)] = Number(r.value);
    preset = null;
    presetBtns.forEach((b) => b.setAttribute("aria-pressed", "false"));
    render();
  });

  applyPreset(PRESETS[0]);
}
