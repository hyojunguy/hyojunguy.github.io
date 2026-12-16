/* Video Vision 페이지 문구 + 체험관 게이트 콘솔.
   한국어 원문은 index.html 에 있고, ko 에는 JS 가 쓰는 문구만 둔다. en 은 전부.
   콘솔은 시뮬레이션이다: 합성 데이터로 임계값의 손익만 보여준다. 실제 영상·모델을 돌리지 않는다. */

const STRINGS = {
  ko: {
    "meta.title": "Video Vision · 영상 관제 · 한효정"
  },
  en: {
    "meta.title": "Video Vision · Video monitoring · Hyojung Han",
    "meta.desc": "A video-monitoring research prototype that sends only the windows with activity to a VLM and writes each verdict once into an event ledger. Activity gate, trajectory signal, VLM prefilter, event ledger.",
    "nav.aria": "Company sections",

    "hero.lede": "Most fixed-camera footage is time in which nothing happens. A cheap CPU gate picks out only the windows with activity and hands them to a VLM, and each verdict is written once into an event ledger. This is a research prototype for video monitoring.",
    "hero.cta": "See how it works",
    "hero.cta2": "Tune the gate yourself",
    "hero.r1k": "Activity gate AUC",
    "hero.r2k": "Windows skipped at recall 0.95",
    "hero.r3k": "VLM prefilter precision range · recall 64-80%",
    "hero.rsrc": "Research measurements on the public MEVA corpus. Precision ranged from 57% to 78% depending on the condition: the low 57% (recall 80%) is the full run including empty clips, and the top 78% (recall 64%) comes from the subset of clips where activity can be told apart.",

    "ov.mission": "Video monitoring whose cost grows only with <em>how much actually happens</em>, however many cameras are added. The cheap stage looks first, and the expensive model looks once, only at what got through.",
    "ov.k1": "Focus",
    "ov.v1": "Fixed-camera activity detection · trajectories · VLM prefilter · event ledger",
    "ov.k2": "Target customers",
    "ov.v2": "Facilities, logistics and public monitoring teams running tens to thousands of fixed cameras",
    "ov.k3": "Deployment",
    "ov.v3": "Analysis server pipeline. Edge deployment is on the roadmap",
    "ov.k4": "Stage",
    "ov.v4": "Research prototype · public-dataset experiments · not on sale",

    "prod.title": "Product lineup",
    "prod.lede": "What runs, what is being built and what is still a vision sit in one row, split by status. Even the built parts are research prototypes tested on a public dataset.",
    "prod.n1": "CPU activity gate",
    "prod.p1": "Background subtraction (kNN foreground ratio) gives each window a motion score, and only the windows where something happened move on. It is the only stage that sees all of the footage, so it has to be the cheapest.",
    "prod.p1s1": "AUC 0.872 · 52.6% of windows skipped at recall 0.95",
    "prod.p1s2": "Same conditions: RT-DETR 0.775 · VideoMAE 0.409",
    "prod.p1s3": "Public MEVA corpus · leave-one-clip-out cross-validation",
    "prod.n2": "Trajectory signal",
    "prod.p2": "ByteTrack links objects across frames, and how far a trajectory moves becomes a second activity signal. AUC 0.824.",
    "prod.n3": "VLM prefilter",
    "prod.p3": "A general VLM checks only the windows that passed the gate. Precision 57-78%, recall 64-80%. That is prefilter grade, not a final verdict, and on the human-labelled subset it missed about one event in three.",
    "prod.n4": "Event ledger",
    "prod.p4": "Analyses each piece of content once and records it; each user gets a re-ranking rather than a fresh analysis. The design makes cost follow the amount of content, not the number of users. In development.",
    "prod.n5": "Korean voice-alert gate",
    "prod.p5": "Checks on-site voice-alert sentences in code: no naming of individuals, complete sentences, numbers written as words. The end-to-end path through speech synthesis does not exist yet.",
    "prod.n6": "Deep analysis · night-time data",
    "prod.p6": "The stage that looks at pose, interaction and abnormal behaviour. The public corpus has no falls or altercations, so normal versus abnormal has not been measured yet.",
    "prod.n7": "Natural-language event search",
    "prod.p7": "A product screen for searching the ledger in natural language. Only research experiments exist today; there is no product.",
    "prod.n8": "Edge inference",
    "prod.p8": "Running the gate and tracker close to the camera. Under review.",
    "prod.n9": "From detection to action",
    "prod.p9": "Turning detections into actions of equipment and robots. Planned only.",

    "sol.title": "The longer a site stays quiet, the bigger the gain",
    "sol.lede": "Target scenarios, not customer case studies. The target outcomes are product goals that have not been measured on site.",
    "sol.kc": "Challenge",
    "sol.kd": "What we deploy",
    "sol.ko": "Target outcome",
    "sol.a": "Night watch in warehouses and factories",
    "sol.ap": "Dozens of cameras film almost the same scene all night. Having people or a large model look at all of it only piles up cost.",
    "sol.ac": "Filter out the empty hours and keep only the few minutes with motion",
    "sol.ad": "Activity gate + VLM prefilter + event ledger",
    "sol.ao": "Hold the same operating point on night footage. Night-corpus validation is in development",
    "sol.b": "Intersections and city monitoring",
    "sol.bp": "An operator can only watch so many screens, and most of what they show is ordinary traffic.",
    "sol.bc": "Read where something came from and where it went, not one detection in one frame",
    "sol.bd": "Trajectory signal + activity gate",
    "sol.bo": "Only scenes that differ from the usual reach the operator's screen",
    "sol.c": "Store foot traffic and crowding",
    "sol.cp": "Store cameras also show mostly empty scenes outside opening hours, and during them the flow matters more than the head count.",
    "sol.cc": "Read flow and crowding without singling out any individual",
    "sol.cd": "Trajectory signal + event ledger",
    "sol.co": "A goal not yet measured on store data",
    "sol.d": "Construction sites and hazard zones",
    "sol.dp": "Falls and altercations are rare but expensive to miss, and on site a voice alert is faster than a screen.",
    "sol.dc": "Pick out rare abnormal behaviour and announce it right away in on-site Korean",
    "sol.dd": "Deep analysis + voice-alert gate (both in development)",
    "sol.do": "Not measured yet, because the public data has no such scenes",

    "tech.title": "The cheap stage looks first, the expensive one looks once",
    "tech.lede": "The four stages are ordered by cost. Every number is a research measurement on a public dataset, and unfavourable results are reported as they are.",
    "tech.t1": "The lightest method separated activity best",
    "tech.t1p": "CPU background subtraction (kNN foreground ratio) gives every window a motion score. It was compared under the same conditions against RT-DETR, VideoMAE and a mask plus VideoMAE hybrid, and the cheapest method, which needs no training, separated activity best at AUC 0.872.",
    "tech.t1a": "Split the fixed-camera footage into windows",
    "tech.t1b": "Use the share of pixels that differ from the background model as the window score",
    "tech.t1c": "Send on only the windows above the threshold that keeps recall at 0.95",
    "tech.t1w": "<b>Set the operating point first.</b> At recall 0.95 it skips 52.6% of windows. The remaining 47% or so still go to the VLM.",
    "tech.t1cap": "gate · concept sketch (not the research code)",
    "tech.t2": "Trajectories, not dots",
    "tech.t2p": "ByteTrack links objects across frames, and trajectory displacement is used as a second activity signal (AUC 0.824). Changing the VLM's Korean scene-narration prompt raised action recall from 0.044 to 0.226, with gate precision 0.893.",
    "tech.t2w": "<b>The bottleneck was the prompt.</b> Changing how the scene is narrated moved recall more than feeding in more frames.",
    "tech.t3": "The VLM sees only gated windows",
    "tech.t3p": "A general VLM (Qwen3-VL-8B) checks only the windows that passed the gate. It was checked against both a motion-based ground truth and human activity labels; precision ranged from 57% to 78% depending on the condition, and recall from 64% to 80%.",
    "tech.t3w": "<b>Read it as a range.</b> The top 78% comes from the subset of clips where activity can be told apart (5 clips, 75 windows); on that subset accuracy was 92%, permutation test p &lt; 0.00001. Prefilter grade, not a final verdict.",
    "tech.t4": "Analyse once, re-rank per user",
    "tech.t4p": "Verdicts are written once into an event ledger, and each user gets a re-ranking rather than a fresh analysis. The design makes VLM cost follow activity and ledger cost follow the amount of content.",
    "tech.t4w": "<b>In development.</b> The ledger structure and alert-sentence rules are being designed and built; serving at scale is on the roadmap.",
    "tech.t4cap": "ledger · design sketch (in development)",

    "arch.title": "Architecture",
    "arch.lede": "The more a stage costs, the later it sits. Only the CPU gate sees all of the footage; the VLM sees only gated windows, and the ledger writes each piece of content once.",
    "arch.svgT": "Camera streams pass a CPU activity gate and a tracker, and only gated windows go to a VLM prefilter. Verdicts are written once into an event ledger (in development); the links from the ledger to search, voice alerts and physical actions are in development or planned.",
    "arch.cap": "Solid boxes and arrows were run in experiments. Faded boxes and dashed arrows are in development (in dev) or a vision.",
    "arch.l1": "Run in experiments",
    "arch.l1d": "Activity gate · tracker · VLM prefilter",
    "arch.l2": "Input",
    "arch.l2d": "Fixed camera streams · public MEVA corpus",
    "arch.l3": "In development · vision",
    "arch.l3d": "Ledger · deep analysis · voice alerts · search · edge · Physical AI",

    "xp.title": "Experience · gate console",
    "xp.lede": "Six cameras, 24 windows each. Raise the threshold and VLM calls drop; raise it too far and real activity gets missed. Switch between day and night to see why night-time data is still in development.",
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
    "demo.ledger": "Event ledger",
    "demo.filter": "Ledger filter",
    "demo.fAll": "All",
    "demo.fPerson": "People",
    "demo.fVehicle": "Vehicles",
    "demo.note": "Simulation. It shows the trade-off of the gate on synthetic data and does not run real video or models. The default day-mode threshold is set so it does not look better than the measured operating point (a little under half the windows skipped, one real activity missed). Measured numbers are in the benchmarks section.",

    "gal.title": "Product gallery",
    "gal.lede": "Real screens only.",
    "gal.empty": "No real screen captures have been published yet.",
    "gal.emptyD": "What exists today are research experiments on a public dataset and their measurements. The gate console above is a simulation built on synthetic data, so it is not shown here as a product screen. Captures will go here once the event-search screen exists.",
    "gal.toBench": "See the measurements",
    "gal.toXp": "Open the simulation",

    "bm.title": "Measurement ledger",
    "bm.lede": "Every number is a research measurement on a public dataset, not the performance of a shipped product. Each row has its own definition and conditions, so rows are not added together.",
    "bm.cap": "Research experiment ledger · public MEVA corpus",
    "bm.c1": "Metric", "bm.c2": "Result", "bm.c3": "Definition · conditions", "bm.c4": "Source", "bm.c5": "Kind",
    "bm.srcMeva": "Research experiment · MEVA",
    "bm.srcAb": "Research experiment · A/B comparison",
    "bm.srcXp": "Experience",
    "bm.r1": "Activity gate AUC",
    "bm.r1c": "CPU background subtraction (kNN foreground ratio). 6 clips, 222 windows, 68 activities, leave-one-clip-out cross-validation",
    "bm.r2": "Windows skipped at recall 0.95",
    "bm.r2c": "Same gate, same cross-validation. Share of windows not sent to the VLM at the threshold that keeps 95% of real activity",
    "bm.r3": "Learned models, same conditions",
    "bm.r3v": "RT-DETR 0.775 · VideoMAE 0.409",
    "bm.r3c": "AUC on the same windows, labels and cross-validation. A comparison point, not the general performance of those models",
    "bm.r4": "Trajectory-displacement signal AUC",
    "bm.r4c": "How far a ByteTrack trajectory moves, used as the activity score",
    "bm.r5": "VLM prefilter precision · recall",
    "bm.r5v": "57–78% · 64–80%",
    "bm.r5c": "Qwen3-VL-8B, gated windows only. 57% (recall 80%) is the full 18-clip run including empty clips, scored against a motion-based ground truth; 78% (recall 64%) is the subset below, scored against human activity labels",
    "bm.r6": "Subset of discriminable clips",
    "bm.r6v": "Accuracy 92%",
    "bm.r6c": "5 clips, 75 windows where activity can be told apart. Permutation test p < 0.00001. The most favourable condition, so not to be read as overall performance",
    "bm.r7": "Korean narration prompt change",
    "bm.r7v": "Action recall 0.044 → 0.226",
    "bm.r7c": "Only the scene-narration prompt was changed. Gate precision 0.893",
    "bm.r8": "Codec-native streaming VLM",
    "bm.r8v": "Tokens −88.7 to 89.3% · speed 0.04 to 0.22×",
    "bm.r8c": "A neural-codec path A/B tested against frame sampling. Tokens dropped but end-to-end speed fell, so it was dropped for real-time use",
    "bm.r9": "Gate console default",
    "bm.r9v": "49% skipped · 21/22",
    "bm.r9c": "Synthetic data in the experience, day mode, threshold 0.38. A simulation set so it does not look better than the measured operating point; not a measurement",
    "bm.note": "Not measured yet: night-time footage, abnormal behaviour such as falls or altercations (the public corpus has no such scenes), and real on-site operating metrics.",

    "res.title": "Research",
    "res.lede": "No paper has been published yet. Below are experiment records, failed paths included.",
    "res.k1": "Experiment · public MEVA corpus",
    "res.t1": "Activity gates for fixed cameras, compared",
    "res.d1": "CPU background subtraction, RT-DETR, VideoMAE and a mask plus VideoMAE hybrid were compared on the same windows and labels with leave-one-clip-out cross-validation. The lightest method scored highest, AUC 0.872.",
    "res.k2": "Experiment · motion ground truth · human labels",
    "res.t2": "Two-stage VLM prefilter",
    "res.d2": "Only the gated windows were sent to a general VLM. Precision 57-78%, recall 64-80%. The report states that the top of the range came only from the subset of discriminable clips.",
    "res.k3": "Experiment · tracking and prompts",
    "res.t3": "Trajectory signal and Korean scene narration",
    "res.d3": "ByteTrack trajectory displacement AUC 0.824. A narration prompt change raised action recall from 0.044 to 0.226. The bottleneck was the prompt, not the frame count.",
    "res.k4": "Negative result",
    "res.t4": "A codec-native streaming VLM was a net loss for real time",
    "res.d4": "It ran end to end. Tokens dropped 88.7 to 89.3%, but end-to-end speed fell to 0.04 to 0.22 times, and its gate reacted to frame position rather than content. So it was removed from the real-time path.",
    "res.k5": "In progress",
    "res.t5": "Deep analysis and night-time data",
    "res.d5": "Pose, interaction, abnormal behaviour. The public corpus has no falls or altercations, so normal versus abnormal has not been measured. A question, not a conclusion.",

    "biz.title": "Monitoring whose cost follows activity",
    "biz.lede": "A research prototype, not a product on sale. The pricing and channels below are plans.",
    "biz.f1k": "Customer", "biz.f1": "Facilities · logistics · public monitoring",
    "biz.f2k": "Offer", "biz.f2": "Gate + VLM prefilter + ledger",
    "biz.f3k": "Pricing", "biz.f3": "Plan · per-stream subscription + usage on gated windows",
    "biz.f4k": "Moat", "biz.f4": "The cost structure and each site's event ledger",
    "biz.k1": "Revenue (planned)",
    "biz.v1": "The intended shape is a per-camera-stream subscription plus VLM analysis usage charged only on windows that pass the gate. There is no revenue yet.",
    "biz.k2": "Customer",
    "biz.v2": "Facilities, logistics and public monitoring teams running tens to thousands of fixed cameras",
    "biz.k3": "Unit economics",
    "biz.v3": "Designed so VLM cost follows activity and ledger cost follows content. No on-site numbers yet",
    "biz.k4": "Moat",
    "biz.v4": "The cost structure itself. The aim is a unit cost that holds as cameras and users grow, and each site keeps its own event ledger.",
    "biz.k5": "Risk",
    "biz.v5": "On the human-labelled subset the VLM missed about one event in three, and night-time and abnormal behaviour are unverified. So it is offered only as a prefilter, never as a final verdict",
    "biz.ref": "Benchmark references (for context)",
    "biz.b1": "Reference point for cloud-managed camera operations and simple installation",
    "biz.b2": "Reference point for the integration breadth of an open video-management platform and its operator screens",
    "biz.b3": "Reference point for structuring a video AI pipeline from edge to cloud",

    "road.title": "Roadmap",
    "road.lede": "No dates are promised, only the order. Above the now marker is done, below it is planned.",
    "road.w1": "Done",
    "road.w2": "Now",
    "road.w3": "Next",
    "road.w4": "Later",
    "road.t1": "Validation on a public corpus",
    "road.d1": "Activity gate, trajectory signal and VLM prefilter validated on the public MEVA corpus.",
    "road.t2": "Codec-native path settled",
    "road.d2": "The path that was a net loss for real time was dropped from real-time use.",
    "road.t3": "Deep analysis · night corpus",
    "road.d3": "The pose and interaction stage, plus collecting and validating night-time data.",
    "road.t4": "Korean voice alerts end to end · shorter batch-indexing preprocessing",
    "road.d4": "Connect the alert-sentence gate through to speech synthesis, and cut codec preprocessing time for batch indexing.",
    "road.t5": "VLM event search · ledger serving",
    "road.d5": "A product screen for searching the ledger in natural language, and serving the ledger at scale.",
    "road.t6": "Edge inference · Physical AI",
    "road.d6": "Move the gate closer to the camera, and connect detection to the actions of equipment and robots."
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
