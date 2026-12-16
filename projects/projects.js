/* 프로젝트 아카이브 런타임 (/projects/).
   데이터 정본: /assets/data/projects.json (+ stats.json). 이 파일은 읽기만 한다.
   언어 규약은 사이트 공통: ?lang= > localStorage("hh-lang") > ko.
   상태는 URL 에 남긴다: ?q= &div= &st= &tech= &sort= (공유 가능한 필터).
   DOM 은 createElement/textContent 로만 만든다 (innerHTML 없음). */

const DATA_URL = "/assets/data/projects.json";
const STATS_URL = "/assets/data/stats.json";
const SUPPORTED = ["ko", "en"];
const STORE_KEY = "hh-lang";
const SVG_NS = "http://www.w3.org/2000/svg";
const SEARCH_DEBOUNCE_MS = 120;

/* ---------- 디비전 표 ----------
   projects.json 의 division 값 → 표시 이름 · 묶음.
   page: 지금 /d/<slug>/ 페이지가 실제로 있는 디비전만 링크한다 (없는 페이지로 보내지 않는다).
   통합 단계에서 디비전 페이지가 생기면 page:true 로 바꾼다. 404 링크는 QA 가 잡는다. */
const DIVISIONS = {
  "video-vision":            { en: "Video Vision",            ko: "영상 비전",               band: "infra",    page: false },
  "communication-systems":   { en: "Communication Systems",   ko: "통신 · RF · 신호 처리",     band: "infra",    page: true },
  "armada-cloud":            { en: "Armada Cloud",            ko: "멀티클라우드 · AI 플랫폼",  band: "infra",    page: true },
  "agent-companyos":         { en: "Agent CompanyOS",         ko: "세무 · 회계 · 기업 운영",   band: "work",     page: true },
  "merchant-ai":             { en: "Merchant AI",             ko: "커머스 · 매장 AI",          band: "work",     page: false },
  "optimization-os":         { en: "Optimization OS",         ko: "스케줄러 · 수리 최적화",     band: "work",     page: true },
  "founder-engineering":     { en: "Founder Engineering",     ko: "창업 엔지니어링",           band: "work",     page: false },
  "ai-model-foundry":        { en: "AI Model Foundry",        ko: "AI 모델 · 양자화 · 증류",   band: "science",  page: true },
  "industrial-intelligence": { en: "Industrial Intelligence", ko: "산업 · 물리 AI",            band: "science",  page: true },
  "document-knowledge-ai":   { en: "Document & Knowledge AI", ko: "문서 · 교육 AI",            band: "science",  page: false },
  "generative-media-studio": { en: "Generative Media Studio", ko: "이미지 · 영상 · 음성 생성", band: "science",  page: false },
  "platAid-geo":             { en: "PlatAid GEO",             ko: "AI 검색 · 브랜드 노출",     band: "business", page: false },
  "voice-intelligence":      { en: "Voice Intelligence",      ko: "AI 전화 · 음성",            band: "business", page: false },
  "revenue-intelligence":    { en: "Revenue Intelligence",    ko: "시장 · 매출 인텔리전스",     band: "business", page: false },
  "personal-ai":{ en: "Personal AI", ko: "개인 AI 비서", band: "personal", page: true },
  "personal-wealth-os":      { en: "Personal Wealth OS",      ko: "개인 자산관리",             band: "personal", page: true },
  "local-first-productivity":{ en: "Local-First Productivity", ko: "로컬 AI 생산성",           band: "personal", page: true },
  "archive":                 { en: "Archive",                 ko: "아카이브",                  band: "archive",  page: false }
};
const BANDS = [
  { key: "infra",    en: "Infrastructure",        ko: "인프라" },
  { key: "work",     en: "Enterprise",            ko: "기업 운영" },
  { key: "science",  en: "Science & Engineering", ko: "과학 · 공학" },
  { key: "business", en: "Business",              ko: "비즈니스" },
  { key: "personal", en: "Personal Systems",      ko: "개인 시스템" },
  { key: "archive",  en: "Archive",               ko: "아카이브" }
];

/* 상태: 데이터 값 → 배지(division.css 의 data-status) · 정렬 순서 */
const STATUS = {
  "shipped":           { badge: "shipped",   order: 0, en: "Shipped",           ko: "출시" },
  "working-prototype": { badge: "prototype", order: 1, en: "Working prototype", ko: "동작 프로토타입" },
  "in-development":    { badge: "dev",       order: 2, en: "In development",    ko: "개발 중" },
  "roadmap":           { badge: "roadmap",   order: 3, en: "Roadmap",           ko: "로드맵" }
};

const STRINGS = {
  ko: {
    navAria: "사이트 탐색", langAria: "언어", skyAria: "디비전으로 거르기", toolsAria: "프로젝트 찾기",
    all: "전체", allDiv: "모든 디비전", allTech: "모든 기술",
    count: (n, total) => `${total}개 중 ${n}개`,
    countAll: (n) => `프로젝트 ${n}개`,
    live: "라이브", repo: "저장소", noLink: "비공개",
    noLinkTitle: "공개 링크가 아직 없습니다",
    demo: "데모",
    divPage: (name) => `${name} 디비전 페이지`,
    hot: (name, n) => `${name}, 프로젝트 ${n}개`,
    ext: "새 탭에서 열림",
    month: (y, m) => `${y}년 ${Number(m)}월`
  },
  en: {
    "meta.title": "Project Archive · Hyojung Han",
    "meta.desc": "A public record of finding problems, researching independently, building products and turning them into businesses. Browse projects by division, status and technology.",
    skip: "Skip to content",
    navAria: "Site navigation", langAria: "Language", skyAria: "Filter by division", toolsAria: "Find projects",
    mark: "Project Archive", navResearch: "Research", navTech: "Tech",
    title: "Project Archive",
    lede: "A public record of finding problems, researching independently, building products and turning them into businesses. Shipped work, work in progress and plans are never mixed: every entry carries its real status.",
    figProjects: "Public projects", figDivisions: "Divisions", figRepos: "Public repos", figRefreshed: "Last refreshed",
    skyCap: "Each star is one project; stars gather into their division's constellation. Large solid stars are shipped, rings are in development, dashed rings are roadmap. Select a constellation to keep only that division.",
    indexTitle: "Full index",
    qLabel: "Search", qPh: "Name · summary · tech",
    stLabel: "Status", divLabel: "Division", techLabel: "Technology", sortLabel: "Sort",
    sortNew: "Recently updated", sortOld: "Oldest first", sortName: "Name", sortStatus: "Status",
    reset: "Reset",
    caption: "Project index: name, division, status, technology, last update and public link.",
    colName: "Project", colDiv: "Division", colSt: "Status", colDate: "Updated", colLink: "Public link",
    empty: "No project matches these filters.",
    loadError: "The project list could not be loaded. Please try again in a moment.",
    note: "Company work and client projects are outside the public scope and are not listed. Status badges only claim what a repository, demo or document can show.",
    foot: "Hyojung Han · AI Systems Architect · Researcher · Engineering Lead",
    footAria: "Footer links", footHome: "Home", footData: "Raw data (JSON)",
    all: "All", allDiv: "All divisions", allTech: "All technologies",
    count: (n, total) => `${n} of ${total}`,
    countAll: (n) => `${n} projects`,
    live: "Live", repo: "Repo", noLink: "Not public",
    noLinkTitle: "No public link yet",
    demo: "Demo",
    divPage: (name) => `${name} division page`,
    hot: (name, n) => `${name}, ${n} projects`,
    ext: "opens in a new tab",
    month: (y, m) => new Date(Date.UTC(Number(y), Number(m) - 1, 1)).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
  }
};

/* ---------- 작은 도구 ---------- */
function resolveLang() {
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
const withLang = (url, lang) => (lang === "en" ? `${url}${url.includes("?") ? "&" : "?"}lang=en` : url);
const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "text") el.textContent = v;
    else if (k === "class") el.className = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids) if (kid != null) el.append(kid);
  return el;
}
function s(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  return el;
}

/* ---------- 데이터 검증 (경계에서 한 번) ---------- */
const ID_RE = /^[a-z0-9][a-z0-9._-]{0,80}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const URL_OK = /^https:\/\/(hyojunguy\.github\.io\/|github\.com\/hyojunguy\/)[^\s"'<>]*$/;

function normalize(p) {
  const why = [];
  if (!p || typeof p !== "object") return { why: ["not an object"] };
  if (!ID_RE.test(p.id || "")) why.push("id");
  if (!STATUS[p.status]) why.push("status");
  if (!DIVISIONS[p.division]) why.push("division");
  if (!DATE_RE.test(p.last_updated || "")) why.push("last_updated");
  if (typeof p.name !== "string" || !p.name.trim()) why.push("name");
  if (p.public_url && !URL_OK.test(p.public_url)) why.push("public_url");
  if (why.length) return { why };
  const tech = Array.isArray(p.tech) ? p.tech.filter((t) => typeof t === "string" && t.trim()).map((t) => t.trim()) : [];
  return {
    item: Object.freeze({
      id: p.id,
      name: p.name.trim(),
      summary: { ko: String(p.summary_ko || ""), en: String(p.summary_en || p.summary_ko || "") },
      status: p.status,
      division: p.division,
      tech: Object.freeze(tech),
      url: p.public_url || "",
      updated: p.last_updated,
      demo: p.has_demo === true
    })
  };
}

async function loadJson(url) {
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  return res.json();
}

/* ---------- 문구 적용 ---------- */
function applyStrings(lang) {
  const dict = STRINGS[lang];
  const pick = (k) => (lang === "ko" ? null : typeof dict[k] === "string" ? dict[k] : null);
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll("[data-i18n]")) {
    const v = pick(el.dataset.i18n);
    if (v != null) el.textContent = v;
  }
  for (const el of document.querySelectorAll("[data-i18n-attr]")) {
    for (const pair of el.dataset.i18nAttr.split("|")) {
      const [attr, key] = pair.split(":");
      const v = pick(key);
      if (v != null) el.setAttribute(attr, v);
    }
  }
  if (lang === "en") {
    document.title = dict["meta.title"];
    document.querySelector('meta[name="description"]')?.setAttribute("content", dict["meta.desc"]);
  }
  for (const a of document.querySelectorAll("[data-lang-link], [data-home]")) {
    a.setAttribute("href", withLang(a.getAttribute("href").split("?")[0], lang));
  }
  for (const a of document.querySelectorAll(".pj-lang__b")) {
    a.setAttribute("aria-current", String(a.dataset.lang === lang));
  }
}

/* ---------- URL 상태 ---------- */
function readState() {
  const q = new URLSearchParams(location.search);
  return {
    q: (q.get("q") || "").slice(0, 80),
    div: DIVISIONS[q.get("div")] ? q.get("div") : "",
    st: STATUS[q.get("st")] ? q.get("st") : "",
    tech: (q.get("tech") || "").slice(0, 40),
    sort: ["new", "old", "name", "status"].includes(q.get("sort")) ? q.get("sort") : "new"
  };
}
function writeState(state) {
  const u = new URL(location.href);
  const set = (k, v, dflt = "") => (v && v !== dflt ? u.searchParams.set(k, v) : u.searchParams.delete(k));
  set("q", state.q.trim());
  set("div", state.div);
  set("st", state.st);
  set("tech", state.tech);
  set("sort", state.sort, "new");
  history.replaceState(null, "", u.pathname + u.search + u.hash);
}

/* ---------- 거르기 · 정렬 ---------- */
const fold = (str) => String(str).toLowerCase().normalize("NFKC");

function haystack(p) {
  const d = DIVISIONS[p.division];
  return fold([p.id, p.name, p.summary.ko, p.summary.en, p.tech.join(" "), d.en, d.ko, STATUS[p.status].en, STATUS[p.status].ko].join(" "));
}

function apply(list, state) {
  const terms = fold(state.q).split(/\s+/).filter(Boolean);
  const out = list.filter((p) =>
    (!state.div || p.division === state.div) &&
    (!state.st || p.status === state.st) &&
    (!state.tech || p.tech.includes(state.tech)) &&
    terms.every((t) => p._hay.includes(t))
  );
  const byName = (a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" });
  const sorters = {
    new: (a, b) => b.updated.localeCompare(a.updated) || byName(a, b),
    old: (a, b) => a.updated.localeCompare(b.updated) || byName(a, b),
    name: byName,
    status: (a, b) => STATUS[a.status].order - STATUS[b.status].order || b.updated.localeCompare(a.updated)
  };
  return [...out].sort(sorters[state.sort]);
}

/* ---------- 표 ---------- */
function linkCell(p, t) {
  if (!p.url) return h("span", { class: "pj-nolink", title: t.noLinkTitle, text: t.noLink });
  const isRepo = p.url.startsWith("https://github.com/");
  const label = isRepo ? t.repo : t.live;
  const host = p.url.replace(/^https:\/\//, "").replace(/\/$/, "");
  return h("a", { class: "pj-ext", href: p.url, target: "_blank", rel: "noopener", "aria-label": `${p.name} · ${label} (${t.ext})` },
    h("span", { class: "pj-ext__k", text: label }),
    h("span", { class: "pj-ext__host", text: host }),
    h("span", { class: "pj-ext__arr", "aria-hidden": "true", text: "↗" }));
}

function divisionCell(p, lang, t) {
  const d = DIVISIONS[p.division];
  const label = h("span", { class: "pj-div__name", lang: "en", text: d.en });
  const sub = lang === "ko" ? h("span", { class: "pj-div__kr", text: d.ko }) : null;
  const dot = h("span", { class: "pj-div__dot", "aria-hidden": "true" });
  if (!d.page) return h("span", { class: "pj-div", "data-div": p.division }, dot, h("span", { class: "pj-div__txt" }, label, sub));
  return h("a", { class: "pj-div pj-div--link", "data-div": p.division, href: withLang(`/d/${p.division}/`, lang), "aria-label": t.divPage(d.en) },
    dot, h("span", { class: "pj-div__txt" }, label, sub));
}

function row(p, lang, t) {
  const st = STATUS[p.status];
  const summary = p.summary[lang] || p.summary.ko;
  return h("tr", { class: "pj-row", "data-id": p.id, "data-div": p.division },
    h("td", { class: "pj-c-no" }, h("span", { class: "pj-no__v", text: p._no })),
    h("th", { scope: "row", class: "pj-c-name" },
      h("span", { class: "pj-name", text: p.name }),
      h("span", { class: "pj-sum", lang, text: summary }),
      h("span", { class: "pj-tech", lang: "en" },
        ...p.tech.map((x) => h("span", { class: "pj-tech__i", text: x })),
        p.demo ? h("span", { class: "pj-tech__i pj-tech__i--demo", text: t.demo }) : null)),
    h("td", { class: "pj-c-div" }, divisionCell(p, lang, t)),
    h("td", { class: "pj-c-st" }, h("span", { class: "dv-badge", "data-status": st.badge, text: lang === "en" ? st.en : st.ko })),
    h("td", { class: "pj-c-date" }, h("time", { datetime: p.updated, text: p.updated })),
    h("td", { class: "pj-c-link" }, linkCell(p, t)));
}

function renderTable(table, items, state, lang, t) {
  for (const tb of table.querySelectorAll("tbody")) tb.remove();
  const byMonth = state.sort === "new" || state.sort === "old";
  if (!byMonth) {
    table.append(h("tbody", {}, ...items.map((p) => row(p, lang, t))));
    return;
  }
  let cur = null;
  let body = null;
  for (const p of items) {
    const ym = p.updated.slice(0, 7);
    if (ym !== cur) {
      cur = ym;
      const [y, m] = ym.split("-");
      body = h("tbody", { class: "pj-month" },
        h("tr", { class: "pj-month__row" },
          h("th", { scope: "colgroup", colspan: "6", class: "pj-month__h" },
            h("span", { class: "pj-month__label", text: t.month(y, m) }))));
      table.append(body);
    }
    body.append(row(p, lang, t));
  }
}

/* ---------- 상태 막대 (구성 비율) + 상태 버튼 ---------- */
function renderStatus(row, mix, list, lang, t, onPick) {
  const counts = Object.fromEntries(Object.keys(STATUS).map((k) => [k, list.filter((p) => p.status === k).length]));
  const mk = (key, label, n) =>
    h("button", { type: "button", class: "pj-st", "data-st": key, "aria-pressed": "false" },
      key ? h("span", { class: "pj-st__dot", "data-status": STATUS[key].badge, "aria-hidden": "true" }) : null,
      h("span", { class: "pj-st__l", text: label }),
      h("span", { class: "pj-st__n", text: String(n) }));
  row.replaceChildren(
    mk("", t.all, list.length),
    ...Object.keys(STATUS).map((k) => mk(k, lang === "en" ? STATUS[k].en : STATUS[k].ko, counts[k])));
  row.addEventListener("click", (e) => {
    const b = e.target.closest(".pj-st");
    if (b) onPick(b.dataset.st);
  });
  mix.replaceChildren(...Object.keys(STATUS).filter((k) => counts[k]).map((k) =>
    h("span", { class: "pj-mix__seg", "data-status": STATUS[k].badge, style: `flex-grow:${counts[k]}` })));
}

/* ---------- 선택 상자 ---------- */
function fillSelects(divSel, techSel, list, lang, t) {
  const divCount = new Map();
  for (const p of list) divCount.set(p.division, (divCount.get(p.division) || 0) + 1);
  const opts = [h("option", { value: "", text: t.allDiv })];
  for (const band of BANDS) {
    const slugs = Object.keys(DIVISIONS).filter((k) => DIVISIONS[k].band === band.key && divCount.has(k));
    if (!slugs.length) continue;
    opts.push(h("optgroup", { label: band[lang] },
      ...slugs.map((k) => h("option", { value: k, text: `${DIVISIONS[k].en} (${divCount.get(k)})` }))));
  }
  divSel.replaceChildren(...opts);

  const techCount = new Map();
  for (const p of list) for (const x of p.tech) techCount.set(x, (techCount.get(x) || 0) + 1);
  const techs = [...techCount].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  techSel.replaceChildren(h("option", { value: "", text: t.allTech }),
    ...techs.map(([x, n]) => h("option", { value: x, text: `${x} (${n})` })));
}

/* ---------- 별자리 ----------
   결정론 배치: 묶음(band)이 가로 열, 디비전이 그 열 안의 성단, 프로젝트가 황금각 나선의 별.
   색은 CSS 가 [data-div] 로 칠한다. */
const VB_W = 1200;
const VB_H = 500;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

function layout(list) {
  const byDiv = new Map();
  for (const p of list) {
    if (!byDiv.has(p.division)) byDiv.set(p.division, []);
    byDiv.get(p.division).push(p);
  }
  const bands = BANDS.map((b) => ({ ...b, divs: Object.keys(DIVISIONS).filter((k) => DIVISIONS[k].band === b.key && byDiv.has(k)) }))
    .filter((b) => b.divs.length);
  const colW = VB_W / bands.length;
  const clusters = [];
  bands.forEach((b, bi) => {
    const cx0 = colW * (bi + 0.5);
    const n = b.divs.length;
    b.divs.forEach((slug, di) => {
      const items = byDiv.get(slug);
      const y = (n === 1 ? VB_H * 0.48 : 96 + (di * (VB_H - 196)) / (n - 1)) + (bi % 2 ? 16 : 0);
      const x = cx0 + (n > 1 ? (bi % 2 ? -1 : 1) * (di % 2 ? -1 : 1) * colW * 0.12 : 0);
      const stars = items.map((p, i) => {
        const r = 13 + 7.5 * Math.sqrt(i + 0.6);
        const a = i * GOLDEN + bi * 0.9 + di * 1.7;
        return { p, x: x + r * Math.cos(a), y: y + r * Math.sin(a) * 0.86 };
      });
      clusters.push({ slug, band: b.key, x, y, stars });
    });
  });
  return { bands, colW, clusters };
}

function starShape(st, x, y) {
  const kind = STATUS[st.p.status].badge;
  const g = s("g", { class: `pj-star pj-star--${kind}`, "data-id": st.p.id, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
  const inner = s("g", { class: "pj-star__in" });
  if (kind === "shipped") {
    inner.append(s("circle", { r: "9", class: "pj-star__halo" }), s("circle", { r: "4.6", class: "pj-star__core" }));
  } else if (kind === "prototype") {
    inner.append(s("circle", { r: "3.4", class: "pj-star__core" }));
  } else if (kind === "dev") {
    inner.append(s("circle", { r: "4.2", class: "pj-star__ring" }));
  } else {
    inner.append(s("circle", { r: "4.6", class: "pj-star__ring pj-star__ring--dash" }));
  }
  g.append(inner);
  return g;
}

function renderSky(svg, hot, list, lang, t, onPick) {
  const { bands, colW, clusters } = layout(list);
  svg.replaceChildren();
  const grid = s("g", { class: "pj-sky__grid" });
  bands.forEach((b, i) => {
    if (i > 0) grid.append(s("line", { x1: colW * i, x2: colW * i, y1: 34, y2: VB_H - 20 }));
    const label = s("text", { x: colW * (i + 0.5), y: 26, class: "pj-sky__band", "text-anchor": "middle" });
    label.textContent = b[lang].toUpperCase();
    grid.append(label);
  });
  svg.append(grid);

  // 같은 묶음의 성단을 잇는 별자리 선
  const links = s("g", { class: "pj-sky__links" });
  for (const b of bands) {
    const cs = clusters.filter((c) => c.band === b.key);
    for (let i = 1; i < cs.length; i++) {
      links.append(s("line", { x1: cs[i - 1].x, y1: cs[i - 1].y, x2: cs[i].x, y2: cs[i].y }));
    }
  }
  svg.append(links);

  hot.replaceChildren();
  clusters.forEach((c, ci) => {
    const d = DIVISIONS[c.slug];
    const g = s("g", { class: "pj-cl", "data-div": c.slug, style: `--i:${ci}` });
    const lines = s("g", { class: "pj-cl__lines" });
    c.stars.forEach((st, i) => { if (i > 0) lines.append(s("line", { x1: c.stars[i - 1].x, y1: c.stars[i - 1].y, x2: st.x, y2: st.y })); });
    g.append(lines);
    const ext = c.stars.reduce((m, st) => Math.max(m, Math.hypot(st.x - c.x, st.y - c.y)), 0);
    g.append(s("circle", { cx: c.x, cy: c.y, r: (ext + 16).toFixed(1), class: "pj-cl__aura" }));
    for (const st of c.stars) g.append(starShape(st, st.x, st.y));
    const lab = s("text", { x: c.x, y: c.y + ext + 30, class: "pj-cl__label", "text-anchor": "middle" });
    lab.textContent = d.en;
    const num = s("text", { x: c.x, y: c.y + ext + 44, class: "pj-cl__num", "text-anchor": "middle" });
    num.textContent = String(c.stars.length).padStart(2, "0");
    g.append(lab, num);
    svg.append(g);

    hot.append(h("button", {
      type: "button", class: "pj-hot", "data-div": c.slug, "aria-pressed": "false",
      "aria-label": t.hot(d.en, c.stars.length),
      style: `left:${((c.x / VB_W) * 100).toFixed(2)}%;top:${((c.y / VB_H) * 100).toFixed(2)}%`
    }, h("span", { class: "pj-hot__tip", "aria-hidden": "true", text: d.en })));
  });
  hot.onclick = (e) => {
    const b = e.target.closest(".pj-hot");
    if (b) onPick(b.dataset.div);
  };
}

/* ---------- 부팅 ---------- */
async function init() {
  const lang = resolveLang();
  const t = STRINGS[lang];
  applyStrings(lang);
  document.body.dataset.motion = prefersReducedMotion() ? "reduced" : "full";

  const $ = (sel) => document.querySelector(sel);
  const form = $(".pj-tools");
  const qIn = $("#pj-q");
  const divSel = $("#pj-div");
  const techSel = $("#pj-tech");
  const sortSel = $("#pj-sort");
  const table = $(".pj-table");
  const countEl = $(".pj-count");
  const emptyEl = $(".pj-empty");
  const sky = $(".pj-sky");
  const svg = $(".pj-sky__svg");
  const hot = $(".pj-sky__hot");

  let raw;
  let stats = null;
  try {
    [raw, stats] = await Promise.all([loadJson(DATA_URL), loadJson(STATS_URL).catch(() => null)]);
  } catch (err) {
    console.warn("[projects] load failed", err);
    $(".pj-error[role=alert]").hidden = false;
    document.body.dataset.ready = "error";
    return;
  }

  const list = [];
  for (const p of raw?.projects || []) {
    const { item, why } = normalize(p);
    if (item) list.push(item);
    else console.warn(`[projects] dropped "${p?.id}": ${why.join(", ")}`);
  }
  // 카탈로그 번호: 최신 갱신이 001. 필터와 정렬이 바뀌어도 번호는 그 프로젝트를 따라간다.
  const numbered = [...list].sort((a, b) => b.updated.localeCompare(a.updated) || a.name.localeCompare(b.name, "en"))
    .map((p, i) => ({ ...p, _no: String(i + 1).padStart(3, "0") }));
  const items = numbered.map((p) => ({ ...p, _hay: haystack(p) }));

  // 숫자: 데이터에서 센 값만. 공개 저장소 수는 stats.json 이 있을 때만.
  // "archive" 는 디비전이 아니라 보관함이라 세지 않는다
  const divTotal = new Set(items.map((p) => p.division).filter((d) => d !== "archive")).size;
  $('[data-stat="projects"]').textContent = String(items.length);
  $('[data-stat="divisions"]').textContent = String(divTotal);
  const repos = Number.isInteger(stats?.public_repos) ? String(stats.public_repos) : null;
  if (repos) $('[data-stat="repos"]').textContent = repos;
  else $('[data-stat="repos"]').closest(".pj-fig").remove();
  const refreshed = typeof stats?.last_refreshed === "string" && DATE_RE.test(stats.last_refreshed)
    ? stats.last_refreshed : items.map((p) => p.updated).sort().at(-1);
  $('[data-stat="refreshed"]').replaceChildren(h("time", { datetime: refreshed, text: refreshed }));

  let state = readState();
  if (state.tech && !items.some((p) => p.tech.includes(state.tech))) state = { ...state, tech: "" };

  fillSelects(divSel, techSel, items, lang, t);
  const setState = (patch) => {
    state = { ...state, ...patch };
    writeState(state);
    update();
  };
  renderStatus($(".pj-status__row"), $(".pj-mix"), items, lang, t, (st) => setState({ st: state.st === st ? "" : st }));
  renderSky(svg, hot, items, lang, t, (div) => {
    setState({ div: state.div === div ? "" : div });
    if (state.div) document.getElementById("index").scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  });

  function update() {
    qIn.value !== state.q && (qIn.value = state.q);
    divSel.value = state.div;
    techSel.value = state.tech;
    sortSel.value = state.sort;
    for (const b of document.querySelectorAll(".pj-st")) b.setAttribute("aria-pressed", String(b.dataset.st === state.st));
    for (const b of hot.querySelectorAll(".pj-hot")) b.setAttribute("aria-pressed", String(b.dataset.div === state.div));

    const shown = apply(items, state);
    renderTable(table, shown, state, lang, t);
    const filtered = Boolean(state.q.trim() || state.div || state.st || state.tech);
    countEl.textContent = filtered ? t.count(shown.length, items.length) : t.countAll(items.length);
    emptyEl.hidden = shown.length > 0;
    table.hidden = shown.length === 0;
    form.dataset.filtered = String(filtered);

    const keep = new Set(shown.map((p) => p.id));
    sky.dataset.filtered = String(filtered);
    for (const g of svg.querySelectorAll(".pj-star")) g.classList.toggle("is-out", !keep.has(g.dataset.id));
    for (const g of svg.querySelectorAll(".pj-cl")) g.classList.toggle("is-picked", g.dataset.div === state.div);
  }

  // 입력
  let timer = 0;
  qIn.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => setState({ q: qIn.value.slice(0, 80) }), SEARCH_DEBOUNCE_MS);
  });
  form.addEventListener("submit", (e) => { e.preventDefault(); setState({ q: qIn.value.slice(0, 80) }); });
  divSel.addEventListener("change", () => setState({ div: divSel.value }));
  techSel.addEventListener("change", () => setState({ tech: techSel.value }));
  sortSel.addEventListener("change", () => setState({ sort: sortSel.value }));
  const reset = (e) => { e?.preventDefault(); setState({ q: "", div: "", st: "", tech: "", sort: "new" }); };
  form.addEventListener("reset", reset);
  $("[data-reset]").addEventListener("click", () => { reset(); qIn.focus(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    e.preventDefault();
    qIn.focus();
  });

  // 행 ↔ 별 하이라이트 (포인터와 키보드 포커스 모두)
  const mark = (id, on) => svg.querySelector(`.pj-star[data-id="${CSS.escape(id)}"]`)?.classList.toggle("is-hot", on);
  const rowOf = (e) => e.target.closest?.(".pj-row");
  table.addEventListener("pointerover", (e) => { const r = rowOf(e); if (r) mark(r.dataset.id, true); });
  table.addEventListener("pointerout", (e) => { const r = rowOf(e); if (r && !r.contains(e.relatedTarget)) mark(r.dataset.id, false); });
  table.addEventListener("focusin", (e) => { const r = rowOf(e); if (r) mark(r.dataset.id, true); });
  table.addEventListener("focusout", (e) => { const r = rowOf(e); if (r) mark(r.dataset.id, false); });

  // 화면 밖이면 별 반짝임을 멈춘다
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((ents) => { for (const en of ents) sky.classList.toggle("is-live", en.isIntersecting); }, { threshold: 0.05 }).observe(sky);
  } else {
    sky.classList.add("is-live");
  }

  update();
  requestAnimationFrame(() => document.body.classList.add("pj-in"));
  document.body.dataset.ready = "true";
}

init().catch((err) => {
  console.warn("[projects] init failed", err);
  const e = document.querySelector(".pj-error[role=alert]");
  if (e) e.hidden = false;
  document.body.dataset.ready = "error";
});
