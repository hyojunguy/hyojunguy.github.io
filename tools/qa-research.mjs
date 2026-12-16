/* Research Lab 품질 게이트. 실제 브라우저로 띄워서 확인한다.
   사용: node tools/qa-research.mjs <path> [--port N] [--host H] [--shots DIR]
     <path> 예: research/  ·  research/_template/  ·  research/patents/  ·  research/<slug>/
   공통 검사 (qa-divisions.mjs 와 같은 기준):
     콘솔 에러 0 · 실패 요청 0 · 가로 오버플로 0 (1440/768/360/320) · h1 첫 화면 노출 ·
     본문 대비 4.5:1 (큰 글자 3:1) · 터치 타깃 44px · 영어판 미번역 한국어 0 · 모션 줄이기 ·
     페이지 내 링크 200 · 금지 문자열
   종류별 검사 (body[data-lab] 로 판별):
     hub     papers.json 스키마 · 목록 개수 = 유효 항목 수 · 축 필터 개수 · page:true 항목의 페이지 200
     paper   KaTeX 렌더 (.rl-math 전부) · CDN 차단 시 TeX 원문 폴백 · BibTeX 복사 = 클립보드 일치 ·
             그림 슬롯 마운트와 상호작용 · WebGL 차단 시에도 본문 정상
     patents 행 개수 = 유효 항목 수 · 미공개 출원의 번호/날짜 비노출
   금지 문자열은 렌더된 DOM 과 같은 출처 원문을 본다. research/ 와 이 도구가 소유한 파일에서 나오면 실패,
   다른 작업이 소유한 공유 파일(assets/ 등)에서 나오면 경고로 남긴다.
   결과: JSON 요약을 출력하고 실패가 있으면 exit 1. */

import { mkdirSync, readdirSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { execSync } from "node:child_process";

/* ---------- 인자 ---------- */
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};
const target = args.find((a, i) => !a.startsWith("--") && !["--port", "--host", "--shots"].includes(args[i - 1]));
if (!target) {
  console.error("usage: node tools/qa-research.mjs <path> [--port N]   e.g. research/_template/");
  process.exit(2);
}
const PORT = opt("--port", "5101");
const HOST = opt("--host", "127.0.0.1");
const ORIGIN = `http://${HOST}:${PORT}`;
const PATH = "/" + target.replace(/^\/+/, "").replace(/index\.html$/, "").replace(/\/?$/, "/");
const URL0 = ORIGIN + PATH;
const SHOT_TAG = PATH.replace(/^\/|\/$/g, "").replace(/[^a-z0-9_-]+/gi, "_") || "root";
const SHOTS = opt("--shots", `tools/qa-shots/research/${SHOT_TAG}`);
mkdirSync(SHOTS, { recursive: true });

const FORBIDDEN = /Paxis|Metis|Maxis|Telox|Velox|Aegis|Signum|Thaki|타키|다키|Samsung|삼성|\/Users\/|kubectl/i;
const OWNED = (pathname) => pathname.startsWith("/research/") || pathname.startsWith("/tools/qa-research");

/* ---------- playwright ---------- */
async function loadChromium() {
  for (const spec of ["playwright", "playwright-core"]) {
    try { return (await import(spec)).chromium; } catch (_) {}
  }
  const root = execSync("npm root -g").toString().trim();
  for (const p of [`${root}/playwright/index.mjs`, `${root}/playwright-core/index.mjs`]) {
    try { return (await import(p)).chromium; } catch (_) {}
  }
  throw new Error("playwright not found (npm i -g playwright-core && npx playwright install chromium)");
}
function cachedChromium() {
  const dir = process.env.PLAYWRIGHT_BROWSERS_PATH || `${homedir()}/Library/Caches/ms-playwright`;
  if (!existsSync(dir)) return null;
  const cands = readdirSync(dir)
    .filter((d) => /^chromium(_headless_shell)?-\d+$/.test(d))
    .sort((a, b) => Number(b.split("-").pop()) - Number(a.split("-").pop()));
  for (const d of cands) {
    for (const rel of [
      "chrome-headless-shell-mac-arm64/chrome-headless-shell",
      "chrome-headless-shell-mac-x64/chrome-headless-shell",
      "chrome-headless-shell-linux64/chrome-headless-shell",
      "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
      "chrome-linux/chrome"
    ]) if (existsSync(`${dir}/${d}/${rel}`)) return `${dir}/${d}/${rel}`;
  }
  return null;
}
const chromium = await loadChromium();
const LAUNCH = { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] };
let browser;
try {
  browser = await chromium.launch(LAUNCH);
} catch (e) {
  const exe = cachedChromium();
  if (!exe) throw e;
  browser = await chromium.launch({ ...LAUNCH, executablePath: exe });
}

/* ---------- 결과 수집 ---------- */
const checks = [];
const record = (run, name, pass, detail = "", level = "fail") => {
  checks.push({ run, name, pass, level: pass ? "ok" : level, detail });
  const mark = pass ? "✓" : level === "warn" ? "⚠" : "✗";
  console.error(`  ${mark} [${run}] ${name}${detail ? " — " + detail : ""}`);
};

/* ---------- 페이지 안 측정 함수 (qa-divisions.mjs 와 같은 기준) ---------- */
const CONTRAST_FN = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const cx = cv.getContext("2d", { willReadFrequently: true });
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const paint = (colors) => {
    cx.globalAlpha = 1;
    cx.fillStyle = "#000";
    cx.fillRect(0, 0, 1, 1);
    for (const c of colors) { cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); }
    return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  };
  const transparent = (c) => c === "transparent" || /rgba\(.*,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
  const chainBg = (el) => {
    const list = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const bg = getComputedStyle(n).backgroundColor;
      if (!transparent(bg)) list.unshift(bg);
    }
    return list;
  };
  const visibleText = (el) => {
    if (el.closest("svg, [aria-hidden='true'], .skip, noscript, .katex-mathml")) return false;
    const own = [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
    if (!own) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.display !== "none";
  };
  const out = [];
  document.querySelectorAll("body *").forEach((el) => {
    if (!visibleText(el)) return;
    const cs = getComputedStyle(el);
    const bgs = chainBg(el);
    const bg = paint(bgs);
    const fg = paint([...bgs, cs.color]);
    const a = L(fg), b = L(bg);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const px = parseFloat(cs.fontSize);
    const large = px >= 24 || (px >= 18.66 && parseInt(cs.fontWeight, 10) >= 700);
    const need = large ? 3 : 4.5;
    if (ratio < need) out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} "${el.textContent.trim().slice(0, 24)}" ${ratio.toFixed(2)}<${need}`);
  });
  return out;
};

const TAP_FN = () => {
  const bad = [];
  document.querySelectorAll("a[href], button, [role='button'], input, select, summary").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden") return;
    if (el.classList.contains("skip")) return;
    const inline = cs.display === "inline" && el.closest("p, li, td, dd, figcaption") && el.parentElement.textContent.trim().length > el.textContent.trim().length;
    if (inline) return;
    if (r.height < 44 || r.width < 44) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} "${el.textContent.trim().slice(0, 16)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
  });
  return bad;
};

/* ---------- papers.json / patents.json 스키마 (노드 쪽, 브라우저와 독립) ---------- */
const TOPICS = ["efficiency", "retrieval", "reasoning", "agents", "evaluation"];
const PUB = ["published", "under_review", "submitted", "preprint", "in_preparation"];
const PAPER_KEYS = new Set(["slug", "title", "title_ko", "authors", "arxiv_id", "doi", "first_public", "latest_version", "status", "venue", "url", "pdf", "topics", "summary", "code", "models", "page", "bibtex"]);
const PATENT_KEYS = new Set(["title", "jurisdiction", "number", "date", "date_kind", "status", "topics", "url"]);
const httpsOrNull = (v) => v == null || /^https:\/\/\S+$/.test(v);

function validatePapers(json) {
  const errs = [];
  if (json?.schema !== 1) errs.push("schema !== 1");
  if (!Array.isArray(json?.papers)) return [...errs, "papers is not an array"];
  const slugs = new Set();
  json.papers.forEach((p, i) => {
    const at = `papers[${i}] ${p?.slug ?? ""}`;
    for (const k of Object.keys(p || {})) if (!PAPER_KEYS.has(k)) errs.push(`${at}: unknown key "${k}" (public schema only)`);
    if (!/^(_template|[a-z0-9][a-z0-9-]{1,80})$/.test(p.slug || "")) errs.push(`${at}: slug`);
    if (slugs.has(p.slug)) errs.push(`${at}: duplicate slug`);
    slugs.add(p.slug);
    if (!p.title) errs.push(`${at}: title`);
    if (!Array.isArray(p.authors) || !p.authors.length) errs.push(`${at}: authors`);
    if (!PUB.includes(p.status)) errs.push(`${at}: status ${p.status}`);
    if (!Array.isArray(p.topics) || !p.topics.length || p.topics.some((t) => !TOPICS.includes(t))) errs.push(`${at}: topics`);
    if (p.arxiv_id != null && !/^\d{4}\.\d{4,5}$/.test(p.arxiv_id)) errs.push(`${at}: arxiv_id`);
    if (p.doi != null && !/^10\.\d{4,9}\/\S+$/.test(p.doi)) errs.push(`${at}: doi`);
    if (p.first_public != null && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(p.first_public)) errs.push(`${at}: first_public`);
    if (!p.summary?.ko || !p.summary?.en) errs.push(`${at}: summary.ko/en`);
    if (!httpsOrNull(p.url) || !httpsOrNull(p.pdf)) errs.push(`${at}: url/pdf must be https`);
    for (const k of ["code", "models"]) if (p[k] != null && (!Array.isArray(p[k]) || p[k].some((l) => !l?.label || !/^https:\/\//.test(l?.url || "")))) errs.push(`${at}: ${k}[] needs {label, https url}`);
    if (p.status === "preprint" && !p.arxiv_id && !p.url) errs.push(`${at}: preprint needs arxiv_id or url`);
    if (p.status === "published" && !p.venue) errs.push(`${at}: published needs venue`);
  });
  return errs;
}
function validatePatents(json) {
  const errs = [];
  if (json?.schema !== 1) errs.push("schema !== 1");
  if (!Array.isArray(json?.patents)) return [...errs, "patents is not an array"];
  json.patents.forEach((p, i) => {
    const at = `patents[${i}]`;
    for (const k of Object.keys(p || {})) if (!PATENT_KEYS.has(k)) errs.push(`${at}: unknown key "${k}"`);
    if (!p.title) errs.push(`${at}: title`);
    if (!["granted", "published", "pending", "unpublished"].includes(p.status)) errs.push(`${at}: status`);
    if (!httpsOrNull(p.url)) errs.push(`${at}: url must be https`);
  });
  return errs;
}

/* ---------- 한 번의 실행 ---------- */
async function run(name, { width, height = 900, mobile = false, reducedMotion = "no-preference", noWebGL = false, noKatex = false, full = false, lang = "", extra }) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion
  });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: ORIGIN });
  if (noWebGL) {
    await ctx.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        if (/webgl/i.test(type)) return null;
        return orig.call(this, type, ...rest);
      };
    });
  }
  if (noKatex) await ctx.route(/katex/i, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = [];
  const failed = [];
  const sameOriginText = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("response", async (r) => {
    const u = r.url();
    if (r.status() >= 400) failed.push(`${r.status()} ${u}`);
    if (u.startsWith(ORIGIN) && /\.(js|mjs|css|html|json)$|\/$/.test(new URL(u).pathname)) {
      try { sameOriginText.push({ u, body: await r.text() }); } catch (_) {}
    }
  });
  page.on("requestfailed", (r) => {
    if (noKatex && /katex/i.test(r.url())) return; // 의도적으로 막은 요청
    failed.push(`failed ${r.url()}`);
  });

  const url = URL0 + (lang ? `?lang=${lang}` : "");
  const res = await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
  record(name, "page 200", res?.status() === 200, `${res?.status()} ${url}`);
  await page.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(700);
  const kind = await page.evaluate(() => document.body.dataset.lab || "");

  // 콘솔 에러 (KaTeX 를 일부러 막은 실행에서 브라우저가 찍는 네트워크 실패 줄은 제외)
  const errs = noKatex ? errors.filter((e) => !/katex|Failed to load resource|ERR_FAILED/i.test(e)) : errors;
  record(name, "console errors 0", errs.length === 0, errs.slice(0, 3).join(" | "));
  const loadFails = failed.filter((f) => !f.includes("favicon"));
  record(name, "no failed requests", loadFails.length === 0, loadFails.slice(0, 3).join(" | "));

  const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  record(name, "no horizontal overflow", ov <= 1, `${ov}px`);

  const fold = await page.evaluate(() => {
    const h = document.querySelector("h1");
    if (!h) return null;
    const r = h.getBoundingClientRect();
    const cs = getComputedStyle(h);
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, op: cs.opacity, vis: cs.visibility, text: h.textContent.trim().slice(0, 40), count: document.querySelectorAll("h1").length };
  });
  record(name, "h1 visible above the fold",
    !!fold && fold.count === 1 && fold.top >= 0 && fold.bottom <= fold.vh && fold.bottom > 0 && parseFloat(fold.op) > 0.9 && fold.vis === "visible",
    JSON.stringify(fold));

  if (reducedMotion === "reduce") {
    const m = await page.evaluate(() => ({
      motion: document.body.dataset.motion,
      hidden: [...document.querySelectorAll("[data-reveal]")].filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length
    }));
    record(name, "reduced motion: flag set + nothing left hidden", m.motion === "reduced" && m.hidden === 0, JSON.stringify(m));
  }

  if (extra) await extra(page, name, { kind, noKatex, noWebGL });

  await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach((e) => e.classList.add("is-in")));
  await page.waitForTimeout(800);
  const lowC = await page.evaluate(CONTRAST_FN);
  record(name, "text contrast >= 4.5:1 (3:1 large)", lowC.length === 0, lowC.slice(0, 4).join(" | "));
  const tiny = await page.evaluate(TAP_FN);
  record(name, "tap targets >= 44px", tiny.length === 0, tiny.slice(0, 4).join(" | "));

  if (lang === "en") {
    const ko = await page.evaluate(() => {
      const out = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const el = n.parentElement;
        if (!/[가-힣]/.test(n.textContent)) continue;
        if (!el || el.closest('script, style, noscript, [lang="ko"], [aria-hidden="true"]')) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} "${n.textContent.trim().slice(0, 20)}"`);
      }
      return out;
    });
    record(name, "en: no untranslated Korean text", ko.length === 0, ko.slice(0, 5).join(" | "));
  }

  // 금지 문자열
  const dom = await page.evaluate(() => document.documentElement.outerHTML + "\n" + document.body.innerText);
  const hard = [];
  const soft = [];
  if (FORBIDDEN.test(dom)) hard.push(`"${dom.match(FORBIDDEN)[0]}" in DOM`);
  for (const { u, body } of sameOriginText) {
    const m = body.match(FORBIDDEN);
    if (!m) continue;
    const p = new URL(u).pathname;
    (OWNED(p) ? hard : soft).push(`"${m[0]}" in ${p}`);
  }
  record(name, "no forbidden strings (DOM + research-owned files)", hard.length === 0, [...new Set(hard)].slice(0, 6).join(" | "));
  if (soft.length) record(name, "forbidden strings in shared files owned elsewhere", false, [...new Set(soft)].slice(0, 6).join(" | "), "warn");

  await page.screenshot({ path: `${SHOTS}/${name}-fold.png` });
  if (full) await page.screenshot({ path: `${SHOTS}/${name}-full.png`, fullPage: true });

  const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => ({ href: a.href, raw: a.getAttribute("href") })));
  const ids = await page.evaluate(() => [...document.querySelectorAll("[id]")].map((e) => e.id));
  await ctx.close();
  return { links, ids, kind };
}

/* ---------- 종류별 검사 ---------- */
async function fetchJson(path) {
  const r = await fetch(ORIGIN + path);
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}

async function hubChecks(page, name) {
  const json = await fetchJson("/research/papers.json");
  const errs = validatePapers(json);
  record(name, "papers.json matches public schema", errs.length === 0, errs.slice(0, 5).join(" | "));
  const n = json.papers.length;
  const shown = await page.evaluate(() => Number(document.querySelector("[data-papers]")?.dataset.count ?? -1));
  record(name, "hub lists every valid paper", shown === n, `listed ${shown} / json ${n}`);
  const emptyOk = await page.evaluate(() => {
    const e = document.querySelector(".rl-papers__empty");
    return e ? getComputedStyle(e).display !== "none" : false;
  });
  record(name, n === 0 ? "empty state visible" : "empty state hidden", n === 0 ? emptyOk : !emptyOk);
  // 축 필터: 누를 때마다 표시 개수 = 그 축 논문 수, aria-pressed 토글
  const bad = [];
  for (const topic of ["efficiency", "retrieval", "reasoning", "agents", "evaluation", "all"]) {
    await page.click(`[data-topic-filter="${topic}"]`);
    const want = topic === "all" ? n : json.papers.filter((p) => p.topics.includes(topic)).length;
    const got = await page.evaluate((t) => ({
      count: Number(document.querySelector("[data-papers]").dataset.count),
      pressed: document.querySelector(`[data-topic-filter="${t}"]`).getAttribute("aria-pressed"),
      others: [...document.querySelectorAll("[data-topic-filter]")].filter((b) => b.dataset.topicFilter !== t && b.getAttribute("aria-pressed") === "true").length
    }), topic);
    if (got.count !== want || got.pressed !== "true" || got.others) bad.push(`${topic}: ${JSON.stringify(got)} want ${want}`);
  }
  record(name, "topic filters narrow the list correctly", bad.length === 0, bad.join(" | "));
  // page:true 항목은 실제 페이지가 있어야 한다
  const missing = [];
  for (const p of json.papers.filter((x) => x.page)) {
    const r = await fetch(`${ORIGIN}/research/${p.slug}/`);
    if (r.status !== 200) missing.push(`${r.status} /research/${p.slug}/`);
  }
  record(name, "page:true entries have a paper page", missing.length === 0, missing.join(" | "));
}

async function paperChecks(page, name, { noKatex }) {
  const src = await page.evaluate(() => document.body.dataset.paperSource);
  record(name, "paper metadata loaded", src === "json" || src === "override", `source=${src}`);
  // 수식
  await page.waitForFunction(() => ["katex", "raw", "none"].includes(document.body.dataset.math), null, { timeout: 15000 }).catch(() => {});
  const math = await page.evaluate(() => {
    const ns = [...document.querySelectorAll(".rl-math")];
    return {
      mode: document.body.dataset.math,
      total: ns.length,
      rendered: ns.filter((n) => n.dataset.rendered === "1" && n.querySelector(".katex")).length,
      errors: document.querySelectorAll(".katex-error").length,
      raw: ns.filter((n) => n.classList.contains("rl-math--raw") && n.textContent.trim() === n.dataset.tex).length
    };
  });
  if (noKatex) {
    record(name, "KaTeX blocked: raw TeX fallback shown", math.mode === "raw" && math.raw === math.total && math.total > 0, JSON.stringify(math));
  } else {
    record(name, "KaTeX rendered every .rl-math", math.mode === "katex" && math.rendered === math.total && math.total > 0 && math.errors === 0, JSON.stringify(math));
  }
  // BibTeX 복사
  const btn = await page.$("[data-copy]");
  if (!btn) {
    record(name, "BibTeX copy button present", false);
  } else {
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    await page.waitForTimeout(300);
    const cp = await page.evaluate(async () => {
      const pre = document.querySelector(document.querySelector("[data-copy]").dataset.copy);
      let clip = null;
      try { clip = await navigator.clipboard.readText(); } catch (e) { clip = "ERR " + e.message; }
      return { pre: pre?.textContent || "", clip, flag: document.body.dataset.copied, status: document.querySelector("[data-copy-status]")?.textContent || "" };
    });
    const ok = cp.flag === "1" && cp.clip === cp.pre && /^@\w+\{[^,\s]+,\n/.test(cp.pre) && /\n\}$/.test(cp.pre) && cp.status.length > 0;
    record(name, "BibTeX copy puts the exact entry on the clipboard", ok, ok ? cp.pre.split("\n")[0] : JSON.stringify(cp).slice(0, 200));
  }
  // 그림 슬롯
  const fig = await page.$("[data-figure]");
  if (fig) {
    await fig.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector("[data-figure]").dataset.figureState !== "static", null, { timeout: 8000 }).catch(() => {});
    const st = await page.evaluate(() => {
      const f = document.querySelector("[data-figure]");
      const fb = f.querySelector(".rl-figure__fallback");
      return { state: f.dataset.figureState, fallbackVisible: fb ? getComputedStyle(fb).display !== "none" : false, mount: f.querySelector(".rl-figure__mount")?.childElementCount || 0 };
    });
    const okFig = (st.state === "live" && st.mount > 0 && !st.fallbackVisible) || (st.state === "fallback" && st.fallbackVisible) || (st.state === "static" && st.fallbackVisible);
    record(name, "figure slot mounted (or static fallback visible)", okFig, JSON.stringify(st));
    const range = await page.$("[data-figure] input[type=range]");
    if (st.state === "live" && range) {
      const before = await page.evaluate(() => document.querySelector("[data-figure] .rl-figure__mount").innerText);
      await range.fill("4");
      await page.waitForTimeout(200);
      const after = await page.evaluate(() => document.querySelector("[data-figure] .rl-figure__mount").innerText);
      record(name, "figure responds to input", before !== after, "");
    }
  }
}

async function patentChecks(page, name) {
  const json = await fetchJson("/research/patents.json");
  const errs = validatePatents(json);
  record(name, "patents.json matches public schema", errs.length === 0, errs.slice(0, 5).join(" | "));
  const rows = await page.evaluate(() => Number(document.querySelector("[data-patents]")?.dataset.count ?? -1));
  record(name, "register lists every valid patent", rows === json.patents.length, `rows ${rows} / json ${json.patents.length}`);
  const text = await page.evaluate(() => document.body.innerText);
  const leaks = json.patents.filter((p) => p.status === "unpublished").flatMap((p) => [p.number, p.date].filter(Boolean)).filter((v) => text.includes(v));
  record(name, "unpublished applications show title only", leaks.length === 0, leaks.join(" | "));
}

const EXTRA = async (page, name, info) => {
  if (info.kind === "hub") return hubChecks(page, name);
  if (info.kind === "paper") return paperChecks(page, name, info);
  if (info.kind === "patents") return patentChecks(page, name);
  record(name, "body[data-lab] is hub|paper|patents", false, `got "${info.kind}"`);
};

/* ---------- 실행 목록 ---------- */
console.error(`\nqa-research ${URL0}`);
const r1440 = await run("w1440", { width: 1440, height: 900, full: true, extra: EXTRA });
await run("w768", { width: 768, height: 1024, mobile: true, full: true });
const r360 = await run("w360", { width: 360, height: 760, mobile: true, full: true, extra: EXTRA });
await run("w320", { width: 320, height: 640, mobile: true });
await run("w1440-en", { width: 1440, height: 900, lang: "en", extra: EXTRA });
await run("w360-en", { width: 360, height: 760, mobile: true, lang: "en" });
await run("w1440-reduced", { width: 1440, height: 900, reducedMotion: "reduce" });
await run("w360-nowebgl", { width: 360, height: 760, mobile: true, noWebGL: true, extra: EXTRA });
if (r1440.kind === "paper") await run("w1440-nokatex", { width: 1440, height: 900, noKatex: true, extra: EXTRA });

/* ---------- 링크 ---------- */
{
  const ctx = await browser.newContext();
  const seen = new Map();
  const ids = new Set(r1440.ids);
  const external = new Set();
  for (const { href, raw } of [...r1440.links, ...r360.links]) {
    if (!href || /^(mailto|tel|javascript):/i.test(href)) continue;
    const u = new URL(href);
    if (u.origin !== ORIGIN) { external.add(u.origin); continue; }
    if (raw.startsWith("#")) {
      const id = decodeURIComponent(raw.slice(1));
      if (id && !ids.has(id)) seen.set(raw, `missing #${id}`);
      continue;
    }
    if (u.pathname === PATH && u.hash) {
      const id = decodeURIComponent(u.hash.slice(1));
      if (!ids.has(id)) seen.set(raw, `missing #${id}`);
      continue;
    }
    const key = u.pathname + u.search;
    if (seen.has(key)) continue;
    const r = await ctx.request.get(u.origin + key).catch(() => ({ status: () => 0 }));
    seen.set(key, r.status());
  }
  const broken = [...seen].filter(([, s]) => s !== 200);
  record("links", `in-page links resolve 200 (${seen.size} checked, ${external.size} external origins skipped)`, broken.length === 0,
    broken.slice(0, 6).map(([k, s]) => `${s} ${k}`).join(" | "));
  await ctx.close();
}

await browser.close();

const failures = checks.filter((c) => !c.pass && c.level === "fail");
const summary = {
  path: PATH,
  url: URL0,
  kind: r1440.kind,
  pass: failures.length === 0,
  checks: checks.length,
  failed: failures.length,
  warnings: checks.filter((c) => c.level === "warn").map((c) => `[${c.run}] ${c.name}: ${c.detail}`),
  failures: failures.map((f) => `[${f.run}] ${f.name}: ${f.detail}`),
  shots: SHOTS
};
console.log(JSON.stringify(summary, null, 2));
process.exit(summary.pass ? 0 : 1);
