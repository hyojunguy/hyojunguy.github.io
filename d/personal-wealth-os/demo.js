/* Scenario terrain lab — ILLUSTRATIVE.
   A fictional 40-year-old household and a deliberately simple compound model. It does not run
   the real tax engines and it is not advice: no inflation, no taxes, no pension.
   Everything is deterministic, so the same sliders always give the same numbers. */

const START = 40, END = 95;
const HOUSEHOLD = { fin: 180, home: 700, debt: 300, payDown: 20, spend: 60 }; // million KRW
export const DEFAULTS = { save: 150, ret: 4, home: 2, age: 60 };             // 만원/month, %, %, age

const clamp01 = (v) => Math.min(1, Math.max(0, v));

export function simulate({ save, ret, home, age }) {
  const r = ret / 100, g = home / 100, yearly = (save * 12) / 100;
  let fin = HOUSEHOLD.fin, homeV = HOUSEHOLD.home, debt = HOUSEHOLD.debt;
  let depleted = null;
  const rows = [];
  let atRetire = null;
  for (let a = START; a <= END; a++) {
    const row = { a, fin: Math.max(0, fin), eq: Math.max(0, homeV - debt), homeV };
    rows.push(row);
    if (a === age) atRetire = row;
    if (a < age) fin = fin * (1 + r) + yearly;
    else {
      fin = fin * (1 + r) - HOUSEHOLD.spend;
      if (fin <= 0 && depleted == null) depleted = a + 1;
    }
    debt = Math.max(0, debt - HOUSEHOLD.payDown);
    homeV *= 1 + g;
  }
  const total = atRetire.fin + atRetire.eq;
  const lastAge = depleted == null ? END : Math.min(depleted, END);
  return {
    rows, depleted, atRetire,
    totalAtRetire: total,
    homeShare: total > 0 ? atRetire.eq / total : 0,
    funded: depleted == null ? 1 : clamp01((lastAge - age) / (END - age))
  };
}

/* normalized inputs for the terrain */
export function toTerrain(params, res) {
  return {
    inv: clamp01(res.atRetire.fin / 1800),
    re: clamp01(res.atRetire.homeV / 2600),
    flow: clamp01(params.save / 400),
    horizon: clamp01((params.age - 55) / 15),
    funded: res.funded
  };
}

const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));

export function createLab(root, { t, lang, onScenario }) {
  if (!root) return null;
  const en = lang === "en";
  const money = (m) => {
    if (en) return m >= 1000 ? `₩${(m / 1000).toFixed(2)}B` : `₩${Math.round(m)}M`;
    return m >= 100 ? `${(m / 100).toFixed(1)}억` : `${Math.round(m * 100).toLocaleString("ko-KR")}만`;
  };
  const ageTxt = (a) => (a == null ? t("lab.never") : fill(t("lab.ageN"), { n: a }));

  const $ = (sel) => root.querySelector(sel);
  const inputs = { save: $("#pw-save"), ret: $("#pw-ret"), home: $("#pw-home"), age: $("#pw-age") };
  const outs = { save: $("#pw-save-o"), ret: $("#pw-ret-o"), home: $("#pw-home-o"), age: $("#pw-age-o") };
  const svg = $(".pw-chart svg");
  const NS = "http://www.w3.org/2000/svg";
  const el = (name) => svg.querySelector(`[data-c="${name}"]`);
  let pinned = null;

  const read = () => ({
    save: Number(inputs.save.value), ret: Number(inputs.ret.value),
    home: Number(inputs.home.value), age: Number(inputs.age.value)
  });

  function labelInputs(p) {
    outs.save.textContent = en ? `₩${(p.save / 100).toFixed(1)}M / mo` : `월 ${p.save.toLocaleString("ko-KR")}만원`;
    outs.ret.textContent = fill(t("lab.pctYr"), { v: p.ret.toFixed(1) });
    outs.home.textContent = fill(t("lab.pctYr"), { v: (p.home > 0 ? "+" : "") + p.home.toFixed(1) });
    outs.age.textContent = fill(t("lab.ageN"), { n: p.age });
    inputs.save.setAttribute("aria-valuetext", outs.save.textContent);
    inputs.ret.setAttribute("aria-valuetext", outs.ret.textContent);
    inputs.home.setAttribute("aria-valuetext", outs.home.textContent);
    inputs.age.setAttribute("aria-valuetext", outs.age.textContent);
  }

  /* ---- chart ---- */
  const X0 = 46, X1 = 584, Y0 = 228, Y1 = 18;
  const xOf = (a) => X0 + ((a - START) / (END - START)) * (X1 - X0);
  const niceMax = (v) => {
    const step = v > 2000 ? 500 : v > 800 ? 250 : 100;
    return Math.max(step * 2, Math.ceil(v / step) * step);
  };

  function drawAxes(maxY) {
    const g = el("axes");
    g.replaceChildren();
    const yOf = (m) => Y0 - (m / maxY) * (Y0 - Y1);
    for (const a of [40, 50, 60, 70, 80, 90]) {
      const tx = document.createElementNS(NS, "text");
      tx.setAttribute("x", xOf(a)); tx.setAttribute("y", 250); tx.setAttribute("class", "pw-ax");
      tx.setAttribute("text-anchor", "middle");
      tx.textContent = String(a);
      g.append(tx);
    }
    for (const f of [0.5, 1]) {
      const m = maxY * f, y = yOf(m);
      const ln = document.createElementNS(NS, "line");
      ln.setAttribute("x1", X0); ln.setAttribute("x2", X1); ln.setAttribute("y1", y); ln.setAttribute("y2", y);
      ln.setAttribute("class", "pw-grid");
      const tx = document.createElementNS(NS, "text");
      tx.setAttribute("x", X0 - 6); tx.setAttribute("y", y + 4); tx.setAttribute("class", "pw-ax");
      tx.setAttribute("text-anchor", "end");
      tx.textContent = money(m);
      g.append(ln, tx);
    }
    return yOf;
  }

  const pathOf = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

  function drawChart(p, res, resA) {
    const peak = Math.max(...res.rows.map((r) => r.fin + r.eq), ...(resA ? resA.rows.map((r) => r.fin + r.eq) : [0]));
    const maxY = niceMax(peak);
    const yOf = drawAxes(maxY);
    const eqTop = res.rows.map((r) => [xOf(r.a), yOf(r.eq)]);
    const totTop = res.rows.map((r) => [xOf(r.a), yOf(r.eq + r.fin)]);
    el("eq").setAttribute("d", `${pathOf(eqTop)}L${X1} ${Y0}L${X0} ${Y0}Z`);
    el("fin").setAttribute("d", `${pathOf(totTop)}${pathOf([...eqTop].reverse()).replace(/^M/, "L")}Z`);
    el("total").setAttribute("d", pathOf(totTop));
    if (resA) el("pinA").setAttribute("d", pathOf(resA.rows.map((r) => [xOf(r.a), yOf(r.eq + r.fin)])));
    el("pinA").style.opacity = resA ? "1" : "0";
    const rx = xOf(p.age);
    el("retire").setAttribute("transform", `translate(${rx.toFixed(1)} 0)`);
    el("retireLabel").textContent = fill(t("lab.retireAt"), { n: p.age });
    el("retireLabel").setAttribute("text-anchor", rx > 470 ? "end" : "start");
    el("retireLabel").setAttribute("x", rx > 470 ? -6 : 6);
    const dep = el("dep");
    if (res.depleted != null && res.depleted <= END) {
      const row = res.rows.find((r) => r.a === res.depleted) || res.rows[res.rows.length - 1];
      dep.setAttribute("transform", `translate(${xOf(row.a).toFixed(1)} ${yOf(row.eq).toFixed(1)})`);
      dep.style.opacity = "1";
    } else dep.style.opacity = "0";
    svg.querySelector("desc").textContent = fill(t("lab.chartDesc"), {
      age: p.age, total: money(res.totalAtRetire), dep: ageTxt(res.depleted)
    });
  }

  /* ---- readouts + decision card ---- */
  function deplOf(params) {
    return simulate(params).depleted;
  }
  function optionLine(key, params) {
    const d = deplOf(params);
    return fill(t(key), { dep: ageTxt(d) });
  }

  function drawCard(p, res) {
    $("[data-r='total']").textContent = money(res.totalAtRetire);
    $("[data-r='fin']").textContent = money(res.atRetire.fin);
    $("[data-r='dep']").textContent = ageTxt(res.depleted);
    $("[data-r='share']").textContent = `${Math.round(res.homeShare * 100)}%`;

    $("[data-k='situation']").textContent = res.depleted != null
      ? fill(t("card.sitShort"), { dep: res.depleted })
      : fill(t("card.sitLong"), { share: Math.round(res.homeShare * 100) });

    const opts = $("[data-k='options']");
    const items = [];
    if (p.age < 70) items.push(optionLine("card.oLater", { ...p, age: Math.min(70, p.age + 3) }));
    if (p.save < 400) items.push(optionLine("card.oSave", { ...p, save: Math.min(400, p.save + 50) }));
    items.push(optionLine("card.oStress", { ...p, ret: Math.max(0, p.ret - 1) }));
    opts.replaceChildren(...items.map((s) => { const li = document.createElement("li"); li.textContent = s; return li; }));

    const vsA = $("[data-k='vsA']");
    if (pinned) {
      const a = simulate(pinned);
      const end = (r) => (r.depleted == null ? END + 1 : r.depleted);
      const diff = end(res) - end(a);
      vsA.textContent = diff === 0 ? t("card.vsSame") : fill(t(diff > 0 ? "card.vsMore" : "card.vsLess"), { n: Math.abs(diff) });
      vsA.hidden = false;
    } else vsA.hidden = true;
  }

  function update() {
    const p = read();
    const res = simulate(p);
    labelInputs(p);
    drawChart(p, res, pinned ? simulate(pinned) : null);
    drawCard(p, res);
    onScenario?.(toTerrain(p, res));
  }

  Object.values(inputs).forEach((inp) => inp.addEventListener("input", update));
  const pinBtn = $("[data-act='pin']"), clearBtn = $("[data-act='clear']"), resetBtn = $("[data-act='reset']");
  pinBtn.addEventListener("click", () => {
    pinned = read();
    clearBtn.disabled = false;
    root.querySelector(".pw-legend__a").hidden = false;
    update();
  });
  clearBtn.addEventListener("click", () => {
    pinned = null;
    clearBtn.disabled = true;
    root.querySelector(".pw-legend__a").hidden = true;
    update();
  });
  resetBtn.addEventListener("click", () => {
    for (const k of Object.keys(inputs)) inputs[k].value = String(DEFAULTS[k]);
    update();
  });

  update();
  return { update, current: () => toTerrain(read(), simulate(read())) };
}
