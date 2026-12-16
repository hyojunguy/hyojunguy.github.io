/* Revenue Intelligence strings. Korean originals live in index.html; ko here only holds what JS reads. */
export default {
  ko: {
    "meta.title": "Revenue Intelligence · 한효정"
  },
  en: {
    "meta.title": "Revenue Intelligence · Hyojung Han",
    "meta.desc": "Exclude unavailable items and balance variety in the shortlist. Adjust the coupon budget to see how much each customer group receives.",
    "nav.aria": "Project sections",

    "hero.lede": "Exclude unavailable items and balance variety in the shortlist. Adjust the coupon budget to see how much each customer group receives.",
    "hero.lgAria": "3D legend",
    "hero.lgUser": "Customers", "hero.lgProd": "Products", "hero.lgBudget": "Budget", "hero.lgHold": "Holdout",
    "hero.cta": "Build a shortlist", "hero.cta2": "View diagram",

    "ov.k1": "Focus", "ov.v1": "Constrained recommendation · offer budget allocation · incrementality experiments",
    "ov.k2": "Customers", "ov.v2": "Own-store brands · catalog-heavy commerce",
    "ov.k3": "Delivery", "ov.v3": "Merchant-side engine · event SDK · shop-platform adapter",
    "ov.k4": "Stage", "ov.v4": "Prototype · 0 real merchants connected",

    "sol.kc": "Challenge", "sol.kd": "What gets deployed", "sol.ko": "Target outcome",

    "arch.title": "System architecture",
    "arch.lede": "The LLM only reads intent and writes sentences. What to show, and whether its price and claims are right, is decided by deterministic code.",
    "arch.cap": "Solid arrows are the request path, dashed arrows the learning path. The muted box (real merchant feed) is still in development.",
    "arch.l1": "Code that decides", "arch.l1d": "Hard gate · verifier · causal readout",
    "arch.l2": "Processing stages", "arch.l2d": "Intent IR · recall · ranking · offers · event SDK",
    "arch.l3": "In development", "arch.l3d": "Real merchant feed, 0 merchants connected",

    "demo.title": "Products and offers",
    "demo.lede": "Change availability and budget to update the rankings and allocations.",
    "demo.aT": "\"A bread gift set for my parents, under 30,000 won\"",
    "demo.aD": "Filter 12 bakery gifts by price and diet. Increase variety to see fewer similar items.",
    "demo.price": "Price cap (KRW)",
    "demo.mmr": "Diversity weight (MMR λ)",
    "demo.flagsAria": "Constraints",
    "demo.gf": "Must be gluten-free",
    "demo.vegan": "Must be vegan",
    "demo.gift": "Gift wrapping available",
    "demo.ranked": "Ranked · top 5 · relevance",
    "demo.gated": "Gated · score −∞",
    "demo.bT": "Where should the budget go?",
    "demo.bD": "Limit spending per group. The holdout group receives no coupons.",
    "demo.budget": "Total budget (units)",
    "demo.cap": "Cap per segment",
    "demo.spent": "Allocated",
    "demo.lift": "Expected lift (synthetic units)",
    "demo.last": "Marginal lift of last unit",
    "demo.note": "Illustrative demo. The logic (gate, MMR, greedy allocation on concave functions) really runs, but the catalog and response curves are synthetic data made for explanation. This is not the real engine and these are not real revenue figures.",

    "gal.title": "Product preview",
    "gal.lede": "The engine code lives in private repositories and there are no screen captures that can be published yet. Rather than drawing screens that do not exist, this lists what is built and what is not. The screen you can actually touch is the experience center above.",
    "ev.c1": "Merchant-side commerce engine with a closed intent-to-transaction loop",
    "ev.p1": "Shopping intent IR and compiler, hard-constraint gate, hybrid recall (RRF), MMR ranking and a deterministic verifier. Design decisions are recorded as ADRs, with about 2,700 test functions and a golden-set release gate.",
    "ev.c2": "Offer and basket optimization with a proactive intervention policy",
    "ev.p2": "A budget-constrained multi-product basket solver and an intervention policy with a mandatory holdout.",
    "ev.c3": "Experimentation and causal analysis",
    "ev.p3": "Deterministic assignment in the event SDK, ICM, SRM and power analysis, and an A/B probe comparing two conversation engines.",
    "ev.c4": "Customer intelligence and promotion workflows",
    "ev.p4": "Runs on a fictional D2C company. Data is synthesized from distribution parameters of three public datasets. 12 analysis operations and about 1,900 test functions.",
    "ev.c6": "Real merchant integration",
    "ev.p6": "An adapter for one domestic shop platform exists, but connected merchants and real shopper queries are still zero.",
    "ev.c7": "Standalone semantic search product, SKU replenishment demand forecasting",
    "ev.p7": "Not implemented yet.",
    "ev.private": "The repositories are private, so they are not linked. The demo catalog and customer data are all synthetic.",

    "bm.c1": "Metric", "bm.c2": "Result", "bm.c3": "Definition · conditions", "bm.c4": "Source", "bm.c5": "Kind",

    "bm.r1": "Constraint violation rate", "bm.r1c": "Share of recommendations that break a hard condition. Anything above 0 fails the release",
    "bm.r2": "Invalid SKU rate", "bm.r2c": "Share of answers naming a SKU that is not in the catalog. Anything above 0 fails the release",
    "bm.r3": "Unsupported claim rate", "bm.r3c": "Share of claims the catalog does not support. Anything above 0 fails the release",

    "bm.r6": "Intent F1", "bm.r6c": "Accuracy of compiling the intent IR. Same golden set",
    "bm.r7": "Repurchase propensity · trained model", "bm.r7c": "Synthetic customer data, compared on the same data as the rule below",
    "bm.r8": "Repurchase propensity · purchase-frequency rule", "bm.r8c": "Untrained rule. No evidence the gap to the model transfers to real data, so the rule is the default path",

    "biz.f1k": "Customer", "biz.f1": "Own-store brands · catalog commerce",
    "biz.f2k": "Offer", "biz.f2": "Recommendation, allocation and experiment engine",
    "biz.f3k": "Pricing", "biz.f3": "Planned · subscription + session usage",
    "biz.f4k": "Moat", "biz.f4": "Trust built by gates · accumulated experiment history",
    "biz.k1": "Customer", "biz.v1": "Small and mid-sized brands running their own stores, and catalog-heavy commerce. Teams that need recommendation, coupons and experiments without a data team.",
    "biz.k2": "Pricing (planned)", "biz.v2": "Base subscription plus session usage. Any outcome-linked fee is designed to apply only to incremental contribution margin measured against a holdout.",
    "biz.k3": "Moat", "biz.v3": "Trust built by the constraint gate and verifier, and an experiment history that accumulates per merchant. What actually produced an increment becomes the prior for the next allocation.",
    "biz.k4": "Integration", "biz.v4": "Starts with shop-platform adapters. Support for agentic-commerce standard protocols is planned for later.",
    "biz.k5": "Risk", "biz.v5": "Zero real merchants are connected and every measurement is on synthetic data. No effect is claimed before the first integration.",

    "road.t1": "Constraint-safe recommendation", "road.d1": "Gate, ranking, verifier and golden-set release gate.",
    "road.t2": "Budget allocation and holdout experiments", "road.d2": "Basket solver and ICM causal analysis.",
    "road.t3": "First real merchant integration", "road.d3": "Rebuild the golden set from real shopper queries and re-measure the gate on it.",
    "road.t4": "Standalone semantic search", "road.d4": "Turn the engine's recall stage into its own product.",
    "road.t5": "Replenishment demand forecasting", "road.d5": "Connect SKU-level forecasts to budget allocation.",
    "road.t6": "Agentic-commerce protocols", "road.d6": "Make external shopping agents pass through the same gate too."
  }
};
