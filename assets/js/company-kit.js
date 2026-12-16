/* 회사형(company) 디비전 페이지 런타임. division-kit 위에 얹는다 (그 파일은 고치지 않는다).

   한 페이지가 하는 일: HTML 에 11개 섹션을 의미 있는 마크업으로 쓰고, initCompany() 를 부른다.
   키트가 하는 일: 섹션 내비(스크롤 스파이 · 모바일 메뉴), 제품 상태 필터와 구현/비전 비율,
   산업별 솔루션 탭, 코드 콜아웃 접근성, 체험관 3D 마운트(지연 로드 · 화면 밖 정지 · 폴백),
   갤러리 라이트박스, 벤치마크 measured/simulated 태그 강제, 로드맵 배지와 "지금" 표식.

   HTML 이 원본이다. JS 가 죽어도 한국어 본문은 전부 읽힌다. 키트가 만드는 것은 조작 장치뿐이다.
   API 요약은 d/_company-template/index.html 상단 주석과 이 파일의 initCompany 문서에 있다. */

import { initPage, prefersReducedMotion, hasWebGL, cssColor } from "./division-kit.js";

/* 섹션 키. 순서가 곧 내비 순서의 기본값이다 (실제 순서는 DOM 순서를 따른다). */
export const SECTION_KEYS = [
  "overview", "products", "solutions", "technology", "architecture", "experience",
  "gallery", "benchmarks", "research", "business", "roadmap"
];

/* 제품 상태: 배지 라벨은 division-kit 의 status.* 를 쓴다. vision 만 여기서 더한다.
   필터 묶음: built = shipped + prototype, dev, vision (roadmap 은 vision 으로 본다). */
const STATUS_GROUP = { shipped: "built", prototype: "built", dev: "dev", vision: "vision", roadmap: "vision" };
const GROUPS = ["built", "dev", "vision"];

const CO_UI = {
  ko: {
    "status.vision": "Vision",
    "co.navAria": "회사 섹션",
    "co.menu": "섹션",
    "co.menuAria": "섹션 목록 열기",
    "co.nav.overview": "개요",
    "co.nav.products": "제품",
    "co.nav.solutions": "솔루션",
    "co.nav.technology": "기술",
    "co.nav.architecture": "아키텍처",
    "co.nav.experience": "체험관",
    "co.nav.gallery": "제품 갤러리",
    "co.nav.benchmarks": "벤치마크",
    "co.nav.research": "연구",
    "co.nav.business": "비즈니스 모델",
    "co.nav.roadmap": "로드맵",
    "co.filterAria": "제품 상태로 거르기",
    "co.filter.all": "전체",
    "co.filter.built": "구현됨",
    "co.filter.dev": "개발 중",
    "co.filter.vision": "비전",
    "co.filterStatus": "제품 {n}개 중 {m}개를 보여 줍니다",
    "co.mix.title": "구현 대 비전",
    "co.mix.aria": "제품 {n}개: 구현됨 {built}, 개발 중 {dev}, 비전 {vision}",
    "co.solTabs": "산업별 솔루션",
    "co.codeAria": "코드 예시, 가로로 스크롤할 수 있습니다",
    "co.xp.loading": "3D 체험관을 불러오는 중입니다.",
    "co.xp.fallback": "이 기기에서는 3D 를 띄울 수 없어 정적 그림으로 대신합니다.",
    "co.xp.reduced": "모션 줄이기 설정이라 조작할 때만 화면을 다시 그립니다.",
    "co.xp.simulated": "체험관은 동작 방식을 보여 주는 시뮬레이션입니다. 실제 제품 엔진이나 실데이터를 돌리지 않습니다.",
    "co.proves": "증명하는 것",
    "co.enlarge": "크게 보기: {cap}",
    "co.lb.aria": "갤러리 크게 보기",
    "co.lb.close": "닫기",
    "co.lb.prev": "이전 화면",
    "co.lb.next": "다음 화면",
    "co.lb.count": "{i} / {n}",
    "co.bench.measured": "Measured",
    "co.bench.simulated": "Simulated",
    "co.bench.untagged": "태그 없음",
    "co.bench.nosource": "출처 없음",
    "co.bench.caveat": "Measured 는 기록된 실행과 출처가 있는 값이고, Simulated 는 모델이나 시뮬레이션이 낸 값입니다. 다른 제품과의 우열 비교가 아닙니다.",
    "co.now": "지금"
  },
  en: {
    "status.vision": "Vision",
    "co.navAria": "Company sections",
    "co.menu": "Sections",
    "co.menuAria": "Open the section list",
    "co.nav.overview": "Overview",
    "co.nav.products": "Products",
    "co.nav.solutions": "Solutions",
    "co.nav.technology": "Technology",
    "co.nav.architecture": "Architecture",
    "co.nav.experience": "Experience Center",
    "co.nav.gallery": "Product Gallery",
    "co.nav.benchmarks": "Benchmarks",
    "co.nav.research": "Research",
    "co.nav.business": "Business Model",
    "co.nav.roadmap": "Roadmap",
    "co.filterAria": "Filter products by status",
    "co.filter.all": "All",
    "co.filter.built": "Implemented",
    "co.filter.dev": "In development",
    "co.filter.vision": "Vision",
    "co.filterStatus": "Showing {m} of {n} products",
    "co.mix.title": "Implemented vs vision",
    "co.mix.aria": "{n} products: {built} implemented, {dev} in development, {vision} vision",
    "co.solTabs": "Solutions by industry",
    "co.codeAria": "Code sample, scrollable horizontally",
    "co.xp.loading": "Loading the 3D experience.",
    "co.xp.fallback": "3D is not available on this device, so a static drawing stands in.",
    "co.xp.reduced": "Reduced motion is on, so the view redraws only when you change a control.",
    "co.xp.simulated": "The experience center is a simulation of how the product behaves. It does not run the real engine or real data.",
    "co.proves": "What this proves",
    "co.enlarge": "Enlarge: {cap}",
    "co.lb.aria": "Gallery viewer",
    "co.lb.close": "Close",
    "co.lb.prev": "Previous screen",
    "co.lb.next": "Next screen",
    "co.lb.count": "{i} / {n}",
    "co.bench.measured": "Measured",
    "co.bench.simulated": "Simulated",
    "co.bench.untagged": "Untagged",
    "co.bench.nosource": "No source",
    "co.bench.caveat": "Measured means a recorded run with a source. Simulated means the output of a model or simulation. Neither is a ranking against other products.",
    "co.now": "Now"
  }
};

/* ---------------- 작은 도구 ---------------- */
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const pad2 = (n) => String(n).padStart(2, "0");
const fmt = (s, vars = {}) => String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
const el = (tag, attrs = {}, text) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") n.className = v; else n.setAttribute(k, v === true ? "" : v);
  }
  if (text != null) n.textContent = text;
  return n;
};
let uid = 0;
const ensureId = (n, prefix) => n.id || (n.id = `${prefix}-${++uid}`);

function mergeStrings(base, page) {
  const out = {};
  for (const lang of new Set([...Object.keys(base), ...Object.keys(page || {})])) {
    out[lang] = { ...(base[lang] || {}), ...((page || {})[lang] || {}) };
  }
  return out;
}

/* ---------------- 섹션 내비 + 스크롤 스파이 ---------------- */
const MOBILE_NAV = "(max-width: 759px)";

function navOffset() {
  const head = document.querySelector(".dv-head")?.getBoundingClientRect().height || 0;
  const nav = document.querySelector(".co-nav")?.getBoundingClientRect().height || 0;
  return head + nav;
}

function buildNav({ t, division }) {
  const sections = $$("[data-co-section]").filter((s) => s.id);
  if (!sections.length) return null;
  let host = document.querySelector(".co-nav");
  if (!host) {
    host = el("nav", { class: "co-nav" });
    (document.querySelector(".dv-head") || document.body.firstElementChild).after(host);
  }
  host.setAttribute("aria-label", t("co.navAria"));
  const total = sections.length;
  const label = (s) => t(`co.nav.${s.dataset.coSection}`);

  const inner = el("div", { class: "co-nav__in" });
  const brand = el("a", { class: "co-nav__brand", href: `#${sections[0].id}` }, division.name || "");
  const toggle = el("button", { type: "button", class: "co-nav__toggle", "aria-expanded": "false", "aria-controls": "co-nav-list", "aria-label": t("co.menuAria") });
  const tk = el("span", { class: "co-nav__tk" }, t("co.menu"));
  const cur = el("span", { class: "co-nav__cur" });
  const cnt = el("span", { class: "co-nav__cnt" });
  toggle.append(tk, cur, cnt, el("span", { class: "co-nav__chev", "aria-hidden": "true" }));
  const list = el("ol", { class: "co-nav__list", id: "co-nav-list" });
  const links = sections.map((s, i) => {
    const a = el("a", { class: "co-nav__a", href: `#${s.id}` });
    a.append(el("span", { class: "co-nav__no", "aria-hidden": "true" }, pad2(i + 1)), el("span", { class: "co-nav__lbl" }, label(s)));
    const li = el("li");
    li.append(a);
    list.append(li);
    return a;
  });
  inner.append(brand, toggle, list);
  host.replaceChildren(inner);

  // 섹션 번호 자동 채우기: <p class="dv-sec__no" data-co-no></p>
  sections.forEach((s, i) => {
    const no = s.querySelector("[data-co-no]");
    if (no && !no.textContent.trim()) no.textContent = `${pad2(i + 1)} · ${label(s)}`;
  });

  const setOpen = (open) => {
    host.dataset.open = open ? "1" : "0";
    toggle.setAttribute("aria-expanded", String(open));
  };
  setOpen(false);
  toggle.addEventListener("click", () => setOpen(host.dataset.open !== "1"));
  list.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  host.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && host.dataset.open === "1") { setOpen(false); toggle.focus(); }
  });
  document.addEventListener("click", (e) => { if (host.dataset.open === "1" && !host.contains(e.target)) setOpen(false); });

  let active = -1;
  const activate = (i) => {
    if (i === active || i < 0) return;
    active = i;
    links.forEach((a, k) => (k === i ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current")));
    cur.textContent = label(sections[i]);
    cnt.textContent = `${pad2(i + 1)} / ${pad2(total)}`;
    host.dataset.active = sections[i].dataset.coSection;
    // 가로 목록이 넘치면 활성 항목을 가운데로 (페이지 세로 스크롤은 건드리지 않는다)
    if (!matchMedia(MOBILE_NAV).matches && list.scrollWidth > list.clientWidth + 1) {
      const a = links[i];
      list.scrollTo({ left: a.offsetLeft - (list.clientWidth - a.offsetWidth) / 2, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  };
  activate(0);
  const spy = scrollSpy(sections, activate);
  return { host, sections, links, get active() { return active; }, activate, disconnect: spy };
}

/* 화면 위쪽 25% 선을 지난 마지막 섹션이 활성. 페이지 끝에 닿으면 마지막 섹션.
   트리거는 1px 띠 IntersectionObserver(선을 넘는 순간) + 푸터 관찰 + scrollend 한 번.
   스크롤마다 도는 핸들러는 없고, 판정은 rAF 한 번에 위치를 읽어 한다. */
function scrollSpy(sections, activate) {
  let raf = 0;
  const compute = () => {
    raf = 0;
    const line = navOffset() + innerHeight * 0.25;
    let i = 0;
    sections.forEach((s, k) => { if (s.getBoundingClientRect().top <= line) i = k; });
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    activate(atEnd ? sections.length - 1 : i);
  };
  // IO·scrollend 콜백은 이미 레이아웃 이후라 바로 판정한다(rAF를 기다리면 바쁜 메인 스레드에서 한 박자 늦는다).
  const schedule = () => { if (raf) { cancelAnimationFrame(raf); } compute(); };

  let band = null;
  const arm = () => {
    band?.disconnect();
    const top = Math.round(navOffset() + innerHeight * 0.25);
    const bottom = Math.max(0, innerHeight - top - 1);
    band = new IntersectionObserver(schedule, { rootMargin: `-${top}px 0px -${bottom}px 0px`, threshold: 0 });
    sections.forEach((s) => band.observe(s));
  };
  arm();
  let rz = 0;
  addEventListener("resize", () => { if (!rz) rz = requestAnimationFrame(() => { rz = 0; arm(); schedule(); }); });
  addEventListener("scrollend", schedule, { passive: true });

  const foot = document.querySelector(".dv-foot");
  const end = foot ? new IntersectionObserver(schedule, { threshold: [0, 0.5, 1] }) : null;
  if (foot) end.observe(foot);
  schedule();
  return () => { band?.disconnect(); end?.disconnect(); removeEventListener("scrollend", schedule); };
}

/* ---------------- 제품 라인업 + 상태 필터 + 구현/비전 비율 ---------------- */
function productsOf(root) {
  return $$(".co-product[data-status]", root).map((li) => ({ li, group: STATUS_GROUP[li.dataset.status] || "vision" }));
}

function ensureBadge(host, status, t, slot) {
  let b = host.querySelector(":scope .dv-badge[data-status]");
  if (!b) {
    b = el("span", { class: "dv-badge", "data-status": status });
    let box = host.querySelector(slot);
    if (!box) { box = el("span", { class: slot.slice(1) }); host.append(box); }
    box.append(b);
  }
  if (!b.textContent.trim()) b.textContent = t(`status.${b.dataset.status}`);
  return b;
}

function lineup(t) {
  const roots = $$("[data-co-lineup]");
  roots.forEach((root) => {
    const items = productsOf(root);
    items.forEach(({ li }) => ensureBadge(li, li.dataset.status, t, ".co-product__st"));
    if (items.length < 2) return;
    const counts = { all: items.length };
    GROUPS.forEach((g) => (counts[g] = items.filter((x) => x.group === g).length));

    const bar = el("div", { class: "co-filter", role: "group", "aria-label": t("co.filterAria") });
    const status = el("p", { class: "co-filter__status", role: "status", "aria-live": "polite" });
    const buttons = ["all", ...GROUPS].filter((g) => g === "all" || counts[g] > 0).map((g) => {
      const b = el("button", { type: "button", class: "co-filter__b", "data-group": g, "aria-pressed": String(g === "all") });
      b.append(el("span", {}, t(`co.filter.${g}`)), el("span", { class: "co-filter__n", "aria-hidden": "true" }, String(counts[g])));
      return b;
    });
    bar.append(...buttons);
    const apply = (g) => {
      let shown = 0;
      items.forEach(({ li, group }) => {
        const on = g === "all" || group === g;
        li.hidden = !on;
        if (on) shown++;
      });
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.group === g)));
      root.dataset.filter = g;
      status.textContent = fmt(t("co.filterStatus"), { n: items.length, m: shown });
    };
    bar.addEventListener("click", (e) => { const b = e.target.closest(".co-filter__b"); if (b) apply(b.dataset.group); });
    root.prepend(bar, status);
    apply("all");
  });
  return roots;
}

/* <div data-co-statusmix></div> 에 라인업 전체의 상태 비율을 그린다. 숫자는 HTML 의 data-status 에서 센다. */
function statusMix(t) {
  const items = productsOf(document);
  $$("[data-co-statusmix]").forEach((host) => {
    if (!items.length) return;
    const c = Object.fromEntries(GROUPS.map((g) => [g, items.filter((x) => x.group === g).length]));
    host.classList.add("co-mix");
    host.setAttribute("role", "img");
    host.setAttribute("aria-label", fmt(t("co.mix.aria"), { n: items.length, ...c }));
    const bar = el("div", { class: "co-mix__bar", "aria-hidden": "true" });
    const legend = el("ul", { class: "co-mix__legend", "aria-hidden": "true" });
    GROUPS.forEach((g) => {
      if (!c[g]) return;
      const seg = el("span", { class: "co-mix__seg", "data-group": g });
      seg.style.flexGrow = String(c[g]);
      bar.append(seg);
      const li = el("li", { "data-group": g });
      li.append(el("span", { class: "co-mix__n" }, String(c[g])), el("span", { class: "co-mix__k" }, t(`co.filter.${g}`)));
      legend.append(li);
    });
    host.replaceChildren(el("p", { class: "co-mix__t", "aria-hidden": "true" }, t("co.mix.title")), bar, legend);
  });
}

/* ---------------- 산업별 솔루션 탭 ---------------- */
/* <div class="co-solutions" data-co-switcher> 안의 [data-co-industry] 패널들을 탭으로 바꾼다.
   탭 이름은 패널 첫 제목(h3)의 글자. JS 가 없으면 패널이 차례로 다 보인다. */
function switchers(t) {
  $$("[data-co-switcher]").forEach((root) => {
    const panels = $$(":scope > [data-co-industry]", root);
    if (panels.length < 2) return;
    const tabs = el("div", { class: "co-tabs", role: "tablist", "aria-label": root.dataset.coLabel || t("co.solTabs") });
    const btns = panels.map((p, i) => {
      ensureId(p, "co-panel");
      const name = p.querySelector("h3, h4")?.textContent.trim() || p.dataset.coIndustry;
      const b = el("button", { type: "button", class: "co-tabs__b", role: "tab", id: `${p.id}-tab`, "aria-controls": p.id });
      b.append(el("span", { class: "co-tabs__no", "aria-hidden": "true" }, pad2(i + 1)), el("span", { class: "co-tabs__lbl" }, name));
      p.setAttribute("role", "tabpanel");
      p.setAttribute("aria-labelledby", b.id);
      p.tabIndex = 0;
      return b;
    });
    tabs.append(...btns);
    const select = (i, focus) => {
      btns.forEach((b, k) => {
        const on = k === i;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
      });
      root.dataset.active = panels[i].dataset.coIndustry;
      if (focus) btns[i].focus();
    };
    tabs.addEventListener("click", (e) => { const b = e.target.closest(".co-tabs__b"); if (b) select(btns.indexOf(b)); });
    tabs.addEventListener("keydown", (e) => {
      const i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      const n = btns.length;
      const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
      if (to == null) return;
      e.preventDefault();
      select((to + n) % n, true);
    });
    root.prepend(tabs);
    root.classList.add("is-tabbed");
    select(Math.max(0, panels.findIndex((p) => p.hasAttribute("data-co-default"))), false);
  });
}

/* ---------------- 기술 콜아웃: 넘치는 코드는 키보드로도 스크롤 ---------------- */
function callouts(t) {
  $$(".co-callout pre").forEach((pre) => {
    pre.tabIndex = 0;
    pre.setAttribute("role", "region");
    if (!pre.hasAttribute("aria-label")) {
      const cap = pre.closest(".co-callout")?.querySelector(".co-callout__cap")?.textContent.trim();
      pre.setAttribute("aria-label", cap ? `${cap} · ${t("co.codeAria")}` : t("co.codeAria"));
    }
  });
}

/* ---------------- 벤치마크: measured / simulated 태그는 필수 ---------------- */
function benchmarks(t) {
  $$(".co-bench").forEach((root) => {
    $$("tbody tr", root).forEach((tr) => {
      const tag = tr.dataset.coTag;
      const ok = tag === "measured" || tag === "simulated";
      let cell = tr.querySelector(".co-bench__tag");
      if (!cell) { cell = el("td", { class: "co-bench__tag" }); tr.append(cell); }
      if (!cell.querySelector(".co-tag")) {
        cell.append(el("span", { class: "co-tag", "data-tag": ok ? tag : "untagged" }, t(ok ? `co.bench.${tag}` : "co.bench.untagged")));
      }
      if (!ok) {
        tr.dataset.coInvalid = "untagged";
        console.warn(`[company-kit] benchmark row without data-co-tag="measured|simulated": ${tr.textContent.trim().slice(0, 60)}`);
      }
      const src = tr.querySelector(".co-bench__src");
      if (tag === "measured" && (!src || !src.textContent.trim())) {
        tr.dataset.coInvalid = "nosource";
        if (src) src.append(el("span", { class: "co-tag", "data-tag": "untagged" }, t("co.bench.nosource")));
        console.warn(`[company-kit] measured benchmark row without a source: ${tr.textContent.trim().slice(0, 60)}`);
      }
    });
    let cav = root.querySelector(".co-bench__caveat");
    if (!cav) { cav = el("p", { class: "co-bench__caveat" }); root.append(cav); }
    if (!cav.textContent.trim()) cav.textContent = t("co.bench.caveat");
  });
}

/* ---------------- 로드맵: 배지 + "지금" 표식 ---------------- */
function roadmap(t) {
  $$(".co-roadmap").forEach((ol) => {
    let past = true;
    $$(":scope > .co-mile", ol).forEach((li) => {
      if (li.dataset.status) ensureBadge(li, li.dataset.status, t, ".co-mile__st");
      if (li.hasAttribute("data-co-now")) {
        past = false;
        if (!li.querySelector(".co-mile__now")) li.prepend(el("span", { class: "co-mile__now" }, t("co.now")));
        li.dataset.phase = "now";
      } else {
        li.dataset.phase = past ? "past" : "future";
      }
    });
  });
}

/* ---------------- 연구 목록: 상태 배지 ---------------- */
function research(t) {
  $$(".co-paper[data-status]").forEach((li) => ensureBadge(li, li.dataset.status, t, ".co-paper__meta"));
}

/* ---------------- 갤러리 + 라이트박스 ---------------- */
function gallery(t) {
  const shots = $$(".co-shot");
  if (!shots.length) return null;
  const items = shots.map((li) => {
    const media = li.querySelector("img, video");
    const cap = li.querySelector(".co-shot__cap")?.textContent.trim() || media?.getAttribute("alt") || "";
    const proves = li.querySelector(".co-shot__proves");
    if (!proves || !proves.textContent.trim()) console.warn(`[company-kit] gallery item without .co-shot__proves: ${cap}`);
    else proves.dataset.k = t("co.proves");
    if (media?.tagName === "IMG") {
      if (!media.hasAttribute("loading")) media.loading = "lazy";
      if (!media.hasAttribute("decoding")) media.decoding = "async";
    } else if (media?.tagName === "VIDEO" && !media.hasAttribute("preload")) {
      media.preload = "none";
    }
    return { li, media, cap, proves: proves?.textContent.trim() || "" };
  });

  const dlg = el("dialog", { class: "co-lb", "aria-label": t("co.lb.aria") });
  const box = el("div", { class: "co-lb__in" });
  const stage = el("div", { class: "co-lb__media" });
  const count = el("p", { class: "co-lb__count" });
  const cap = el("p", { class: "co-lb__cap" });
  const proves = el("p", { class: "co-lb__proves", "data-k": t("co.proves") });
  const meta = el("div", { class: "co-lb__meta" });
  meta.append(count, cap, proves);
  const prev = el("button", { type: "button", class: "co-lb__b", "data-dir": "-1", "aria-label": t("co.lb.prev") }, "←");
  const next = el("button", { type: "button", class: "co-lb__b", "data-dir": "1", "aria-label": t("co.lb.next") }, "→");
  const close = el("button", { type: "button", class: "co-lb__b co-lb__close", "aria-label": t("co.lb.close") }, "×");
  const ctl = el("div", { class: "co-lb__ctl" });
  ctl.append(prev, next, close);
  box.append(stage, meta, ctl);
  dlg.append(box);
  document.body.append(dlg);

  let at = 0;
  let opener = null;
  const show = (i) => {
    at = (i + items.length) % items.length;
    const it = items[at];
    stage.replaceChildren();
    if (it.media?.tagName === "VIDEO") {
      const v = el("video", { controls: true, playsinline: true, preload: "metadata", poster: it.media.getAttribute("poster") });
      $$("source", it.media).forEach((s) => v.append(s.cloneNode()));
      if (it.media.getAttribute("src")) v.src = it.media.currentSrc || it.media.getAttribute("src");
      stage.append(v);
    } else if (it.media) {
      const src = it.media.dataset.full || it.media.currentSrc || it.media.getAttribute("src");
      stage.append(el("img", { src, alt: it.media.getAttribute("alt") || "", decoding: "async" }));
    }
    count.textContent = fmt(t("co.lb.count"), { i: at + 1, n: items.length });
    cap.textContent = it.cap;
    proves.textContent = it.proves;
    proves.hidden = !it.proves;
    const solo = items.length < 2;
    prev.hidden = solo;
    next.hidden = solo;
  };
  const open = (i, from) => {
    opener = from || document.activeElement;
    show(i);
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    close.focus();
  };
  const shut = () => {
    stage.querySelector("video")?.pause();
    if (dlg.open) dlg.close();
  };
  dlg.addEventListener("close", () => { stage.replaceChildren(); opener?.focus?.(); });
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) return shut();
    const b = e.target.closest(".co-lb__b");
    if (!b) return;
    if (b === close) shut(); else show(at + Number(b.dataset.dir));
  });
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); show(at + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); show(at - 1); }
  });

  items.forEach((it, i) => {
    const frame = it.li.querySelector(".co-shot__frame") || it.media?.parentElement;
    if (!frame) return;
    frame.classList.add("co-shot__frame");
    const b = el("button", { type: "button", class: "co-shot__open", "aria-label": fmt(t("co.enlarge"), { cap: it.cap }) });
    b.append(el("span", { "aria-hidden": "true" }, "⤢"));
    b.addEventListener("click", () => open(i, b));
    frame.append(b);
    if (it.media?.tagName === "IMG") it.media.addEventListener("click", () => open(i, b));
  });
  return { open, close: shut, get count() { return items.length; } };
}

/* ---------------- 체험관 3D ----------------
   마크업:
     <div class="co-xp" data-co-xp>
       <div class="co-xp__stage"> <div class="co-xp__fallback">정적 SVG</div> <canvas class="co-xp__canvas"></canvas> </div>
       <form class="co-xp__panel"> ...[data-co-control="name"] 입력들, [data-co-action="name"] 버튼, output[data-co-readout="name"] </form>
     </div>
   씬 모듈 계약 (division-kit 의 mount 와 같고 조작 훅이 더 있다):
     export default function mount(ctx) -> { render(time, dt), resize?(w,h), setControl?(name, value, all), action?(name), dispose?() }
     ctx = { THREE, renderer, canvas, width, height, reducedMotion, isMobile, lang, accent, accent2, color(var),
             controls: {name: value}, readout(name, text), t }
   진짜 제품 엔진이 아니면 시뮬레이션 고지가 자동으로 붙는다 (data-co-real 로만 끌 수 있다). */
const xpState = { state: "idle", frames: 0, error: null };

function readControls(root) {
  const out = {};
  $$("[data-co-control]", root).forEach((n) => {
    const k = n.dataset.coControl;
    if (n.type === "radio") { if (n.checked) out[k] = n.value; return; }
    if (n.type === "checkbox") { out[k] = n.checked; return; }
    out[k] = n.type === "range" || n.type === "number" ? Number(n.value) : n.value;
  });
  return out;
}

function experience(t, { mount, lang }) {
  const root = document.querySelector("[data-co-xp]");
  if (!root) return null;
  const stage = root.querySelector(".co-xp__stage");
  const canvas = root.querySelector(".co-xp__canvas");
  const panel = root.querySelector(".co-xp__panel");
  const reduced = prefersReducedMotion();
  let status = root.querySelector(".co-xp__status");
  if (!status) { status = el("p", { class: "co-xp__status", role: "status" }); stage?.after(status); }
  if (!root.hasAttribute("data-co-real") && !root.querySelector(".dv-note[data-illustrative]")) {
    (panel || root).append(el("p", { class: "dv-note", "data-illustrative": "" }, t("co.xp.simulated")));
  }
  panel?.addEventListener("submit", (e) => e.preventDefault());

  const readouts = Object.fromEntries($$("output[data-co-readout]", root).map((o) => [o.dataset.coReadout, o]));
  const echo = () => {
    $$("[data-co-control]", root).forEach((n) => {
      const o = readouts[n.dataset.coControl];
      if (o && !o.dataset.coOwned && (n.type === "range" || n.type === "number")) o.textContent = `${n.value}${n.dataset.coUnit || ""}`;
    });
  };
  echo();

  const set = (s, msg) => {
    root.dataset.xp = s;
    xpState.state = s;
    status.textContent = msg || "";
  };
  set("idle");
  const fail = (why, err) => {
    xpState.error = why;
    set("fallback", t("co.xp.fallback"));
    if (err) console.warn(`[company-kit] experience fallback: ${why}`, err?.message || err);
  };
  if (!mount || !stage || !canvas) { fail("no scene"); return { root, state: xpState }; }
  if (!hasWebGL()) { fail("no webgl"); return { root, state: xpState }; }

  let started = false;
  const io = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting || started) return;
    started = true;
    io.disconnect();
    runExperience({ root, stage, canvas, mount, lang, t, reduced, readouts, echo, set, fail }).catch((e) => fail("unexpected", e));
  }, { rootMargin: "300px 0px" });
  io.observe(stage);
  return { root, state: xpState };
}

async function runExperience({ root, stage, canvas, mount, lang, t, reduced, readouts, echo, set, fail }) {
  set("loading", t("co.xp.loading"));
  let THREE, mod, renderer, api;
  try {
    [THREE, mod] = await Promise.all([import("three"), typeof mount === "function" ? mount() : mount]);
  } catch (e) { return fail("load failed", e); }
  const fn = mod?.default || mod?.mount || (typeof mod === "function" ? mod : null);
  if (!fn) return fail("scene module has no default export");

  const mobile = matchMedia("(max-width: 820px), (pointer: coarse)").matches;
  const size = () => {
    const r = stage.getBoundingClientRect();
    return { w: Math.max(1, Math.round(r.width)), h: Math.max(1, Math.round(r.height)) };
  };
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
    const { w, h } = size();
    renderer.setSize(w, h, false);
    api = await fn({
      THREE, renderer, canvas, width: w, height: h, reducedMotion: reduced, isMobile: mobile, lang, t,
      accent: cssColor("--co-accent"), accent2: cssColor("--co-accent-2"), color: (v) => cssColor(v),
      controls: readControls(root),
      readout: (name, text) => { const o = readouts[name]; if (o) { o.dataset.coOwned = "1"; o.textContent = text; } }
    });
    if (!api || typeof api.render !== "function") throw new Error("mount() must return { render }");
  } catch (e) {
    renderer?.dispose?.();
    return fail("mount failed", e);
  }

  let visible = true, shown = !document.hidden, raf = 0, dead = false, last = performance.now();
  const frame = (now) => {
    raf = 0;
    if (dead) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    try { api.render(now / 1000, dt); xpState.frames++; } catch (e) { dead = true; return fail("render failed", e); }
    if (!reduced && visible && shown) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!dead && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
  const redraw = () => { if (reduced || !visible || !shown) frame(performance.now()); };

  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !reduced) kick(); else stop(); });
  io.observe(stage);
  document.addEventListener("visibilitychange", () => { shown = !document.hidden; if (shown && visible && !reduced) kick(); else stop(); });
  let rz = 0;
  const ro = new ResizeObserver(() => {
    if (rz) return;
    rz = requestAnimationFrame(() => { rz = 0; const { w, h } = size(); renderer.setSize(w, h, false); api.resize?.(w, h); redraw(); });
  });
  ro.observe(stage);
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); dead = true; stop(); fail("context lost"); });

  root.addEventListener("input", (e) => {
    const n = e.target.closest("[data-co-control]");
    if (!n) return;
    echo();
    const all = readControls(root);
    api.setControl?.(n.dataset.coControl, all[n.dataset.coControl], all);
    redraw();
  });
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-co-action]");
    if (!b) return;
    // reset 은 폼 값도 기본값으로 되돌린다 (씬은 되돌린 값을 받는다)
    if (b.dataset.coAction === "reset") { b.closest("form")?.reset(); echo(); }
    api.action?.(b.dataset.coAction, readControls(root));
    redraw();
  });

  set("live", reduced ? t("co.xp.reduced") : "");
  frame(performance.now());
  return { api, dispose() { dead = true; stop(); io.disconnect(); ro.disconnect(); api.dispose?.(); renderer.dispose(); } };
}

/* ---------------- 진입점 ---------------- */
/**
 * initCompany({ slug, strings, division, mountScene, experience, sceneHost })
 *   slug        divisions.js 의 slug (등록부 밖이면 division 으로 표시값을 준다)
 *   strings     { ko: {...}, en: {...} } — division-kit 규약 그대로. co.* 키로 키트 문구도 덮어쓸 수 있다
 *   division    등록부 밖 페이지용 { name, tag, kr, group }
 *   mountScene  히어로 3D (division-kit 이 소유: 루프 · 폴백 · window.__dv)
 *   experience  체험관 3D: () => import("./experience.js")  (없으면 정적 폴백만)
 * 반환: division-kit 의 page 핸들 + { nav, gallery, experience }
 */
export function initCompany({ slug, strings = {}, division, mountScene, experience: xpMount, sceneHost } = {}) {
  document.body.classList.add("co");
  const page = initPage({ slug, strings: mergeStrings(CO_UI, strings), mountScene, division, sceneHost });
  const { t } = page;
  const nav = buildNav(page);
  lineup(t);
  statusMix(t);
  switchers(t);
  callouts(t);
  benchmarks(t);
  research(t);
  roadmap(t);
  const gal = gallery(t);
  const xp = experience(t, { mount: xpMount, lang: page.lang });
  window.__co = {
    get nav() { return nav?.active ?? -1; },
    get xp() { return { ...xpState }; },
    sections: nav?.sections.map((s) => s.dataset.coSection) ?? []
  };
  return { ...page, nav, gallery: gal, experience: xp };
}
