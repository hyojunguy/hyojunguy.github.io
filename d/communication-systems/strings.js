/* Communication Systems strings. Korean is the source in index.html; ko here holds only the strings
   that JavaScript writes at runtime. en must cover every data-i18n key in the page.
   AMC_BENCH is copied from the public demo's AMC bench (/demos/comms/data/amc.json):
   synthetic RRC bench (not captured RF), 8 modulations x 16 SNRs, 300 windows per class and SNR, seed 1337. */

export const AMC_BENCH = Object.freeze({
  snr: [-10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
  gbm: [0.307, 0.456, 0.618, 0.711, 0.725, 0.637, 0.629, 0.718, 0.794, 0.856, 0.871, 0.879, 0.869, 0.863, 0.885, 0.844],
  centroid: [0.126, 0.126, 0.125, 0.126, 0.329, 0.643, 0.651, 0.711, 0.644, 0.443, 0.442, 0.418, 0.41, 0.411, 0.401, 0.403],
  chance: 0.125
});

export const STRINGS = {
  ko: {
    "demo.right": "맞음",
    "demo.wrong": "틀림",
    "demo.tally": "최근 {n}창 중 {k}창 맞음",
    "demo.batch": "50창 연속 판정: {k}/50 맞음 ({pct})",
    "demo.cfoOn": "켬",
    "demo.cfoOff": "끔",

  },
  en: {
    "meta.title": "Communication Systems · Hyojung Han",
    "meta.desc": "Watch points spread across a constellation as noise increases. Compare the transmitted modulation with the receiver’s prediction.",

    "hero.lede": "Watch points spread across a constellation as noise increases. Compare the transmitted modulation with the receiver’s prediction.",
    "hero.cta": "Explore a signal",
    "hero.cta2": "View diagram",

    "how.no": "Processing steps",
    "how.s1t": "Transmitted signal",
    "how.s1b": "Each modulation format has a distinct constellation.",
    "how.s2t": "Channel",
    "how.s2b": "Signals arriving along different paths blur the original pattern.",
    "how.s3t": "Received signal",
    "how.s3b": "Compare the reconstructed signal with the original.",
    "how.s4t": "Classification",
    "how.s4b": "Check the predicted modulation against your selection.",
    "how.note": "The 3D scene is an illustration of the signal path. It is drawn in the browser and is not driven by the receiver.",

    "ov.k1": "Focus", "ov.v1": "Physical layer · spectrum awareness · RF identity",
    "ov.k2": "Customers (planned)", "ov.v2": "Private and industrial network operators, radio test organisations",
    "ov.k3": "Delivery (planned)", "ov.v3": "Software per receiver or per site",
    "ov.k4": "Foundation", "ov.v4": "Rust receive chain · GPU kernels · 20+ years of engineering",

    "sol.kc": "Challenge", "sol.kd": "What we deploy", "sol.ko": "Target outcome", "sol.ks": "Stage today",

    "arch.title": "System architecture",
    "arch.lede": "Signals pass a measurable receive chain and become one shared representation. Each judgement head reads that representation instead of building its own front end.",
    "arch.cap": "Solid boxes run as prototypes. Dashed boxes are in development or on the roadmap.",
    "arch.l1": "Core in-house technology", "arch.l1d": "Receive chain and shared representation",
    "arch.l2": "Components", "arch.l2d": "Built on liquid-dsp · 3GPP TDL · SigMF",
    "arch.l3": "In development · roadmap", "arch.l3d": "Channelizer · O-RAN loop · radio control",

    "xp.title": "Constellation viewer",
    "xp.lede": "Choose a modulation and noise level to display a synthetic signal.",
    "xp.badge": "Reduced model · computed in browser",
    "xp.aria": "Received constellations stacked in 3D. The front layer is the current window and earlier windows recede behind it",
    "xp.panel": "Receiver controls",
    "xp.mod": "Modulation",
    "xp.snr": "Receive SNR",
    "xp.cfo": "Carrier offset",
    "xp.view": "View",
    "xp.tunnel": "Persistence tunnel",
    "xp.face": "Constellation face-on",
    "xp.batch": "Judge 50 windows",
    "xp.reset": "Reset",
    "xp.guess": "Guess",
    "xp.note": "It really computes in your browser, but it is a reduced model: 5 modulations, 2 cumulant features, synthetic symbols, and it assumes the noise power you set is known. It is not the Rust engine itself, and it is not captured RF.",
    "demo.right": "correct",
    "demo.wrong": "wrong",
    "demo.tally": "{k} of the last {n} windows correct",
    "demo.batch": "50 windows in a row: {k}/50 correct ({pct})",
    "demo.cfoOn": "On",
    "demo.cfoOff": "Off",

    "gal.title": "Product preview",
    "gal.lede": "Real screens from the public measurement demo, each with one line on what it proves.",
    "gal.a1": "Modulation recognition screen with accuracy curves of two classifiers across SNR and SNR buttons",
    "gal.c1": "Modulation recognition · accuracy by SNR",
    "gal.p1": "That the default decision rule gets worse as the signal gets cleaner, measured beside boosting on the same features.",
    "gal.a2": "LDPC decoding kernel screen with block error rate curves by channel quality",
    "gal.c2": "LDPC decoding kernel · reference check",
    "gal.p2": "That above 1.0 dB it gives the reference's answers, and that at 0.5 dB it is worse, shown as is.",
    "gal.a3": "Channel estimation throughput screen with kernel-only and transfer-inclusive throughput curves by batch",
    "gal.c3": "Channel estimation · kernel vs pipeline throughput",
    "gal.p3": "The point where kernel speed and real throughput including transfers split, in one table.",
    "gal.a4": "Transmitter fingerprint screen with cross-receiver accuracy by seed and a choice of prescriptions",
    "gal.c4": "Transmitter fingerprinting · reproduction attempt",
    "gal.p4": "That a paper's reported improvement which did not reproduce in our conditions is published, not hidden.",
    "gal.a5": "Jammer typing screen with accuracy curves of six types by jam-to-signal ratio",
    "gal.c5": "Jammer typing · 6 classes",
    "gal.p5": "That the six types separate only at the weak end. A synthetic bank, so the problem is easy here.",

    "bm.c1": "Metric", "bm.c2": "Result", "bm.c3": "Conditions", "bm.c4": "Source", "bm.c5": "Type",
    "bm.sDemo": "Public demo", "bm.sRes": "Experiment log", "bm.sDraft": "Paper draft",

    "bm.r2v": "mean 0.729 · 0.844 at 20 dB", "bm.r2c": "Same bench · six cumulant features",

    "bm.r3v": "99 to 100% · 1.0 dB and up", "bm.r3c": "5G NR LDPC · same inputs bit-compared with two public reference decoders",

    "bm.r4v": "BLER 0.420 (exact sum-product 0.075) · 0.5 dB", "bm.r4c": "A correctness check, not a speed or quality claim",

    "bm.r5v": "67,084 Mre/s · batch 4096", "bm.r5c": "Severe multipath · 3276 subcarriers × 14 symbols · one Blackwell-class GPU (148 SMs) · checked against a CPU oracle",

    "bm.r6v": "991 Mre/s · ceiling at batch 256", "bm.r6c": "Same GPU · host-device transfers included",

    "bm.r7v": "Macro F1 0.9928 · worst cell 0.714", "bm.r7c": "Synthetic jammer bank · 24 features · JSR -10 to 30 dB",

    "bm.r8v": "0.19 to 0.23 (chance 0.125) · gain at most +0.38 pts", "bm.r8c": "Synthetic RF dataset · 8 transmitters · 5 seeds · seed spread up to 3.3 pts",

    "bm.r9v": "EER 0.197 · AUROC 0.88 · 27% acceptance at 1% false acceptance", "bm.r9c": "Public over-the-air captures · v1 was 0.363 · 0.68 · 9.3%",

    "bm.r10v": "2.430 bits · hardware generation 1.193 · lost on receiver change 0.962 (40%)", "bm.r10c": "Synthetic phase A",

    "biz.f1k": "Customer", "biz.f1": "Private and industrial network operators, security integrators for critical infrastructure, and the test organisations of radio and device makers",
    "biz.f2k": "Offer", "biz.f2": "A receive chain with probe points built in, and the judgement heads above it",
    "biz.f3k": "Pricing", "biz.f3": "Per-receiver or per-site licence + bench toolkit subscription",
    "biz.f4k": "Moat", "biz.f4": "An honestly reported bench ledger and a design where judgements share one representation",
    "biz.k1": "Revenue streams (planned)", "biz.v1": "A software licence per receiver or per site, with the bench toolkit added as a subscription.",
    "biz.k2": "Early entry", "biz.v2": "Engineering contracts for proof-of-concept work",
    "biz.k3": "Stage", "biz.v3": "Working prototype on synthetic data. No customers, no field deployments.",
    "biz.k4": "Risks and response", "biz.v4": "The biggest risk is that everything is validated on synthetic data only. That is why the first item of the next stage is validating the receive chain on self-captured RF.",
    "biz.k5": "Unit economics", "biz.v5": "Not estimated yet. Without customers there is no basis for it.",

    "road.t1": "Public measurement demo, five measurements", "road.d1": "Anyone can operate the measured lookup tables.",

    "road.t2": "Receive chain and judgement heads on synthetic benches", "road.d2": "Modulation recognition and jammer typing run. GPU kernels were checked against reference implementations.",

    "road.t3": "Validate the receive chain on self-captured RF", "road.d3": "Channelizer and spectrum occupancy tracking, and raising open-set verification from 27% toward a usable level.",

    "road.t4": "O-RAN closed loop with a measured effect", "road.d4": "Measuring judgements returning to beam and power control through dApp, xApp and rApp.",

    "road.t5": "AI-native 5G/6G full-stack telecom lab", "road.d5": "Only a PRD and a WBS exist today.",

    "road.t6": "Field and carrier trials", "road.d6": "Not done once yet."
  }
};
