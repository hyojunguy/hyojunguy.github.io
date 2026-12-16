/* HYOJUNGUY RESEARCH LAB — 공용 런타임.
   허브(/research/), 논문 페이지(/research/<slug>/), 특허(/research/patents/) 가 같이 쓴다.

   division-kit.js 를 import 하지 않는다: 그 파일은 디비전 등록부(divisions.js)를 끌고 온다.
   언어 규약은 같다: ?lang= > localStorage("hh-lang") > ko,
   문구 치환 속성도 같다: data-i18n / data-i18n-html / data-i18n-attr="attr:key|attr:key".

   공개 API
     initHub({ strings })                          /research/
     initPaper({ slug, strings, figure, paper })   /research/<slug>/
     initPatents({ strings })                      /research/patents/
   데이터 스키마는 research/README.md 가 정본이다. */

export const DATA = {
  papers: "/research/papers.json",
  patents: "/research/patents.json"
};

export const TOPICS = ["efficiency", "retrieval", "reasoning", "agents", "evaluation"];
export const PUB_STATUS = ["published", "under_review", "submitted", "preprint", "in_preparation"];
export const PATENT_STATUS = ["granted", "published", "pending", "unpublished"];

const KATEX = "https://cdn.jsdelivr.net/npm/katex@0.16.22/dist";
const SLUG_RE = /^(_template|[a-z0-9][a-z0-9-]{1,80})$/; // _template 은 템플릿 검증 전용
const DATE_RE = /^\d{4}(-\d{2}(-\d{2})?)?$/;
const ARXIV_RE = /^\d{4}\.\d{4,5}$/;
const DOI_RE = /^10\.\d{4,9}\/\S+$/;
const HTTPS_RE = /^https:\/\/[^\s"'<>]+$/;

/* ---------------- 언어 ---------------- */
const SUPPORTED = ["ko", "en"];
const STORE_KEY = "hh-lang";

export function resolveLang() {
  const q = new URLSearchParams(location.search).get("lang");
  if (SUPPORTED.includes(q)) {
    try { localStorage.setItem(STORE_KEY, q); } catch (_) {}
    return q;
  }
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (SUPPORTED.includes(saved)) return saved;
  } catch (_) {}
  return "ko";
}

function langHref(lang) {
  const u = new URL(location.href);
  u.searchParams.set("lang", lang);
  return u.pathname + u.search + u.hash;
}
const withLang = (url, lang) => (lang === "en" ? `${url}${url.includes("?") ? "&" : "?"}lang=en` : url);

/* 랩이 소유하는 껍데기 문구. 페이지 문구가 같은 키를 주면 페이지가 이긴다. */
const LAB_UI = {
  ko: {
    "lab.skip": "본문으로 건너뛰기",
    "lab.navAria": "연구소 탐색",
    "lab.back": "Universe",
    "lab.backAria": "포트폴리오 첫 화면으로",
    "lab.name": "HYOJUNGUY RESEARCH LAB",
    "lab.papers": "논문",
    "lab.patents": "특허",
    "lab.langAria": "언어 선택",
    "lab.footNote": "한효정 · AI Systems Architect · Researcher",
    "lab.footNav": "사이트",
    "lab.footHome": "Universe",
    "lab.footLab": "Research Lab",
    "lab.footTech": "기술 카탈로그",
    "topic.efficiency": "모델 효율",
    "topic.retrieval": "검색",
    "topic.reasoning": "추론",
    "topic.agents": "에이전트 지능",
    "topic.evaluation": "평가",
    "link.page": "논문 페이지",
    "link.arxiv": "arXiv",
    "link.doi": "DOI",
    "link.pdf": "PDF",
    "link.code": "코드",
    "link.model": "모델",
    "link.venue": "게재지",
    "paper.authors": "저자",
    "paper.arxiv": "arXiv",
    "paper.doi": "DOI",
    "paper.first": "최초 공개",
    "paper.latest": "최신 버전",
    "paper.venue": "게재지",
    "paper.status": "상태",
    "paper.none": "없음",
    "paper.notYet": "아직 공개되지 않음",
    "cite.copy": "BibTeX 복사",
    "cite.copied": "복사했습니다",
    "cite.failed": "복사하지 못했습니다. 위 텍스트를 직접 선택해 복사하세요",
    "cite.notCitable": "아직 공개 식별자(arXiv · DOI)가 없습니다. 아래 항목은 원고 단계의 참고 표기입니다.",
    "math.raw": "수식 렌더러를 불러오지 못해 TeX 원문을 보여줍니다.",
    "figure.illustrative": "예시 그림입니다. 결과 수치가 아니라 방법의 동작을 보여주는 시뮬레이션입니다.",
    "figure.fallback": "정적 그림을 표시합니다.",
    "artifacts.empty": "공개된 코드나 모델이 아직 없습니다.",
    "cite.jump": "인용하기",
    "patent.na": "—",
    "patent.unpubNote": "미공개 출원 · 제목만 표시",
    "patent.colJur": "관할",
    "patent.colNo": "번호",
    "patent.colDate": "일자",
    "patent.filed": "출원",
    "patent.published": "공개",
    "patent.granted": "등록"
  },
  en: {
    "lab.skip": "Skip to content",
    "lab.navAria": "Research lab navigation",
    "lab.back": "Universe",
    "lab.backAria": "Back to the portfolio home",
    "lab.name": "HYOJUNGUY RESEARCH LAB",
    "lab.papers": "Papers",
    "lab.patents": "Patents",
    "lab.langAria": "Language",
    "lab.footNote": "Hyojung Han · AI Systems Architect · Researcher",
    "lab.footNav": "Site",
    "lab.footHome": "Universe",
    "lab.footLab": "Research Lab",
    "lab.footTech": "Tech catalog",
    "topic.efficiency": "Model Efficiency",
    "topic.retrieval": "Retrieval",
    "topic.reasoning": "Reasoning",
    "topic.agents": "Agent Intelligence",
    "topic.evaluation": "Evaluation",
    "link.page": "Paper page",
    "link.arxiv": "arXiv",
    "link.doi": "DOI",
    "link.pdf": "PDF",
    "link.code": "Code",
    "link.model": "Model",
    "link.venue": "Venue",
    "paper.authors": "Authors",
    "paper.arxiv": "arXiv",
    "paper.doi": "DOI",
    "paper.first": "First public",
    "paper.latest": "Latest version",
    "paper.venue": "Venue",
    "paper.status": "Status",
    "paper.none": "None",
    "paper.notYet": "Not yet public",
    "cite.copy": "Copy BibTeX",
    "cite.copied": "Copied",
    "cite.failed": "Could not copy. Select the text above and copy it by hand",
    "cite.notCitable": "No public identifier (arXiv or DOI) yet. The entry below is a manuscript-stage reference.",
    "math.raw": "The math renderer did not load, so the raw TeX is shown.",
    "figure.illustrative": "Illustrative figure. It simulates how the method behaves and shows no experimental result.",
    "figure.fallback": "Showing the static figure.",
    "artifacts.empty": "No code or model has been released yet.",
    "cite.jump": "Cite",
    "patent.na": "—",
    "patent.unpubNote": "Unpublished application · title only",
    "patent.colJur": "Jurisdiction",
    "patent.colNo": "Number",
    "patent.colDate": "Date",
    "patent.filed": "filed",
    "patent.published": "published",
    "patent.granted": "granted"
  }
};

/* 상태 라벨은 두 언어 모두 영어로 통일한다 (디비전 배지와 같은 규칙) */
const PUB_LABEL = {
  published: "Published",
  under_review: "Under review",
  submitted: "Submitted",
  preprint: "Preprint",
  in_preparation: "In preparation"
};
const PATENT_LABEL = { granted: "Granted", published: "Published", pending: "Pending", unpublished: "Unpublished" };

function makeLookup(lang, strings = {}) {
  return (key) => strings[lang]?.[key] ?? LAB_UI[lang]?.[key] ?? strings.ko?.[key] ?? LAB_UI.ko[key];
}

function applyStrings(lookup, lang, root = document) {
  document.documentElement.lang = lang;
  root.querySelectorAll("[data-i18n]").forEach((n) => {
    const v = lookup(n.dataset.i18n);
    if (v != null) n.textContent = v;
    else if (lang !== "ko") console.warn(`[research] missing ${lang} string: ${n.dataset.i18n}`);
  });
  root.querySelectorAll("[data-i18n-html]").forEach((n) => {
    const v = lookup(n.dataset.i18nHtml);
    if (v != null) n.innerHTML = v; // 페이지 작성자가 쓴 문구만 들어온다 (데이터 아님)
  });
  root.querySelectorAll("[data-i18n-attr]").forEach((n) => {
    n.dataset.i18nAttr.split("|").forEach((pair) => {
      const [attr, key] = pair.split(":");
      const v = attr && key ? lookup(key) : null;
      if (v != null) n.setAttribute(attr, v);
    });
  });
  if (lang === "en") {
    const title = lookup("meta.title");
    const desc = lookup("meta.desc");
    if (title) {
      document.title = title;
      document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    }
    if (desc) {
      document.querySelector('meta[name="description"]')?.setAttribute("content", desc);
      document.querySelector('meta[property="og:description"]')?.setAttribute("content", desc);
    }
  }
}

/* ---------------- DOM 도우미 (데이터는 전부 textContent 로만 넣는다) ---------------- */
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k === "dataset") Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

export const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const isNarrow = () => matchMedia("(max-width: 820px), (pointer: coarse)").matches;

export function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch (_) {
    return false;
  }
}

/* CSS 토큰(oklch 포함)을 #rrggbb 로. three.js / canvas 가 읽을 수 있게. */
let _cv;
export function cssColor(varName, el = document.body) {
  const raw = getComputedStyle(el).getPropertyValue(varName).trim() || varName;
  _cv ||= Object.assign(document.createElement("canvas"), { width: 1, height: 1 });
  const cx = _cv.getContext("2d", { willReadFrequently: true });
  cx.clearRect(0, 0, 1, 1);
  cx.fillStyle = "#000";
  cx.fillStyle = raw;
  cx.fillRect(0, 0, 1, 1);
  const [r, g, b] = cx.getImageData(0, 0, 1, 1).data;
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}

function reveal(root = document) {
  const els = [...root.querySelectorAll("[data-reveal]:not(.is-in)")];
  if (!els.length) return;
  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    els.forEach((e) => e.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
  els.forEach((e) => io.observe(e));
}

/* ---------------- 데이터 검증 ----------------
   공개 스키마 밖의 키(소속, 로컬 경로 등)는 버린다. 잘못된 항목은 경고 후 제외한다. */
const safeUrl = (u) => (typeof u === "string" && HTTPS_RE.test(u) ? u : null);
const str = (v, max = 400) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
const links = (arr) =>
  (Array.isArray(arr) ? arr : [])
    .map((l) => ({ label: str(l?.label, 80), url: safeUrl(l?.url) }))
    .filter((l) => l.label && l.url);

export function normalizePaper(p) {
  const why = [];
  if (!p || typeof p !== "object") return { paper: null, why: ["not an object"] };
  if (!SLUG_RE.test(p.slug || "")) why.push("slug");
  if (!str(p.title, 300)) why.push("title");
  if (!Array.isArray(p.authors) || !p.authors.length || !p.authors.every((a) => str(a, 120))) why.push("authors");
  if (!PUB_STATUS.includes(p.status)) why.push("status");
  if (!Array.isArray(p.topics) || !p.topics.length || !p.topics.every((t) => TOPICS.includes(t))) why.push("topics");
  if (p.arxiv_id != null && !ARXIV_RE.test(p.arxiv_id)) why.push("arxiv_id");
  if (p.doi != null && !DOI_RE.test(p.doi)) why.push("doi");
  if (p.first_public != null && !DATE_RE.test(p.first_public)) why.push("first_public");
  if (!str(p.summary?.ko) || !str(p.summary?.en)) why.push("summary");
  if (why.length) return { paper: null, why };
  return {
    paper: {
      slug: p.slug,
      title: str(p.title, 300),
      title_ko: str(p.title_ko, 300),
      authors: p.authors.map((a) => a.trim()),
      arxiv_id: p.arxiv_id || null,
      doi: p.doi || null,
      first_public: p.first_public || null,
      latest_version: str(p.latest_version, 12),
      status: p.status,
      venue: str(p.venue, 200),
      url: safeUrl(p.url),
      pdf: safeUrl(p.pdf),
      topics: [...new Set(p.topics)],
      summary: { ko: str(p.summary.ko), en: str(p.summary.en) },
      code: links(p.code),
      models: links(p.models),
      page: p.page === true,
      bibtex: str(p.bibtex, 4000)
    },
    why
  };
}

export function normalizePatent(p) {
  const title = typeof p?.title === "object" ? { ko: str(p.title.ko, 300), en: str(p.title.en, 300) } : { ko: str(p?.title, 300), en: str(p?.title, 300) };
  if (!title.ko && !title.en) return null;
  if (!PATENT_STATUS.includes(p.status)) return null;
  const unpublished = p.status === "unpublished";
  return {
    title,
    status: p.status,
    // 미공개 출원은 제목 수준만: 관할·번호·날짜·링크를 아예 싣지 않는다
    jurisdiction: unpublished ? null : str(p.jurisdiction, 16),
    number: unpublished ? null : str(p.number, 40),
    date: unpublished || !DATE_RE.test(p.date || "") ? null : p.date,
    date_kind: unpublished ? null : (["filed", "published", "granted"].includes(p.date_kind) ? p.date_kind : null),
    url: unpublished ? null : safeUrl(p.url),
    topics: Array.isArray(p.topics) ? p.topics.filter((t) => TOPICS.includes(t)) : []
  };
}

async function loadJson(url) {
  const r = await fetch(url, { cache: "no-cache" });
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return r.json();
}

export async function loadPapers() {
  const raw = await loadJson(DATA.papers);
  const list = [];
  for (const p of raw.papers || []) {
    const { paper, why } = normalizePaper(p);
    if (paper) list.push(paper);
    else console.warn(`[research] dropped paper "${p?.slug}": ${why.join(", ")}`);
  }
  // 최신 공개일 우선, 날짜가 없는 원고는 뒤로
  list.sort((a, b) => String(b.first_public || "").localeCompare(String(a.first_public || "")));
  return { updated: str(raw.updated, 10), papers: list };
}

export async function loadPatents() {
  const raw = await loadJson(DATA.patents);
  const list = (raw.patents || []).map(normalizePatent).filter(Boolean);
  return { updated: str(raw.updated, 10), patents: list };
}

/* ---------------- 공용 껍데기: 헤더 · 푸터 ---------------- */
function renderChrome({ t, lang, active }) {
  const head = document.querySelector(".rl-head");
  if (head) {
    const nav = h("nav", { class: "rl-head__in", "aria-label": t("lab.navAria") },
      h("a", { class: "rl-back", href: withLang("/", lang), "aria-label": t("lab.backAria") },
        h("span", { class: "rl-back__glyph", "aria-hidden": "true", text: "←" }),
        h("span", { class: "rl-back__label", text: t("lab.back") })),
      h("a", { class: "rl-mark", href: withLang("/research/", lang), "aria-current": active === "hub" ? "page" : null },
        h("span", { class: "rl-mark__full", text: t("lab.name") }),
        h("span", { class: "rl-mark__short", "aria-hidden": "true", text: "HRL" })),
      h("div", { class: "rl-head__links" },
        h("a", { href: withLang("/research/", lang) + "#papers", "aria-current": active === "paper" ? "true" : null, text: t("lab.papers") }),
        h("a", { href: withLang("/research/patents/", lang), "aria-current": active === "patents" ? "page" : null, text: t("lab.patents") })),
      h("div", { class: "langpick", role: "group", "aria-label": t("lab.langAria") },
        ...SUPPORTED.map((l) => h("a", { class: "langpick__b", href: langHref(l), hreflang: l, lang: l, "aria-current": String(l === lang), text: l === "ko" ? "한국어" : "EN" }))));
    head.replaceChildren(nav);
  }
  const foot = document.querySelector(".rl-foot");
  if (foot) {
    foot.replaceChildren(h("div", { class: "rl-foot__in" },
      h("p", { text: t("lab.footNote") }),
      h("nav", { class: "rl-foot__nav", "aria-label": t("lab.footNav") },
        h("a", { href: withLang("/", lang), text: t("lab.footHome") }),
        h("a", { href: withLang("/research/", lang), text: t("lab.footLab") }),
        h("a", { href: withLang("/research/patents/", lang), text: t("lab.patents") }),
        h("a", { href: withLang("/tech.html", lang), text: t("lab.footTech") }))));
  }
}

function boot(strings, active) {
  const lang = resolveLang();
  const lookup = makeLookup(lang, strings);
  const t = (k) => lookup(k) ?? k;
  document.documentElement.classList.add("rl-js");
  document.body.dataset.motion = prefersReducedMotion() ? "reduced" : "full";
  renderChrome({ t, lang, active });
  applyStrings(lookup, lang);
  return { lang, lookup, t };
}

export function pubBadge(status) {
  return h("span", { class: "dv-badge rl-pub", dataset: { pub: status }, text: PUB_LABEL[status] || status });
}

function paperTitle(p, lang) {
  return lang === "ko" && p.title_ko ? p.title_ko : p.title;
}

/* 한 논문의 외부 링크 묶음 (허브 목록과 논문 페이지가 같이 쓴다) */
function paperLinks(p, t, lang, { includePage = true } = {}) {
  const out = [];
  if (includePage && p.page) out.push({ label: t("link.page"), url: withLang(`/research/${p.slug}/`, lang), kind: "page" });
  if (p.arxiv_id) out.push({ label: `${t("link.arxiv")} ${p.arxiv_id}${p.latest_version ? p.latest_version : ""}`, url: `https://arxiv.org/abs/${p.arxiv_id}`, kind: "arxiv" });
  if (p.doi) out.push({ label: `${t("link.doi")} ${p.doi}`, url: `https://doi.org/${p.doi}`, kind: "doi" });
  if (p.pdf) out.push({ label: t("link.pdf"), url: p.pdf, kind: "pdf" });
  if (p.url && !p.arxiv_id && !p.doi) out.push({ label: t("link.venue"), url: p.url, kind: "venue" });
  p.code.forEach((c) => out.push({ label: `${t("link.code")} · ${c.label}`, url: c.url, kind: "code" }));
  p.models.forEach((m) => out.push({ label: `${t("link.model")} · ${m.label}`, url: m.url, kind: "model" }));
  return out;
}

/* ================================================================
   허브
   ================================================================ */
export async function initHub({ strings } = {}) {
  const { lang, t } = boot(strings, "hub");
  const list = document.querySelector("[data-papers]");
  const count = document.querySelector("[data-paper-count]");
  const updated = document.querySelector("[data-updated]");
  const axes = [...document.querySelectorAll("[data-topic-filter]")];
  let data = { papers: [], updated: null };
  try {
    data = await loadPapers();
  } catch (e) {
    console.warn("[research] papers.json unavailable", e.message);
    document.body.dataset.papers = "error";
  }
  if (updated && data.updated) updated.textContent = data.updated;
  const total = document.querySelector("[data-paper-total]");
  if (total) total.textContent = String(data.papers.length).padStart(2, "0");

  // 축별 개수
  axes.forEach((b) => {
    const k = b.dataset.topicFilter;
    const n = k === "all" ? data.papers.length : data.papers.filter((p) => p.topics.includes(k)).length;
    const slot = b.querySelector("[data-topic-count]");
    if (slot) slot.textContent = String(n).padStart(2, "0");
  });

  const render = (topic) => {
    const shown = topic === "all" ? data.papers : data.papers.filter((p) => p.topics.includes(topic));
    list.replaceChildren(...shown.map((p, i) => paperEntry(p, i + 1, t, lang)));
    list.closest("[data-papers-wrap]")?.toggleAttribute("data-empty", shown.length === 0);
    list.dataset.count = String(shown.length);
    if (count) count.textContent = String(shown.length);
    reveal(list);
  };
  axes.forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.topicFilter;
    axes.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    render(k);
  }));
  render("all");
  document.body.dataset.ready = "1";
  reveal();
  return { lang, t, data };
}

function paperEntry(p, n, t, lang) {
  const titleText = paperTitle(p, lang);
  const titleNode = p.page
    ? h("a", { class: "rl-entry__link", href: withLang(`/research/${p.slug}/`, lang), text: titleText })
    : titleText;
  const meta = [];
  if (p.venue) meta.push(p.venue);
  if (p.first_public) meta.push(p.first_public);
  return h("li", { class: "rl-entry", "data-reveal": true, dataset: { slug: p.slug, topics: p.topics.join(" ") } },
    h("p", { class: "rl-entry__no", "aria-hidden": "true", text: `[${n}]` }),
    h("div", { class: "rl-entry__body" },
      h("h3", { class: "rl-entry__title", lang: lang === "ko" && p.title_ko ? "ko" : "en" }, titleNode),
      h("p", { class: "rl-entry__authors", lang: "en", text: p.authors.join(", ") }),
      h("p", { class: "rl-entry__meta" },
        pubBadge(p.status),
        meta.length ? h("span", { class: "rl-entry__venue", text: meta.join(" · ") }) : null,
        h("span", { class: "rl-entry__topics" }, ...p.topics.map((k) => h("span", { class: "rl-topic", dataset: { topic: k }, text: t(`topic.${k}`) })))),
      h("p", { class: "rl-entry__sum", text: p.summary[lang] || p.summary.en }),
      h("ul", { class: "rl-entry__links" },
        ...paperLinks(p, t, lang).map((l) => h("li", {},
          h("a", { class: "rl-chip", href: l.url, dataset: { kind: l.kind }, ...(l.kind === "page" ? {} : { rel: "noopener", target: "_blank" }), text: l.label }))))));
}

/* ================================================================
   논문 페이지
   ================================================================ */
/**
 * initPaper({ slug, strings, figure, paper })
 *   slug     papers.json 의 slug. 페이지 폴더 이름과 같다.
 *   strings  { ko: {...}, en: {...} } — 본문 data-i18n 키와 meta.title / meta.desc
 *   figure   () => import("./figure.js")  (선택). 모듈은 export default mount(host, ctx) -> { dispose? }
 *   paper    papers.json 에 아직 항목이 없을 때 쓰는 대체 메타데이터 (템플릿 전용)
 * 반환: Promise<{ lang, t, paper }>
 */
export async function initPaper({ slug, strings, figure, paper: override } = {}) {
  const { lang, t } = boot(strings, "paper");
  let paper = null;
  try {
    const { papers } = await loadPapers();
    paper = papers.find((p) => p.slug === slug) || null;
  } catch (e) {
    console.warn("[research] papers.json unavailable", e.message);
  }
  document.body.dataset.paperSource = paper ? "json" : "none";
  if (!paper && override) {
    paper = normalizePaper({ ...override, slug }).paper;
    if (paper) document.body.dataset.paperSource = "override";
  }
  if (!paper) console.warn(`[research] no metadata for "${slug}"`);

  if (paper) {
    fillPaperMeta(paper, t, lang);
    fillArtifacts(paper, t, lang);
    fillPublication(paper, t);
    fillCitation(paper, t);
  }
  wireCopy(t);
  renderMath(t);
  mountFigure(figure, { lang, t });
  buildToc();
  reveal();
  document.body.dataset.ready = "1";
  return { lang, t, paper };
}

function fillPaperMeta(p, t, lang) {
  const set = (sel, v) => document.querySelectorAll(sel).forEach((n) => { n.textContent = v; });
  set("[data-p='title']", paperTitle(p, lang));
  document.querySelectorAll("[data-p='title']").forEach((n) => n.setAttribute("lang", lang === "ko" && p.title_ko ? "ko" : "en"));
  set("[data-p='authors']", p.authors.join(", "));
  set("[data-p='summary']", p.summary[lang] || p.summary.en);
  set("[data-p='topics']", p.topics.map((k) => t(`topic.${k}`)).join(" · "));

  const dl = document.querySelector("[data-p='meta']");
  if (dl) {
    const row = (k, v) => h("div", { class: "rl-meta__row" }, h("dt", { text: t(k) }), h("dd", {}, v));
    const extLink = (label, url) => h("a", { href: url, rel: "noopener", target: "_blank", text: label });
    dl.replaceChildren(
      row("paper.status", pubBadge(p.status)),
      row("paper.arxiv", p.arxiv_id ? extLink(`arXiv:${p.arxiv_id}`, `https://arxiv.org/abs/${p.arxiv_id}`) : t("paper.notYet")),
      row("paper.doi", p.doi ? extLink(p.doi, `https://doi.org/${p.doi}`) : t("paper.none")),
      row("paper.first", p.first_public || t("paper.notYet")),
      row("paper.latest", p.latest_version || t("paper.none")),
      row("paper.venue", p.venue || t("paper.none"))
    );
  }
  const actions = document.querySelector("[data-p='actions']");
  if (actions) {
    const ls = paperLinks(p, t, lang, { includePage: false }).filter((l) => ["arxiv", "doi", "pdf", "venue"].includes(l.kind));
    actions.replaceChildren(
      ...ls.map((l) => h("a", { class: "dv-btn rl-btn", href: l.url, rel: "noopener", target: "_blank", text: l.label })),
      h("a", { class: "dv-btn dv-btn--accent rl-btn", href: "#cite", text: t("cite.jump") })
    );
  }
}

function fillArtifacts(p, t) {
  const host = document.querySelector("[data-p='artifacts']");
  if (!host) return;
  const items = [
    ...p.code.map((c) => ({ kind: t("link.code"), ...c })),
    ...p.models.map((m) => ({ kind: t("link.model"), ...m }))
  ];
  if (!items.length) {
    host.replaceChildren(h("p", { class: "rl-empty", text: t("artifacts.empty") }));
    return;
  }
  host.replaceChildren(h("ul", { class: "rl-artifacts" },
    ...items.map((a) => h("li", {},
      h("span", { class: "rl-artifacts__k", text: a.kind }),
      h("a", { class: "rl-artifacts__a", href: a.url, rel: "noopener", target: "_blank", text: a.label })))));
}

function fillPublication(p, t) {
  const ladder = document.querySelector("[data-p='ladder']");
  if (ladder) {
    // 진행 단계 사다리. 현재 상태만 강조하고 앞으로 일어날 일은 예측하지 않는다.
    const order = ["in_preparation", "preprint", "submitted", "under_review", "published"];
    const cur = order.indexOf(p.status);
    ladder.replaceChildren(...order.map((s, i) => h("li", {
      class: "rl-ladder__step",
      dataset: { state: i < cur ? "past" : i === cur ? "current" : "future" },
      "aria-current": i === cur ? "step" : null
    }, h("span", { class: "rl-ladder__dot", "aria-hidden": "true" }), h("span", { text: PUB_LABEL[s] }))));
  }
  const badge = document.querySelector("[data-p='status']");
  if (badge) badge.replaceChildren(pubBadge(p.status));
}

/* BibTeX: papers.json 에 bibtex 가 있으면 그대로 쓴다 (게재지가 준 원문).
   없으면 있는 필드만으로 만든다. 없는 정보를 지어내지 않는다. */
export function buildBibtex(p) {
  if (p.bibtex) return p.bibtex;
  const year = (p.first_public || "").slice(0, 4);
  const last = (p.authors[0] || "anon").split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, "") || "anon";
  const word = (p.title.match(/[A-Za-z]{4,}/) || ["paper"])[0].toLowerCase();
  const key = `${last}${year}${word}`;
  const fields = [["title", `{${p.title}}`], ["author", p.authors.join(" and ")]];
  if (year) fields.push(["year", year]);
  let type = "misc";
  if (p.arxiv_id) {
    fields.push(["eprint", p.arxiv_id], ["archivePrefix", "arXiv"]);
  }
  if (p.doi) fields.push(["doi", p.doi]);
  if (p.status === "published" && p.venue) {
    type = "inproceedings";
    fields.push(["booktitle", p.venue]);
  }
  if (!p.arxiv_id && !p.doi && !(p.status === "published")) {
    type = "unpublished";
    fields.push(["note", PUB_LABEL[p.status]]);
  }
  const url = p.arxiv_id ? `https://arxiv.org/abs/${p.arxiv_id}` : p.doi ? `https://doi.org/${p.doi}` : p.url;
  if (url) fields.push(["url", url]);
  const w = Math.max(...fields.map(([k]) => k.length));
  return `@${type}{${key},\n${fields.map(([k, v]) => `  ${k.padEnd(w)} = {${v.replace(/^\{(.*)\}$/s, "{$1}")}}`).join(",\n")}\n}`;
}

function fillCitation(p, t) {
  const pre = document.querySelector("[data-p='bibtex']");
  if (pre) pre.textContent = buildBibtex(p);
  const note = document.querySelector("[data-p='cite-note']");
  if (note) note.hidden = Boolean(p.arxiv_id || p.doi);
  if (note && !note.hidden && !note.textContent.trim()) note.textContent = t("cite.notCitable");
  const plain = document.querySelector("[data-p='cite-plain']");
  if (plain) {
    const year = (p.first_public || "").slice(0, 4);
    const id = p.arxiv_id ? ` arXiv:${p.arxiv_id}.` : p.doi ? ` doi:${p.doi}.` : "";
    plain.textContent = `${p.authors.join(", ")}${year ? ` (${year})` : ""}. ${p.title}.${p.venue ? ` ${p.venue}.` : ""}${id}`;
  }
}

function wireCopy(t) {
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    const target = document.querySelector(btn.dataset.copy);
    const status = btn.parentElement.querySelector("[data-copy-status]");
    btn.addEventListener("click", async () => {
      const text = target?.textContent || "";
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (_) {
        // 클립보드 API 가 막힌 환경: 선택 후 execCommand 폴백
        try {
          const range = document.createRange();
          range.selectNodeContents(target);
          const sel = getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          ok = document.execCommand("copy");
        } catch (_) { ok = false; }
      }
      btn.dataset.state = ok ? "copied" : "failed";
      if (status) status.textContent = t(ok ? "cite.copied" : "cite.failed");
      document.body.dataset.copied = ok ? "1" : "0";
    });
  });
}

/* ---------------- 수식: KaTeX 를 처음 한 번만 동적 로드 ----------------
   .rl-math 의 텍스트가 TeX 원문이다. JS 나 CDN 이 죽으면 원문이 그대로 보인다. */
async function renderMath(t) {
  const nodes = [...document.querySelectorAll(".rl-math")];
  if (!nodes.length) { document.body.dataset.math = "none"; return; }
  nodes.forEach((n) => { if (!n.dataset.tex) n.dataset.tex = n.textContent.trim(); });
  try {
    await new Promise((resolve, reject) => {
      const link = h("link", { rel: "stylesheet", href: `${KATEX}/katex.min.css`, crossorigin: "anonymous" });
      link.onload = resolve;
      link.onerror = () => reject(new Error("katex css"));
      document.head.append(link);
    });
    const mod = await import(`${KATEX}/katex.mjs`);
    const katex = mod.default || mod;
    nodes.forEach((n) => {
      katex.render(n.dataset.tex, n, { displayMode: n.hasAttribute("data-display"), throwOnError: false, output: "htmlAndMathml" });
      n.dataset.rendered = "1";
    });
    document.body.dataset.math = "katex";
  } catch (e) {
    console.warn("[research] KaTeX unavailable, showing raw TeX", e.message);
    nodes.forEach((n) => {
      n.textContent = n.dataset.tex;
      n.classList.add("rl-math--raw");
      n.setAttribute("title", t("math.raw"));
    });
    document.body.dataset.math = "raw";
  }
}

/* ---------------- 그림 슬롯 ----------------
   <figure class="rl-figure" data-figure> 안에 .rl-figure__fallback(정적) 과 .rl-figure__mount(빈 칸).
   화면 가까이 올 때 한 번 마운트한다. 실패하면 정적 그림이 남는다. */
function mountFigure(loader, { lang, t }) {
  const host = document.querySelector("[data-figure]");
  if (!host) return;
  host.dataset.figureState = "static";
  if (!loader) return;
  const mountEl = host.querySelector(".rl-figure__mount");
  const go = async () => {
    try {
      const mod = await loader();
      const mount = mod?.default || mod?.mount;
      if (typeof mount !== "function") throw new Error("figure module has no default export");
      const ctx = {
        lang, t,
        reducedMotion: prefersReducedMotion(),
        isMobile: isNarrow(),
        color: (name) => cssColor(name, host),
        /* three.js 가 필요한 그림만 부른다. WebGL 이 없거나 로드 실패면 null */
        loadThree: async () => {
          if (!hasWebGL()) return null;
          try { return await import("three"); } catch (_) { return null; }
        }
      };
      const api = await mount(mountEl, ctx);
      host.dataset.figureState = "live";
      host._figure = api || null;
    } catch (e) {
      console.warn("[research] figure fallback:", e?.message || e);
      mountEl?.replaceChildren();
      host.dataset.figureState = "fallback";
    }
  };
  if (!("IntersectionObserver" in window)) return void go();
  const io = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) { io.disconnect(); go(); }
  }, { rootMargin: "300px 0px" });
  io.observe(host);
}

/* 목차: [data-toc] 에 섹션 h2 를 모아 링크로. 현재 섹션 표시는 IntersectionObserver 로. */
function buildToc() {
  const toc = document.querySelector("[data-toc]");
  if (!toc) return;
  const secs = [...document.querySelectorAll(".rl-art > section[id]")];
  toc.replaceChildren(...secs.map((s) => {
    const hd = s.querySelector("h2");
    const no = s.querySelector(".rl-sec__no")?.textContent?.trim() || "";
    return h("li", {}, h("a", { href: `#${s.id}`, dataset: { tocFor: s.id } },
      h("span", { class: "rl-toc__no", "aria-hidden": "true", text: no }),
      h("span", { text: hd?.dataset.toc || hd?.textContent || s.id })));
  }));
  if (!("IntersectionObserver" in window)) return;
  const links = new Map([...toc.querySelectorAll("a")].map((a) => [a.dataset.tocFor, a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        links.forEach((a) => a.removeAttribute("aria-current"));
        links.get(en.target.id)?.setAttribute("aria-current", "location");
      }
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  secs.forEach((s) => io.observe(s));
}

/* ================================================================
   특허
   ================================================================ */
export async function initPatents({ strings } = {}) {
  const { lang, t } = boot(strings, "patents");
  const body = document.querySelector("[data-patents]");
  let data = { patents: [], updated: null };
  try {
    data = await loadPatents();
  } catch (e) {
    console.warn("[research] patents.json unavailable", e.message);
  }
  const upd = document.querySelector("[data-updated]");
  if (upd && data.updated) upd.textContent = data.updated;
  const dash = t("patent.na");
  body.replaceChildren(...data.patents.map((p, i) => {
    const title = p.title[lang] || p.title.en || p.title.ko;
    const unpub = p.status === "unpublished";
    const titleCell = p.url ? h("a", { href: p.url, rel: "noopener", target: "_blank", text: title }) : title;
    return h("tr", { dataset: { status: p.status } },
      h("td", { class: "dv-ledger__no", text: `P${String(i + 1).padStart(2, "0")}` }),
      h("th", { scope: "row", class: "dv-ledger__name rl-pat__title" }, titleCell,
        unpub ? h("span", { class: "rl-pat__note", text: t("patent.unpubNote") }) : null),
      h("td", { class: "rl-pat__cell", dataset: { label: t("patent.colJur") }, text: unpub ? dash : p.jurisdiction || dash }),
      h("td", { class: "rl-pat__cell rl-pat__num", dataset: { label: t("patent.colNo") }, text: unpub ? dash : p.number || dash }),
      h("td", { class: "rl-pat__cell", dataset: { label: t("patent.colDate") }, text: unpub ? dash : p.date ? `${p.date}${p.date_kind ? ` · ${t(`patent.${p.date_kind}`)}` : ""}` : dash }),
      h("td", { class: "dv-ledger__st" }, h("span", { class: "dv-badge rl-patst", dataset: { pst: p.status }, text: PATENT_LABEL[p.status] })));
  }));
  body.closest("[data-patents-wrap]")?.toggleAttribute("data-empty", data.patents.length === 0);
  body.dataset.count = String(data.patents.length);
  document.body.dataset.ready = "1";
  reveal();
  return { lang, t, data };
}
