/* 함대 배치 시뮬레이터 — 브라우저 안에서 실제로 도는 작은 스케줄러.
   데이터(클러스터·가격·지연·용량)는 전부 예시 값이다. 실제 제어면과 연결되지 않는다. */

const CLUSTERS = [
  { id: "A", name: "Cloud A", region: "n",   cap: 12, other: 3, price: 3.2, lat: 18 },
  { id: "B", name: "Cloud B", region: "w",   cap: 16, other: 6, price: 2.6, lat: 41 },
  { id: "C", name: "Cloud C", region: "e",   cap: 8,  other: 2, price: 2.9, lat: 63 },
  { id: "D", name: "On-prem 1", region: "dc1", cap: 16, other: 9, price: 1.4, lat: 11 },
  { id: "E", name: "On-prem 2", region: "dc2", cap: 12, other: 4, price: 1.6, lat: 24 }
];
const GPU_PER = { s: 1, l: 4, t: 8 };
const SPREAD = 0.18; // 같은 클러스터에 몰리지 않게 주는 가벼운 벌점 (내결함성)

const fmt = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
const maxPrice = Math.max(...CLUSTERS.map((c) => c.price));
const maxLat = Math.max(...CLUSTERS.map((c) => c.lat));

function score(c, policy, count) {
  const p = c.price / maxPrice;
  const l = c.lat / maxLat;
  const base = policy === "cost" ? p : policy === "lat" ? l : (p + l) / 2;
  return base + (policy === "cost" ? 0 : SPREAD * count);
}

/* 순수 함수: 입력 → 배치 결과. prev 가 있으면 살아 있는 자리는 유지한다(장애 때만 옮긴다). */
export function place({ wl, policy, reps, cap, down, prev }) {
  const g = GPU_PER[wl];
  const n = wl === "t" ? 1 : reps;
  const free = Object.fromEntries(CLUSTERS.map((c) => [c.id, c.cap - c.other]));
  const count = Object.fromEntries(CLUSTERS.map((c) => [c.id, 0]));
  const healthy = CLUSTERS.filter((c) => !down.has(c.id));
  const out = [];
  let cost = 0;

  for (let r = 1; r <= n; r++) {
    const was = prev?.get(r);
    const fits = (c) => cost + g * c.price <= cap + 1e-9;
    const roomy = healthy.filter((c) => free[c.id] >= g);
    if (!roomy.length) { out.push({ r, g, status: "noroom" }); continue; }
    // 살아 있는 기존 자리가 예산 안이면 유지, 아니면 정책 순서대로 예산 안에서 가장 좋은 곳
    let pick = was && roomy.find((c) => c.id === was && fits(c));
    if (!pick) {
      pick = roomy
        .filter(fits)
        .sort((a, b) => score(a, policy, count[a.id]) - score(b, policy, count[b.id]))[0] || null;
    }
    if (!pick) { out.push({ r, g, status: "budget" }); continue; }
    const add = g * pick.price;
    cost += add;
    free[pick.id] -= g;
    count[pick.id]++;
    const moved = Boolean(was && was !== pick.id && down.has(was));
    out.push({ r, g, status: "placed", at: pick.id, from: moved ? was : null, moved });
  }
  return { out, cost, g, n };
}

export function mountSimulator(form, { t }) {
  if (!form) return;
  const fleetEl = document.getElementById("ac-fleet");
  const kpiEl = document.getElementById("ac-kpis");
  const logEl = document.getElementById("ac-log");
  const repEl = form.elements.rep;
  const capEl = form.elements.cap;
  const repOut = document.getElementById("ac-rep-out");
  const capOut = document.getElementById("ac-cap-out");
  const down = new Set();
  let prev = null;
  const byId = Object.fromEntries(CLUSTERS.map((c) => [c.id, c]));

  // 함대 행은 한 번만 만들고 이후엔 상태만 바꾼다
  const rows = {};
  CLUSTERS.forEach((c) => {
    const li = document.createElement("li");
    li.className = "ac-ship";
    li.innerHTML = `
      <div class="ac-ship__id">
        <span class="ac-ship__n"></span>
        <span class="ac-ship__m"></span>
        <span class="ac-ship__st"></span>
      </div>
      <button type="button" class="ac-ship__fail" aria-pressed="false"></button>
      <div class="ac-slots" role="img"></div>`;
    li.querySelector(".ac-ship__n").textContent = c.name;
    li.querySelector(".ac-ship__m").textContent =
      `${t(`sim.region.${c.region}`)} · ${fmt(t("sim.price"), { p: c.price.toFixed(1) })} · ${fmt(t("sim.lat"), { ms: c.lat })}`;
    const slots = li.querySelector(".ac-slots");
    for (let i = 0; i < c.cap; i++) slots.appendChild(Object.assign(document.createElement("span"), { className: "ac-slot" }));
    const btn = li.querySelector(".ac-ship__fail");
    btn.addEventListener("click", () => {
      if (down.has(c.id)) down.delete(c.id); else down.add(c.id);
      update(true);
    });
    fleetEl.appendChild(li);
    rows[c.id] = { li, btn, slots: [...slots.children], slotBox: slots, st: li.querySelector(".ac-ship__st") };
  });

  function read() {
    const fd = new FormData(form);
    return { wl: fd.get("wl"), policy: fd.get("pol"), reps: Number(repEl.value), cap: Number(capEl.value) };
  }

  function update(keepPrev = false) {
    const opts = read();
    repEl.disabled = opts.wl === "t";
    repOut.textContent = opts.wl === "t" ? "1" : String(opts.reps);
    capOut.textContent = String(opts.cap);
    const res = place({ ...opts, down, prev: keepPrev ? prev : null });
    prev = new Map(res.out.filter((o) => o.status === "placed").map((o) => [o.r, o.at]));

    // 행 갱신
    CLUSTERS.forEach((c) => {
      const row = rows[c.id];
      const isDown = down.has(c.id);
      row.li.classList.toggle("is-down", isDown);
      row.btn.setAttribute("aria-pressed", String(isDown));
      row.btn.textContent = isDown ? t("sim.restore") : t("sim.fail");
      row.btn.setAttribute("aria-label", fmt(t(isDown ? "sim.restoreAria" : "sim.failAria"), { name: c.name }));
      const mine = res.out.filter((o) => o.at === c.id);
      const kinds = [];
      for (let i = 0; i < c.other; i++) kinds.push("other");
      mine.forEach((o) => { for (let i = 0; i < o.g; i++) kinds.push(o.moved ? "moved" : "mine"); });
      row.slots.forEach((s, i) => { if (kinds[i]) s.dataset.k = kinds[i]; else delete s.dataset.k; });
      const used = kinds.length;
      row.slotBox.setAttribute("aria-label", `${used} / ${c.cap} GPU`);
      row.st.textContent = isDown ? t("sim.down") : `${t("sim.up")} · ${fmt(t("sim.free"), { n: c.cap - used })}`;
    });

    // 지표
    const placed = res.out.filter((o) => o.status === "placed");
    const queued = res.out.length - placed.length;
    const avgLat = placed.length ? Math.round(placed.reduce((s, o) => s + byId[o.at].lat, 0) / placed.length) : 0;
    const kpis = [
      [t("sim.kPlaced"), `${placed.length}/${res.n}`, false],
      [t("sim.kQueued"), String(queued), queued > 0],
      [t("sim.kCost"), res.cost.toFixed(1), false],
      [t("sim.kLat"), placed.length ? `${avgLat} ms` : "–", false]
    ];
    kpiEl.replaceChildren(...kpis.map(([k, v, warn]) => {
      const d = document.createElement("div");
      const dt = document.createElement("dt"); dt.textContent = k;
      const dd = document.createElement("dd"); dd.textContent = v; if (warn) dd.className = "is-warn";
      d.append(dt, dd);
      return d;
    }));

    // 로그
    const lines = [[fmt(t("sim.logHead"), { p: t(`sim.policy.${opts.policy}`), n: res.n }), ""]];
    if (down.size === CLUSTERS.length) lines.push([t("sim.logAllDown"), "warn"]);
    res.out.forEach((o) => {
      if (o.status === "placed" && o.moved) lines.push([fmt(t("sim.logMove"), { r: o.r, from: byId[o.from].name, c: byId[o.at].name }), "warn"]);
      else if (o.status === "placed") lines.push([fmt(t("sim.logPlace"), { r: o.r, c: byId[o.at].name, g: o.g }), ""]);
      else if (o.status === "noroom") lines.push([fmt(t("sim.logNoRoom"), { r: o.r, g: o.g }), "warn"]);
      else lines.push([fmt(t("sim.logBudget"), { r: o.r }), "warn"]);
    });
    logEl.replaceChildren(...lines.map(([s, k]) => {
      const li = document.createElement("li");
      li.textContent = s;
      if (k) li.dataset.k = k;
      return li;
    }));
  }

  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("input", () => update(false));
  update(false);
}
