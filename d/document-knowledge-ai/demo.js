/* Document → blocks → concepts → cited answer.
   A small, real in-browser parser and retriever written for this page. Nothing is sent anywhere.
   Answers are extractive: they quote the source block and cite it, or they refuse. */

const SAMPLES = {
  ko: [
    {
      key: "rule", label: "보존 규정",
      text: `# 문서 보존 규정 (예시)
제1조(목적) 이 규정은 기관이 만든 문서를 얼마나 오래 보존하는지 정한다.
제2조(보존 기간) 회계 문서는 10년, 인사 문서는 준영구로 보존한다.
제3조(전자 문서) 스캔한 문서는 원본과 같은 효력을 가진다. 다만 판독이 어려우면 다시 스캔한다.
## 보존 기간 표
| 문서 종류 | 보존 기간 |
| 회계 | 10년 |
| 인사 | 준영구 |
| 일반 | 3년 |`,
      qs: ["회계 문서는 몇 년 보존해?", "스캔한 문서도 효력이 있어?", "제9조는 뭐라고 해?"]
    },
    {
      key: "note", label: "한국사 노트",
      text: `# 조선 전기 제도 정리 (예시 노트)
## 통치 체제
의정부는 국정을 총괄했고, 6조는 실무를 나누어 맡았다.
## 자주 헷갈리는 짝
- 사헌부: 관리의 비리를 감찰했다.
- 사간원: 왕의 잘못을 간쟁했다.
- 홍문관: 경연과 자문을 맡았다.
## 오답 노트
사간원을 감찰 기관으로 고르는 오답이 많다. 감찰은 사헌부다.`,
      qs: ["감찰을 맡은 기관은?", "사간원은 무엇을 했어?", "의정부의 역할은?"]
    },
    {
      key: "manual", label: "스캐너 설명서",
      text: `# 휴대용 스캐너 사용 설명서 (예시)
## 충전
처음 쓰기 전에 3시간 충전한다. 표시등이 초록색이면 충전이 끝난 것이다.
## 스캔
문서를 평평하게 놓고 버튼을 한 번 누른다. 두 번 누르면 양면 스캔이다.
## 문제 해결
| 증상 | 조치 |
| 글자가 흐림 | 렌즈를 닦고 다시 스캔 |
| 전원이 안 켜짐 | 30분 이상 충전 |`,
      qs: ["양면 스캔은 어떻게 해?", "글자가 흐리면?", "배터리 교체 방법은?"]
    }
  ],
  en: [
    {
      key: "rule", label: "Retention policy",
      text: `# Records Retention Policy (sample)
Article 1 (Purpose) This policy sets how long the agency keeps the records it creates.
Article 2 (Retention) Accounting records are kept for 10 years and personnel records permanently.
Article 3 (Electronic records) A scanned record has the same force as the original. If it is hard to read, scan it again.
## Retention table
| Record type | Retention |
| Accounting | 10 years |
| Personnel | Permanent |
| General | 3 years |`,
      qs: ["How long are accounting records kept?", "Is a scanned record valid?", "What does Article 9 say?"]
    },
    {
      key: "note", label: "History notes",
      text: `# Early Joseon institutions (sample notes)
## Government
The State Council oversaw national affairs, and the Six Ministries divided the practical work.
## Pairs that get confused
- Office of the Inspector General: audited officials for corruption.
- Office of the Censor-General: remonstrated with the king.
- Office of Special Advisors: ran royal lectures and advised.
## Wrong-answer notes
Many learners pick the Censor-General as the audit office. Auditing belonged to the Inspector General.`,
      qs: ["Which office audited officials?", "What did the Censor-General do?", "What did the State Council do?"]
    },
    {
      key: "manual", label: "Scanner manual",
      text: `# Handheld Scanner Manual (sample)
## Charging
Charge for 3 hours before first use. A green light means charging is complete.
## Scanning
Lay the page flat and press the button once. Press twice for a duplex scan.
## Troubleshooting
| Symptom | Fix |
| Blurry text | Clean the lens and scan again |
| Will not power on | Charge for at least 30 minutes |`,
      qs: ["How do I make a duplex scan?", "What if the text is blurry?", "How do I replace the battery?"]
    }
  ]
};

/* ---------- tokenizer ---------- */
const KO_SUFFIX = ["으로는", "았다", "었다", "았고", "었고", "에서는", "이라고", "했어요", "하는가", "했다", "한다", "된다", "이다", "였다", "했고", "했어", "하는", "하고", "하면", "이면", "에서", "으로", "에게", "까지", "부터", "라고", "은", "는", "이", "가", "을", "를", "의", "에", "로", "와", "과", "도", "만", "면", "해", "야", "요", "다"]
  .sort((a, b) => b.length - a.length);
const KO_STOP = new Set(["이", "그", "저", "것", "수", "등", "및", "몇", "무엇", "뭐", "어떻게", "어떤", "누가", "언제", "왜", "다만", "처음", "한", "번", "있어", "없어", "예시", "자주", "많다", "맡았", "맡은"]);
const EN_STOP = new Set("the a an of to and or is are was were be been for in on at by with it its this that what which who how when why does do did if then than as from into kept have has i my me you your about there long many much say get sample notes".split(" "));

function stemKo(w) {
  for (const s of KO_SUFFIX) if (w.length > s.length + 1 && w.endsWith(s)) return w.slice(0, -s.length);
  return w;
}
function stemEn(w) {
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  if (w.length > 4 && w.endsWith("e")) w = w.slice(0, -1);
  if (w.length > 3 && w[w.length - 1] === w[w.length - 2]) w = w.slice(0, -1);
  return w;
}
export function terms(text, lang, surface) {
  const raw = text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  const out = [];
  for (const w of raw) {
    const hangul = /[가-힣]/.test(w);
    const s = hangul ? stemKo(w) : stemEn(w);
    if (hangul ? (s.length < 2 || KO_STOP.has(s)) : (s.length < 3 || EN_STOP.has(s) || EN_STOP.has(w))) continue;
    if (/^\d+$/.test(s)) continue;
    if (surface && !surface.has(s)) surface.set(s, w);
    out.push(s);
  }
  return out;
}
const match = (q, b) => q === b || (Math.min(q.length, b.length) >= 2 && (b.startsWith(q) || q.startsWith(b)));

/* ---------- parser ---------- */
const ARTICLE = /^(?:제\s*(\d+)\s*조|article\s+(\d+))/i;
export function parse(src, lang) {
  const lines = src.replace(/\r/g, "").split("\n");
  const blocks = [];
  const surface = new Map();
  let section = "";
  let table = null;
  let list = null;
  const push = (b) => { b.id = `b${blocks.length + 1}`; b.section = section; blocks.push(b); return b; };
  const close = () => { table = null; list = null; };

  for (const line0 of lines) {
    const line = line0.trim();
    if (!line) { close(); continue; }
    if (line.startsWith("|")) {
      const cells = line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
      if (!table) { list = null; table = push({ type: "table", rows: [] }); }
      table.rows.push(cells);
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      if (!list) { table = null; list = push({ type: "list", items: [] }); }
      list.items.push(line.replace(/^[-*]\s+/, ""));
      continue;
    }
    close();
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) { section = h[2]; push({ type: "heading", level: h[1].length, text: h[2] }); continue; }
    const a = line.match(ARTICLE);
    if (a) { push({ type: "article", num: Number(a[1] || a[2]), text: line }); continue; }
    push({ type: "para", text: line });
  }

  for (const b of blocks) {
    b.units = b.type === "table" ? b.rows.map((r) => r.join(" · "))
      : b.type === "list" ? b.items.slice()
      : [b.text];
    b.terms = new Set(terms(b.units.join(" ") + " " + (b.section || ""), lang, surface));
  }

  // concepts: terms that appear in two or more blocks
  const df = new Map();
  for (const b of blocks) for (const t of b.terms) df.set(t, (df.get(t) || 0) + 1);
  const concepts = [...df].filter(([, n]) => n >= 2).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).slice(0, 8)
    .map(([term]) => ({ term, label: (lang === "en" ? surface.get(term) : term) || term, blocks: blocks.filter((b) => b.terms.has(term)).map((b) => b.id) }));
  const edges = concepts.reduce((n, c) => n + c.blocks.length, 0);
  return { blocks, concepts, edges, df, n: blocks.length };
}

/* ---------- retrieval with a citation gate ---------- */
export function ask(doc, question, lang) {
  const q = question.trim();
  if (!q) return { kind: "empty" };
  const art = q.match(/제\s*(\d+)\s*조|article\s+(\d+)/i);
  if (art) {
    const num = Number(art[1] || art[2]);
    const hit = doc.blocks.find((b) => b.type === "article" && b.num === num);
    if (!hit) return { kind: "gate", num };
    return { kind: "answer", hits: [{ block: hit, unit: hit.text, matched: [] }] };
  }
  const qt = [...new Set(terms(q, lang))];
  if (!qt.length) return { kind: "none" };
  const N = doc.n;
  const scored = [];
  for (const b of doc.blocks) {
    if (b.type === "heading") continue;
    for (const unit of b.units) {
      const ut = terms(unit + " " + (b.section || ""), lang);
      const matched = qt.filter((x) => ut.some((u) => match(x, u)));
      if (!matched.length) continue;
      const score = matched.reduce((s, x) => s + Math.log(1 + N / (doc.df.get(x) || 1)), 0);
      scored.push({ block: b, unit, matched, score });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  const best = scored[0];
  // gate: the best unit must carry at least one rare term, else refuse rather than guess
  if (!best || best.score < Math.log(1 + N / Math.max(2, N * 0.5)) + 0.35) return { kind: "none" };
  const hits = [best];
  const second = scored.find((s) => s.block !== best.block && s.score >= best.score * 0.8);
  if (second) hits.push(second);
  return { kind: "answer", hits };
}

/* ---------- UI ---------- */
const SVGNS = "http://www.w3.org/2000/svg";
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const sv = (tag, attrs) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };

function highlight(text, words, lang) {
  const frag = document.createDocumentFragment();
  if (!words.length) { frag.append(text); return frag; }
  const parts = text.split(/(\s+)/);
  for (const p of parts) {
    const t = terms(p, lang)[0];
    if (t && words.some((w) => match(w, t))) frag.append(el("mark", "dk-hl", p));
    else frag.append(p);
  }
  return frag;
}

export function createDemo(root, { t, lang, onChange }) {
  if (!root) return;
  const $ = (k) => root.querySelector(`[data-dk="${k}"]`);
  const src = $("src"), blocksEl = $("blocks"), graph = $("graph"), stats = $("stats");
  const form = $("form"), qIn = $("q"), chips = $("chips"), answer = $("answer"), tabs = $("samples");
  const samples = SAMPLES[lang === "en" ? "en" : "ko"];
  let doc = null;
  let current = samples[0];
  let baseStats = "";
  const QUOTE_MAX = 600;
  const clip = (x) => (x.length > QUOTE_MAX ? x.slice(0, QUOTE_MAX) + "…" : x);

  const typeLabel = (b) => t(`demo.type.${b.type}`);

  function drawGraph(active = new Set(), activeTerms = new Set()) {
    while (graph.lastChild && graph.lastChild.nodeName !== "title") graph.removeChild(graph.lastChild);
    if (!doc) return;
    const W = 320, H = 220, cx = W / 2, cy = H / 2;
    const bs = doc.blocks;
    const bp = new Map(bs.map((b, i) => {
      const a = -Math.PI / 2 + (i / bs.length) * Math.PI * 2;
      return [b.id, [cx + Math.cos(a) * 142, cy + Math.sin(a) * 92]];
    }));
    const cs = doc.concepts;
    const cp = cs.map((c, i) => {
      const a = -Math.PI / 2 + (i / Math.max(1, cs.length)) * Math.PI * 2 + 0.3;
      return [cx + Math.cos(a) * 62, cy + Math.sin(a) * 40];
    });
    const g = sv("g", {});
    // cap drawn edges so long input stays legible: active links first, then a fair share per concept
    const EDGE_CAP = 60;
    const total = cs.reduce((n, c) => n + c.blocks.length, 0);
    const share = Math.max(1, Math.floor(EDGE_CAP / Math.max(1, cs.length)));
    let drawn = 0;
    const linked = new Set();
    cs.forEach((c, i) => {
      const ids = total <= EDGE_CAP ? c.blocks
        : (() => {
          const hot = c.blocks.filter((id) => active.has(id) && activeTerms.has(c.term));
          const rest = c.blocks.filter((id) => !hot.includes(id));
          const room = Math.max(0, share - hot.length), step = rest.length / Math.max(1, room);
          // spread the sample across the document instead of taking the first few blocks
          return [...hot, ...Array.from({ length: Math.min(room, rest.length) }, (_, n) => rest[Math.floor(n * step + ((i * 7) % Math.max(1, Math.floor(step))))])];
        })();
      ids.forEach((id) => {
        const [x1, y1] = cp[i], [x2, y2] = bp.get(id);
        const on = active.has(id) && activeTerms.has(c.term);
        g.append(sv("line", { x1, y1, x2, y2, class: on ? "dk-g-edge is-on" : "dk-g-edge" }));
        linked.add(id);
        drawn++;
      });
    });
    const dense = bs.length > 60;
    const r = dense ? 3 : 5;
    bs.forEach((b) => {
      if (dense && !linked.has(b.id) && !active.has(b.id)) return;
      const [x, y] = bp.get(b.id);
      g.append(sv("rect", { x: x - r, y: y - r, width: r * 2, height: r * 2, rx: dense ? 1 : 2, class: `dk-g-block dk-g-${b.type}${active.has(b.id) ? " is-on" : ""}` }));
    });
    cs.forEach((c, i) => {
      const [x, y] = cp[i];
      const on = activeTerms.has(c.term);
      g.append(sv("circle", { cx: x, cy: y, r: on ? 6 : 4.5, class: on ? "dk-g-node is-on" : "dk-g-node" }));
      const label = sv("text", { x, y: y - 9, "text-anchor": "middle", class: "dk-g-label" });
      label.textContent = c.label;
      g.append(label);
    });
    graph.append(g);
    if (stats && baseStats) stats.textContent = total > drawn ? `${baseStats} · ${t("demo.more").replace("{n}", total - drawn)}` : baseStats;
  }

  function render() {
    blocksEl.replaceChildren();
    for (const b of doc.blocks) {
      const li = el("li", `dk-block dk-block--${b.type}`);
      li.dataset.id = b.id;
      const head = el("p", "dk-block__h");
      head.append(el("span", "dk-block__id", b.id), el("span", "dk-block__type", typeLabel(b)));
      if (b.section && b.type !== "heading") head.append(el("span", "dk-block__sec", b.section));
      li.append(head);
      if (b.type === "table") {
        const tb = el("table", "dk-block__table");
        b.rows.forEach((r, i) => {
          const tr = el("tr");
          r.forEach((c) => tr.append(el(i === 0 ? "th" : "td", null, c)));
          tb.append(tr);
        });
        li.append(tb);
      } else if (b.type === "list") {
        const ul = el("ul", "dk-block__list");
        b.items.forEach((x) => ul.append(el("li", null, x)));
        li.append(ul);
      } else {
        li.append(el("p", "dk-block__text", clip(b.text)));
      }
      blocksEl.append(li);
    }
    baseStats = t("demo.stats").replace("{b}", doc.n).replace("{c}", doc.concepts.length).replace("{e}", doc.edges);
    stats.textContent = baseStats;
    drawGraph();
  }

  function runParse() {
    doc = parse(src.value, lang);
    render();
    answer.replaceChildren(el("p", "dk-answer__idle", t("demo.idle")));
    onChange?.({ type: "parse", blocks: doc.n });
  }

  function runAsk(question) {
    if (!doc) runParse();
    const res = ask(doc, question, lang);
    answer.replaceChildren();
    blocksEl.querySelectorAll(".is-cited").forEach((n) => n.classList.remove("is-cited"));
    if (res.kind === "empty") { answer.append(el("p", "dk-answer__idle", t("demo.idle"))); drawGraph(); return; }
    if (res.kind === "gate" || res.kind === "none") {
      const box = el("div", "dk-refuse");
      box.append(el("p", "dk-refuse__k", res.kind === "gate" ? t("demo.gateK") : t("demo.noneK")));
      box.append(el("p", "dk-refuse__d", res.kind === "gate" ? t("demo.gate").replace("{n}", res.num) : t("demo.none")));
      answer.append(box);
      drawGraph();
      onChange?.({ type: "refuse" });
      return;
    }
    const words = [...new Set(res.hits.flatMap((h) => h.matched))];
    for (const h of res.hits) {
      const q = el("blockquote", "dk-quote");
      q.append(highlight(clip(h.unit), h.matched, lang));
      const cite = el("p", "dk-cite");
      cite.append(el("span", "dk-cite__id", `[${h.block.id}]`), document.createTextNode(` ${typeLabel(h.block)}${h.block.section ? " · " + h.block.section : ""}`));
      answer.append(q, cite);
      blocksEl.querySelector(`[data-id="${h.block.id}"]`)?.classList.add("is-cited");
    }
    answer.append(el("p", "dk-answer__foot", t("demo.foot")));
    const ids = new Set(res.hits.map((h) => h.block.id));
    const hitTerms = new Set(doc.concepts.filter((c) => words.some((w) => match(w, c.term))).map((c) => c.term));
    drawGraph(ids, hitTerms);
    onChange?.({ type: "answer" });
  }

  function load(s) {
    current = s;
    src.value = s.text;
    tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.key === s.key)));
    chips.replaceChildren(...s.qs.map((q) => {
      const b = el("button", "dk-chip", q);
      b.type = "button";
      b.addEventListener("click", () => { qIn.value = q; runAsk(q); });
      return b;
    }));
    qIn.value = "";
    runParse();
  }

  tabs.replaceChildren(...samples.map((s) => {
    const b = el("button", "dk-tab", s.label);
    b.type = "button";
    b.dataset.key = s.key;
    b.addEventListener("click", () => load(s));
    return b;
  }));
  $("parse").addEventListener("click", runParse);
  form.addEventListener("submit", (e) => { e.preventDefault(); runAsk(qIn.value); });
  qIn.placeholder = t("demo.qPh");
  load(current);
}
