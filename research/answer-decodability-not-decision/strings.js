/* 본문 문구. 한국어는 index.html 에 있으므로 en 이 핵심이다.
   수치는 전부 arXiv:2611.11892 v1 e-print 원문에서 옮겼다. index.html · figure.js 와 같은 값이어야 한다. */
export const STRINGS = {
  ko: {
    "artifacts.empty": "이 사이트에서 링크하는 코드·모델 저장소는 없습니다. 논문에는 공개 코드나 모델 주소가 실려 있지 않습니다."
  },
  en: {
    "meta.title": "When Answer Decodability Is Not a Decision · Research Lab · Hyojung Han",
    "meta.desc": "Reading the final answer from chain-of-thought hidden states does not by itself show the model has decided. ECDP reads the imminent mention and the final answer separately at the same positions.",
    "artifacts.empty": "No code or model repository is linked from this site. The paper does not give a public code or model URL.",
    "toc.title": "Contents",

    "split.title": "One hidden state, two readings",
    "split.mk": "Emission reading",
    "split.mv": "If the probe tracks the candidate written next, <b lang=\"en\">Mia</b>, then <span lang=\"en\">M<sub>t</sub></span> is readable and the final answer <span lang=\"en\">F</span> stays at chance.",
    "split.fk": "Decision reading",
    "split.fv": "If the probe tracks the eventual answer, <b lang=\"en\">Leo</b>, then <span lang=\"en\">F</span> is readable even here, where <span lang=\"en\">M<sub>t</sub> ≠ F</span>.",
    "split.note": "Concept diagram after Figure 1 of the paper. Names are illustrative. Standard answer probing does not tell these two readings apart.",

    "q.title": "Research question",
    "q.question": "When an answer probe on chain-of-thought hidden states decodes the final answer, is that evidence the model has decided, or is it reading the candidate the model is about to mention?",
    "q.why": "High answer-probe accuracy is often read as \"the decision is made at this point\", and it is used to justify techniques such as early exit. But a model writing out its reasoning names candidates one by one. The state just before a name appears must carry what is needed to produce that name, so whenever the candidate about to be written coincides with the target the probe is scored on, the two signals mix. This paper separates them at the same position.",

    "prior.title": "Prior art",
    "prior.lede": "The closest work asks when the final answer becomes readable from chain-of-thought states. This paper asks what a probe is reading at a fixed position. Bibliographic details are copied from the paper's reference list.",
    "prior.g1": "Decodes final answers early in the rationale on easy MMLU items and uses this for early exit. It does not control for the competing target at the same positions, the candidate about to be written.",
    "prior.g2": "Reads next tokens and final answers with a low-rank lens and reports a myopic horizon: precise answers become readable only one or two steps before completion. This is also a statement about when.",
    "prior.g3": "Estimates each step's causal importance from answer logits and finds a commitment boundary decodable from activations. Measured on lettered multiple choice, where the answer letter is rarely written before the conclusion.",
    "prior.g4": "Decodes answers committed before the rationale and steers them along activation directions. This paper's own steering attempt failed its apparatus check, so it is not used as evidence against those causal findings.",
    "prior.g5": "The probe-validity literature treats decodability, selectivity and causal relevance as distinct properties. This paper follows that split and adds one control: a second target at the same position.",

    "method.title": "Novel method",
    "method.p1": "<b>Emission-controlled dual-target probing (ECDP)</b> fits the same reader family, at the same positions, separately to two targets: the candidate mentioned next, <span class=\"rl-math\">M_t</span>, and the eventual final answer, <span class=\"rl-math\">F</span>. In the main analysis <span class=\"rl-math\">M_t</span> is a distractor by construction, so <span class=\"rl-math\">M_t \\neq F</span>, and a reader that tracks emission scores only on <span class=\"rl-math\">M_t</span>.",
    "method.p2": "The two targets have different chance baselines. <span class=\"rl-math\">F</span> is uniform over <span class=\"rl-math\">K</span> candidates, so its null is <span class=\"rl-math\">\\mathbb{E}[1/K]</span>. <span class=\"rl-math\">M_t</span> is a non-gold candidate, so a reader that only learns \"not the gold one\" already gets <span class=\"rl-math\">\\mathbb{E}[1/(K-1)]</span>. The stricter null is used for <span class=\"rl-math\">M_t</span>.",
    "method.p3": "Positions are the token just before a distractor is mentioned in the rationale. The primary set uses only the first distractor mention before the gold candidate is first named, so the answer is not yet in the text. The secondary set uses the first distractor mention anywhere. The reader is a rank-4 bilinear scorer between the hidden state and candidate embeddings, with 20,480 parameters for Qwen3.5-4B and 32,768 for Llama-3.1-8B. Controls are a label shuffle, a random non-mention position in the same item, and planted signals.",
    "method.p4": "Nulls, thresholds and the decision rule were fixed before any fit, and amendments were recorded in a time-stamped internal record. Because that record is not public, the paper calls these analyses pre-specified rather than preregistered.",

    "algo.title": "Algorithm",
    "algo.note": "In Eq. (1), <span class=\"rl-math\">x</span> is the hidden state centred with training-fold statistics and normalised, and <span class=\"rl-math\">a_k</span> is the candidate embedding taken from the same model at the same layer. In Eq. (3), <span class=\"rl-math\">p_0</span> is the target-specific null and <span class=\"rl-math\">n</span> the number of held-out items. Intervals come from 10,000 item-level bootstrap resamples and do not include training-seed variation.",

    "fig.title": "Interactive figure",
    "fig.capB": "Figure 1.",
    "fig.cap": "Held-out accuracy for the next mention M (teal) and the final answer F (amber) on the six settings of Table 1, each against its own null. Pick a row and the browser recomputes every condition of the pre-specified verdict rule. Move the z threshold to see how sensitive each verdict is to it.",
    "fig.note": "Values are exactly those reported in Table 1 of the paper (medians over three reader seeds). z is recomputed from the rounded table values, so it can differ from the paper in the second decimal. Only the threshold of 3 is pre-specified; any other value is a what-if.",

    "res.title": "Experimental results",
    "res.lede": "High answer readouts appear just as the answer is about to be written. Aligned to the first mention of the answer in the conclusion, the Qwen3.5-4B reader recovers F at .182 sixteen tokens before, .393 four tokens before and .857 one token before, falling back to .389 two tokens after. Two tokens after a distractor mention it is at .192, at chance. If that is what answer probes track, then just before a different candidate is written they should track that candidate instead. Table 1 is that test.",
    "res.cap": "Table 1. Emission-controlled probing results (parentheses = target-specific null, † = decision set chosen by the pre-specified rule)",
    "res.c1": "Setting",
    "res.c6": "Verdict",
    "res.c7": "Source",
    "res.p2": "Changing the layer does not change the picture. Refitting the same reader at layers 16, 20, 24 and 28 of Qwen3.5-4B, neither target is readable at layer 16 (.204, .173); from layer 20 on, the next mention is read at .906, .946 and .966 while the final answer stays at .212, .196 and .204. F never crosses z = 3 at any layer (largest z = 2.12).",
    "res.p3": "A low F could mean the reader is insensitive, so the gold candidate's embedding was added to the state and the reader refit (Table 2). On DD, a signal at one tenth of full dose is already recovered above the observed F level. On BBH the one-tenth dose stays at its null, so this sensitivity argument holds on DD only. It also cannot rule out an answer signal in a form other than the planted direction.",
    "res.cap2": "Table 2. Planted-signal control: F accuracy with the gold embedding added at each dose (seed 1, decision sets)",
    "res.obs": "Observed",
    "res.p4": "The pattern is not universal. In a follow-up whose rules were fixed before its data were generated, Qwen3-8B with thinking enabled on 467 MMLU questions, read by a full-prefix attention-pooling reader over every thinking position, shows both targets readable and the final answer much more so (Table 3). Model, task, positions and reader all change together here, so what reverses the order is not identified.",
    "res.cap3": "Table 3. Pre-specified counterexample: Qwen3-8B thinking mode, 467 MMLU questions. Lift over baseline with 97.5% question-level bootstrap intervals",
    "res.layer": "Layer",
    "res.s1": "arXiv:2611.11892 v1, Table 1 (tab:e1) and Figure 2. Accuracies and z are post-hoc medians over reader seeds 1 to 3; intervals are item bootstraps for the median-gap seed. The pre-specified verdicts come from the original single-seed analysis, and applying the same rule to the medians leaves every decision-set verdict unchanged.",
    "res.s2": "arXiv:2611.11892 v1, Section 5, \"Planted signals\", and Figure 5.",
    "res.s3": "arXiv:2611.11892 v1, Section 8, \"A pre-specified counterexample\", Result paragraph.",

    "lim.title": "Limitations and follow-up",
    "lim.l1": "The evidence is tiered. The decision sets in Table 1 are the primary pre-specified evidence; the counterexample is pre-specified for one model only; part of the cross-comparison is exploratory and post-hoc. The table values are three-seed robustness summaries added after a non-public single-seed analysis.",
    "lim.l2": "Model, task, positions and reader change together between settings. The matched cross-comparison meant to separate them produced no valid statistics in its DD cells because the next-mention probe did not train reliably, so what reverses the order is not identified. A probe that fails to train is not evidence that the information is absent.",
    "lim.l3": "The main analysis uses correct rollouts only; whether the separation holds on incorrect rollouts is unknown. Four models of 4B to 8B parameters were studied, three of them from the Qwen lineage.",
    "lim.l4": "The causal interventions established nothing. Gradient steering failed its pre-specified apparatus check, and the full-state interchange was exploratory and is not an equivalence test. The paper says nothing about whether the imminent mention causes the decision.",
    "lim.l5": "Follow-up: rerun the matched cross-comparison with a reader that demonstrably learns the DD next-mention target; collect enough incorrect rollouts at a difficulty fixed in advance; a causal intervention with a passing positive control; order-aware nulls for natural tasks.",

    "art.title": "Artifacts",
    "pub.title": "Publication",
    "cite.title": "Citation"
  }
};
