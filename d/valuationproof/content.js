import { initCompany } from "/assets/js/company-kit.js";
import { createDemo } from "./demo.js";

/* 한국어는 index.html 에 있다. 아래는 영어. */
const STRINGS = {
  ko: {},
  en: {
    "meta.title": "ValuationProof · Valuation & Due Diligence · Hyojung Han",
    "meta.desc": "Change the growth outlook and trace its effect from cash flow to enterprise value, down to the source line item.",

    "hero.lede": "Change the growth outlook and trace its effect from cash flow to enterprise value, down to the source line item.",
    "hero.status": "The engines are private code that passes its tests. They have not yet been validated on real valuation work.",
    "hero.cta": "Value a company",
    "hero.cta2": "View diagram",

    "how.no": "Processing steps",
    "how.s1t": "Source files",
    "how.s1b": "Locate the version of each statement or contract behind a valuation.",
    "how.s2t": "Earnings adjustments",
    "how.s2b": "Review earnings after one-time items are excluded.",
    "how.s3t": "Cash flow",
    "how.s3b": "See how annual cash flows and terminal value contribute to the total.",
    "how.s4t": "Source references",
    "how.s4b": "Trace a change in value to the assumption behind it.",

    "ov.k1": "Focus", "ov.v1": "Business valuation · financial due diligence · post-acquisition accounting",
    "ov.k2": "Intended customers", "ov.v2": "Valuation and advisory accounting firms, corporate M&A teams, investors' deal teams",
    "ov.k3": "How it runs", "ov.v3": "Deterministic engines plus an append-only evidence ledger. External LLM and GPU calls are off by default",
    "ov.k4": "Foundation", "ov.v4": "20+ years of systems design and engineering",

    "sol.kc": "Challenge", "sol.kd": "What we deploy", "sol.ko": "Target outcome",

    "arch.title": "System architecture",
    "arch.lede": "Every engine is a pure function. The same input gives the same output, and no external model or GPU is called. Human judgment enters at the final review step, together with its record.",
    "arch.cap": "Dashed boxes are planned or still have an open decision. External LLM and GPU calls are off by default.",
    "arch.l1": "Core in-house technology", "arch.l1d": "Evidence vault, DCF engine, evidence ledger",
    "arch.l2": "Implemented engines and steps", "arch.l2d": "Pure functions that pass their tests",
    "arch.l3": "Planned · decision pending", "arch.l3d": "PDF extraction, report draft, scenarios",

    "demo.title": "Discounted cash flow",
    "demo.lede": "Adjust growth and discount rates for a fictional company. Select an amount to trace its source.",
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

    "gal.title": "Product preview",
    "gal.lede": "This gallery carries real product screens only. The engines live in a private repository and have not been validated on real valuation work, so there are no screen captures that can be published yet. The space stays empty rather than filled with invented screens.",
    "gal.t": "The one thing actually running on this page is the DCF calculator in the experience center.",
    "gal.d": "The calculator is an example built on a synthetic company and a textbook DCF, so it is not shown here as a product screen. Running it yourself is more accurate than a capture.",
    "gal.go": "Run it in the experience center",
    "gal.nextK": "Screens to publish after validation",
    "gal.n1": "Trace view that follows a number down to its source row",
    "gal.n2": "Chain verification result of the evidence ledger",
    "gal.n3": "Reconciliation of the valuation workbook against engine output",
    "gal.n4": "Review-case view from upload to archive",

    "bm.c1": "Subject", "bm.c2": "Result", "bm.c3": "Conditions", "bm.c4": "Source", "bm.c5": "Type",

    "bm.r1": "DCF engine", "bm.r1v": "26 tests pass", "bm.r1c": "Includes independent recomputation; reconciled to workbook values within a tolerance",
    "bm.r2": "Diligence engine", "bm.r2v": "20 tests pass", "bm.r2c": "Every result row traced to its source trial balance row",
    "bm.r3": "PPA engine", "bm.r3v": "23 tests pass", "bm.r3c": "Purchase price allocation",
    "bm.r4": "Derivatives engine", "bm.r4v": "47 tests pass", "bm.r4c": "Binomial, seeded Monte Carlo, convertible bonds",
    "bm.r5": "Term check", "bm.r5v": "38 tests pass", "bm.r5c": "Conflicting dates go to human review",
    "bm.r6": "Workbook auditor", "bm.r6v": "56 tests pass", "bm.r6c": "Read-only; formulas · hard-codes · external links · hidden sheets",
    "bm.r7": "Evidence ledger · review case", "bm.r7v": "34 + 21 tests pass", "bm.r7c": "Hash chain verification; completeness · fingerprint · archive bundle",
    "bm.r8": "Synthetic company equity value", "bm.r8v": "1,449.9 (synthetic units)", "bm.r8c": "Default assumptions: growth 8%, margin 18%, WACC 10%, perpetual growth 2%",
    "bm.r9": "Terminal value share", "bm.r9v": "71.1% · 73.6% with an 8x exit multiple", "bm.r9c": "Same defaults. An example of “the largest layer is the terminal value”",

    "biz.f1k": "Customer", "biz.f1": "Places where many people look at the same company many times",
    "biz.f2k": "Offer", "biz.f2": "Calculations with traces attached, and a sealed evidence ledger",
    "biz.f3k": "Pricing (hypothesis)", "biz.f3": "Per-engagement workspaces plus user seats",
    "biz.f4k": "Moat", "biz.f4": "A record that reopening gives the same numbers",
    "biz.k1": "Customer", "biz.v1": "Valuation and advisory accounting firms, corporate M&A teams and investors' deal teams: places where a valuation issued once is reopened years later in front of auditors and the next counterparty.",
    "biz.k2": "Pricing structure (hypothesis)", "biz.v2": "Per-engagement workspaces plus user seats. Not yet tested in the market.",
    "biz.k3": "What it does not do", "biz.v3": "It does not issue the valuation opinion itself. People judge; the engine calculates and records.",
    "biz.k4": "Biggest risk and response", "biz.v4": "We do not yet know whether engines that pass their tests also hold on real work. That is why the roadmap is written as an order rather than dates, and each step moves on only once the one before has been validated on real work.",
    "biz.k5": "Unit economics", "biz.v5": "The engines are deterministic and call no external model or GPU by default, so compute cost per engagement is not tied to model calls. There are no numbers yet.",

    "biz.n1": "Financial due-diligence software", "biz.b1": "Screen flow from trial balance to adjusted EBITDA",
    "biz.n2": "Valuation management platforms", "biz.b2": "Valuation history and review sign-off records",
    "biz.n3": "Spreadsheet valuation models", "biz.b3": "Statement layout practitioners already know",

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
