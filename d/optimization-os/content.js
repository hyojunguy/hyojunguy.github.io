import { initCompany } from "/assets/js/company-kit.js";
import { createLab } from "/d/optimization-os/demo.js";

/* Korean lives in index.html. English below. */
const STRINGS = {
  ko: {},
  en: {
    "meta.title": "Optimization OS · Hyojung Han",
    "meta.desc": "When a teammate calls in sick, update the roster and see which shifts change and where coverage falls short.",

    "hero.lede": "When a teammate calls in sick, update the roster and see which shifts change and where coverage falls short.",
    "hero.chipVerify": "Independent verifier",
    "hero.cta": "Rebuild a roster",
    "hero.cta2": "View screens",
    "hero.status": "Reference implementations built on synthetic data and public benchmarks. Not customer cases.",

    "ov.k1": "Focus", "ov.v1": "Shift rosters · dispatch · fixtures · assignment",
    "ov.k2": "Customers", "ov.v2": "Operations with large shift workforces",
    "ov.k3": "Current form", "ov.v3": "Research lab + browser demos; the product shell is on the roadmap",
    "ov.k4": "Foundation", "ov.v4": "CP-SAT · independent verifier · reproducibility protocol",

    "sol.kc": "Challenge", "sol.kd": "What we deploy", "sol.ko": "Measured outcome",

    "meth.title": "No single solver wins every problem",
    "meth.ax1": "Quality · gap to best known",
    "meth.ax2": "Time · same budget",
    "meth.ax3": "Hard violations · non-zero fails",
    "meth.ax4": "Fairness · workload spread",
    "meth.k1": "Exact · constraint programming",
    "meth.g1": "Proves optimality on small and medium problems. Never returns an answer that breaks a hard constraint.",
    "meth.c1": "On large instances it can end up worse than the baseline within the time budget. That is what happened at 400 dispatch orders.",
    "meth.k2": "Heuristic · baseline",
    "meth.g2": "Answers instantly and sets the floor every other method has to clear.",
    "meth.c2": "Gets stuck in the nearest valley and ignores fairness.",
    "meth.k3": "Metaheuristic · annealing + iterated local search",
    "meth.g3": "An anytime answer that improves with more time. The solver in the experience center belongs to this family.",
    "meth.c3": "Cannot prove how good the answer is.",
    "meth.k4": "Large neighborhood search · CP-SAT on sub-problems",
    "meth.g4": "Cuts a big problem into windows and borrows the exact solver's strength inside each.",
    "meth.c4": "Whether to widen the neighborhood or solve now drives performance. That compute-allocation question was handled as a separate research track, and that track is now closed.",
    "meth.k5": "Mixed-integer linear programming",
    "meth.g5": "Planned as a comparison arm for allocation and pricing problems with strong linear structure.",
    "meth.c5": "No results measured on the same harness yet.",

    "arch.title": "From constraints to a roster",
    "arch.lede": "The design starts from not trusting the solver. Whichever solver answers, the same verifier recounts it against the same rules and logs it on the same four axes.",
    "arch.cap": "Dashed boxes are still planned: the MILP comparison arm and the product shell that ties the domains together.",
    "arch.l1": "Core in-house technology", "arch.l1d": "The verifier and the exact-solver arm",
    "arch.l2": "Implemented components", "arch.l2d": "Model, baselines, report, re-optimization",
    "arch.l3": "Planned", "arch.l3d": "The MILP arm and the unified shell",

    "lab.title": "Two weeks of shifts",
    "lab.lede": "Set days off or change staffing needs to see which shifts move.",
    "lab.ctrl": "Constraints",
    "lab.reqD": "Day shift (D) headcount per day",
    "lab.reqE": "Evening shift (E) headcount per day",
    "lab.run": "Max consecutive working days",
    "lab.noED": "No day shift right after an evening shift",
    "lab.solve": "Solve from scratch",
    "lab.absence": "Trigger absences",
    "lab.reset": "Reset",
    "lab.cap": "Roster (rows: staff, columns: day, Σ: days worked)",
    "lab.kbd": "· arrow keys move between cells, Enter or Space toggles a day-off request",
    "lab.scroll": "Swipe to see all 14 days →",
    "lab.lgD": "Day", "lab.lgE": "Evening", "lab.lgReq": "Day-off request", "lab.lgAbs": "Absence", "lab.lgShort": "Below headcount",
    "lab.hard": "Rule violations",
    "lab.soft": "Preference penalty",
    "lab.fair": "Fairness spread (total / evening)",
    "lab.changed": "Cells changed vs. previous",
    "lab.iter": "Iterations",
    "lab.ms": "Compute time (this device)",
    "lab.seed": "Seed",
    "lab.trace": "Best cost falling while the search runs (log scale)",
    "lab.idle": "The first roster is solved when the experience center scrolls into view.",
    "lab.note": "This solver is real. JavaScript on this page runs seeded simulated annealing (local search) inside your browser. It is not the lab's CP-SAT engine, it does not prove optimality, and the data is synthetic. Absences are also derived from the seed shown, so the same seed gives the same absences. 'Infeasible' is shown only when a counting argument proves it. The 3D landscape at the top is an illustration, not a real objective function.",

    "gal.title": "Schedules and routes",
    "gal.lede": "Real screens of the per-domain browser demos. All of them compute on synthetic data in the browser, and each carries one line on what it proves.",
    "gal.a1": "Nurse roster simulator screen", "gal.c1": "Nursing roster",
    "gal.p1": "Shifts and days off",
    "gal.a2": "Contact center staffing and shift optimization simulator screen", "gal.c2": "Contact center shift mix · Shift Mix",
    "gal.p2": "That changing only the shift mix raises the service level under the same labor-cost cap.",
    "gal.a3": "Combinatorial optimization decision demo screen", "gal.c3": "Combinatorial optimization decision demo",
    "gal.p3": "That across five assignment problems you can move the hard/soft boundary yourself and see the fairness trade-off.",
    "gal.a4": "Live dispatch on a real map screen", "gal.c4": "Dispatch",
    "gal.p4": "Routes and stops by vehicle",
    "gal.a5": "Room assignment preference optimization simulator screen", "gal.c5": "Rooms",
    "gal.p5": "Room assignments based on preferences",
    "gal.a6": "Crew pairing optimization demo screen", "gal.c6": "Crew pairing · Crew Pairing",
    "gal.p6": "That a verifier separate from the demo recounts from the timetable from scratch and reports the violation count.",
    "gal.a7": "School timetable simulator screen", "gal.c7": "Timetable",
    "gal.p7": "Classes and teacher schedules",
    "gal.a8": "League fixture optimization simulator screen", "gal.c8": "League fixtures",
    "gal.p8": "Home and away games",

    "ev.n1": "Median gap to best known solutions, 8 public NRP instances",
    "ev.n2": "Hard-constraint violations on the same 8 instances",
    "ev.n3": "2023 instances the original model returned as INFEASIBLE. The redesigned model solves the same instances to optimality with 0 violations.",
    "ev.n4": "Fewer changed cells when re-optimizing after absences, SLA held",

    "bm.c1": "Metric", "bm.c2": "Result", "bm.c3": "Conditions", "bm.c4": "Source", "bm.c5": "Type",
    "bm.src1": "CP-SAT lab run record", "bm.src2": "Redesign comparison record", "bm.src3": "Method-comparison harness",
    "bm.src4": "Large dispatch record", "bm.src5": "Harness self-test record", "bm.src6": "Experience-center solver",
    "bm.r1": "Nurse rostering · gap to best known", "bm.r1v": "median 1.68%",

    "bm.r2": "Nurse rostering · hard violations", "bm.r2c": "Same 8 instances, recounted by the independent verifier",
    "bm.r3": "Nurse rostering · optimality proof", "bm.r3v": "0.1 s", "bm.r3c": "NRP instances 1 and 2",
    "bm.r4": "Before and after redesign · returned infeasible", "bm.r4v": "12 / 18 → 0, optimal with 0 violations",

    "bm.r5": "Dispatch, 120 orders · unassigned", "bm.r5v": "44.3 (greedy 56.7)",

    "bm.r6": "Dispatch, 120 orders · distance", "bm.r6v": "418.5 (greedy 663.4)",
    "bm.r7": "Dispatch, 400 orders", "bm.r7v": "Greedy baseline was better",

    "bm.r8": "Contact center · SLA", "bm.r8v": "at least +4.97 pp", "bm.r8c": "Only the shift mix changed, same labor-cost cap",
    "bm.r9": "Contact center · changed cells after absences", "bm.r9v": "194 → 76, 207 → 76",

    "bm.r10": "Room assignment · preference satisfaction", "bm.r10v": "2–12% → 60–69%", "bm.r10c": "Small and medium instances only",

    "bm.r12": "Experience-center roster · hard violations and compute time", "bm.r12v": "computed live on screen",

    "biz.f1k": "Customer", "biz.f2k": "Entry", "biz.f3k": "Pricing", "biz.f4k": "Moat",

    "biz.k2": "Pricing unit", "biz.c2": "Scheduled people or resources; compute for large re-optimizations",
    "biz.k3": "Channel", "biz.c3": "A verification layer that sits next to existing rostering tools",

  }
};

const page = initCompany({
  slug: "optimization-os",
  strings: STRINGS,
  mountScene: () => import("/d/optimization-os/scene.js"),
  sceneHost: ".oo-world"
});

// hero HUD follows the landscape story the scene plays on its own
const world = document.querySelector(".oo-world");
page.scene?.then((s) => s?.onPhase?.((ph) => { if (world) world.dataset.phase = String(ph); }));

createLab(document.querySelector(".oo-lab"), {
  lang: page.lang,
  reducedMotion: document.body.dataset.motion === "reduced"
});
