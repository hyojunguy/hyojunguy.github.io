/* PlatAid GEO — 페이지 문구. 한국어 원문은 index.html 에 있고 여기엔 영어만 둔다.
   DEMO 는 체험관(demo.js)이 동적으로 그리는 문구라 양쪽 언어가 다 있다. */

export const STRINGS = {
  ko: { "meta.title": "PlatAid GEO · 한효정" },
  en: {
    "meta.title": "PlatAid GEO · Hyojung Han",
    "meta.desc": "See which brands appear in product recommendations and which pages the answers cite.",
    "nav.aria": "Project sections",

    "hero.q": "Which brand in my category can I actually trust?",
    "hero.lede": "See which brands appear in product recommendations and which pages the answers cite.",
    "hero.f1k": "Engines observed", "hero.f1v": "3 via official API",
    "hero.f2k": "First live run (official API)", "hero.f2v": "72 observations (24 per engine)",
    "hero.f3k": "Status",
    "hero.cta": "Compare mentions",
    "hero.cta2": "View diagram",

    "how.no": "Processing steps",
    "how.hud1": "Question", "how.hud2": "Engines", "how.hud3": "Citations", "how.hud4": "Brands",
    "how.s1t": "Customer questions",
    "how.s1b": "Choose a product and the questions buyers ask.",
    "how.s2t": "Answers by service",
    "how.s2b": "Compare recommendations across three services.",
    "how.s3t": "Cited pages",
    "how.s3b": "Follow each citation back to its source.",
    "how.s4t": "Brand comparison",
    "how.s4b": "Compare your share of mentions with competitors for each question.",

    "ov.k1": "Focus", "ov.v1": "Generative engine optimization (GEO) · brand visibility in AI answers · sources and citations",
    "ov.k2": "Customers", "ov.v2": "Brand and marketing teams at mid-sized companies · agencies running several brands",
    "ov.k3": "Delivery", "ov.v3": "Web app + agent chat dock · only a local staging stack is proven",
    "ov.k4": "Stage", "ov.v4": "Working prototype · no paying customers",

    "sol.kc": "Challenge", "sol.kd": "What we deploy", "sol.ko": "Target outcome",
    "sol.a": "B2B SaaS", "sol.ap": "Recommend accounting software for a small business",

    "sol.b": "Finance · insurance", "sol.bp": "What is the annual fee on this card?",

    "sol.c": "Consumer · beauty", "sol.cp": "A gentle sunscreen for sensitive skin",

    "sol.d": "Education · services", "sol.dp": "Which online course is best for this certification?",

    "sol.e": "Local business", "sol.ep": "A brunch cafe near me that is open on weekends",

    "arch.title": "Answers and citations",
    "arch.lede": "A Rust workspace split into small crates, one per responsibility, with Postgres as the single store and a React web app plus an agent chat dock on top.",
    "arch.z1": "Collect", "arch.z2": "Store", "arch.z3": "Analyze", "arch.z4": "Content",
    "arch.a1": "Answer engines", "arch.a1s": "ChatGPT · Gemini · Claude",
    "arch.a2": "Collector", "arch.a2s": "official APIs · N runs",
    "arch.a3": "Other channels", "arch.a3s": "Perplexity · Naver · apps",
    "arch.b1s": "synthetic tagged",
    "arch.c1": "Visibility metrics", "arch.c1s": "demand-weighted · bootstrap CI",
    "arch.c2": "Citation graph", "arch.c2s": "source influence · absorption",
    "arch.c3": "Entities", "arch.c3s": "brands · aliases · competitors",
    "arch.c4s": "vs canonical source · unobservable",
    "arch.c5": "Question clusters", "arch.c5s": "in development",
    "arch.d1": "Content brief", "arch.d1s": "Missing details",
    "arch.d2": "Trends", "arch.d2s": "Before and after",
    "arch.d3": "Web app + agent dock", "arch.d3s": "React · SSE · quotas",
    "arch.d4s": "external access pending",
    "arch.d5": "Cloud deploy", "arch.d5s": "roadmap",
    "arch.svg": "Compare brand visibility across answers and sources.",
    "arch.cap": "Dashed boxes are in development or on the roadmap. Synthetic observations carry a tag at the storage layer and never reach the metrics.",
    "arch.l1": "Core in-house technology", "arch.l1d": "Visibility metrics and experiment verdicts",
    "arch.l2": "Working components", "arch.l2d": "Prototype stage",
    "arch.l3": "In development · planned", "arch.l3d": "Including dashed links",

    "lab.title": "Share of mentions",
    "lab.lede": "Compare fictional brands in simulated answers. No live search requests are sent.",
    "lab.badge": "Simulation · synthetic data",
    "lab.levers": "Content changes",
    "lab.l1": "Correct a stale fact (pricing, plans)",
    "lab.l2": "Publish a comparison",
    "lab.l3": "Earn a citation in an independent review source",
    "lab.resample": "Recalculate",
    "lab.prompts": "Question set and demand weight",
    "lab.colQ": "Question", "lab.colW": "Weight",
    "lab.vis": "Demand-weighted visibility",
    "lab.base": "Baseline", "lab.now": "After changes",
    "lab.engines": "Mention rate by engine",
    "lab.rival": "Rival A (all engines)",
    "lab.sources": "Cited source types",
    "lab.note": "Everything in the lab is synthetic: invented brands, invented probabilities and Engine A/B/C instead of real engines. What is real is the arithmetic: demand weighting and a hierarchical bootstrap that resamples questions, then runs. Each sample is 8 questions × 3 engines × 3 runs = 72 observations.",

    "gal.title": "Product preview",
    "gal.lede": "This gallery only shows real product screens. The source repository is private and public captures have not been prepared, so it is empty for now. Instead of inventing screens, it lists the screens that exist in the code.",
    "gal.empty": "0 public captures",
    "gal.t1": "React web app", "gal.d1": "Visibility metrics, citation graph, Brand Truth and stage diagnosis screens, each with end-to-end scenarios.",
    "gal.t2": "Agent chat dock", "gal.d2": "Tool loop with SSE streaming. Without a model it honestly declines the conversation while lookups keep working.",
    "gal.t3": "Accounts · billing · quotas", "gal.d3": "Account isolation and usage limits. Nobody has been charged yet.",
    "gal.note": "The simulator above is not a product screen; it is a synthetic demo built for this page.",

    "bm.c1": "Metric", "bm.c2": "Result", "bm.c3": "Conditions", "bm.c4": "Source", "bm.c5": "Type",

    "res.k1": "Measurement record", "res.t1": "Three-engine API surface visibility",

    "res.k2": "Design note", "res.t2": "Pre-registered experiments and the bridge to real observations",

    "res.k3": "Measurement record", "res.t3": "Absorption analysis that opens the source",

    "res.k4": "In progress", "res.t4": "Granularity of question clusters",

    "biz.f1k": "Customer", "biz.f1": "Brand and marketing teams at mid-sized companies, agencies running several brands",
    "biz.f2k": "Offer", "biz.f2": "Visibility with intervals, absorbed sources, a list of wrong statements, experiment verdicts",
    "biz.f3k": "Pricing (design)", "biz.f3": "Subscription sized by tracked questions × engines × refresh frequency",
    "biz.f4k": "Moat", "biz.f4": "Compounding observation history and citation graph, and a record of pre-registered experiments",
    "biz.k1": "Revenue streams", "biz.v1": "Subscription first, with experiment design and content work as add-ons. A plan; there is no revenue yet.",
    "biz.k2": "Pricing structure", "biz.v2": "Questions × engines × frequency. Observations are the cost, so the unit is honest.",
    "biz.k3": "Channels", "biz.v3": "Starting with paid pilots with real brands (roadmap). Agencies bring several brands at once.",
    "biz.k4": "Risks and response", "biz.v4": "The biggest risk is selling API-surface numbers as facts about consumer screens. Surface is a required field, there is no merging path, and channels that cannot be seen are sold as 'unobservable'.",
    "biz.k5": "Trust", "biz.v5": "Saying 'unobservable' instead of guessing is the product's position, not a limitation to hide.",

  }
};

/* 데모가 쓰는 문구 (양쪽 언어) */
export const DEMO = {
  ko: {
    prompts: [
      "중소기업용 회계 소프트웨어 추천해줘",
      "세금계산서 자동 발행되는 툴 있어?",
      "우리 브랜드랑 경쟁사 A 비교해줘",
      "우리 브랜드 요금제 얼마야?",
      "프리랜서 장부 정리 앱 뭐가 좋아?",
      "무료 체험 되는 회계 프로그램",
      "법인 카드 경비 처리 자동화 방법",
      "세무 대리인과 같이 쓰기 좋은 회계 SaaS"
    ],
    engines: ["엔진 A", "엔진 B", "엔진 C"],
    sources: ["공식 문서", "독립 리뷰", "비교 글", "커뮤니티"],
    seed: (n) => `표본 #${n}`,
    ci: (lo, hi) => `95% 구간 ${lo} ~ ${hi}%`,
    off: "레버가 꺼져 있습니다. 기준선과 같은 조건이라 차이는 표본 잡음뿐입니다.",
    up: (d, lo, hi) => `차이 ${d}%p (95% 구간 ${lo} ~ ${hi}%p). 구간 전체가 0보다 위에 있어 이 표본 크기에서도 잡음과 구분됩니다.`,
    unsure: (d, lo, hi) => `차이 ${d}%p (95% 구간 ${lo} ~ ${hi}%p). 구간이 0을 포함합니다. 72건으로는 아직 판단할 수 없으니 관측을 늘리거나 실험을 사전 등록해야 합니다.`
  },
  en: {
    prompts: [
      "Recommend accounting software for a small business",
      "Is there a tool that issues tax invoices automatically?",
      "Compare our brand with Rival A",
      "How much do our brand's plans cost?",
      "Best bookkeeping app for freelancers?",
      "Accounting software with a free trial",
      "How to automate corporate card expenses",
      "Accounting SaaS that works well with a tax accountant"
    ],
    engines: ["Engine A", "Engine B", "Engine C"],
    sources: ["Official docs", "Independent review", "Comparison post", "Community"],
    seed: (n) => `Sample #${n}`,
    ci: (lo, hi) => `95% interval ${lo} to ${hi}%`,
    off: "All levers are off. Same conditions as the baseline, so any difference is sampling noise.",
    up: (d, lo, hi) => `Difference ${d} pts (95% interval ${lo} to ${hi} pts). The interval stays above zero, so the change is distinguishable from noise at this sample size.`,
    unsure: (d, lo, hi) => `Difference ${d} pts (95% interval ${lo} to ${hi} pts). The interval includes zero. 72 observations cannot tell yet: collect more or pre-register an experiment.`
  }
};
