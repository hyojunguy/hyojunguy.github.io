/* 디비전 페이지 품질 게이트. 실제 브라우저로 띄워서 확인한다.
   사용: node tools/qa-divisions.mjs <slug> [--port N] [--host H] [--allow-pending] [--shots DIR]
     기본 http://127.0.0.1:4173/d/<slug>/
     --allow-pending : 아직 안 만든 형제 디비전(/d/<other>/) 404 를 경고로 낮춘다 (병렬 작업 중에만)
   검사: 콘솔 에러 0 · 가로 오버플로 0 (320/360/768/1440) · h1 첫 화면 노출 · 캔버스 비어있지 않음
        또는 폴백 노출 · WebGL 강제 차단 시 폴백 · 모션 줄이기 (루프 정지) · 화면 밖 렌더 정지 ·
        본문 대비 4.5:1 (큰 글자 3:1) · 터치 타깃 44px · 페이지 내 링크 200 · 금지 문자열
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
const slug = args.find((a, i) => !a.startsWith("--") && !["--port", "--host", "--shots"].includes(args[i - 1]));
if (!slug) {
  console.error("usage: node tools/qa-divisions.mjs <slug> [--port N] [--allow-pending]");
  process.exit(2);
}
const PORT = opt("--port", "4173");
const HOST = opt("--host", "127.0.0.1");
const ORIGIN = `http://${HOST}:${PORT}`;
const URL0 = `${ORIGIN}/d/${slug}/`;
const ALLOW_PENDING = args.includes("--allow-pending");
const SHOTS = opt("--shots", `tools/qa-shots/divisions/${slug}`);
mkdirSync(SHOTS, { recursive: true });

/* ---------- playwright 해석: 로컬 → 전역 playwright-core ---------- */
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
const chromium = await loadChromium();

const FORBIDDEN = ["Paxis", "Metis", "Maxis", "Telox", "Velox", "Aegis", "Signum", "Samsung", "삼성", "/Users/", "kubectl"];

/* ---------- 결과 수집 ---------- */
const checks = [];
const record = (run, name, pass, detail = "", level = "fail") => {
  checks.push({ run, name, pass, level: pass ? "ok" : level, detail });
  const mark = pass ? "✓" : level === "warn" ? "⚠" : "✗";
  console.error(`  ${mark} [${run}] ${name}${detail ? " — " + detail : ""}`);
};

/* 설치된 playwright 와 캐시된 브라우저 빌드 번호가 어긋나면, 캐시에 있는 가장 새 headless shell 로 띄운다 */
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
const LAUNCH = { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] };
let browser;
try {
  browser = await chromium.launch(LAUNCH);
} catch (e) {
  const exe = cachedChromium();
  if (!exe) throw e;
  browser = await chromium.launch({ ...LAUNCH, executablePath: exe });
}

/* ---------- 페이지 안에서 쓰는 측정 함수 ---------- */
// 대비: 조상 배경을 위에서부터 실제로 칠해 합성한 뒤 글자색을 얹어 읽는다 (oklch·반투명 안전)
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
    if (el.closest("svg, [aria-hidden='true'], .skip, noscript")) return false;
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
    if (ratio < need) {
      out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} "${el.textContent.trim().slice(0, 24)}" ${ratio.toFixed(2)}<${need}`);
    }
  });
  return out;
};

// 터치 타깃: 문장 안 인라인 링크는 예외 (WCAG 2.5.8)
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

// 캔버스 스크린샷 PNG 를 페이지에서 디코드해 분산을 잰다 (preserveDrawingBuffer 불필요)
async function canvasNonBlank(page) {
  const el = await page.$(".dv-canvas");
  if (!el) return { ok: false, why: "no .dv-canvas" };
  const box = await el.boundingBox();
  if (!box || box.width < 2 || box.height < 2) return { ok: false, why: "canvas has no box" };
  const png = await el.screenshot({ type: "png" });
  const stat = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = Math.min(200, img.width);
    c.height = Math.round(c.width * img.height / img.width) || 1;
    const x = c.getContext("2d");
    x.drawImage(img, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let n = 0, s = 0, s2 = 0;
    for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; s += v; s2 += v * v; n++; }
    const mean = s / n;
    return { std: Math.sqrt(Math.max(0, s2 / n - mean * mean)), mean };
  }, png.toString("base64"));
  return { ok: stat.std > 2, why: `luma std ${stat.std.toFixed(2)}` };
}

async function fallbackShown(page) {
  return page.evaluate(() => {
    const fb = document.querySelector(".dv-fallback");
    if (!fb) return { ok: false, why: "no .dv-fallback" };
    const cs = getComputedStyle(fb);
    const r = fb.getBoundingClientRect();
    const cv = document.querySelector(".dv-canvas");
    const cvHidden = !cv || getComputedStyle(cv).display === "none" || parseFloat(getComputedStyle(cv).opacity) === 0;
    const ok = document.body.dataset.scene === "fallback" && parseFloat(cs.opacity) > 0.2 && r.width > 10 && r.height > 10 && cvHidden;
    return { ok, why: `scene=${document.body.dataset.scene} opacity=${cs.opacity} canvasHidden=${cvHidden}` };
  });
}

/* ---------- 한 번의 실행 ---------- */
async function run(name, { width, height = 900, mobile = false, reducedMotion = "no-preference", noWebGL = false, full = false, lang = "" }) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion
  });
  if (noWebGL) {
    await ctx.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        if (/webgl/i.test(type)) return null;
        return orig.call(this, type, ...rest);
      };
    });
  }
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

  const url = URL0 + (lang ? `?lang=${lang}` : "");
  const res = await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
  record(name, "page 200", res?.status() === 200, `${res?.status()} ${url}`);
  await page.waitForFunction(() => window.__dv && window.__dv.scene !== "pending", null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1200);

  const info = await page.evaluate(() => ({
    scene: window.__dv?.scene, frames: window.__dv?.frames, motion: document.body.dataset.motion, lang: document.documentElement.lang
  }));

  // 콘솔
  record(name, "console errors 0", errors.length === 0, errors.slice(0, 3).join(" | "));
  const loadFails = failed.filter((f) => !f.includes("favicon"));
  record(name, "no failed requests", loadFails.length === 0, loadFails.slice(0, 3).join(" | "));

  // 오버플로
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  record(name, "no horizontal overflow", ov <= 1, `${ov}px`);

  // h1 첫 화면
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

  // 씬 또는 폴백
  if (noWebGL) {
    const fb = await fallbackShown(page);
    record(name, "no-WebGL shows static fallback", fb.ok, fb.why);
  } else if (info.scene === "live") {
    const nb = await canvasNonBlank(page);
    record(name, "WebGL canvas non-blank", nb.ok, nb.why);
  } else {
    const fb = await fallbackShown(page);
    record(name, "fallback shown (WebGL unavailable here)", fb.ok, fb.why);
  }

  // 모션 줄이기: 루프가 돌지 않아야 한다
  if (reducedMotion === "reduce") {
    const f0 = await page.evaluate(() => window.__dv?.frames ?? 0);
    await page.waitForTimeout(800);
    const f1 = await page.evaluate(() => window.__dv?.frames ?? 0);
    record(name, "reduced motion: flag set + no render loop", info.motion === "reduced" && f1 - f0 <= 1, `motion=${info.motion} frames +${f1 - f0}`);
  }

  // 화면 밖이면 렌더 정지 (넓은 화면, 실제 씬일 때만)
  if (!noWebGL && reducedMotion !== "reduce" && info.scene === "live" && width >= 1200) {
    // 고정 500ms 창은 CPU 부하(병렬 실행·swiftshader)에 따라 프레임 수가 흔들린다.
    // "4프레임 이상 진행"을 조건으로 기다리고, 5초 안에 못 가면 그때 실패로 본다.
    const a = await page.evaluate(() => window.__dv.frames);
    await page.waitForFunction((a0) => window.__dv.frames - a0 > 3, a, { timeout: 5000 }).catch(() => {});
    const b = await page.evaluate(() => window.__dv.frames);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(700);
    const c = await page.evaluate(() => window.__dv.frames);
    await page.waitForTimeout(800);
    const d = await page.evaluate(() => window.__dv.frames);
    record(name, "render loop runs on screen, pauses offscreen", b - a > 3 && d - c <= 1, `on-screen +${b - a}, offscreen +${d - c}`);
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(400);
  }

  // 대비 · 터치 타깃 (모든 [data-reveal] 를 드러낸 상태로)
  await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach((e) => e.classList.add("is-in")));
  await page.waitForTimeout(800);
  const lowC = await page.evaluate(CONTRAST_FN);
  record(name, "text contrast >= 4.5:1 (3:1 large)", lowC.length === 0, lowC.slice(0, 4).join(" | "));
  const tiny = await page.evaluate(TAP_FN);
  record(name, "tap targets >= 44px", tiny.length === 0, tiny.slice(0, 4).join(" | "));

  // 영어 페이지에 번역 안 된 한국어가 남았는가 (lang="ko" 로 표시한 곳은 예외)
  if (lang === "en") {
    const ko = await page.evaluate(() => {
      const out = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const el = n.parentElement;
        if (!/[\uAC00-\uD7A3]/.test(n.textContent)) continue;
        if (!el || el.closest('script, style, noscript, [lang="ko"], [aria-hidden="true"]')) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} "${n.textContent.trim().slice(0, 20)}"`);
      }
      return out;
    });
    record(name, "en: no untranslated Korean text", ko.length === 0, ko.slice(0, 5).join(" | "));
  }

  // 금지 문자열: 렌더된 DOM + 같은 출처 HTML/JS/CSS 원문
  const dom = await page.evaluate(() => document.documentElement.outerHTML + "\n" + document.body.innerText);
  const hits = [];
  for (const w of FORBIDDEN) {
    const re = new RegExp(w.replace(/[/]/g, "\\/"), "i");
    if (re.test(dom)) hits.push(`${w} in DOM`);
    for (const { u, body } of sameOriginText) if (re.test(body)) hits.push(`${w} in ${u.replace(ORIGIN, "")}`);
  }
  record(name, "no forbidden strings", hits.length === 0, [...new Set(hits)].slice(0, 6).join(" | "));

  // 스크린샷
  const tag = name.replace(/[^a-z0-9-]/gi, "_");
  await page.screenshot({ path: `${SHOTS}/${tag}-fold.png` });
  if (full) await page.screenshot({ path: `${SHOTS}/${tag}-full.png`, fullPage: true });

  // 링크 목록 (한 번만 검사하면 되므로 돌려준다)
  const links = await page.evaluate(() =>
    [...document.querySelectorAll("a[href]")].map((a) => ({ href: a.href, raw: a.getAttribute("href") }))
  );
  const ids = await page.evaluate(() => [...document.querySelectorAll("[id]")].map((e) => e.id));
  await ctx.close();
  return { links, ids };
}

/* ---------- 실행 목록 ---------- */
console.error(`\nqa-divisions ${URL0}`);
const r1440 = await run("w1440", { width: 1440, height: 900, full: true });
await run("w768", { width: 768, height: 1024, mobile: true, full: true });
const r360 = await run("w360", { width: 360, height: 760, mobile: true, full: true });
await run("w320", { width: 320, height: 640, mobile: true });
await run("w1440-en", { width: 1440, height: 900, lang: "en" });
await run("w360-nowebgl", { width: 360, height: 760, mobile: true, noWebGL: true });
await run("w1440-nowebgl", { width: 1440, height: 900, noWebGL: true });
await run("w1440-reduced", { width: 1440, height: 900, reducedMotion: "reduce" });
await run("w360-reduced", { width: 360, height: 760, mobile: true, reducedMotion: "reduce" });

/* ---------- 링크 ---------- */
{
  const ctx = await browser.newContext();
  const seen = new Map();
  const all = [...r1440.links, ...r360.links];
  const ids = new Set(r1440.ids);
  const external = new Set();
  for (const { href, raw } of all) {
    if (!href || /^(mailto|tel|javascript):/i.test(href)) continue;
    const u = new URL(href);
    if (u.origin !== ORIGIN) { external.add(u.origin); continue; }
    if (raw.startsWith("#")) {
      const id = decodeURIComponent(raw.slice(1));
      if (id && !ids.has(id)) seen.set(raw, `missing #${id}`);
      continue;
    }
    const key = u.pathname + u.search;
    if (seen.has(key)) continue;
    const r = await ctx.request.get(u.origin + key).catch((e) => ({ status: () => 0, e }));
    seen.set(key, r.status());
  }
  const broken = [...seen].filter(([, s]) => s !== 200);
  const pending = broken.filter(([k, s]) => s === 404 && /^\/d\/[^/]+\/(\?|$)/.test(k) && !k.startsWith(`/d/${slug}/`));
  const hard = broken.filter((b) => !(ALLOW_PENDING && pending.includes(b)));
  record("links", `in-page links resolve 200 (${seen.size} checked, ${external.size} external origins skipped)`, hard.length === 0,
    hard.slice(0, 6).map(([k, s]) => `${s} ${k}`).join(" | "));
  if (ALLOW_PENDING && pending.length) record("links", "pending sibling divisions", false, pending.map(([k]) => k).join(" "), "warn");
  await ctx.close();
}

await browser.close();

const failures = checks.filter((c) => !c.pass && c.level === "fail");
const summary = {
  slug,
  url: URL0,
  pass: failures.length === 0,
  checks: checks.length,
  failed: failures.length,
  warnings: checks.filter((c) => c.level === "warn").length,
  failures: failures.map((f) => `[${f.run}] ${f.name}: ${f.detail}`),
  shots: SHOTS
};
console.log(JSON.stringify(summary, null, 2));
process.exit(summary.pass ? 0 : 1);
