/* Privacy AdTech strings. Korean originals live in index.html; ko here only holds strings the JS writes. */
export default {
  ko: {
    "meta.title": "Privacy AdTech · 한효정",
    "xp.ph.compute": "1/4 · 기기 안에서 의도와 구매확률을 계산",
    "xp.ph.egress": "2/4 · 식별자 없는 신호 하나가 경계를 넘음",
    "xp.ph.rank": "3/4 · 거래소에서 후보 광고를 순위 매김",
    "xp.ph.done": "4/4 · 광고가 기기로 돌아와 표시됨",
    "xp.egress": "상위 5 중분류 + 확신도",
    "xp.held": "원문 · 기기 ID · 구매 이력",
    "xp.ctx": "검색어 없음 · 기사 문맥"
  },
  en: {
    "meta.title": "Privacy AdTech · Hyojung Han",
    "meta.desc": "Match interests on the phone. Inspect the categories and scores in an ad request alongside the information that stays private.",
    "nav.aria": "Project sections",
    "hero.lede": "Match interests on the phone. Inspect the categories and scores in an ad request alongside the information that stays private.",
    "hero.cta": "Inspect an ad request", "hero.cta2": "View screens",

    "ov.k1": "Focus", "ov.v1": "On-device commercial intent · purchase propensity · identifier-free ad requests",
    "ov.k2": "Customers", "ov.v2": "App publishers · commerce apps · ad exchange operators",
    "ov.k3": "Delivery", "ov.v3": "Mobile SDK (iOS · Android) · WASM · exchange gateway",
    "ov.k4": "Stage", "ov.v4": "Research prototype · measured on 3 real devices · not commercially deployed",

    "sol.kc": "Challenge", "sol.kd": "What we deploy", "sol.ko": "Target outcome",

    "sol.ac": "Timing repurchases without pooling history", "sol.ad": "Intent engine + propensity + combined ranking", "sol.ao": "In-app ads whose purchase history never leaves the device",

    "sol.bc": "Choosing an ad from the article being read, with no query", "sol.bd": "Contextual ads + identifier-free requests", "sol.bo": "Placements filled without a device ID",

    "sol.cc": "Receiving it without changing the existing OpenRTB pipeline", "sol.cd": "OpenRTB 2.6 user.data segments + gateway", "sol.co": "A request contract whose schema rejects identifiers",

    "tech.paper": "Paper page (arXiv:2610.00170)", "tech.repo": "Public evidence repository",

    "arch.title": "System architecture",
    "arch.lede": "The dashed box is the phone boundary. Only one arrow crosses it. The federated server is research, so it is drawn faded.",
    "arch.cap": "Intent, propensity and ranking all finish inside the boundary, and one typed request goes to the exchange. The ad creative comes back the same way.",
    "arch.l1": "In-house technology", "arch.l1d": "Intent engine · propensity · ranker",
    "arch.l2": "Standard interfaces", "arch.l2d": "OpenRTB 2.6 · IAB Content Taxonomy 3.0",
    "arch.l3": "Research stage", "arch.l3d": "Federated learning, checked on synthetic clients only",

    "xp.title": "What leaves the phone",
    "xp.lede": "Choose a shopping example to see the ad and the fields shared with the server.",
    "xp.badge": "Simulation",
    "xp.aria": "3D simulation in which intent is computed inside the phone boundary, a single identifier-free signal goes to an exchange, and an ad comes back",
    "xp.panel": "Browsing situation", "xp.scene": "What is on screen",
    "xp.s1": "Searching kimchi fridges", "xp.s2": "Searching moisturizer", "xp.s3": "Searching running shoes", "xp.s4": "Reading a camping article",
    "xp.lam": "Propensity weighting (λ_p)", "xp.lam0": "Off · shipped default", "xp.lam1": "1.0 · On",
    "xp.bound": "Show the phone boundary",
    "xp.r1": "Top on-device intent", "xp.r2": "What crosses", "xp.r3": "What stays", "xp.r4": "Winning ad",
    "xp.run": "Run again", "xp.reset": "Reset",
    "xp.real": "Categories, scores and ads on screen are illustrative (only the kimchi-fridge top 5 come from a real demo request). The measured values are in the <a href=\"#gallery\">gallery</a> and <a href=\"#benchmarks\">benchmarks</a>.",
    "xp.ph.compute": "1/4 · intent and propensity computed on the device",
    "xp.ph.egress": "2/4 · one identifier-free signal crosses the boundary",
    "xp.ph.rank": "3/4 · the exchange ranks candidate ads",
    "xp.ph.done": "4/4 · the ad returns to the device and is shown",
    "xp.egress": "top-5 mid-categories + confidence",
    "xp.held": "raw text · device ID · purchase history",
    "xp.ctx": "no query · article context",

    "gal.title": "Product preview",
    "gal.lede": "Captured locally on 2026-12-15 with the project's own server and demo. The compiled WASM core ran in the browser; nothing is a mock-up. A third-party slot product name is hidden, and ad copy and brands are synthetic.",
    "gal.a1": "Screen recording of the demo from typing a sentence to an ad being shown",
    "gal.c1": "Ad selection",
    "gal.p1": "From a shopping query to an ad",
    "gal.a2": "Phone-width browser showing tokenize, vectorize and classify steps with the top 5 mid-level categories",
    "gal.c2": "Mobile view",
    "gal.p2": "Recommendations on a phone",
    "gal.a3": "Demo screen that scanned outgoing bytes for 8 device profile identifiers and found 0",
    "gal.c3": "The demo's leak check",
    "gal.p3": "That the demo scanned outgoing bytes for 8 profile identifiers and found 0. This is a different check from the paper gate's 7 canaries.",
    "gal.a4": "Demo screen sending an OpenRTB 2.6 request from on-device inference and receiving 3 bids and notice responses",
    "gal.c4": "OpenRTB 2.6 round trip · mock exchange",
    "gal.p4": "POST /openrtb2/bid at 1,722 B with only data and ext under user. The mock exchange returned 3 bids with HTTP 200 and the nurl · burl notices got 204. Copy, brand and matching are synthetic.",
    "gal.credit": "Photo: \"Kitchen with Refrigerator\" by Shoshanah, CC BY 2.0, Flickr",
    "gal.a5": "Demo screen where the in-browser WASM core tokenizes a Korean shopping sentence into a 128-d intent vector",
    "gal.c5": "In-browser inference · 0 bytes",
    "gal.p5": "That tokenizing and 128-d vectorizing finish inside the page and this step sent 0 bytes over the network. The ms shown is browser WASM latency, not the phone p95.",
    "gal.a6": "Mock exchange response log: an emptied intent list gets 204, an inserted user.id is rejected with 400",
    "gal.c6": "The request contract rejects identifiers",
    "gal.p6": "An emptied intent list gets 204 (no bid); an injected user.id gets 400 \"BidRequest contract violation\". Identifier-free requests are enforced by contract, not convention. A figure rendered from real captured responses.",
    "gal.a7": "Top-1 accuracy curve against the purchase-probability weight λ_p, +1.73pp at λ_p=1.0",
    "gal.c7": "Combined ranking λ_p sweep",
    "gal.p7": "That the peak is near λ_p=1.0 and accuracy falls again beyond it. An offline research sweep, not ad revenue lift.",
    "gal.a8": "Table of gate results recorded in the public evidence repository: egress, payload and latency gates PASS",
    "gal.c8": "Recorded gate results · evidence repo 155b6d9",
    "gal.p8": "That the egress, payload and latency gates are recorded as PASS with dates. Re-reading the bundle alone reports UNMEASURED because the originals are absent, by design.",

    "bm.c1": "Metric", "bm.c2": "Result", "bm.c3": "Definition · conditions", "bm.c4": "Source · date", "bm.c5": "Type",

    "bm.r2": "Taxonomy size", "bm.r2v": "6,020 leaves",

    "bm.r6": "Combined ranking Top-1", "bm.r6v": "+1.73pp [1.57, 1.90]",

    "bm.r7": "Real Korean commerce text", "bm.r7v": "Mid-level Top-5 75.0%",

    "bm.r8": "Egress gate", "bm.r8v": "0/7 canaries leaked",

    "bm.r9": "Mock exchange E2E", "bm.r9v": "200 · 204 · 400",

    "biz.f1k": "Customer", "biz.f1": "App publishers · commerce apps",
    "biz.f2k": "Offer", "biz.f2": "3 MiB SDK + request contract",
    "biz.f3k": "Pricing", "biz.f3": "Planned · SDK license or impression-based",
    "biz.f4k": "Moat", "biz.f4": "Constraints verified by size, latency and egress gates",
    "biz.k1": "Revenue streams (planned)", "biz.v1": "SDK licenses for publisher apps, and a transaction fee when a request carrying identifier-free intent segments wins. There is no revenue yet.",
    "biz.k2": "Pricing structure", "biz.v2": "Undecided. The plan is to price on not growing app size or latency",
    "biz.k3": "Channels", "biz.v3": "OpenRTB 2.6 user.data segments ride existing exchange pipelines as they are",
    "biz.k4": "Risks and response", "biz.v4": "Identifier-free signals may lower bid prices. So no effect is claimed until a real exchange A/B, and for now only verifiable axes (accuracy, size, egress) are published. The evidence repo is noncommercially licensed, so commercial use needs a separate agreement.",
    "biz.k5": "Unit economics", "biz.v5": "Inference runs on the user's device, so server inference cost is near zero by design. No figures yet",

    "road.title": "Progress and next steps", "road.lede": "The current milestone separates completed work from planned work.",
    "road.t1": "Contextual ads · WASM path", "road.d1": "Builds the same ad request from an article context with no search query.",
    "road.t2": "Propensity re-evaluation · λ_p sweep", "road.d2": "REES46 3-day AUC 0.7425, combined ranking +1.73pp (research).",
    "road.t3": "3 real devices measured · arXiv v1 · evidence published", "road.d3": "Payload under 3 MiB and p95 within the 20 ms budget.",
    "road.t4": "Turn the attribution gate green", "road.d4": "Resolve the mismatch between the 28-bucket attribution axis and the 60-class head.",
    "road.t5": "Real exchange pilot", "road.d5": "First A/B measurement of how identifier-free requests affect bid prices and conversion. No effect is claimed before that.",
    "road.t6": "Federated learning on a consent panel", "road.d6": "Verify combiner calibration on a real consent panel instead of synthetic personas. Dates show direction, not a promise."
  }
};
