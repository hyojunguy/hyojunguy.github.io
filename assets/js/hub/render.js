import { screenFor } from "../product-screens.js";

function preview(slug, en, cls) {
  const shot = screenFor(slug, en);
  return shot ? `<img class="${cls}" src="${esc(shot.src)}" loading="lazy" decoding="async" alt="${cls === "proof-screen" ? esc(shot.caption) : ""}">` : "";
}

/* 허브(우주) 페이지의 섹션 렌더러. 데이터는 data.js 의 hub 와 divisions.js 레지스트리만 읽는다.
   색은 넣지 않는다 — 각 요소에 data-division 을 달면 division.css 가 --d-accent 를 바꿔 준다. */

import { GROUPS, DIVISIONS, TOTAL, bySlug, groupOf } from "../divisions.js";
import { projectStatic } from "./universe-layout.js";

const pad2 = (n) => String(n).padStart(2, "0");
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const divisionHref = (slug, isEn) => `/d/${slug}/${isEn ? "?lang=en" : ""}`;

/* ---------------- 히어로: 카피 + 우주 무대 + 키보드 목록 ---------------- */

export function heroHTML({ profile, hub, isEn, groupLabelText }) {
  const h1 = profile.grad
    ? esc(profile.tagline).replace(esc(profile.grad), `<span class="grad">${esc(profile.grad)}</span>`)
    : esc(profile.tagline);
  return `
  <div class="wrap hero-in">
    <div class="hero-grid">
      <div class="hero-copy">
        <p class="hero-eyebrow rv in">${esc(profile.eyebrow)}</p>
        <p class="hero-pos rv in rv-d1">${esc(profile.positioning)}</p>
        <h1 id="hero-h1" class="rv in rv-d1">${h1}</h1>
        <p class="hero-sub rv in rv-d2">${esc(profile.sub)}</p>
        <p class="hero-name rv in rv-d2">
          <picture>
            <source srcset="${profile.photo.webp}" type="image/webp">
            <img src="${profile.photo.jpg}" alt="${esc(profile.photo.alt)}" width="480" height="480" decoding="async">
          </picture>
          <span class="hero-name__who"><b>${esc(profile.name)}</b><span>${esc(profile.nameEn)}</span></span>
          <span class="hero-name__role">${esc(profile.role)}</span>
        </p>
        <p class="lede hero-lead rv in rv-d3">${esc(profile.lead)}</p>
        <div class="stats rv in rv-d3" id="stats"></div>
        <div class="hero-actions rv in rv-d4">
          <a class="btn btn-primary" href="#stack" data-magnet>${esc(hub.explore)}</a>
          <a class="btn btn-ghost" href="#contact" data-magnet>${esc(hub.contactBtn)}</a>
        </div>
      </div>
      <div class="uni rv in rv-d2">
        <div class="uni-stage" id="uni-stage" aria-hidden="true">
          ${universeSVG()}
          <canvas id="scene" class="uni-canvas"></canvas>
          ${GROUPS.map((g) => `<span class="uni-glabel" data-g="${g.key}">${esc(groupLabelText(g))}</span>`).join("")}
        </div>
        <div class="uni-readout" id="uni-readout" aria-hidden="true"></div>
      </div>
    </div>
    ${universeIndexHTML({ hub, isEn })}
  </div>`;
}

function universeIndexHTML({ hub, isEn }) {
  return `
    <nav class="uni-index" aria-label="${esc(hub.universe.indexTitle)}">
      <p class="uni-index__title" id="uni-index-title">${esc(hub.universe.indexTitle)} <span>${TOTAL}</span></p>
      ${GROUPS.map((g, gi) => `
      <div class="uni-index__g" data-g="${g.key}">
        <p class="uni-index__h"><span>G${gi + 1}</span>${esc(g.title)}</p>
        <ul>
          ${DIVISIONS.filter((d) => d.group === g.key).map((d) => `
          <li><a class="uni-link" href="${divisionHref(d.slug, isEn)}" data-slug="${d.slug}" data-division="${d.slug}">
            <i aria-hidden="true"></i><span class="uni-link__no">${pad2(d.index)}</span>
            <span class="uni-link__n">${esc(d.name)}</span>
          </a></li>`).join("")}
        </ul>
      </div>`).join("")}
      <p class="uni-index__note">${esc(hub.universe.fallbackNote)}</p>
    </nav>`;
}

/* 정적 지도. WebGL 이 없거나 휴대폰이면 이것만 보인다. 3D 와 같은 좌표를 쓴다. */
let _layout = null;
export function setLayout(layout) { _layout = layout; }

function universeSVG() {
  if (!_layout) return "";
  const P = projectStatic(_layout);
  const W = 1000, H = 800;
  const X = (p) => (p.x * W).toFixed(1);
  const Y = (p) => (p.y * H).toFixed(1);
  const spokes = P.groups
    .map((g) => `<line class="um-spoke" x1="${X(P.core)}" y1="${Y(P.core)}" x2="${X(g.p)}" y2="${Y(g.p)}"/>`)
    .join("");
  const rings = P.groups
    .map((g) => `<ellipse class="um-ring" cx="${X(g.p)}" cy="${Y(g.p)}" rx="${(118 * g.p.s).toFixed(1)}" ry="${(62 * g.p.s).toFixed(1)}"/>`)
    .join("");
  const legs = P.nodes
    .map((n) => {
      const g = P.groups[n.groupIndex];
      return `<line class="um-leg" data-division="${n.slug}" x1="${X(g.p)}" y1="${Y(g.p)}" x2="${X(n.p)}" y2="${Y(n.p)}"/>`;
    })
    .join("");
  // 뒤에 있는 노드부터 그려야 앞 노드가 가리지 않는다.
  const dots = [...P.nodes]
    .sort((a, b) => b.p.z - a.p.z)
    .map((n) => `<g class="um-node" data-slug="${n.slug}" data-division="${n.slug}" transform="translate(${X(n.p)} ${Y(n.p)})">
        <circle class="um-halo" r="${(26 * n.p.s).toFixed(1)}"/><circle class="um-dot" r="${(9 * n.p.s).toFixed(1)}"/></g>`)
    .join("");
  const labels = P.groups
    .map((g) => `<text class="um-glabel" x="${X(g.p)}" y="${(g.p.y * H - 118 * g.p.s).toFixed(1)}" text-anchor="middle">${esc(g.title)}</text>`)
    .join("");
  return `<svg class="uni-map" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" focusable="false">
      ${spokes}${rings}${legs}
      <circle class="um-core-glow" cx="${X(P.core)}" cy="${Y(P.core)}" r="64"/>
      <circle class="um-core" cx="${X(P.core)}" cy="${Y(P.core)}" r="16"/>
      ${dots}${labels}
    </svg>`;
}

export function readoutHTML(slug, { hub, isEn }) {
  const d = slug && bySlug(slug);
  if (!d) {
    return `<p class="uni-readout__k">${esc(hub.universe.idleKicker)} · ${TOTAL} / ${GROUPS.length}</p>
      <p class="uni-readout__i">${esc(hub.universe.idle)}</p>`;
  }
  const g = groupOf(d.group);
  return `<p class="uni-readout__k">${pad2(d.index)} / ${TOTAL} · ${esc(g.title)}</p>
    <p class="uni-readout__n" data-division="${d.slug}">${esc(d.name)}</p>
    <p class="uni-readout__t">${esc(d.tag)}</p>
    ${isEn ? "" : `<p class="uni-readout__s">${esc(d.kr)}</p>`}`;
}

/* ---------------- 독립 사업 4 ---------------- */

export function proofHTML({ hub, isEn }) {
  const P = hub.proof;
  return `
    <div class="wrap">
      <div class="head veil">
        <p class="eyebrow rv">${esc(P.eyebrow)}</p>
        <h2 class="h2 rv rv-d1" id="proof-h">${esc(P.h2)}</h2>
        <p class="lede rv rv-d2">${esc(P.lede)}</p>
      </div>
      <ol class="proof">
        ${hub.flagship.map((slug, i) => {
          const d = bySlug(slug);
          const c = hub.copy[slug] || {};
          const g = groupOf(d.group);
          return `
        <li class="proof-item rv${i ? "" : " proof-item--lead"}" data-division="${slug}">
          <p class="proof-item__k">${pad2(d.index)} / ${TOTAL} · ${esc(g.title)}</p>
          <h3 class="proof-item__n"><a href="${divisionHref(slug, isEn)}">${esc(d.name)}</a></h3>
          <p class="proof-item__tag">${esc(d.tag)}</p>
          ${isEn ? "" : `<p class="proof-item__kr">${esc(d.kr)}</p>`}
          <p class="proof-item__d">${esc(c.d || "")}</p>
          ${preview(slug, isEn, "proof-screen")}
          <p class="proof-item__p"><b>${esc(P.proves)}</b><span>${esc(c.proves || "")}</span></p>
          <span class="proof-item__go" aria-hidden="true">${esc(P.open)} →</span>
        </li>`;
        }).join("")}
      </ol>
      <p class="proof-note rv">${esc(P.note)}</p>
    </div>`;
}

/* ---------------- 대규모 시스템 설계 4 ---------------- */

export function systemsHTML({ hub, isEn }) {
  const S = hub.systems;
  return `
    <div class="wrap">
      <div class="head veil">
        <p class="eyebrow rv">${esc(S.eyebrow)}</p>
        <h2 class="h2 rv rv-d1" id="systems-h">${esc(S.h2)}</h2>
        <p class="lede rv rv-d2">${esc(S.lede)}</p>
      </div>
      <ol class="sys">
        ${hub.showcase.map((slug) => {
          const d = bySlug(slug);
          const c = hub.copy[slug] || {};
          return `
        <li class="sys-row rv" data-division="${slug}">
          <div class="sys-row__id">
            <span class="sys-row__no">${pad2(d.index)}</span>
            <h3 class="sys-row__n"><a href="${divisionHref(slug, isEn)}">${esc(d.name)}</a></h3>
            <p class="sys-row__tag">${esc(d.tag)}</p>
          </div>
          <p class="sys-row__d">${esc(c.d || "")}</p>
          <div class="sys-row__scope">
            <p class="sys-row__sk">${esc(S.scope)}</p>
            <ul>${(c.scope || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
          </div>
        </li>`;
        }).join("")}
      </ol>
    </div>`;
}

/* ---------------- 22개 디비전 지도 (5그룹) ---------------- */

export function atlasHTML({ hub, isEn }) {
  const D = hub.divisions;
  const tier = (slug) =>
    hub.flagship.includes(slug) ? "flagship" : hub.showcase.includes(slug) ? "system" : "";
  return `
    <div class="wrap">
      <div class="head veil">
        <p class="eyebrow rv">${esc(D.eyebrow)}</p>
        <h2 class="h2 rv rv-d1" id="stack-h">${esc(D.h2)}</h2>
        <p class="lede rv rv-d2">${esc(D.lede)}</p>
      </div>
      <div class="atlas">
        ${GROUPS.map((g, gi) => {
          const list = DIVISIONS.filter((d) => d.group === g.key);
          return `
        <section class="atlas-g" aria-labelledby="g-${g.key}" data-g="${g.key}">
          <div class="atlas-g__rail rv">
            <p class="atlas-g__no">G${gi + 1} <span>${pad2(list.length)} / ${TOTAL}</span></p>
            <h3 class="atlas-g__t" id="g-${g.key}">${esc(g.title)}</h3>
            ${isEn ? "" : `<p class="atlas-g__kr">${esc(g.kr)}</p>`}
          </div>
          <ol class="atlas-g__list">
            ${list.map((d) => {
              const t = tier(d.slug);
              return `
            <li class="atlas-row rv" data-division="${d.slug}"${t ? ` data-tier="${t}"` : ""}>
              <span class="atlas-row__no">${pad2(d.index)}</span>
              ${preview(d.slug, isEn, "atlas-screen")}
              <div class="atlas-row__main">
                <h4 class="atlas-row__n"><a href="${divisionHref(d.slug, isEn)}">${esc(d.name)}</a></h4>
                <p class="atlas-row__tag">${esc(d.tag)}</p>
                ${isEn ? "" : `<p class="atlas-row__kr">${esc(d.kr)}</p>`}
              </div>
              ${t ? `<span class="atlas-row__role">${esc(t === "flagship" ? D.flagship : D.system)}</span>` : ""}
              <span class="atlas-row__go" aria-hidden="true">→</span>
            </li>`;
            }).join("")}
          </ol>
        </section>`;
        }).join("")}
      </div>
    </div>`;
}

/* ---------------- 독립 기술 아키텍처 (인라인 SVG) ----------------
   넓은 판(8열)과 좁은 판(2열)을 같은 데이터로 두 번 그린다. 하나를 줄여 쓰면 휴대폰에서 글자가
   읽을 수 없을 만큼 작아진다. 보이는 쪽은 CSS 가 고른다. */

const PRODUCT_DIVISION = {
  CompanyOS: "agent-companyos", "Merchant AI": "merchant-ai", Scheduler: "optimization-os",
  Security: "autonomous-soc", "Voice AI": "voice-intelligence", GEO: "platAid-geo",
  "Revenue AI": "revenue-intelligence", Valuation: "valuationproof"
};

function archSVG(tiers, L, titleId, descId, title, desc) {
  let y = 0;
  const out = [];
  const flowXs = [0.18, 0.5, 0.82];
  tiers.forEach((t, ti) => {
    const cols = L.cols[t.key];
    const rows = Math.ceil(t.items.length / cols);
    const isEngine = t.key === "engine";
    // 티어 라벨
    let lx = 0, ly = y, cx0 = L.labelW ? L.labelW + L.gap : 0, cw = L.W - cx0;
    if (!L.labelW) { out.push(`<text class="ha-label" x="0" y="${y + 14}">${esc(t.label)}</text>`); y += 26; }
    else {
      out.push(`<text class="ha-label" x="${lx}" y="${ly + 22}">${esc(t.label)}</text>`);
      if (!isEngine) out.push(`<text class="ha-sub" x="${lx}" y="${ly + 40}">${esc(t.sub)}</text>`);
    }
    const top = y;
    let inner = 0;
    if (isEngine) {
      inner = L.pad;
      out.push(`<text class="ha-engine-t" x="${cx0 + inner}" y="${y + inner + 16}">${esc(t.sub)}</text>`);
      y += inner + 28;
    }
    const iw = (cw - inner * 2 - (cols - 1) * L.ig) / cols;
    t.items.forEach((it, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      const x = cx0 + inner + c * (iw + L.ig);
      const yy = y + r * (L.boxH + L.ig);
      const div = t.key === "products" ? PRODUCT_DIVISION[it] : null;
      out.push(`<g class="ha-item ha-item--${t.key}"${div ? ` data-division="${div}"` : ""}>
        <rect x="${x.toFixed(1)}" y="${yy}" width="${iw.toFixed(1)}" height="${L.boxH}" rx="3"/>
        <text x="${(x + iw / 2).toFixed(1)}" y="${yy + L.boxH / 2 + 5}" text-anchor="middle">${esc(it)}</text></g>`);
    });
    y += rows * L.boxH + (rows - 1) * L.ig;
    if (isEngine) {
      y += inner;
      out.splice(out.length - t.items.length - 1, 0,
        `<rect class="ha-engine" x="${cx0}" y="${top}" width="${cw}" height="${y - top}" rx="6"/>`);
    }
    if (L.labelW) y = Math.max(y, ly + 48);
    if (ti < tiers.length - 1) {
      const y1 = y + 6, y2 = y + L.tierGap - 6;
      flowXs.forEach((f) => {
        const fx = (cx0 + cw * f).toFixed(1);
        out.push(`<line class="ha-flow" x1="${fx}" y1="${y1}" x2="${fx}" y2="${y2 - 6}"/>
          <path class="ha-arrow" d="M${(+fx - 4).toFixed(1)} ${y2 - 7} L${fx} ${y2} L${(+fx + 4).toFixed(1)} ${y2 - 7}Z"/>`);
      });
      y += L.tierGap;
    }
  });
  return `<svg viewBox="0 0 ${L.W} ${y + 2}" role="img" aria-labelledby="${titleId} ${descId}" focusable="false">
    <title id="${titleId}">${esc(title)}</title><desc id="${descId}">${esc(desc)}</desc>
    ${out.join("")}</svg>`;
}

export function archHTML({ hub }) {
  const A = hub.arch;
  const desc = A.tiers.map((t) => `${t.label}: ${t.items.join(", ")}`).join(". ");
  const wide = archSVG(A.tiers, {
    W: 1000, labelW: 190, gap: 22, pad: 14, ig: 10, boxH: 52, tierGap: 40,
    cols: { products: 8, engine: 5, intel: 6, runtime: 5, core: 4 }
  }, "arch-t-w", "arch-d-w", A.h2, desc);
  const narrow = archSVG(A.tiers, {
    W: 360, labelW: 0, gap: 0, pad: 10, ig: 8, boxH: 56, tierGap: 34,
    cols: { products: 2, engine: 2, intel: 2, runtime: 2, core: 2 }
  }, "arch-t-n", "arch-d-n", A.h2, desc);
  return `
    <div class="wrap">
      <div class="head veil">
        <p class="eyebrow rv">${esc(A.eyebrow)}</p>
        <h2 class="h2 rv rv-d1" id="arch-h">${esc(A.h2)}</h2>
        <p class="lede rv rv-d2">${esc(A.lede)}</p>
      </div>
      <figure class="hub-arch rv">
        <div class="hub-arch__wide">${wide}</div>
        <div class="hub-arch__narrow">${narrow}</div>
        <figcaption>${esc(A.caption)}</figcaption>
      </figure>
    </div>`;
}
