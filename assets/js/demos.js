/* 데모 목록 페이지.
   콘텐츠 정본은 assets/demos.json 하나이고 한국어와 영어가 같은 레코드 안에 있다.
   언어별로 파일을 나누면 한쪽에만 항목을 추가해 목록이 어긋난다 — 이 저장소와 2i 에서
   각각 겪은 실패라 여기서는 구조적으로 불가능하게 두었다.

   분류 이동은 자바스크립트 필터가 아니라 앵커다. 스크립트가 죽어도 목록은 남아야 한다. */

import { wireBurger } from "./main-nav.js";
import { wireSiteSearch } from "./search.js";
import { isEn, t, applyStatic, renderLangToggle } from "./i18n.js";

const GROUPS = [
  { id: "sched",  ko: "배정 · 일정 최적화", en: "Scheduling & assignment" },
  { id: "serve",  ko: "모델 서빙 · 비용",   en: "Serving & cost" },
  { id: "agent",  ko: "에이전트 · 하네스",  en: "Agents & harness" },
  { id: "signal", ko: "비전 · 신호 · 음향", en: "Vision, signal & acoustics" },
  { id: "data",   ko: "데이터 · 추천",      en: "Data & recommendation" },
  { id: "doc",    ko: "문서 · 지식",        en: "Documents & knowledge" },
  { id: "infra",  ko: "인프라 · 스토리지",  en: "Infrastructure & storage" },
  { id: "media",  ko: "미디어 · 제품",      en: "Media & product" }
];

const board = document.getElementById("demoboard");
const famnav = document.getElementById("demonav");

applyStatic();
renderLangToggle(document.getElementById("langpick"));
wireBurger()
wireSiteSearch();

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const pick = (d, key) => (isEn ? d[`${key}_en`] ?? d[key] : d[key]);

function card(d) {
  const title = pick(d, "title");
  const blurb = pick(d, "blurb");
  const tech = pick(d, "tech") || [];
  const own = d.src === "own";
  // 비공개: 라이선스나 데이터 사정으로 배포판을 공개하지 않는 것. 캡처와 설명만 싣는다.
  // 눌러도 안 가는 링크를 다는 것보다 처음부터 링크가 아닌 편이 정직하다 — 버튼이
  // 있는데 죽어 있으면 방문자는 사이트가 깨졌다고 읽는다.
  const priv = d.src === "private";
  const badge = priv ? t("demos.badgePrivate") : own ? t("demos.badgeOwn") : t("demos.badgeHosted");
  const badgeCls = priv ? " dbadge--priv" : own ? " dbadge--own" : "";

  const shotImg = `<img src="assets/img/demos/${esc(d.slug)}.jpg" alt="${esc(title)} ${t("demos.shotAlt")}"
           width="1200" height="750" loading="lazy" decoding="async">`;
  const shot = priv
    ? `<span class="dcard__shot dcard__shot--plain">${shotImg}</span>`
    : `<a class="dcard__shot" href="${esc(d.url)}" target="_blank" rel="noopener"
       aria-label="${esc(title)}${isEn ? "" : " 데모 열기"}">${shotImg}</a>`;

  /* 비공개 카드에도 저장소 링크를 단다. 방문자에게는 GitHub 404 이지만 소유자에게는
     카드에서 코드로 가는 유일한 경로라, 링크 문구를 "비공개 저장소" 로 두어 눌러도
     열리지 않는다는 사실을 누르기 전에 밝힌다(2026-08-20 사용자 지시). */
  const note = pick(d, "note") || t("demos.privateNote");
  const links = priv
    ? `<span class="dlink dlink--muted">${esc(note)}</span>
        ${d.repo ? `<a class="dlink dlink--ghost" href="${esc(d.repo)}" target="_blank" rel="noopener">${t("demos.privateRepo")} ↗</a>` : ""}`
    : `<a class="dlink" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(pick(d, "cta") || t("demos.open"))} ↗</a>
        ${d.repo ? `<a class="dlink dlink--ghost" href="${esc(d.repo)}" target="_blank" rel="noopener">${t("demos.source")} ↗</a>` : ""}`;

  return `
  <article class="dcard" id="${esc(d.slug)}">
    ${shot}
    <div class="dcard__body">
      <p class="dcard__badges">
        <span class="dbadge${badgeCls}">${badge}</span>
      </p>
      <h3 class="dcard__title">${esc(title)}</h3>
      <p class="dcard__blurb">${esc(blurb)}</p>
      <p class="dcard__tech">${tech.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</p>
      <p class="dcard__links">${links}</p>
    </div>
  </article>`;
}

async function load() {
  let demos;
  try {
    const res = await fetch("assets/demos.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    demos = await res.json();
  } catch (e) {
    board.innerHTML = `<p class="muted">${t("demos.failed")}</p>`;
    return;
  }

  /* 코드량으로 나눈 두 층(tools/demo_tiers.py 가 tier·code_kb 를 쓴다). 주력은 분류별로
     코드가 많은 순서대로, 작은 실험은 맨 아래 "기타" 한 곳에 접어 둔다. 지우지는 않는다 —
     접힌 카드도 전역 검색 해시로 열리면 펼쳐서 보여 준다. */
  const main = demos.filter((d) => d.tier !== "etc").sort((a, b) => (b.code_kb || 0) - (a.code_kb || 0));
  const etc = demos.filter((d) => d.tier === "etc").sort((a, b) => (b.code_kb || 0) - (a.code_kb || 0));
  // 분류 순서도 코드량 합계 순 — 가장 무거운 분류가 첫 화면에 온다.
  const mass = (g) => main.filter((d) => d.group === g.id).reduce((n, d) => n + (d.code_kb || 0), 0);
  const used = GROUPS.filter((g) => main.some((d) => d.group === g.id)).sort((a, b) => mass(b) - mass(a));
  const etcLabel = isEn ? "Smaller experiments" : "기타 · 작은 실험";

  famnav.innerHTML = used
    .map((g) => {
      const n = main.filter((d) => d.group === g.id).length;
      return `<a class="dnav__chip" href="#fam-${g.id}">${esc(isEn ? g.en : g.ko)}<b>${n}</b></a>`;
    })
    .join("") + (etc.length ? `<a class="dnav__chip dnav__chip--etc" href="#fam-etc">${esc(etcLabel)}<b>${etc.length}</b></a>` : "");

  board.innerHTML = used
    .map((g) => {
      const items = main.filter((d) => d.group === g.id);
      return `
      <section class="dfam" id="fam-${g.id}">
        <h2 class="dfam__h">${esc(isEn ? g.en : g.ko)}<b>${items.length}</b></h2>
        <div class="dgrid">${items.map(card).join("")}</div>
      </section>`;
    })
    .join("") + (etc.length ? `
      <details class="dfam dfam--etc" id="fam-etc">
        <summary class="dfam__h">${esc(etcLabel)}<b>${etc.length}</b>
          <span class="dfam__hint">${isEn ? "single-file prototypes and templates — tap to expand" : "한 파일짜리 시제품·템플릿 — 눌러서 펼치기"}</span></summary>
        <div class="dgrid">${etc.map(card).join("")}</div>
      </details>` : "");

  const total = document.getElementById("demototal");
  if (total) total.textContent = demos.length.toLocaleString(isEn ? "en-US" : "ko-KR");

  // 이미지가 하나라도 빠지면 카드가 깨진 액자처럼 보인다. 조용히 두지 않는다.
  board.querySelectorAll(".dcard__shot img").forEach((img) => {
    img.addEventListener("error", () => {
      img.closest(".dcard__shot").classList.add("dcard__shot--missing");
    });
  });
}

load();

/* 카드는 fetch 뒤에 그려지므로 브라우저의 기본 해시 점프는 빈 화면에서 일어난다.
   렌더가 끝난 뒤 한 번 더 맞춰 준다 — 전역 검색이 demos.html#slug 로 보낸다. */
/* 해시가 접힌 '기타' 안을 가리키면(칩 클릭·전역 검색) 펼친 뒤 보여 준다. */
function revealHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  const fold = el.closest("details");
  if (fold) fold.open = true;
  const go = () => el.scrollIntoView({ block: id === "fam-etc" ? "start" : "center" });
  go();
  // 펼친 직후 위쪽 지연 이미지가 들어오며 레이아웃이 밀린다. 안착할 때까지 두 번만 다시 맞춘다.
  if (fold) { setTimeout(go, 450); setTimeout(go, 1300); }
}
addEventListener("load", revealHash);
addEventListener("hashchange", revealHash);
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href="#fam-etc"]');
  if (!a) return;
  const f = document.getElementById("fam-etc");
  if (f) f.open = true;
});
