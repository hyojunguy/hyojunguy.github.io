/* 디비전 페이지 공용 런타임.
   한 페이지가 하는 일은 문구와 3D 씬 하나뿐이다. 나머지(언어, 헤더, 이전/다음,
   WebGL 판정, three 동적 로드, 폴백, 화면 밖 정지, DPR 상한, 리사이즈, 스크롤 진행률)는
   여기서 한 번만 한다.

   언어 규약은 i18n.js 와 같다: ?lang= > localStorage("hh-lang") > ko,
   문구 치환 속성도 같다: data-i18n / data-i18n-html / data-i18n-attr="attr:key|attr:key".
   i18n.js 를 import 하지 않는 이유: 그 파일의 메인 사이트 문구 사전까지 디비전 페이지로
   실려 나간다. 규약만 따르고 사전은 페이지가 가져온다. */

import { DIVISIONS, TOTAL, bySlug, groupOf, neighbors } from "./divisions.js";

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

export function langHref(lang) {
  const u = new URL(location.href);
  u.searchParams.set("lang", lang);
  return u.pathname + u.search + u.hash;
}

/* 키트가 소유하는 껍데기 문구. 페이지 문구가 같은 키를 주면 페이지가 이긴다. */
const KIT_UI = {
  ko: {
    "kit.skip": "본문으로 건너뛰기",
    "kit.navAria": "디비전 탐색",
    "kit.back": "Universe",
    "kit.backAria": "전체 디비전 우주로 돌아가기",
    "kit.prev": "이전 디비전",
    "kit.next": "다음 디비전",
    "kit.langAria": "언어 선택",
    "kit.footNav": "사이트",
    "kit.footHome": "Universe",
    "kit.footTech": "기술 카탈로그",
    "kit.footDemos": "데모",
    "kit.footNote": "한효정 · AI Systems Architect",
    "status.shipped": "Shipped",
    "status.prototype": "Working prototype",
    "status.dev": "In development",
    "status.roadmap": "Roadmap",
    "kit.illustrative": "예시 화면입니다. 실제 엔진을 돌리지 않고 동작 방식을 보여주기 위해 만든 시뮬레이션입니다.",
    "kit.benchCaveat": "제품과 UX 수준을 맞추기 위해 참고하는 기준점입니다. 성능 비교나 우위 주장이 아닙니다.",
    "kit.archScroll": "아키텍처 다이어그램, 가로로 스크롤할 수 있습니다"
  },
  en: {
    "kit.skip": "Skip to content",
    "kit.navAria": "Division navigation",
    "kit.back": "Universe",
    "kit.backAria": "Back to the division universe",
    "kit.prev": "Previous division",
    "kit.next": "Next division",
    "kit.langAria": "Language",
    "kit.footNav": "Site",
    "kit.footHome": "Universe",
    "kit.footTech": "Tech catalog",
    "kit.footDemos": "Demos",
    "kit.footNote": "Hyojung Han · AI Systems Architect",
    "status.shipped": "Shipped",
    "status.prototype": "Working prototype",
    "status.dev": "In development",
    "status.roadmap": "Roadmap",
    "kit.illustrative": "Illustrative demo. It simulates how the system behaves and does not run the real engine.",
    "kit.benchCaveat": "Reference points for the product and UX bar we hold ourselves to. Not a performance comparison or a superiority claim.",
    "kit.archScroll": "Architecture diagram, scrollable horizontally"
  }
};

function makeLookup(lang, strings) {
  const page = strings || {};
  return (key) => page[lang]?.[key] ?? KIT_UI[lang]?.[key] ?? page.ko?.[key] ?? KIT_UI.ko[key];
}
const makeT = (lookup) => (key) => lookup(key) ?? key;

/* HTML 에는 한국어가 그대로 있다. JS 가 죽어도 한국어 페이지는 읽힌다. */
/* 사전에 없는 키는 건드리지 않는다: HTML 의 한국어 원문이 그대로 남는다. */
function applyStrings(lookup, t, lang, root = document) {
  document.documentElement.lang = lang;
  root.querySelectorAll("[data-i18n]").forEach((n) => {
    const v = lookup(n.dataset.i18n);
    if (v != null) n.textContent = v;
    else if (lang !== "ko") console.warn(`[division-kit] missing ${lang} string: ${n.dataset.i18n}`);
  });
  root.querySelectorAll("[data-i18n-html]").forEach((n) => {
    const v = lookup(n.dataset.i18nHtml);
    if (v != null) n.innerHTML = v;
  });
  root.querySelectorAll("[data-i18n-attr]").forEach((n) => {
    n.dataset.i18nAttr.split("|").forEach((pair) => {
      const [attr, key] = pair.split(":");
      const v = attr && key ? lookup(key) : null;
      if (v != null) n.setAttribute(attr, v);
    });
  });
  // 상태 배지: 비어 있으면 표준 라벨을 채운다 (표기 통일)
  root.querySelectorAll(".dv-badge[data-status]").forEach((b) => {
    if (!b.textContent.trim()) b.textContent = t(`status.${b.dataset.status}`);
  });
  root.querySelectorAll(".dv-note[data-illustrative]").forEach((n) => {
    if (!n.textContent.trim()) n.textContent = t("kit.illustrative");
  });
  root.querySelectorAll(".dv-bench__caveat").forEach((n) => {
    if (!n.textContent.trim()) n.textContent = t("kit.benchCaveat");
  });
  root.querySelectorAll(".dv-arch__canvas").forEach((n) => {
    n.setAttribute("tabindex", "0");
    n.setAttribute("role", "region");
    if (!n.hasAttribute("aria-label")) n.setAttribute("aria-label", t("kit.archScroll"));
  });

  if (lang === "en") {
    const title = t("meta.title");
    const desc = t("meta.desc");
    if (title !== "meta.title") document.title = title;
    if (desc !== "meta.desc") {
      document.querySelector('meta[name="description"]')?.setAttribute("content", desc);
      document.querySelector('meta[property="og:description"]')?.setAttribute("content", desc);
    }
    if (title !== "meta.title") document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
  }
}

/* ---------------- 헤더 / 등록부 값 채우기 ---------------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad2 = (n) => String(n).padStart(2, "0");

function withLang(url, lang) {
  return lang === "en" ? `${url}?lang=en` : url;
}

function renderHeader(host, { division, t, lang }) {
  if (!host) return;
  const group = groupOf(division.group);
  const { prev, next } = neighbors(division.slug);
  const pagerLink = (d, dir) => {
    const label = t(dir === "prev" ? "kit.prev" : "kit.next");
    const glyph = dir === "prev" ? "←" : "→";
    if (!d) {
      return `<span class="dv-pager__b" aria-disabled="true" aria-label="${esc(label)}" role="link"><span aria-hidden="true">${glyph}</span></span>`;
    }
    const name = `<span class="dv-pager__name">${esc(d.name)}</span>`;
    const inner = dir === "prev"
      ? `<span aria-hidden="true">${glyph}</span>${name}`
      : `${name}<span aria-hidden="true">${glyph}</span>`;
    return `<a class="dv-pager__b" rel="${dir}" href="${withLang(d.url, lang)}" aria-label="${esc(`${label}: ${d.name}`)}">${inner}</a>`;
  };
  const idx = division.index ? `${pad2(division.index)} / ${pad2(TOTAL)}` : "";

  host.innerHTML = `
    <nav class="dv-head__in" aria-label="${esc(t("kit.navAria"))}">
      <a class="dv-back" href="${withLang("/", lang)}" aria-label="${esc(t("kit.backAria"))}">
        <span class="dv-back__glyph" aria-hidden="true">←</span><span class="dv-back__label">${esc(t("kit.back"))}</span>
      </a>
      <p class="dv-crumb">
        ${idx ? `<span class="dv-crumb__idx">${idx}</span>` : ""}
        <span class="dv-crumb__group">${esc(group ? (lang === "en" ? group.title : `${group.title} · ${group.kr}`) : "")}</span>
      </p>
      ${prev || next ? `<div class="dv-pager">${pagerLink(prev, "prev")}${pagerLink(next, "next")}</div>` : ""}
      <div class="langpick"></div>
    </nav>`;

  const pick = host.querySelector(".langpick");
  pick.setAttribute("role", "group");
  pick.setAttribute("aria-label", t("kit.langAria"));
  pick.innerHTML = SUPPORTED.map(
    (l) => `<a class="langpick__b" href="${langHref(l)}" hreflang="${l}" lang="${l}" aria-current="${String(l === lang)}">${l === "ko" ? "한국어" : "EN"}</a>`
  ).join("");
}

function renderFooter(host, { t, lang }) {
  if (!host || host.dataset.custom === "1") return;
  host.innerHTML = `
    <div class="dv-foot__in">
      <p>${esc(t("kit.footNote"))}</p>
      <nav class="dv-foot__nav" aria-label="${esc(t("kit.footNav"))}">
        <a href="${withLang("/", lang)}">${esc(t("kit.footHome"))}</a>
        <a href="${withLang("/tech.html", lang)}">${esc(t("kit.footTech"))}</a>
        <a href="${withLang("/demos.html", lang)}">${esc(t("kit.footDemos"))}</a>
      </nav>
    </div>`;
}

/* data-dv="name|tag|kr|group|groupKr|index" 자리에 등록부 값을 넣는다 */
function fillRegistry(division, lang) {
  const group = groupOf(division.group);
  const values = {
    name: division.name,
    tag: division.tag,
    kr: lang === "en" ? "" : division.kr, // 한국어 부제는 영어 페이지에서 숨긴다
    group: group?.title ?? "",
    groupKr: lang === "en" ? "" : group?.kr ?? "",
    index: division.index ? `${pad2(division.index)} / ${pad2(TOTAL)}` : ""
  };
  document.querySelectorAll("[data-dv]").forEach((n) => {
    const v = values[n.dataset.dv];
    if (v != null) n.textContent = v;
  });
}

/* ---------------- 환경 ---------------- */
export const prefersReducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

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

const isNarrow = () => matchMedia("(max-width: 820px), (pointer: coarse)").matches;

/* CSS 토큰을 three.js 가 읽는 #rrggbb 로. oklch 는 THREE.Color 가 못 읽는다.
   캔버스에 칠해서 브라우저가 sRGB 로 변환한 값을 그대로 읽는다. */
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

/* ---------------- 스크롤 진행률 (IntersectionObserver 기반) ----------------
   스크롤 핸들러를 걸지 않는다. 스텝마다 촘촘한 threshold 를 걸어 교차가 바뀔 때만
   rAF 한 번으로 섹션 진행률을 다시 계산한다. */
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const THRESHOLDS = Array.from({ length: 41 }, (_, i) => i / 40);

export function cinematic(section, { onStep, onProgress } = {}) {
  if (!section) return null;
  const steps = [...section.querySelectorAll(".dv-step")];
  const subs = new Set();
  if (onProgress) subs.add(onProgress);
  let progress = 0;
  let step = -1;
  let raf = 0;

  const compute = () => {
    raf = 0;
    const vh = innerHeight;
    const r = section.getBoundingClientRect();
    const span = Math.max(1, r.height - vh);
    const p = clamp01(-r.top / span);
    // 활성 스텝: 화면 55% 선을 넘은 마지막 스텝
    let s = -1;
    steps.forEach((el, i) => { if (el.getBoundingClientRect().top < vh * 0.55) s = i; });
    if (s < 0 && steps.length && r.top < vh) s = 0;
    if (s !== step) {
      steps.forEach((el, i) => el.classList.toggle("is-active", i === s));
      section.dataset.step = String(s);
      step = s;
      onStep?.(s, steps[s]);
    }
    if (Math.abs(p - progress) > 0.0005 || p === 0 || p === 1) {
      progress = p;
      section.style.setProperty("--p", p.toFixed(4));
      subs.forEach((fn) => fn(p, step));
    }
  };

  const io = new IntersectionObserver(() => { if (!raf) raf = requestAnimationFrame(compute); }, { threshold: THRESHOLDS });
  io.observe(section);
  steps.forEach((el) => io.observe(el));
  compute();

  return {
    get progress() { return progress; },
    get step() { return step; },
    subscribe(fn) { subs.add(fn); fn(progress, step); return () => subs.delete(fn); },
    disconnect() { io.disconnect(); subs.clear(); if (raf) cancelAnimationFrame(raf); }
  };
}

/* [data-reveal] 요소를 처음 보일 때 한 번 드러낸다 */
export function reveal(root = document) {
  const els = [...root.querySelectorAll("[data-reveal]")];
  if (!els.length) return;
  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    els.forEach((e) => e.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  els.forEach((e) => io.observe(e));
}

/* ---------------- 3D 씬 ---------------- */
/* 씬 모듈 계약:
     export default function mount(ctx) -> { render(time, dt), resize?(w, h), setProgress?(p), dispose?() }
   ctx = { THREE, renderer, canvas, width, height, reducedMotion, isMobile, lang, accent, color(varName) }
   씬은 render() 안에서 renderer.render(scene, camera) 를 직접 부른다.
   루프, 화면 밖 정지, 리사이즈, DPR 은 키트 소유. */
const state = { frames: 0, scene: "pending", error: null };

function fallback(reason, err) {
  document.body.dataset.scene = "fallback";
  state.scene = "fallback";
  state.error = reason;
  // 폴백은 정상 경로다. 콘솔 에러로 올리지 않는다 (경고로만 남긴다).
  if (err) console.warn(`[division-kit] scene fallback: ${reason}`, err?.message || err);
}

async function startScene({ mountScene, host, lang, reducedMotion }) {
  const canvas = host?.querySelector(".dv-canvas");
  if (!mountScene || !canvas) return fallback("no scene"), null;
  if (!hasWebGL()) return fallback("no webgl"), null;

  let THREE, mod, renderer, api;
  try {
    [THREE, mod] = await Promise.all([import("three"), typeof mountScene === "function" ? mountScene() : mountScene]);
  } catch (e) {
    return fallback("load failed", e), null;
  }
  const mount = mod?.default || mod?.mount || (typeof mod === "function" ? mod : null);
  if (!mount) return fallback("scene module has no default export"), null;

  const mobile = isNarrow();
  const dprCap = mobile ? 1.5 : 2;
  const size = () => {
    const r = host.getBoundingClientRect();
    return { w: Math.max(1, Math.round(r.width)), h: Math.max(1, Math.round(r.height)) };
  };

  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
    const { w, h } = size();
    renderer.setSize(w, h, false);
    api = await mount({
      THREE, renderer, canvas, width: w, height: h,
      reducedMotion, isMobile: mobile, lang,
      accent: cssColor("--d-accent"),
      color: (name) => cssColor(name)
    });
    if (!api || typeof api.render !== "function") throw new Error("mount() must return { render }");
  } catch (e) {
    renderer?.dispose?.();
    return fallback("mount failed", e), null;
  }

  let visible = true;
  let pageShown = !document.hidden;
  let raf = 0;
  let last = performance.now();
  let dead = false;

  const frame = (now) => {
    raf = 0;
    if (dead) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    try {
      api.render(now / 1000, dt);
      state.frames++;
    } catch (e) {
      dead = true;
      return fallback("render failed", e);
    }
    if (!reducedMotion && visible && pageShown) raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (dead || raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };

  // 화면 밖이면 멈춘다
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !reducedMotion) kick(); else stop();
  });
  io.observe(host);
  document.addEventListener("visibilitychange", () => {
    pageShown = !document.hidden;
    if (pageShown && visible && !reducedMotion) kick(); else stop();
  });

  // 크기 변화: 리사이즈는 다음 프레임 하나로 모은다
  let rz = 0;
  const ro = new ResizeObserver(() => {
    if (rz) return;
    rz = requestAnimationFrame(() => {
      rz = 0;
      const { w, h } = size();
      renderer.setSize(w, h, false);
      api.resize?.(w, h);
      if (reducedMotion || !visible) frame(performance.now()); // 정지 상태면 한 장만 다시
    });
  });
  ro.observe(host);

  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); dead = true; stop(); fallback("context lost"); });

  document.body.dataset.scene = "live";
  state.scene = "live";
  frame(performance.now()); // 첫 장은 항상 그린다 (모션 줄이기면 이것 한 장)

  return {
    api,
    renderer,
    /* 스크롤 진행률 등을 씬에 넘긴다. 모션 줄이기 상태면 그 자리에서 한 장 다시 그린다. */
    setProgress(p) {
      api.setProgress?.(p);
      if (reducedMotion || !visible) frame(performance.now());
    },
    dispose() { dead = true; stop(); io.disconnect(); ro.disconnect(); api.dispose?.(); renderer.dispose(); }
  };
}

/* ---------------- 진입점 ---------------- */
/**
 * initPage({ slug, strings, mountScene, division, sceneHost })
 *   slug        divisions.js 의 slug ("_template" 처럼 등록부 밖이면 division 으로 덮어쓴다)
 *   strings     { ko: {key: text}, en: {key: text} } — data-i18n* 와 meta.title / meta.desc
 *   mountScene  () => import("./scene.js")  (또는 { default: mount } 를 돌려주는 함수)
 *   division    등록부 밖 페이지용 { name, tag, kr, group }
 *   sceneHost   캔버스를 담은 요소 선택자 (기본 ".dv-stage")
 * 반환: { lang, isEn, t, division, scene: Promise<handle|null>, cinematic, reveal }
 */
export function initPage({ slug, strings = {}, mountScene, division: override, sceneHost = ".dv-stage" } = {}) {
  const lang = resolveLang();
  const lookup = makeLookup(lang, strings);
  const t = makeT(lookup);
  const reg = bySlug(slug);
  const division = { ...(reg || { slug, index: 0, group: "", name: "", tag: "", kr: "" }), ...(override || {}) };
  if (!reg && !override) console.warn(`[division-kit] unknown slug "${slug}"`);

  document.documentElement.classList.add("dv-js");
  document.body.classList.add("dv");
  document.body.dataset.division = slug;
  const reducedMotion = prefersReducedMotion();
  document.body.dataset.motion = reducedMotion ? "reduced" : "full";

  fillRegistry(division, lang);
  renderHeader(document.querySelector(".dv-head"), { division, t, lang });
  renderFooter(document.querySelector(".dv-foot"), { t, lang });
  applyStrings(lookup, t, lang);
  reveal();

  const host = document.querySelector(sceneHost);
  const scene = startScene({ mountScene, host, lang, reducedMotion }).catch((e) => fallback("unexpected", e));

  // QA 와 디버깅용 읽기 전용 창
  window.__dv = { get frames() { return state.frames; }, get scene() { return state.scene; }, get error() { return state.error; }, slug, lang };

  return { lang, isEn: lang === "en", t, division, scene, cinematic, reveal, divisions: DIVISIONS };
}
