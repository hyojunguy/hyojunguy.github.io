/* Industrial Intelligence: page strings. Korean lives in index.html; English here.
   Runtime labels for the cooling-loop bench (bench.*) are read through t() and exist in both languages. */
const RUNTIME = {
  ko: {
    "bench.limit": "한계",
    "bench.coolant": "냉각수",
    "bench.chartT": "최고 랙 온도",
    "bench.chartF": "유량",
    "bench.play": "재생",
    "bench.pause": "일시정지",
    "bench.feasible": "정상상태 기준 한계 내",
    "bench.noPredict": "— (예측 없음)",
    "bench.anyRack": "하류 무작위",
    "bench.infeasible": "최대 유량으로도 불가 · 작업 재배치 필요",
    "bench.spiked": "{n}번 랙에 작업이 몰렸습니다.",
    "bench.resetDone": "시뮬레이션을 초기화했습니다.",
    "bench.ran": "{m}: 한계 초과 {o}초, 펌프 에너지 {e} kWh.",
    "bench.mode.fixed": "고정 유량",
    "bench.mode.reactive": "온도조절",
    "bench.mode.predict": "물리 예측"
  },
  en: {
    "bench.limit": "limit",
    "bench.coolant": "coolant",
    "bench.chartT": "hottest rack",
    "bench.chartF": "flow",
    "bench.play": "Play",
    "bench.pause": "Pause",
    "bench.feasible": "Steady state within limit",
    "bench.noPredict": "— (no prediction)",
    "bench.anyRack": "Random downstream",
    "bench.infeasible": "Infeasible even at max flow · needs rescheduling",
    "bench.spiked": "Work piled onto rack {n}.",
    "bench.resetDone": "Simulation reset.",
    "bench.ran": "{m}: {o} s over the limit, {e} kWh of pump energy.",
    "bench.mode.fixed": "Fixed flow",
    "bench.mode.reactive": "Thermostat",
    "bench.mode.predict": "Physics model"
  }
};

export const STRINGS = {
  ko: { ...RUNTIME.ko },
  en: {
    ...RUNTIME.en,
    "meta.title": "Industrial Intelligence · Hyojung Han",
    "meta.desc": "Find the first rack to heat up during a load spike. Compare peak temperatures and power use across cooling modes.",

    "hero.lede": "Find the first rack to heat up during a load spike. Compare peak temperatures and power use across cooling modes.",
    "hero.cta": "Compare cooling modes",
    "hero.cta2": "View screens",
    "hero.legCold": "coolant inlet",
    "hero.legLimit": "limit 45",
    "hero.legHot": "overheat",

    "ov.k1": "Focus", "ov.v1": "Constraint scheduling · cooling · equipment signals",
    "ov.k2": "Customers (planned)", "ov.v2": "Process and equipment engineering, data-center operations",
    "ov.k3": "Delivery (planned)", "ov.v3": "Diagnostic project, then per-site subscription",
    "ov.k4": "Foundation", "ov.v4": "20+ years of engineering",

    "sol.kc": "Challenge", "sol.kd": "What we deploy", "sol.ko": "Target outcome",

    "arch.title": "System architecture",
    "arch.lede": "The physics surrogate, signature engine and constraint solver each give an answer. One evaluation gate decides what goes to the floor.",
    "arch.cap": "Dashed boxes are planned. The highlighted path (job queue → constraint solver → evaluation gate) is the part actually measured on public benchmarks.",
    "arch.l1": "Built and measured", "arch.l1d": "Solver and gate (public benchmarks)",
    "arch.l2": "Prototype", "arch.l2d": "Signature engine",
    "arch.l3": "Planned", "arch.l3d": "Physics surrogate, setpoints, schedules",

    "xp.title": "Thermal map of 12 racks",
    "xp.lede": "Change flow and cooling mode in a simulated data centre.",
    "bench.clock": "sim time",
    "bench.canvasLabel": "Rack temperatures, coolant flow, and the history of the hottest rack and flow",
    "bench.rTmax": "Hottest rack",
    "bench.rFlow": "Coolant flow",
    "bench.rPump": "Pump power",
    "bench.rOver": "Time over limit",
    "bench.rEnergy": "Pump energy",
    "bench.rState": "Steady-state verdict",
    "bench.mini": "Live",
    "bench.miniT": "hottest",
    "bench.miniF": "flow",
    "bench.modeLegend": "Controller",
    "bench.modeHint": "Fixed flow stays at 90%. The thermostat uses temperature with a 20-second delay. Predictive control follows load.",
    "bench.workload": "Workload",
    "bench.tin": "Coolant inlet temp",
    "bench.spike": "Pile work on rack",
    "bench.rackPick": "Rack",
    "bench.reset": "Reset",
    "bench.run": "Simulate 10 minutes",
    "bench.runHint": "Compare cooling modes across three load spikes.",
    "bench.runsCap": "Last six runs",
    "bench.cMode": "Controller",
    "bench.cSet": "Load · inlet",
    "bench.cOver": "Over s",
    "bench.cPeak": "Peak °",
    "bench.cEnergy": "kWh",
    "bench.note": "This is an illustrative demo. It really computes a simplified lumped-parameter thermal model (12 racks, one coolant loop) in the browser, but it is not a validated plant model and not a shipped product. Temperatures and power are simulation units. With high load and a hot inlet no controller can hold the limit, and the physics model says \"infeasible even at max flow\" first. The physics-model controller is handed the simulator's exact equations and the true rack loads (zero model error), so its advantage here is a theoretical upper bound, not a measured result. There is no implementation of this controller.",

    "gal.title": "Product preview",
    "gal.lede": "Real screens only, each with one line on what it proves. Captures of the gate harness itself are not public because the code is private.",
    "gal.a1": "Nurse roster demo screen with controls for headcount, period and consecutive-day limits",
    "gal.c1": "Nurse rostering demo · public web demo",
    "gal.p1": "That the same family of constraint models (CP-SAT) solves a roster under hard rules right in the browser. It is a separate public demo on synthetic data, not the gate harness.",
    "gal.l1": "Open the demo",
    "gal.a2": "Experience center capture showing 12 rack temperatures, coolant flow and the history chart",
    "gal.c2": "Rack cooling",
    "gal.p2": "Temperature changes under load",

    "bm.c1": "Metric", "bm.c2": "Result", "bm.c3": "Conditions", "bm.c4": "Source", "bm.c5": "Type",
    "bm.r1": "Feasibility (hard constraints)", "bm.r1v": "8/8 instances, 0 violations",

    "bm.r2": "Gap to best-known", "bm.r2v": "1.22% to about 102–149%",

    "bm.r3": "Optimality proof", "bm.r3v": "Instance 1 · 607",

    "bm.r4": "Reproducibility", "bm.r4v": "up to 23.3% swing",

    "bm.r5": "Plain CP-SAT · 1 worker", "bm.r5v": "1/9 feasible · median gap 499%",

    "bm.r6": "Plain CP-SAT · 8 workers", "bm.r6v": "8/9 feasible · median gap 22%",

    "bm.r7": "Test suites", "bm.r7v": "gate 8/8 · roster model core 10/10",

    "bm.r8": "Best re-planning cadence", "bm.r8v": "2 → 12 → 24",

    "ev.lessonK": "Negative result · lesson learned",
    "ev.lessonT": "A 41-day search pipeline turned out to be a wrong baseline",
    "ev.lessonD": "An elastic large-neighbourhood search (LNS) pipeline was built, and plain CP-SAT with 8 workers beat it on all 9 instances. The postmortem traced it to comparing against 1 worker. In the same 70 s, 1 worker found a feasible solution on 1 of 9 instances (median gap 499%) and 8 workers on 8 of 9 (22%). Since then the gate has a \"beats a valid baseline\" axis.",
    "ev.feasible": "feasible",
    "ev.feasible2": "feasible",

    "res.k1": "Tech note", "res.k2": "Experiment record", "res.k3": "Negative result", "res.k4": "Research in progress", "res.k5": "Engine note",

    "res.lb": "Numbers in Benchmarks", "res.lt": "Related technology", "res.lp": "Related product",

    "biz.f1k": "Customer", "biz.f1": "Process and equipment engineering teams, data-center operations",
    "biz.f2k": "Entry", "biz.f2": "Measure the scheduler or controller they already use with the five-axis gate",
    "biz.f3k": "Pricing", "biz.f3": "Diagnostics per project, then per-site subscription (planned)",
    "biz.f4k": "Moat", "biz.f4": "Validated constraint models and gate records that build up per site",
    "biz.k1": "Revenue streams (planned)", "biz.v1": "A diagnostic project comes first. Solver, gate and models follow as a per-site subscription. Nothing has been sold.",
    "biz.k2": "Buyer", "biz.v2": "The person who owns uptime and energy cost together.",
    "biz.k3": "Why the gate first", "biz.v3": "A diagnostic that measures the customer's existing system needs no replacement, so it is the lightest way in.",
    "biz.k4": "Risks and response", "biz.v4": "The only evidence today is public benchmarks; there are no results on site data. So instead of a claim, a way to measure goes in first, and site results are validated with a partner that has real process data (roadmap).",
    "biz.k5": "What accumulates", "biz.v5": "Over time the customer keeps the evidence for what can be trusted.",

  }
};
