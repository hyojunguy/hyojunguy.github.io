/* 페이지 조립 + 인터랙션.
   three.js 는 동적 import 로만 부른다. CDN 이 죽어도 페이지는 그대로 뜬다. */

import { wireBurger } from "./main-nav.js";
import { wireSiteSearch } from "./search.js";
import { isEn, t, applyStatic, renderLangToggle } from "./i18n.js";
import { renderLeadReel } from "./reel-lead.js";
import { bySlug } from "./divisions.js";
import { universeLayout } from "./hub/universe-layout.js";
import {
  heroHTML, readoutHTML, proofHTML, systemsHTML, atlasHTML, archHTML, setLayout, divisionHref
} from "./hub/render.js";

const $ = (s, r = document) => r.querySelector(s);
const el = (id) => document.getElementById(id);

/* 콘텐츠는 언어별 파일 하나씩. 한국어가 기본이라 영문은 필요할 때만 내려받는다. */
let profile, stats, hub, work, timeline, strategy, research, stack, contact, reels, now;

async function loadData() {
  const m = isEn ? await import("./data.en.js") : await import("./data.js");
  ({ profile, stats, hub, work, timeline, strategy, research, stack, contact, reels, now } = m);
}

/* i18n.js 의 공용 메타 문구는 예전 포지셔닝이다. 허브는 자기 데이터로 덮어쓴다. */
function applyMeta() {
  document.title = profile.metaTitle;
  document.querySelector('meta[name="description"]')?.setAttribute("content", profile.metaDesc);
}

const layout = universeLayout();
setLayout(layout);

/* ---------- 렌더 ---------- */

function renderHero() {
  el("hero").innerHTML = heroHTML({ profile, hub, isEn, groupLabelText: (g) => g.title });
  el("uni-readout").innerHTML = readoutHTML(null, { hub, isEn });
}

function renderStats() {
  el("stats").innerHTML = stats
    .map(
      (s) => `
    <div class="stat">
      <b>${s.value}</b>${s.unit ? `<i>${s.unit}</i>` : ""}
      <p>${s.label}</p>
    </div>`
    )
    .join("");
}

function renderHubSections() {
  el("proof").innerHTML = proofHTML({ hub, isEn });
  el("systems").innerHTML = systemsHTML({ hub, isEn });
  el("stack").innerHTML = atlasHTML({ hub, isEn });
  el("architecture").innerHTML = archHTML({ hub });
  el("career-h").textContent = hub.careerH2;
}

const chev = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`;

/* 접기: 지우지 않고 아래로 접는다. <details> 라 스크립트 없이도 열리고 키보드로도 열린다. */
const fold = (label, inner, cls) =>
  inner ? `<details class="morefold ${cls}"><summary><span>${label}</span></summary>${inner}</details>` : "";

function workCard(w) {
  return `
    <article class="card rv${w.featured ? " wide" : ""}" data-spot data-magnet>
      <div class="card-top"><b>${w.org}</b><span>${w.era}</span></div>
      <h3>${w.title}</h3>
      <p class="card-sum">${w.summary}</p>

      <div class="card-more">
        <div>
          <dl class="qa">
            <div><dt>${t("work.problem")}</dt><dd>${w.problem}</dd></div>
            <div><dt>${t("work.approach")}</dt><dd>${w.approach}</dd></div>
            <div class="res"><dt>${t("work.result")}</dt><dd>${w.result}</dd></div>
          </dl>
          ${
            w.metrics
              ? `<dl class="metrics">${w.metrics
                  .map((m) => `<div class="metric"><dt>${m.k}</dt><dd>${m.v}</dd></div>`)
                  .join("")}</dl>`
              : ""
          }
          <div class="card-stack">${w.stack.map((s) => `<span class="chip">${s}</span>`).join("")}</div>
          ${
            w.link
              ? `<p style="margin-top:1.2rem"><a class="card-link" href="${w.link.url}" target="_blank" rel="noopener">${w.link.label} ↗</a></p>`
              : ""
          }
        </div>
      </div>

      <button class="card-toggle" type="button" aria-expanded="false">
        <span>${t("work.more")}</span>${chev}
      </button>
    </article>`;
}

function renderWork() {
  const keep = work.filter((w) => !w.fold);
  const main = [...keep.filter((w) => !w.late), ...keep.filter((w) => w.late)].map(workCard).join("");
  const rest = work.filter((w) => w.fold).map(workCard).join("");
  el("work-grid").innerHTML = main;
  el("work-grid").insertAdjacentHTML("afterend",
    fold(now?.foldWork || "More", rest ? `<div class="work-grid">${rest}</div>` : "", "morefold--work"));
}

function renderTimeline() {
  el("tl").innerHTML = timeline
    .map(
      (t) => `
    <div class="tl-item rv${t.accent ? " accent" : ""}">
      <div class="tl-head">
        <span class="tl-period">${t.period}</span>
        <span class="tl-org">${t.org}</span>
        <span class="tl-role">${t.role}</span>
        <span class="tl-where">${t.where}</span>
      </div>
      <p class="tl-note">${t.note}</p>
    </div>`
    )
    .join("");
}

function renderResearch() {
  el("research-split").innerHTML = `
    <div class="rv">
      <p class="eyebrow">${t("research.eyebrow")}</p>
      <h2 class="h2">${research.title}</h2>
      <p class="lede">${research.body}</p>
      <p style="margin-top:2rem">
        <a class="btn btn-ghost" href="${research.link.url}" target="_blank" rel="noopener" data-magnet>
          ${research.link.label}
        </a>
      </p>
    </div>
    <div class="rv rv-d2">
      <dl class="counts">
        ${research.counts.map((c) => `<div class="count"><dt>${c.k}</dt><dd>${c.v}</dd></div>`).join("")}
      </dl>
      <p class="muted" style="margin-top:1.4rem;font-size:.92rem">${strategy.intro}</p>
    </div>
  `;

  el("slist").innerHTML = strategy.items
    .map(
      (s) => `
    <div class="sitem rv">
      <div class="sitem-org">${s.org}</div>
      <div><h3>${s.title}</h3><p>${s.note}</p></div>
    </div>`
    )
    .join("");
}

function renderStack() {
  el("sgrid").innerHTML = stack
    .map(
      (g) => `
    <div class="sgroup rv">
      <h3>${g.group}${g.note ? `<b>${g.note}</b>` : ""}</h3>
      <ul>${g.items.map((i) => `<li>${i}</li>`).join("")}</ul>
    </div>`
    )
    .join("");
}

function renderContact() {
  el("contact-in").innerHTML = `
    <p class="eyebrow" style="justify-content:center">${t("contact.eyebrow")}</p>
    <h2 class="h2">${contact.title}</h2>
    <p class="lede" style="margin-inline:auto">${contact.body}</p>
    ${(contact.stance || [])
      .map((p) => `<p class="stance">${p}</p>`)
      .join("")}
    <div class="contact-links">
      ${contact.links
        .map(
          (l) =>
            `<a class="btn ${l.kind === "primary" ? "btn-primary" : "btn-ghost"}" href="${l.url}"${
              l.kind === "primary" ? "" : ' target="_blank" rel="noopener"'
            } data-magnet>${l.label}</a>`
        )
        .join("")}
    </div>
    <div class="resume-box">
      <p class="eyebrow" style="justify-content:center">${contact.resume.title}</p>
      <p class="muted" style="font-size:.93rem;margin-top:.5rem">${contact.resume.note}</p>
      <div class="resume-links">
        ${contact.resume.items
          .map(
            (r) => `<a class="rlink" href="${r.url}"${r.download ? " download" : ""} data-magnet>
              <b>${r.label}</b><span>${r.sub}</span></a>`
          )
          .join("")}
      </div>
    </div>
    <p class="contact-meta">${profile.location} · ${profile.education}</p>
  `;
  el("foot").innerHTML = `
    <span>© ${new Date().getFullYear()} ${profile.name} (${profile.nameEn})</span>
    <span class="mono">HYOJUNGUY Technology Studio · ${profile.location}</span>
  `;
}

/* ---------- 인터랙션 ---------- */

function wireReveal() {
  const io = new IntersectionObserver(
    (es) => {
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
  );
  document.querySelectorAll(".rv:not(.in)").forEach((n) => io.observe(n));
}

function wireCards() {
  document.querySelectorAll("[data-spot]").forEach((card) => {
    card.addEventListener(
      "pointermove",
      (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      },
      { passive: true }
    );
  });

  document.querySelectorAll(".card-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".card");
      const open = card.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      btn.querySelector("span").textContent = open ? t("work.less") : t("work.more");
    });
  });
}

function wireCursor() {
  if (matchMedia("(pointer: coarse)").matches) return;
  const c = document.createElement("div");
  c.className = "cursor";
  document.body.appendChild(c);
  let x = 0, y = 0, cx = 0, cy = 0;

  addEventListener(
    "pointermove",
    (e) => {
      x = e.clientX; y = e.clientY;
      c.classList.add("on");
    },
    { passive: true }
  );
  addEventListener("pointerleave", () => c.classList.remove("on"), { passive: true });

  document.addEventListener("pointerover", (e) => {
    c.classList.toggle("grow", !!e.target.closest("a, button, [data-magnet]"));
  });

  (function loop() {
    cx += (x - cx) * 0.19;
    cy += (y - cy) * 0.19;
    c.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();
}

/* 스크롤 위치로 활성 메뉴를 정한다.
   예전에는 IntersectionObserver 로 화면 중앙 5% 띠에 들어온 섹션만 잡았는데,
   그 띠에 아무 섹션도 없는 구간(문서 맨 위 등)에서는 활성 표시가 통째로 사라졌다.
   "기준선 위에 있는 마지막 섹션"으로 바꾸면 항상 정확히 하나가 켜져 있다. */
function wireNav() {
  const nav = $(".nav");
  const pairs = [...document.querySelectorAll(".nav-links a")]
    .filter((a) => (a.getAttribute("href") || "").startsWith("#"))
    .map((a) => ({ a, s: document.querySelector(a.getAttribute("href")) }))
    .filter((p) => p.s);

  const top = (n) => n.getBoundingClientRect().top + scrollY;

  const mark = () => {
    if (!pairs.length) return;
    const line = scrollY + innerHeight * 0.35;
    // 내비 순서와 문서 순서가 다르다(#stack 이 #work 보다 위). "기준선 위에서 가장 아래 섹션"을 고른다.
    let active = null;
    let best = -Infinity;
    for (const p of pairs) {
      const y = top(p.s);
      if (y <= line && y > best) { best = y; active = p; }
    }
    // 마지막 섹션이 짧으면 기준선에 닿지 못한다. 문서 끝에서는 강제로 마지막을 잡는다.
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) {
      active = pairs.reduce((m, p) => (top(p.s) > top(m.s) ? p : m), pairs[0]);
    }
    pairs.forEach(({ a }) => {
      const on = !!active && a === active.a;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };

  let queued = false;
  const onScroll = () => {
    nav.classList.toggle("stuck", scrollY > 24);
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      mark();
    });
  };

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  onScroll();
}

/* ---------- 기술 우주 ----------
   목록(키보드 · 스크린리더 · 폴백)이 정본이고 3D 는 그 위에 얹는 층이다.
   3D 가 없어도 같은 목록이 같은 판독기를 갱신하고, 정적 지도의 같은 노드를 켠다. */
function wireUniverse() {
  const stage = el("uni-stage");
  const readout = el("uni-readout");
  if (!stage || !readout) return;
  const links = [...document.querySelectorAll(".uni-link")];
  const svgNodes = [...stage.querySelectorAll(".um-node")];
  let scene = null;
  let shown = undefined;

  const show = (slug) => {
    if (slug === shown) return;
    shown = slug;
    readout.innerHTML = readoutHTML(slug, { hub, isEn });
    readout.classList.toggle("is-on", !!slug);
    links.forEach((a) => a.classList.toggle("is-hot", a.dataset.slug === slug));
    svgNodes.forEach((n) => n.classList.toggle("is-on", n.dataset.slug === slug));
    stage.dataset.active = slug || "";
  };

  /* 목록 → 판독기 · 3D */
  const focusFromList = (slug) => {
    if (scene) scene.setFocus(slug);
    else show(slug);
  };
  links.forEach((a) => {
    const slug = a.dataset.slug;
    a.addEventListener("pointerenter", () => focusFromList(slug));
    a.addEventListener("focus", () => focusFromList(slug));
    a.addEventListener("pointerleave", () => focusFromList(null));
    a.addEventListener("blur", () => focusFromList(null));
  });

  wireUniverseScene(stage, show).then((s) => { scene = s; });
}

async function wireUniverseScene(stage, show) {
  const canvas = el("scene");
  const fallback = (why) => {
    document.body.dataset.scene = "fallback";
    if (why) console.info("3D 우주를 건너뜁니다:", why);
    return null;
  };
  // three.js 는 2MB 다. 휴대폰 · 데이터 절약 모드에서는 받지 않고 정적 지도를 쓴다.
  if (matchMedia("(max-width: 768px)").matches || navigator.connection?.saveData) {
    return fallback("작은 화면 또는 데이터 절약 모드");
  }
  let kit;
  try {
    kit = await import("./division-kit.js");
    if (!kit.hasWebGL()) return fallback("WebGL 없음");
  } catch (err) {
    return fallback(err && err.message);
  }

  const reducedMotion = kit.prefersReducedMotion();
  const low = matchMedia("(pointer: coarse), (max-width: 1080px)").matches;
  const labels = new Map(
    [...stage.querySelectorAll(".uni-glabel")].map((n) => [n.dataset.g, n])
  );

  /* 그룹 라벨은 무대 비율 좌표로 기억해 둔다. 무대가 화면 밖이면 렌더 루프가 쉬는데,
     그 사이 창이 좁아지면 넓은 화면 기준 위치가 남아 가로로 삐진다. 크기가 바뀌면 바로 다시 가둔다. */
  let lastPts = [];
  const placeLabels = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    for (const p of lastPts) {
      const n = labels.get(p.key);
      if (!n) continue;
      // 무대 밖으로 나가지 않게 가둔다. 밖으로 삐진 요소는 좁은 화면에서 가로 스크롤을 만든다.
      const lw = n.offsetWidth, lh = n.offsetHeight;
      const x = Math.max(8, Math.min(p.u * w - lw / 2, w - lw - 8));
      const y = Math.max(8, Math.min(p.v * h - 70, h - lh - 8));
      n.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
  };
  new ResizeObserver(placeLabels).observe(stage);

  let ctl = null;
  try {
    const mod = await import("./scene.js");
    ctl = mod.initUniverse({
      canvas,
      host: stage,
      layout,
      reducedMotion,
      low,
      colors: {
        node: (slug) => kit.cssColor(bySlug(slug).accent),
        line: kit.cssColor("--line-bright"),
        core: kit.cssColor("--cy"),
        star: kit.cssColor("--fg-3"),
        ink: kit.cssColor("--fg")
      },
      onHover: (slug) => show(slug),
      onSelect: (slug) => { location.href = divisionHref(slug, isEn); },
      onFrame: (pts) => {
        const w = stage.clientWidth, h = stage.clientHeight;
        lastPts = pts.map((p) => ({ key: p.key, u: p.x / w, v: p.y / h }));
        placeLabels();
      },
      onFail: (err) => {
        stage.classList.remove("is-live");
        fallback(err && err.message);
      }
    });
  } catch (err) {
    return fallback(err && err.message);
  }
  if (!ctl) return fallback("WebGL 컨텍스트를 만들지 못했습니다");

  stage.classList.add("is-live");
  canvas.classList.add("ready");
  document.body.dataset.scene = "live";
  window.__hub = ctl;

  /* 영상이 도는 동안 3D 루프는 쉰다. 둘 다 GPU를 쓰기 때문에 같이 돌면 둘 다 버벅인다. */
  const anyPlaying = () => [...document.querySelectorAll("video")].some((v) => !v.paused && !v.ended);
  ["play", "pause", "ended"].forEach((evt) =>
    document.addEventListener(evt, (e) => {
      if (e.target instanceof HTMLVideoElement) ctl.setSuspended(anyPlaying());
    }, true)
  );
  return ctl;
}


/* 영상 15편. ready 인 것만 실제 플레이어, 나머지는 자리만 잡는 카드다.
   preload="none" + poster 라 재생을 누르기 전에는 바이트가 오지 않는다. */
function renderReels() {
  const host = el("reelgrid");
  if (!host) return;

  // 대표 편은 위에서 크게 나갔으므로 그리드에서는 뺀다. 같은 영상이 두 번 나오면
  // 크게 건 의미가 없어진다.
  const lead = renderLeadReel(el("reel-lead"), reels);

  const reelHtml = (r) => {
      if (r.ready) {
        return `
    <figure class="reel rv" data-pal="${r.palette}">
      <video class="reel-v" controls preload="none" playsinline
             data-poster="assets/video/${r.slug}.jpg" aria-describedby="cap-${r.n}">
        <source src="assets/video/${r.slug}.mp4" type="video/mp4">
        ${t("reels.noVideo")}
        <a href="assets/video/${r.slug}.mp4">${t("reels.download")}</a>
      </video>
      <figcaption class="reel-cap" id="cap-${r.n}">
        <b><i>${r.n}</i>${r.cat}<em>${r.dur}</em></b>
        <span>${r.blurb}</span>
      </figcaption>
    </figure>`;
      }
      return `
    <figure class="reel reel--soon rv" data-pal="${r.palette}" aria-label="${r.cat} ${t("reels.soonAria")}">
      <div class="reel-v reel-slot"><span>${t("reels.soon")}</span></div>
      <figcaption class="reel-cap">
        <b><i>${r.n}</i>${r.cat}</b>
        <span>${r.blurb}</span>
      </figcaption>
    </figure>`;
  };
  const rest = reels.filter((r) => r !== lead);
  host.innerHTML = rest.filter((r) => !r.fold).map(reelHtml).join("");
  const folded = rest.filter((r) => r.fold).map(reelHtml).join("");
  host.insertAdjacentHTML("afterend",
    fold(now?.foldReels || "More", folded ? `<div class="reelgrid">${folded}</div>` : "", "morefold--reels"));
  // 포스터는 img 가 아니라 loading=lazy 가 없다. 화면 근처에 올 때만 붙인다(접힌 편은 펼칠 때).
  const vids = [...document.querySelectorAll("video[data-poster]")];
  const setPoster = (v) => { if (v.dataset.poster) { v.poster = v.dataset.poster; delete v.dataset.poster; } };
  if (!("IntersectionObserver" in window)) { vids.forEach(setPoster); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { setPoster(e.target); io.unobserve(e.target); }
  }), { rootMargin: "600px 0px" });
  vids.forEach((v) => io.observe(v));
}

/* Now: 최근 산출물 — 영상 하나, 논문, 모델. 링크는 전부 바깥 원본으로 간다. */
function renderNow() {
  const host = el("now-in");
  if (!host || !now) return;
  const v = now.video || {};
  const paper = (p) => `
          <li${p.lead ? ' class="is-lead"' : ""}><a href="https://arxiv.org/abs/${p.id}" target="_blank" rel="noopener">
            <span class="np-meta">v1 ${p.date} · arXiv ${p.id}</span>
            <b>${p.t}</b>${p.r ? `<span class="np-r">${p.r}</span>` : ""}<span class="np-d">${p.d}</span></a></li>`;
  const leads = now.papers.filter((p) => p.lead), others = now.papers.filter((p) => !p.lead);
  host.innerHTML = `
    <div class="head veil">
      <p class="eyebrow rv">${now.eyebrow}</p>
      <h2 class="h2 rv rv-d1">${now.h2}</h2>
      <p class="lede rv rv-d2">${now.lede}</p>
    </div>
    <div class="now-top${now.videoPublic ? "" : " now-top--novideo"}">
      ${now.videoPublic ? `<figure class="now-video rv">
        <div class="now-frame">
          <video preload="none" playsinline poster="${v.poster}" aria-describedby="now-vcap">
            <source src="${v.src}" type="video/mp4">
            <track kind="subtitles" srclang="${isEn ? "en" : "ko"}" label="${now.subs}" src="${v.vtt}.${isEn ? "en" : "ko"}.vtt" default>
          </video>
          <button class="now-play" type="button" aria-label="${now.play}"><span aria-hidden="true">▶</span></button>
        </div>
        <figcaption id="now-vcap"><b>${v.title}</b><span>${v.sub}</span>
          <span class="now-links">${v.more.map((m) => `<a class="now-btn" href="${m.url}" target="_blank" rel="noopener">${m.label} ↗</a>`).join("")}</span>
        </figcaption>
      </figure>` : ""}
      <section class="now-block now-leads rv" aria-labelledby="now-papers">
        <h3 id="now-papers">${now.papersTitle}</h3><p class="now-note">${now.papersNote}</p>
        <ol class="now-papers">${leads.map(paper).join("")}</ol>
        ${fold(now.papersMore, `<ol class="now-papers">${others.map(paper).join("")}</ol>`, "morefold--papers")}
      </section>
    </div>
    <section class="now-block now-modelsec rv" aria-labelledby="now-models">
      <h3 id="now-models">${now.modelsTitle}</h3><p class="now-note">${now.modelsNote}</p>
      <ul class="now-models">${now.models.map((m) => `
        <li><a href="${m.url}" target="_blank" rel="noopener">
          <span class="nm-top"><b>${m.name}</b><i>${m.tag}</i></span><span class="nm-d">${m.d}</span></a></li>`).join("")}</ul>
      <p class="now-more"><a href="${now.modelsLink.url}" target="_blank" rel="noopener">${now.modelsLink.label} ↗</a></p>
    </section>`;
  // 재생 전에는 커스텀 버튼 하나만 — 네이티브 막대와 이중으로 보이지 않게 controls 는 재생 때 켠다.
  const vid = host.querySelector("video"), play = host.querySelector(".now-play");
  if (vid && play) {
    const start = () => { play.hidden = true; vid.controls = true; };
    play.addEventListener("click", () => { start(); vid.play(); vid.focus(); });
    vid.addEventListener("play", start);
  }
}

/* ---------- 부팅 ---------- */
async function boot() {
  applyStatic();
  renderLangToggle(el("langpick"));
  await loadData();
  applyMeta();

  renderHero();
  renderStats();
  renderHubSections();
  renderNow();
  renderWork();
  renderTimeline();
  renderResearch();
  renderStack();
  renderReels();
  renderContact();

  wireReveal();
  wireCards();
  wireCursor();
  wireNav();
  wireBurger();
  wireSiteSearch();
  wireUniverse();

  document.body.dataset.ready = "1";
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
