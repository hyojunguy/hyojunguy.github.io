/* Video Vision 페이지 문구 + 체험관 게이트 콘솔.
   한국어 원문은 index.html 에 있고, ko 에는 JS 가 쓰는 문구만 둔다. en 은 전부.
   콘솔은 시뮬레이션이다: 합성 데이터로 임계값의 손익만 보여준다. 실제 영상·모델을 돌리지 않는다. */

const STRINGS = {
  ko: {
    "meta.title": "Video Vision · 영상 관제 · 한효정"
  },
  en: {
    "meta.title": "Video Vision · Video monitoring · Hyojung Han",
    "meta.desc": "Review activity across six cameras. Filter the timeline by person or vehicle to find the camera and time of each event.",
    "nav.aria": "Project sections",

    "hero.lede": "Review activity across six cameras. Filter the timeline by person or vehicle to find the camera and time of each event.",
    "hero.cta": "Browse events",
    "hero.cta2": "View diagram",
    "hero.r1k": "Activity gate AUC",
    "hero.r2k": "Windows skipped at recall 0.95",
    "hero.r3k": "VLM prefilter precision range · recall 64-80%",
    "hero.rsrc": "Research measurements on the public MEVA corpus. Precision ranged from 57% to 78% depending on the condition: the low 57% (recall 80%) is the full run including empty clips, and the top 78% (recall 64%) comes from the subset of clips where activity can be told apart.",

    "arch.title": "System architecture",
    "arch.lede": "The more a stage costs, the later it sits. Only the CPU gate sees all of the footage; the VLM sees only gated windows, and the ledger writes each piece of content once.",
    "arch.svgT": "Camera streams pass a CPU activity gate and a tracker, and only gated windows go to a VLM prefilter. Verdicts are written once into an event ledger (in development); the links from the ledger to search, voice alerts and physical actions are in development or planned.",
    "arch.cap": "Solid boxes and arrows were run in experiments. Faded boxes and dashed arrows are in development (in dev) or a vision.",
    "arch.l1": "Run in experiments",
    "arch.l1d": "Activity gate · tracker · VLM prefilter",
    "arch.l2": "Input",
    "arch.l2d": "Fixed camera streams · public MEVA corpus",
    "arch.l3": "In development · vision",
    "arch.l3d": "Ledger · deep analysis · voice alerts · search · edge · Physical AI",

    "xp.title": "Camera activity",
    "xp.lede": "Adjust sensitivity and filter the sample events by person or vehicle.",
    "demo.th": "Gate threshold",
    "demo.time": "Time of day",
    "demo.day": "Day",
    "demo.night": "Night",
    "demo.gridTitle": "Motion scores for 6 cameras by 24 windows. Brighter means a higher score; outlined cells were sent to the VLM.",
    "demo.gridScroll": "Gate grid, scrollable horizontally",
    "demo.gridHint": "Swipe sideways to see all 24 windows",
    "demo.lgScore": "Motion score",
    "demo.lgPass": "Sent to VLM",
    "demo.lgGt": "Real activity",
    "demo.lgMiss": "Missed activity",
    "demo.mCalls": "VLM calls",
    "demo.mSaved": "Windows skipped",
    "demo.mRecall": "Real activity caught",
    "demo.mFalse": "Wasted calls",
    "demo.refK": "Measured operating point",
    "demo.ref": "recall 0.95 · 52.6% of windows skipped · MEVA",
    "demo.ledger": "Events",
    "demo.filter": "Ledger filter",
    "demo.fAll": "All",
    "demo.fPerson": "People",
    "demo.fVehicle": "Vehicles",
    "demo.note": "Simulation. It shows the trade-off of the gate on synthetic data and does not run real video or models. The default day-mode threshold is set so it does not look better than the measured operating point (a little under half the windows skipped, one real activity missed). Measured numbers are in the benchmarks section.",

    "gal.title": "Product preview",
    "gal.lede": "Real screens only.",
    "gal.empty": "No real screen captures have been published yet.",
    "gal.emptyD": "What exists today are research experiments on a public dataset and their measurements. The gate console above is a simulation built on synthetic data, so it is not shown here as a product screen. Captures will go here once the event-search screen exists.",
    "gal.toBench": "See the measurements",
    "gal.toXp": "Open the simulation",

    "bm.c1": "Metric", "bm.c2": "Result", "bm.c3": "Definition · conditions", "bm.c4": "Source", "bm.c5": "Kind",

    "biz.f1k": "Customer", "biz.f1": "Facilities · logistics · public monitoring",
    "biz.f2k": "Offer", "biz.f2": "Gate + VLM prefilter + ledger",
    "biz.f3k": "Pricing", "biz.f3": "Plan · per-stream subscription + usage on gated windows",
    "biz.f4k": "Moat", "biz.f4": "The cost structure and each site's event ledger",

  }
};

export default STRINGS;

/* ---------------- 게이트 콘솔 (시뮬레이션) ---------------- */
const CAMS = 6;
const WINS = 24;

// 결정론 PRNG: 새로고침해도 같은 장면
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* 합성 장면: 카메라마다 활동 몇 덩어리(사람/차량). 밤에는 조명·헤드라이트 잡음이 커지고
   실제 활동의 점수는 낮아져 두 분포가 겹친다.
   기본 임계 0.38 은 측정 운영점(재현율 0.95 에서 52.6% 건너뜀)보다 좋아 보이지 않게 골랐다:
   낮 0.38 → 49% 건너뜀, 실제 활동 21/22 (0.40 이면 53% 로 측정값을 넘는다). 밤 같은 임계 → 42% · 14/22.
   분포나 임계를 바꾸면 이 숫자와 bm.r9v 를 다시 맞춘다. */
function synth(light) {
  const r = rng(light === "night" ? 77 : 41);
  const cells = [];
  for (let c = 0; c < CAMS; c++) {
    const truth = new Array(WINS).fill(null);
    const bursts = 1 + Math.floor(r() * 3);
    for (let b = 0; b < bursts; b++) {
      const start = Math.floor(r() * (WINS - 3));
      const len = 1 + Math.floor(r() * 3);
      const kind = r() < 0.6 ? "person" : "vehicle";
      for (let w = start; w < start + len; w++) truth[w] = kind;
    }
    for (let w = 0; w < WINS; w++) {
      const kind = truth[w];
      let score;
      if (light === "night") {
        score = kind ? 0.22 + r() * 0.58 : 0.1 + Math.pow(r(), 1.2) * 0.7;
      } else {
        score = kind ? 0.36 + r() * 0.6 : 0.03 + Math.pow(r(), 1.5) * 0.8;
      }
      cells.push({ c, w, kind, score: Math.min(0.99, score), variant: Math.floor(r() * 3) });
    }
  }
  return cells;
}

const DESC = {
  ko: {
    person: ["사람 1명이 출입구로 들어옴", "사람 2명이 보도를 따라 이동", "사람이 하역 구역을 가로지름"],
    vehicle: ["차량이 교차로를 통과", "차량이 하역장 앞에 정차", "차량이 진입로로 들어옴"],
    kind: { person: "사람", vehicle: "차량" },
    sum: (n, w) => `원장 ${n}건 · VLM 이 본 활동 구간 ${w}개를 한 번씩만 기록`,
    sumF: (k, s, n) => `${k} ${s}건 / 전체 원장 ${n}건`,
    empty: "이 조건에서는 원장에 남은 이벤트가 없습니다."
  },
  en: {
    person: ["One person enters through the doorway", "Two people walk along the sidewalk", "A person crosses the loading area"],
    vehicle: ["A vehicle passes the intersection", "A vehicle stops at the loading dock", "A vehicle enters the driveway"],
    kind: { person: "Person", vehicle: "Vehicle" },
    sum: (n, w) => `${n} ledger ${n === 1 ? "entry" : "entries"} · ${w} active ${w === 1 ? "window" : "windows"} seen by the VLM, each recorded once`,
    sumF: (k, s, n) => `${k}: ${s} of ${n} ledger entries`,
    empty: "No events reach the ledger under these settings."
  }
};

const SVGNS = "http://www.w3.org/2000/svg";
const pad2 = (n) => String(n).padStart(2, "0");
const $id = (id) => document.getElementById(id);

export function initDemo(page) {
  const grid = $id("vv-grid");
  const th = $id("vv-th");
  if (!grid || !th) return;
  const L = DESC[page?.isEn ? "en" : "ko"];
  const out = {
    thv: $id("vv-thv"), calls: $id("vv-calls"), saved: $id("vv-saved"), recall: $id("vv-recall"),
    false: $id("vv-false"), lsum: $id("vv-lsum"), ledger: $id("vv-ledger")
  };
  const state = { light: "day", kind: "all", cells: synth("day") };

  // 격자: 왼쪽에 카메라 라벨, 셀 20px 간격
  const X0 = 64, CW = 20, ROWH = 30, Y0 = 14;
  const rects = [];
  const marks = [];
  const build = () => {
    grid.querySelectorAll("g").forEach((g) => g.remove());
    rects.length = 0; marks.length = 0;
    const g = document.createElementNS(SVGNS, "g");
    for (let c = 0; c < CAMS; c++) {
      const t = document.createElementNS(SVGNS, "text");
      t.setAttribute("x", "4"); t.setAttribute("y", String(Y0 + c * ROWH + 15));
      t.setAttribute("class", "vv-grid__cam");
      t.textContent = `CAM-${pad2(c + 1)}`;
      g.appendChild(t);
    }
    state.cells.forEach((cell) => {
      const x = X0 + cell.w * CW, y = Y0 + cell.c * ROWH;
      const r = document.createElementNS(SVGNS, "rect");
      r.setAttribute("x", String(x + 1)); r.setAttribute("y", String(y));
      r.setAttribute("width", String(CW - 3)); r.setAttribute("height", "20"); r.setAttribute("rx", "2");
      r.setAttribute("class", "vv-cell");
      r.setAttribute("fill-opacity", (0.08 + cell.score * 0.85).toFixed(3));
      g.appendChild(r); rects.push(r);
      const m = document.createElementNS(SVGNS, "circle");
      m.setAttribute("cx", String(x + CW / 2 - 0.5)); m.setAttribute("cy", String(y + 25)); m.setAttribute("r", "2");
      m.setAttribute("class", cell.kind ? "vv-gt" : "vv-gt vv-gt--none");
      g.appendChild(m); marks.push(m);
    });
    grid.appendChild(g);
  };

  // 원장: 카메라별로 이어진 통과+실제 활동 구간을 한 건으로 묶는다 (한 번만 분석)
  const ledgerEntries = (t) => {
    const entries = [];
    for (let c = 0; c < CAMS; c++) {
      let run = null;
      for (let w = 0; w <= WINS; w++) {
        const cell = w < WINS ? state.cells[c * WINS + w] : null;
        const hit = cell && cell.kind && cell.score >= t;
        if (hit && run && run.kind === cell.kind) { run.end = w; continue; }
        if (run) { entries.push(run); run = null; }
        if (hit) run = { c, start: w, end: w, kind: cell.kind, variant: cell.variant };
      }
    }
    return entries.sort((a, b) => a.start - b.start || a.c - b.c);
  };

  const ledgerItem = (e) => {
    const li = document.createElement("li");
    li.className = "vv-ledger__i";
    li.dataset.kind = e.kind;
    const meta = document.createElement("span");
    meta.className = "vv-ledger__meta";
    meta.textContent = `CAM-${pad2(e.c + 1)} · W${pad2(e.start + 1)}${e.end > e.start ? `–W${pad2(e.end + 1)}` : ""}`;
    const kind = document.createElement("span");
    kind.className = "vv-ledger__kind";
    kind.textContent = L.kind[e.kind];
    const d = document.createElement("span");
    d.className = "vv-ledger__d";
    d.textContent = L[e.kind][e.variant];
    li.append(meta, kind, d);
    return li;
  };

  const update = () => {
    const t = parseFloat(th.value);
    out.thv.value = t.toFixed(2);
    out.thv.textContent = t.toFixed(2);
    let calls = 0, tp = 0, fp = 0, real = 0;
    state.cells.forEach((cell, i) => {
      const pass = cell.score >= t;
      if (pass) calls++;
      if (cell.kind) real++;
      if (pass && cell.kind) tp++;
      if (pass && !cell.kind) fp++;
      rects[i].classList.toggle("is-pass", pass);
      marks[i].classList.toggle("is-miss", !!cell.kind && !pass);
    });
    const total = CAMS * WINS;
    out.calls.textContent = String(calls);
    out.saved.textContent = `${Math.round((1 - calls / total) * 100)}%`;
    out.recall.textContent = `${tp} / ${real}`;
    out.false.textContent = String(fp);

    const entries = ledgerEntries(t);
    const shown = entries.filter((e) => state.kind === "all" || e.kind === state.kind);
    out.lsum.textContent = state.kind === "all" ? L.sum(entries.length, tp) : L.sumF(L.kind[state.kind], shown.length, entries.length);
    out.ledger.replaceChildren(...shown.map(ledgerItem));
    if (!shown.length) {
      const li = document.createElement("li");
      li.className = "vv-ledger__i vv-ledger__i--empty";
      li.textContent = L.empty;
      out.ledger.appendChild(li);
    }
  };

  const pressGroup = (attr, value) => {
    document.querySelectorAll(`.vv-seg__b[data-${attr}]`).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[attr] === value)));
  };
  document.querySelectorAll(".vv-seg__b[data-light]").forEach((b) => b.addEventListener("click", () => {
    if (state.light === b.dataset.light) return;
    state.light = b.dataset.light;
    state.cells = synth(state.light);
    pressGroup("light", state.light);
    build(); update();
  }));
  document.querySelectorAll(".vv-seg__b[data-kind]").forEach((b) => b.addEventListener("click", () => {
    state.kind = b.dataset.kind;
    pressGroup("kind", state.kind);
    update();
  }));
  th.addEventListener("input", update);

  build();
  update();
}
