import { initCompany } from "/assets/js/company-kit.js";
import { createDemo } from "./demo.js";

/* 한국어는 index.html 에 있다. 아래는 영어. */
const STRINGS = {
  ko: {},
  en: {
    "meta.title": "ValuationProof · Valuation & Due Diligence · Hyojung Han",
    "meta.desc": "A valuation and due-diligence engine company that rebuilds a company from its statements, contracts and assets, then values it so every number leads back to its evidence. Product lineup, technology, architecture, an in-browser DCF experience center, test ledger and roadmap.",

    "hero.lede": "We build the company a second time from its financial statements, contracts and asset lists, and value it on top of that. A valuation only counts when you can follow every number on the screen back to the row or clause it came from.",
    "hero.status": "The engines are private code that passes its tests. They have not yet been validated on real valuation work.",
    "hero.cta": "Run a valuation yourself",
    "hero.cta2": "How it works",

    "how.no": "How it works · four steps",
    "how.s1t": "Source documents go into an evidence vault",
    "how.s1b": "Trial balances, statements, loan and investment contracts and valuation workbooks get a version and a fingerprint first. Every later calculation points back to that original. A corrected file never overwrites; it becomes a new version.",
    "how.s2t": "Earnings quality is measured again",
    "how.s2b": "The due-diligence engine strips one-off items to reach adjusted EBITDA, net working capital and net debt. Each adjustment keeps the account and row it came from, and rule-based risk candidates are flagged.",
    "how.s3t": "Value is stacked layer by layer",
    "how.s3b": "The present values of each year's free cash flow stack from the bottom, and the terminal value sits on top. In most valuations the terminal value is the largest layer, which is why a discount-rate by growth sensitivity grid always comes with it.",
    "how.s4t": "Results are sealed into a chain",
    "how.s4b": "Every output carries a trace that can be recomputed, and it is appended to the evidence ledger as a hash chain. The ledger only grows. Whoever reopens it later can check that the same inputs still give the same numbers.",

    "ov.mission": "Not a company that issues valuation opinions, but one that makes valuations <em>where every number can be traced back to the row and clause of its source</em>.",
    "ov.k1": "Focus", "ov.v1": "Business valuation · financial due diligence · post-acquisition accounting",
    "ov.k2": "Intended customers", "ov.v2": "Valuation and advisory accounting firms, corporate M&A teams, investors' deal teams",
    "ov.k3": "How it runs", "ov.v3": "Deterministic engines plus an append-only evidence ledger. External LLM and GPU calls are off by default",
    "ov.k4": "Foundation", "ov.v4": "20+ years of systems design and engineering",

    "prod.title": "Product lineup",
    "prod.lede": "Things that have an engine and things that only have a name never share a line. Engines that pass their tests are implemented, what is being wired into the workflow is in development, and the rest is vision.",
    "prod.p1": "The discounted cash flow (DCF) valuation engine. It computes WACC, perpetual-growth and exit-multiple terminal value, the bridge from enterprise to equity value, comparable-company multiples and sensitivity grids. Every output carries a recomputable trace and is reconciled against the valuation workbook within a tolerance.",
    "prod.p1s1": "WACC × g and WACC × exit-multiple sensitivity grids",
    "prod.p1s2": "26 tests, including independent recomputation",
    "prod.p1s3": "Unsupported features listed separately in the docs",
    "prod.p2": "Quality of earnings, EBITDA adjustments, net working capital, net debt and rule-based risk candidates. Pure functions, and every result row traces back to its row in the source trial balance. 20 tests. The agent flow that calls this engine is being wired in.",
    "prod.p3": "Append-only BLAKE3 hash-chained ledger, reproducible evidence bundles, chain verification and a review-case state machine. 34 ledger tests and 21 review-case tests.",
    "prod.p4": "Purchase price allocation (PPA) and derivatives valuation (binomial and seeded Monte Carlo, convertible bonds included). 23 and 47 tests.",
    "prod.p5": "Checks convertible bond and redeemable preferred terms against the valuation workbook, and hands conflicting dates to a human instead of concluding. Audits valuation workbooks read-only for formulas, hard-codes, external links, hidden sheets and version diffs. 38 and 56 tests.",
    "prod.p6": "One engagement handled end to end: Excel upload, versioned evidence vault, review and decision, workpaper links and archive. Wiring the engines through the whole flow is in progress, and the PDF and disclosure extraction approach is still an open decision.",
    "prod.p7": "Writing a valuation report draft from the trace records, with a reviewer that blocks sentences without evidence. External models only when explicitly turned on. Not implemented yet.",
    "prod.p8": "What exists today is the sensitivity grids and Monte Carlo for derivatives. A module that sets several business plans side by side and compares them down to the evidence behind each assumption does not exist yet.",
    "prod.p9": "The plan is to grow the term-check and workbook-audit engines into standalone products for continuous risk monitoring and financial analysis agents. The engines exist; the products do not yet.",

    "sol.title": "The question first, then the engine",
    "sol.lede": "Questions people actually ask in the field, and the engine path that answers each one. These are design intents, not customer cases, and the target outcomes are not measured values.",
    "sol.kc": "Challenge", "sol.kd": "What we deploy", "sol.ko": "Target outcome",
    "sol.a": "Acquisition review",
    "sol.ap": "“What is this company's real EBITDA, and what should we pay?”",
    "sol.ac": "Earnings mixed with one-off items, and valuation workbooks whose evidence is scattered",
    "sol.ad": "Diligence engine → DCF · comparable multiples → evidence ledger",
    "sol.ao": "Adjusted EBITDA with a source row on every adjustment, and a value range computed on top of it",
    "sol.b": "Funding round",
    "sol.bp": "“Did the convertible and preferred terms make it into the valuation workbook correctly?”",
    "sol.bc": "When the contract terms and the workbook assumptions disagree on dates and numbers",
    "sol.bd": "Term check → derivatives valuation → human review",
    "sol.bo": "Conflicting terms land in front of a reviewer with no automatic conclusion",
    "sol.c": "Post-acquisition accounting",
    "sol.cp": "“How should the purchase price split between intangibles and goodwill?”",
    "sol.cc": "An auditor has to be able to reopen the allocation years later",
    "sol.cd": "PPA engine → trace records → archive bundle",
    "sol.co": "The ledger confirms that the same inputs give the same allocation",
    "sol.d": "Valuation review · audit response",
    "sol.dp": "“Does the model we received have hard-codes or broken links?”",
    "sol.dc": "Hard-codes hidden between formulas, external links, hidden sheets, version diffs",
    "sol.dd": "Read-only workbook audit → version diff → evidence ledger",
    "sol.do": "Findings are recorded without touching the original",

    "tech.title": "Build the trace before the number",
    "tech.lede": "Three design principles hold the whole product together. The code beside each one is pseudocode that shows the idea; it is not the source of the private engines.",
    "tech.t1": "Every output carries its own working",
    "tech.t1p": "In a valuation workbook, fixing one cell erases the evidence. The engines are pure functions, so the same input gives the same output, and every output comes with a trace holding its formula, inputs and source.",
    "tech.t1a": "Attach the source version and fingerprint to every input",
    "tech.t1b": "Write the formula and inputs into the trace while computing",
    "tech.t1c": "Reconcile the result against the workbook value within a tolerance",
    "tech.t1w": "<b>Why it matters.</b> The trace that unfolds when you press a line in the experience center calculator is a small version of exactly this idea.",
    "tech.t2": "Adjustments go all the way down to the trial balance row",
    "tech.t2p": "When earnings quality is re-measured, the fight is less about the conclusion than about the evidence for each adjustment. The diligence engine leaves the source account and row number on every line of adjusted EBITDA, net working capital and net debt, and flags rule hits as risk candidates rather than conclusions.",
    "tech.t2a": "Normalize trial balance rows into a chart of accounts",
    "tech.t2b": "Strip one-off items while keeping the source row number",
    "tech.t2c": "Raise rule hits only as risk candidates",
    "tech.t2w": "<b>Boundary.</b> When term dates conflict, the engine draws no conclusion and hands the case to human review.",
    "tech.t3": "The ledger only grows, and an edit breaks the chain",
    "tech.t3p": "Valuations get reopened years later. The evidence ledger is append-only, and each entry carries the BLAKE3 hash of the one before it. Edit something in the middle and every chain check after it fails. Review cases track completeness and the archive bundle hash through a state machine.",
    "tech.t3a": "Hash the trace together with the previous entry's hash",
    "tech.t3b": "Append to the ledger (no updates, no deletes)",
    "tech.t3c": "On reopening, recompute the whole chain and compare",
    "tech.t3w": "<b>Moat.</b> The longer the record that the same inputs give the same numbers, the harder it is to switch away.",

    "arch.title": "One direction, from source to seal",
    "arch.lede": "Every engine is a pure function. The same input gives the same output, and no external model or GPU is called. Human judgment enters at the final review step, together with its record.",
    "arch.cap": "Dashed boxes are planned or still have an open decision. External LLM and GPU calls are off by default.",
    "arch.l1": "Core in-house technology", "arch.l1d": "Evidence vault, DCF engine, evidence ledger",
    "arch.l2": "Implemented engines and steps", "arch.l2d": "Pure functions that pass their tests",
    "arch.l3": "Planned · decision pending", "arch.l3d": "PDF extraction, report draft, scenarios",

    "demo.title": "Move the assumptions, then press a number to follow its evidence",
    "demo.lede": "A synthetic company valued with discounted cash flow (DCF). Change growth, margin or discount rate and the value is recomputed. Tap any line of the statement and the formula and inputs behind it unfold.",
    "demo.assume": "Assumptions",
    "demo.growth": "Revenue growth (per year)",
    "demo.margin": "EBITDA margin (cost structure)",
    "demo.wacc": "Discount rate (WACC)",
    "demo.tvMethod": "Terminal value method",
    "demo.gordon": "Perpetual growth",
    "demo.exit": "Exit multiple",
    "demo.g": "Perpetual growth g",
    "demo.mult": "Exit multiple (EV/EBITDA)",
    "demo.reset": "Reset to defaults",
    "demo.fixed": "Fixed: base revenue 1,000 · D&A 3% of revenue · capex 4% of revenue · working capital 10% of revenue growth · tax 22% · net debt 180. Units are synthetic currency units.",
    "demo.equity": "Equity value",
    "demo.miniK": "Equity value",
    "demo.calcLabel": "Valuation statement",
    "demo.trace": "Trace",
    "demo.sens": "Sensitivity · equity value (WACC × g)",
    "demo.note": "This calculator is a textbook DCF rewritten in browser JavaScript, and the company is synthetic. It is not the real engine (deterministic calculation, workbook reconciliation, trace records). The 3D tower at the top restacks itself with the same illustrative values.",

    "gal.title": "Product gallery",
    "gal.lede": "This gallery carries real product screens only. The engines live in a private repository and have not been validated on real valuation work, so there are no screen captures that can be published yet. The space stays empty rather than filled with invented screens.",
    "gal.t": "The one thing actually running on this page is the DCF calculator in the experience center.",
    "gal.d": "The calculator is an example built on a synthetic company and a textbook DCF, so it is not shown here as a product screen. Running it yourself is more accurate than a capture.",
    "gal.go": "Run it in the experience center",
    "gal.nextK": "Screens to publish after validation",
    "gal.n1": "Trace view that follows a number down to its source row",
    "gal.n2": "Chain verification result of the evidence ledger",
    "gal.n3": "Reconciliation of the valuation workbook against engine output",
    "gal.n4": "Review-case view from upload to archive",

    "bm.title": "Test ledger",
    "bm.lede": "There are no performance or accuracy figures. The Measured rows below are test counts per engine, combining hand calculations, independent recomputation and property tests. They say nothing about accuracy or adoption, and nothing has been validated on real valuation work yet.",
    "bm.cap": "Tests per engine and output of the example calculator",
    "bm.c1": "Subject", "bm.c2": "Result", "bm.c3": "Conditions", "bm.c4": "Source", "bm.c5": "Type",
    "bm.src": "Test runs in the private repository (no public link)",
    "bm.xp": "Experience center calculator",
    "bm.r1": "DCF engine", "bm.r1v": "26 tests pass", "bm.r1c": "Includes independent recomputation; reconciled to workbook values within a tolerance",
    "bm.r2": "Diligence engine", "bm.r2v": "20 tests pass", "bm.r2c": "Every result row traced to its source trial balance row",
    "bm.r3": "PPA engine", "bm.r3v": "23 tests pass", "bm.r3c": "Purchase price allocation",
    "bm.r4": "Derivatives engine", "bm.r4v": "47 tests pass", "bm.r4c": "Binomial, seeded Monte Carlo, convertible bonds",
    "bm.r5": "Term check", "bm.r5v": "38 tests pass", "bm.r5c": "Conflicting dates go to human review",
    "bm.r6": "Workbook auditor", "bm.r6v": "56 tests pass", "bm.r6c": "Read-only; formulas · hard-codes · external links · hidden sheets",
    "bm.r7": "Evidence ledger · review case", "bm.r7v": "34 + 21 tests pass", "bm.r7c": "Hash chain verification; completeness · fingerprint · archive bundle",
    "bm.r8": "Synthetic company equity value", "bm.r8v": "1,449.9 (synthetic units)", "bm.r8c": "Default assumptions: growth 8%, margin 18%, WACC 10%, perpetual growth 2%",
    "bm.r9": "Terminal value share", "bm.r9v": "71.1% · 73.6% with an 8x exit multiple", "bm.r9c": "Same defaults. An example of “the largest layer is the terminal value”",

    "res.title": "Verification method and open questions",
    "res.lede": "There are no published papers, and the repository is private. Below are the verification methods behind the engines, and the questions that have no answer yet.",
    "res.m1": "Private",
    "res.t1": "Hand calculation · independent recomputation · property tests",
    "res.d1": "Each engine is checked three ways: worked examples solved by hand, the same value recomputed by a different formula, and properties that must hold when the inputs are shaken. The numbers in the test ledger combine all three.",
    "res.l1": "Test ledger",
    "res.t2": "Workbook reconciliation and the unsupported list",
    "res.d2": "Engine output is reconciled against the practitioner's valuation workbook within a tolerance, and what the engine does not support is written down separately: circular WACC, stub-period terminal value, country risk premium, H-model growth, outlier removal and currency translation.",
    "res.l2": "Technology T1",
    "res.t3": "What to extract from PDFs and disclosures, and how",
    "res.d3": "Extracted numbers must also trace back to a page and position in the original. The extraction approach is still an open decision.",
    "res.t4": "A report reviewer that blocks sentences without evidence",
    "res.d4": "Can we build a reviewer that demands a trace for every sentence of a report draft and lets nothing through without one? Not implemented yet.",

    "biz.title": "Selling not one valuation, but a valuation you can reopen",
    "biz.lede": "What follows is a hypothesis not yet tested in the market. It may change once the engines are validated on real valuation work.",
    "biz.f1k": "Customer", "biz.f1": "Places where many people look at the same company many times",
    "biz.f2k": "Offer", "biz.f2": "Calculations with traces attached, and a sealed evidence ledger",
    "biz.f3k": "Pricing (hypothesis)", "biz.f3": "Per-engagement workspaces plus user seats",
    "biz.f4k": "Moat", "biz.f4": "A record that reopening gives the same numbers",
    "biz.k1": "Customer", "biz.v1": "Valuation and advisory accounting firms, corporate M&A teams and investors' deal teams: places where a valuation issued once is reopened years later in front of auditors and the next counterparty.",
    "biz.k2": "Pricing structure (hypothesis)", "biz.v2": "Per-engagement workspaces plus user seats. Not yet tested in the market.",
    "biz.k3": "What it does not do", "biz.v3": "It does not issue the valuation opinion itself. People judge; the engine calculates and records.",
    "biz.k4": "Biggest risk and response", "biz.v4": "We do not yet know whether engines that pass their tests also hold on real work. That is why the roadmap is written as an order rather than dates, and each step moves on only once the one before has been validated on real work.",
    "biz.k5": "Unit economics", "biz.v5": "The engines are deterministic and call no external model or GPU by default, so compute cost per engagement is not tied to model calls. There are no numbers yet.",
    "biz.ref": "Benchmark references",
    "biz.n1": "Financial due-diligence software", "biz.b1": "Screen flow from trial balance to adjusted EBITDA",
    "biz.n2": "Valuation management platforms", "biz.b2": "Valuation history and review sign-off records",
    "biz.n3": "Spreadsheet valuation models", "biz.b3": "Statement layout practitioners already know",

    "road.title": "The next layers",
    "road.lede": "Order instead of dates. Each step moves on only once the one before has been validated on real work.",
    "road.t0": "Deterministic engines and the evidence ledger",
    "road.d0": "DCF, due diligence, PPA, derivatives, term check, workbook audit and the hash-chained ledger pass their tests.",
    "road.t1": "Wire the engines through the whole flow",
    "road.d1": "Handle one engagement from upload to archive without a break, and settle the PDF and disclosure extraction approach.",
    "road.t2": "What the DCF cannot do yet",
    "road.d2": "Circular WACC, stub-period terminal value, country risk premium, H-model growth, outlier removal, currency translation.",
    "road.t3": "Report draft and AI reviewer",
    "road.d3": "Write sentences from the trace records and let a reviewer block any sentence without evidence. External models only when explicitly turned on.",
    "road.t4": "Scenario simulator",
    "road.d4": "Beyond sensitivity grids: several business plans side by side, compared down to the evidence behind each assumption."
  }
};

const page = initCompany({
  slug: "valuationproof",
  strings: STRINGS,
  mountScene: () => import("./scene.js"),
  sceneHost: ".vp-world"
});

const world = document.querySelector(".vp-world");
const cine = page.cinematic(document.querySelector(".vp-cine"), {
  onStep: (s) => { if (world) world.dataset.phase = String(Math.max(0, s)); }
});

// 체험관 계산기 → 히어로 3D 타워. 씬이 늦게 떠도 마지막 값을 넘긴다.
let lastVal = null;
let sceneRef = null;
const push = () => {
  if (!sceneRef || !lastVal) return;
  sceneRef.api.setValuation?.(lastVal);
  sceneRef.setProgress(cine ? cine.progress : 0); // 모션 줄이기/정지 상태에서도 한 장 다시 그린다
};

createDemo(document.querySelector(".vp-demo"), {
  lang: page.lang,
  onChange: (v) => { lastVal = v; push(); }
});

page.scene.then((s) => {
  if (!s) return;
  sceneRef = s;
  push();
  cine?.subscribe((p) => s.setProgress(p));
});
