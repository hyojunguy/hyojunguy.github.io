/* Call desk demo.
   REAL in this browser: tokenizing, BM25 grounding over a small FAQ, intent routing,
   date/time slot extraction, the tool call that would be emitted.
   SIMULATED: the voice itself, ASR/LLM/TTS and their latencies (assumed values, labelled in the UI).
   User text only ever goes into textContent. */

const DOCS = {
  ko: [
    { id: "hours", title: "진료 시간", body: "평일은 오전 9시부터 오후 6시, 토요일은 오전 9시부터 오후 1시까지 진료합니다. 일요일과 공휴일은 휴진이고 점심시간은 1시부터 2시입니다." },
    { id: "reschedule", title: "예약 변경", body: "예약 변경은 전날 오후 6시까지 전화로 가능합니다. 당일 변경은 비어 있는 시간대로만 옮길 수 있습니다." },
    { id: "cancel", title: "예약 취소", body: "취소는 하루 전까지 부탁드립니다. 당일 취소가 반복되면 다음 예약이 제한될 수 있습니다." },
    { id: "parking", title: "위치와 주차", body: "역에서 걸어서 5분 거리이고, 건물 지하 주차장은 진료 고객에게 2시간 무료입니다." },
    { id: "price", title: "비용", body: "첫 상담은 무료입니다. 스케일링은 건강보험으로 1년에 한 번 적용되고, 나머지 비용은 진료 후 안내드립니다." },
    { id: "book", title: "새 예약", body: "처음 오시거나 새로 예약하실 때는 이름과 연락처, 원하는 날짜와 시간을 알려 주시면 가능한 시간을 바로 안내해 드립니다." },
    { id: "human", title: "상담원 연결", body: "보험 청구나 복잡한 문의는 상담원에게 연결해 드립니다. 대기가 길면 콜백 예약을 남길 수 있습니다." }
  ],
  en: [
    { id: "hours", title: "Opening hours", body: "We are open weekdays from 9 am to 6 pm and Saturdays from 9 am to 1 pm. Closed on Sundays and public holidays; lunch break is 1 to 2 pm." },
    { id: "reschedule", title: "Rescheduling", body: "You can move an appointment by phone until 6 pm the day before. Same-day changes can only go to an open slot." },
    { id: "cancel", title: "Cancellation", body: "Please cancel at least one day ahead. Repeated same-day cancellations may limit future bookings." },
    { id: "parking", title: "Location and parking", body: "We are a five-minute walk from the station, and the basement parking is free for two hours for patients." },
    { id: "price", title: "Costs", body: "The first consultation is free. Cleaning is covered by insurance once a year; other costs are explained after the visit." },
    { id: "book", title: "New appointment", body: "To book a new appointment, tell us your name, phone number and preferred date and time, and we will offer the closest open slot." },
    { id: "human", title: "Talk to a person", body: "Insurance claims and complex questions go to a staff member. If the wait is long you can leave a callback request." }
  ]
};

const INTENTS = [
  { id: "human", tool: "transfer_to_human", re: /상담원|사람|직원|연결|human|person|staff|agent|representative/i },
  { id: "cancel", tool: "cancel_booking", re: /취소|cancel/i },
  { id: "reschedule", tool: "reschedule_booking", re: /변경|바꾸|바꿔|옮기|옮겨|미루|reschedul|move|change|push/i },
  { id: "book", tool: "create_booking", re: /예약|잡아|book|appointment|schedule/i },
  { id: "parking", tool: null, re: /주차|위치|어디|오시는|parking|park|where|location|address/i },
  { id: "price", tool: null, re: /비용|가격|얼마|보험|price|cost|how much|insurance|fee/i },
  { id: "hours", tool: null, re: /시간|몇 시|토요일|일요일|공휴일|진료하|열어|open|hours|saturday|sunday|holiday|close/i }
];

/* assumed stage costs (ms) — shown as assumptions in the UI */
const ASSUME = { asr: 120, llm: 380, tts: 160, filler: 150, budget: 920 };

/* common Korean verb endings and particles, so "예약하고" also reads as "예약" */
const KO_TAIL = /(하고 ?싶어요|하고싶어요|할게요|할래요|하려고요|하려고|해요|하고|하면|인가요|나요|에요|예요|에서|으로|부터|까지|에도|에는|을|를|은|는|이|가|에|도|요)$/;

const EN_STOP = new Set("a an the i me my we you your is are am be to of and or for on in at it this that can could would will do does there how what when please".split(" "));

function tokensFor(text, lang) {
  const clean = text.toLowerCase().replace(/[^\p{L}\p{N}\s:]/gu, " ");
  const words = clean.split(/\s+/).filter(Boolean);
  if (lang === "en") return words.filter((w) => !EN_STOP.has(w)).map((w) => w.replace(/(ing|ed|es|s)$/, "")).filter((w) => w.length > 1);
  const out = [];
  words.forEach((raw) => {
    const w = raw.replace(KO_TAIL, "") || raw;
    if (w.length === 1) out.push(w);
    for (let i = 0; i < w.length - 1; i++) out.push(w.slice(i, i + 2));
  });
  return out;
}

function buildIndex(docs, lang) {
  const rows = docs.map((d) => tokensFor(`${d.title} ${d.title} ${d.body}`, lang));
  const df = new Map();
  rows.forEach((r) => new Set(r).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
  const avg = rows.reduce((s, r) => s + r.length, 0) / rows.length;
  const tf = rows.map((r) => r.reduce((m, t) => m.set(t, (m.get(t) || 0) + 1), new Map()));
  return { docs, rows, df, avg, tf, n: docs.length, lang };
}

function bm25(ix, query, k1 = 1.2, b = 0.75) {
  const q = tokensFor(query, ix.lang);
  return ix.docs.map((d, i) => {
    let s = 0;
    q.forEach((t) => {
      const f = ix.tf[i].get(t);
      if (!f) return;
      const n = ix.df.get(t);
      const idf = Math.log(1 + (ix.n - n + 0.5) / (n + 0.5));
      s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * ix.rows[i].length / ix.avg));
    });
    return { d, s };
  }).sort((a, b2) => b2.s - a.s);
}

const KO_DAY = /(오늘|내일|모레|글피|(?:다음 ?주|이번 ?주)?\s?[월화수목금토일]요일)/;
const KO_TIME = /(오전|오후)?\s?(\d{1,2})\s?시(?:\s?(\d{1,2})\s?분|\s?(반))?/;
const EN_DAY = /\b(today|tomorrow|(?:next |this )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday))\b/i;
const EN_TIME = /\b(\d{1,2})(?::(\d{2}))?\s?(am|pm)\b/i;

function extractWhen(text, lang) {
  const pad = (n) => String(n).padStart(2, "0");
  let day = "", time = "";
  if (lang === "en") {
    day = (text.match(EN_DAY)?.[1] || "").toLowerCase().replace(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|today|tomorrow)\b/, (d) => d[0].toUpperCase() + d.slice(1));
    const m = text.match(EN_TIME);
    if (m) { let h = +m[1] % 12; if (/pm/i.test(m[3])) h += 12; time = `${pad(h)}:${pad(+(m[2] || 0))}`; }
  } else {
    day = text.match(KO_DAY)?.[1] || "";
    const m = text.match(KO_TIME);
    if (m) {
      let h = +m[2];
      if (m[1] === "오후" && h < 12) h += 12;
      if (!m[1] && h >= 1 && h <= 7) h += 12; // "3시" on a clinic line means 15:00
      time = `${pad(h)}:${m[4] ? "30" : pad(+(m[3] || 0))}`;
    }
  }
  return [day, time].filter(Boolean).join(" ");
}

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

export function createDemo(root, { t, lang, reducedMotion }) {
  if (!root) return;
  const L = lang === "en" ? "en" : "ko";
  const ix = buildIndex(DOCS[L], L);
  const form = root.querySelector("form");
  const input = root.querySelector("#vx-q");
  const eot = root.querySelector("#vx-eot");
  const eotOut = root.querySelector("#vx-eot-out");
  const filler = root.querySelector("#vx-filler");
  const out = root.querySelector("[data-out='trace']");
  const firstV = root.querySelector("[data-out='first']");
  const verdict = root.querySelector("[data-out='verdict']");
  const track = root.querySelector("[data-out='track']");
  const presets = [...root.querySelectorAll("[data-q]")];

  const showEot = () => { eotOut.textContent = `${eot.value} ms`; };
  /* timing and verdict always follow the controls; the grounding/tool part needs a transcript */
  let lastRetMs = 0;
  const retime = () => (input.value.trim() ? run() : timing(lastRetMs));
  eot.addEventListener("input", () => { showEot(); retime(); });
  filler.addEventListener("change", retime);
  presets.forEach((b) => b.addEventListener("click", () => {
    input.value = b.textContent.trim();
    presets.forEach((p) => p.setAttribute("aria-pressed", String(p === b)));
    run();
  }));
  form.addEventListener("submit", (e) => { e.preventDefault(); presets.forEach((p) => p.setAttribute("aria-pressed", "false")); run(); });
  showEot();

  function timeline(eotMs, retMs, useFiller) {
    const segs = [
      { k: "eot", ms: eotMs, label: t("demo.seg.eot") },
      { k: "asr", ms: ASSUME.asr, label: t("demo.seg.asr") },
      { k: "ret", ms: retMs, label: t("demo.seg.ret") },
      { k: "llm", ms: ASSUME.llm, label: t("demo.seg.llm") },
      { k: "tts", ms: ASSUME.tts, label: t("demo.seg.tts") }
    ];
    const full = segs.reduce((s, x) => s + x.ms, 0);
    const first = useFiller ? eotMs + ASSUME.filler : full;
    const scale = Math.max(1500, full + 100);
    track.replaceChildren();
    let at = 0;
    segs.forEach((s, i) => {
      const bar = el("span", `vx-seg vx-seg--${s.k}`);
      bar.style.left = `${(at / scale) * 100}%`;
      bar.style.width = `${Math.max(0.6, (s.ms / scale) * 100)}%`;
      bar.style.setProperty("--d", `${i * 90}ms`);
      bar.title = `${s.label} · ${Math.round(s.ms)} ms`;
      track.append(bar);
      at += s.ms;
    });
    const mark = (cls, ms, text) => {
      const m = el("span", `vx-mark ${cls}`);
      m.style.left = `${(ms / scale) * 100}%`;
      m.append(el("span", "vx-mark__t", text));
      track.append(m);
    };
    mark("vx-mark--budget", ASSUME.budget, `${t("demo.budget")} ${ASSUME.budget}`);
    if (useFiller) mark("vx-mark--filler", eotMs + ASSUME.filler, t("demo.fillerMark"));
    requestAnimationFrame(() => track.classList.add("is-drawn"));
    return first;
  }

  function timing(retMs) {
    track.classList.remove("is-drawn");
    const eotMs = +eot.value;
    const useFiller = filler.checked;
    const first = timeline(eotMs, retMs, useFiller);
    firstV.textContent = String(Math.round(first));
    const within = first <= ASSUME.budget;
    verdict.textContent = `${within ? t("demo.within") : t("demo.over")}${eotMs < 400 ? " " + t("demo.cutoff") : ""}`;
    verdict.dataset.state = within ? (eotMs < 400 ? "warn" : "ok") : "over";
    /* hand the same timeline to the 3D stage (experience.js) */
    const detail = { eot: eotMs, ret: retMs, filler: useFiller, asr: ASSUME.asr, llm: ASSUME.llm, tts: ASSUME.tts, fillerMs: ASSUME.filler, budget: ASSUME.budget, first };
    window.__vxTurn = detail;
    window.dispatchEvent(new CustomEvent("vx:turn", { detail }));
    return useFiller;
  }

  function run() {
    const text = input.value.trim().slice(0, 120);
    if (!text) { input.focus(); return; }

    /* real: BM25 over the FAQ, timed in this browser */
    const REPS = 200;
    const t0 = performance.now();
    let ranked;
    for (let i = 0; i < REPS; i++) ranked = bm25(ix, text);
    const perQueryMs = (performance.now() - t0) / REPS;
    const intent = INTENTS.find((x) => x.re.test(text)) || null;
    const top = ranked[0]?.s > 0 ? ranked[0] : null;
    const when = extractWhen(text, L);

    lastRetMs = perQueryMs;
    const useFiller = timing(perQueryMs);

    /* trace */
    out.replaceChildren();
    const step = (k, title) => { const li = el("li", `vx-tr vx-tr--${k}`); li.append(el("p", "vx-tr__k", title)); out.append(li); return li; };

    const s1 = step("asr", t("demo.tr.caller"));
    const words = el("p", "vx-words");
    text.split(/\s+/).forEach((w, i) => { const s = el("span", "vx-word", w); s.style.setProperty("--d", `${i * 70}ms`); words.append(s, " "); });
    s1.append(words);

    if (useFiller) {
      const sf = step("filler", t("demo.tr.filler"));
      sf.append(el("p", "vx-tr__say", t("demo.fillerLine")));
    }

    const s2 = step("ret", t("demo.tr.ground"));
    const list = el("ol", "vx-hits");
    const max = Math.max(1e-9, ranked[0].s);
    ranked.slice(0, 3).forEach((r) => {
      const li = el("li", "vx-hit");
      li.append(el("span", "vx-hit__name", r.d.title));
      const bar = el("span", "vx-hit__bar");
      bar.style.setProperty("--w", (r.s / max).toFixed(3));
      li.append(bar, el("span", "vx-hit__s", r.s.toFixed(2)));
      list.append(li);
    });
    s2.append(list, el("p", "vx-tr__meta", t("demo.timed").replace("{us}", (perQueryMs * 1000).toFixed(1))));

    const s3 = step("act", t("demo.tr.action"));
    const call = intent?.tool
      ? { tool: intent.tool, ...(intent.tool === "transfer_to_human" ? { reason: top?.d.id || "unspecified" } : { when: when || null }) }
      : { tool: "answer_only", grounded_on: top ? top.d.id : null };
    s3.append(el("code", "vx-call", JSON.stringify(call)));
    s3.append(el("p", "vx-tr__meta", intent ? t("demo.intent").replace("{i}", intent.id) : t("demo.noIntent")));

    const s4 = step("reply", t("demo.tr.reply"));
    const lead = t(`demo.lead.${intent ? intent.id : "none"}`).replace("{when}", when ? t("demo.when").replace("{w}", when) : "");
    const body = top ? top.d.body : t("demo.noGround");
    s4.append(el("p", "vx-tr__say", `${lead} ${body}`));
  }

  if (reducedMotion) root.classList.add("is-still");
  /* start with a filled example so the panel is never empty */
  presets[0]?.click();
}
