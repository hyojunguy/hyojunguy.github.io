/* Token Factory talk deck engine. Slides live in slides.js (window.SLIDES); this file only renders + navigates. */
(() => {
  const EXPIRES = Date.parse("2026-10-26T23:59:59+09:00"); // 이번 주까지만 공개
  const W = 1920, H = 1080;
  const SL = window.SLIDES || [];
  const stage = document.getElementById("stage");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const rich = (s) => String(s ?? "").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); // authored content: HTML allowed, **bold** shorthand

  if (Date.now() > EXPIRES && !/[?&]preview\b/.test(location.search)) document.body.classList.add("expired");

  const arrow = '<svg viewBox="0 0 64 40"><path d="M2 20 H50"/><polygon points="48,10 64,20 48,30"/></svg>';

  const R = {
    nlm: (s) => `<img src="${s.img}" alt="${esc(s.alt || s.label)}" decoding="async">`,

    divider: (s) => `${s.bg ? `<div class="bgimg" style="background-image:linear-gradient(90deg,rgba(5,7,11,.92) 0%,rgba(5,7,11,.7) 55%,rgba(5,7,11,.25) 100%),url(${s.bg})"></div>` : ""}
      ${s.num ? `<div class="num" data-r>${esc(s.num)}</div>` : ""}
      <div class="big" data-r>${s.big}</div>
      ${s.sub ? `<div class="sub" data-r>${rich(s.sub)}</div>` : ""}
      ${s.list ? `<div class="list" data-r>${s.list.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : ""}`,

    arch: (s) => `
      <div class="kicker" data-r>${esc(s.kicker)}</div>
      <div class="title" data-r>${rich(s.title)}</div>
      ${s.lead ? `<div class="lead" data-r>${rich(s.lead)}</div>` : ""}
      <div class="legend" data-r><span><i class="a"></i>특화 에이전트</span><span><i class="m"></i>특화 모델</span><span><i class="g"></i>게이트·승인</span></div>
      <div class="lanes">${s.lanes.map((l, i) => `
        ${i ? `<div class="conn" data-r>${arrow}</div>` : ""}
        <div class="lane${l.hot ? " hot" : ""}" data-r style="flex-grow:${l.w || 1}">
          <h5>${esc(l.h)}</h5>
          <div class="stack">${l.items.map((n) => `<div class="node ${n.k || ""}"><b>${esc(n.t)}</b>${n.s ? `<i>${esc(n.s)}</i>` : ""}</div>`).join("")}</div>
        </div>`).join("")}
      </div>
      ${s.chips ? `<div class="chips" data-r>${s.chips.map((c) => `<div class="chip"><b>${esc(c.v)}</b><span>${esc(c.k)}</span></div>`).join("")}${s.src ? `<span class="src">${esc(s.src)}</span>` : ""}</div>` : ""}`,

    shot: (s) => `
      <div class="kicker" data-r>${esc(s.kicker)}</div>
      <div class="title" data-r>${rich(s.title)}</div>
      <div class="shotwrap" data-r>
        <div class="frame ${s.frame || ""}"><div class="bar"><i></i><i></i><i></i><u>${esc(s.url || "")}</u></div>
          <div class="pic"><img src="${s.img}" alt="${esc(s.alt || s.title)}" decoding="async" style="${s.pos ? `object-position:${s.pos}` : ""}"></div></div>
        ${s.img2 ? `<div class="frame second ${s.frame2 || "photo"}"><div class="bar"><i></i><i></i><i></i></div><div class="pic"><img src="${s.img2}" alt="" decoding="async" style="${s.pos2 ? `object-position:${s.pos2}` : ""}"></div></div>` : ""}
      </div>
      <div class="side">
        ${(s.points || []).map((p, i) => `<div class="pt" data-r><em>${i + 1}</em><p>${rich(p)}</p></div>`).join("")}
        ${s.stats ? `<div class="stats" data-r>${s.stats.map((x) => `<div class="stat"><b>${esc(x.v)}</b><span>${esc(x.k)}</span></div>`).join("")}</div>` : ""}
      </div>
      ${s.caption ? `<div class="caption">${esc(s.caption)}</div>` : ""}`,

    screens: (s) => `
      <div class="kicker" data-r>${esc(s.kicker)}</div>
      <div class="title" data-r>${rich(s.title)}</div>
      <div class="gallery n${s.shots.length}">${s.shots.map((x) => `
        <figure data-r><div class="frame ${x.frame || ""}"><div class="bar"><i></i><i></i><i></i><u>${esc(x.url || "")}</u></div>
          <div class="pic"><img src="${x.img}" alt="${esc(x.cap)}" decoding="async" style="${x.pos ? `object-position:${x.pos}` : ""}"></div></div>
          <figcaption>${rich(x.cap)}</figcaption></figure>`).join("")}</div>`,

    sys: (s) => `
      <div class="kicker" data-r>${esc(s.kicker)}</div>
      <div class="title" data-r>${rich(s.title)}</div>
      ${s.lead ? `<div class="lead" data-r>${rich(s.lead)}</div>` : ""}
      <div class="legend" data-r><span><i class="a"></i>특화 에이전트</span><span><i class="m"></i>특화 모델</span><span><i class="g"></i>게이트·승인</span></div>
      <div class="sys" data-flows='${JSON.stringify(s.flows || []).replace(/'/g, "&#39;")}'>
        ${s.layers.map((l, li) => `<div class="layer${l.hot ? " hot" : ""}" data-l="${li}" data-r><h5>${rich(l.h)}</h5><div class="row">${l.items.map((n) => `<div class="box ${n.k || ""} ${n.w ? "w" + n.w : ""}" data-id="${esc(n.id || "")}"><h4>${rich(n.t)}</h4>${n.s ? `<p>${rich(n.s)}</p>` : ""}</div>`).join("")}</div></div>`).join("")}
        <svg class="wires"></svg>
      </div>
      ${s.chips ? `<div class="chips" data-r>${s.chips.map((c) => `<div class="chip"><b>${esc(c.v)}</b><span>${esc(c.k)}</span></div>`).join("")}${s.src ? `<span class="src">${esc(s.src)}</span>` : ""}</div>` : ""}`,

    index: (s) => `
      <div class="kicker" data-r>${esc(s.kicker)}</div>
      <div class="title" data-r>${rich(s.title)}</div>
      <div class="grid">${s.tiles.map((t) => `<div class="tile ${t.c || ""}" data-r data-go="${esc(t.go)}"><span class="n">${esc(t.n)}</span><b>${esc(t.t)}</b><i>${esc(t.s)}</i></div>`).join("")}</div>`,

    html: (s) => s.html,
  };

  SL.forEach((s, i) => {
    const el = document.createElement("section");
    el.className = `slide s-${s.type}`;
    el.dataset.i = i;
    if (s.id) el.id = "s-" + s.id;
    el.innerHTML = (R[s.type] || R.html)(s) + (s.type === "nlm" ? "" : `<div class="pageno">${String(i + 1).padStart(2, "0")} / ${SL.length}</div>`);
    el.querySelectorAll("[data-r]").forEach((n, k) => (n.style.transitionDelay = `${0.06 + Math.min(k * 0.05, 0.75)}s`));
    stage.appendChild(el);
  });
  const slides = [...stage.children];

  // index tiles jump to a slide id
  stage.addEventListener("click", (e) => {
    const t = e.target.closest("[data-go]");
    if (!t) return;
    const j = SL.findIndex((s) => s.id === t.dataset.go);
    if (j >= 0) { e.stopPropagation(); go(j); }
  });

  function fit() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = `translate(${(innerWidth - W * s) / 2}px, ${(innerHeight - H * s) / 2}px) scale(${s})`;
    stage.style.left = "0"; stage.style.top = "0";
  }
  addEventListener("resize", fit); fit();

  let cur = -1;
  const notes = document.getElementById("notes");
  const ov = document.getElementById("overview");
  ov.innerHTML = SL.map((s, i) => `<button data-i="${i}"><span>${String(i + 1).padStart(2, "0")}</span>${esc((s.label || s.title || s.kicker || "").replace(/<[^>]+>|\*\*/g, ""))}</button>`).join("");
  ov.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { go(+b.dataset.i); document.body.classList.remove("ov"); } });

  function drawSys(sec) {
    const sys = sec.querySelector(".sys"); if (!sys) return;
    const svg = sys.querySelector("svg.wires"); const k = stage.getBoundingClientRect().width / W; const R = sys.getBoundingClientRect();
    const box = (id) => { const e = sys.querySelector(`[data-id="${id}"]`); if (!e) return null; const r = e.getBoundingClientRect();
      return { x: (r.left - R.left) / k, y: (r.top - R.top) / k, w: r.width / k, h: r.height / k, l: +e.closest(".layer").dataset.l }; };
    let out = "", n = 0;
    for (const f of JSON.parse(sys.dataset.flows || "[]")) {
      const [fa, fb, label, cls] = f; const a = box(fa), b = box(fb); if (!a || !b) continue; n++;
      let x1, y1, x2, y2, d, lx, ly;
      const dl = b.l - a.l, c = cls || "", col = c === "back" ? "#f0a020" : c === "soft" ? "#8b93a3" : "#1d4ff2";
      const sysW = R.width / k;
      if (Math.abs(dl) > 1) { // multi-layer: route around the right margin
        const down = dl > 0; x1 = a.x + a.w / 2; y1 = down ? a.y + a.h : a.y; x2 = b.x + b.w / 2; y2 = down ? b.y : b.y + b.h;
        const ga = down ? y1 + 22 : y1 - 22, gb = down ? y2 - 22 : y2 + 22, rx = sysW + 34 + (n % 3) * 12;
        d = `M${x1} ${y1} V${ga} H${rx} V${gb} H${x2} V${y2 + (down ? -6 : 6)}`; lx = rx - 8; ly = (ga + gb) / 2;
      } else if (dl > 0) { x1 = a.x + a.w / 2; y1 = a.y + a.h; x2 = b.x + b.w / 2; y2 = b.y; const m = (y1 + y2) / 2; d = `M${x1} ${y1} C${x1} ${m},${x2} ${m},${x2} ${y2 - 6}`; lx = (x1 + x2) / 2; ly = m; }
      else if (dl < 0) { x1 = a.x + a.w / 2; y1 = a.y; x2 = b.x + b.w / 2; y2 = b.y + b.h; const m = (y1 + y2) / 2; d = `M${x1} ${y1} C${x1} ${m},${x2} ${m},${x2} ${y2 + 6}`; lx = (x1 + x2) / 2; ly = m; }
      else if (b.x > a.x) { x1 = a.x + a.w; y1 = a.y + a.h / 2; x2 = b.x; y2 = b.y + b.h / 2; d = `M${x1} ${y1} L${x2 - 6} ${y2}`; lx = (x1 + x2) / 2; ly = y1; }
      else { x1 = a.x; y1 = a.y + a.h / 2; x2 = b.x + b.w; y2 = b.y + b.h / 2; d = `M${x1} ${y1} L${x2 + 6} ${y2}`; lx = (x1 + x2) / 2; ly = y1; }
      const ang = Math.abs(dl) > 1 ? (dl > 0 ? 90 : -90) : Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      out += `<path class="${c}" d="${d}"/><polygon transform="translate(${x2} ${y2}) rotate(${ang})" points="-14,-7 0,0 -14,7" fill="${col}"/>`;
      out += `<circle class="n ${c}" cx="${lx}" cy="${ly}" r="14"/><text class="nt" x="${lx}" y="${ly}">${n}</text>`;
      if (label) out += Math.abs(dl) > 1 ? `<text class="lb" x="${lx - 20}" y="${ly}" style="text-anchor:end">${esc(label)}</text>` : `<text class="lb" x="${lx + 20}" y="${ly}" style="text-anchor:start">${esc(label)}</text>`;
    }
    svg.innerHTML = out;
  }
  function go(i) {
    i = Math.max(0, Math.min(SL.length - 1, i));
    if (i === cur) return;
    slides.forEach((el, k) => { el.classList.toggle("is-on", k === i); el.classList.toggle("is-prev", k < i); });
    cur = i;
    drawSys(slides[i]);
    document.getElementById("progress").style.width = `${((i + 1) / SL.length) * 100}%`;
    notes.innerHTML = `<b>${String(i + 1).padStart(2, "0")} · 발표 메모</b>${rich(SL[i].note || "—")}`;
    ov.querySelectorAll("button").forEach((b, k) => b.classList.toggle("cur", k === i));
    history.replaceState(null, "", "#" + (i + 1));
    // warm the next two slides' images
    [i + 1, i + 2].forEach((k) => slides[k]?.querySelectorAll("img").forEach((im) => { if (!im.complete) im.loading = "eager"; }));
  }
  const next = () => go(cur + 1), prev = () => go(cur - 1);

  addEventListener("keydown", (e) => {
    if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); next(); }
    else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(SL.length - 1);
    else if (e.key === "n" || e.key === "N") document.body.classList.toggle("notes");
    else if (e.key === "g" || e.key === "G" || e.key === "Escape") document.body.classList.toggle("ov", e.key !== "Escape" && !document.body.classList.contains("ov"));
    else if (e.key === "f" || e.key === "F") toggleFs();
  });

  // swipe + tap zones (tablet). Ignore when overview is open.
  let sx = 0, sy = 0, st = 0, down = false;
  const vp = document.getElementById("viewport");
  vp.addEventListener("pointerdown", (e) => { down = true; sx = e.clientX; sy = e.clientY; st = Date.now(); });
  vp.addEventListener("pointerup", (e) => {
    if (!down) return; down = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? next() : prev();
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && Date.now() - st < 500) {
      if (e.target.closest("[data-go]")) return;
      document.body.classList.add("hud"); clearTimeout(window.__hud); window.__hud = setTimeout(() => document.body.classList.remove("hud"), 2500);
      e.clientX > innerWidth * 0.3 ? next() : prev();
    }
  });

  function toggleFs() {
    const d = document;
    if (!d.fullscreenElement && d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => {});
    else if (d.exitFullscreen) d.exitFullscreen();
  }
  document.getElementById("b-prev").onclick = prev;
  document.getElementById("b-next").onclick = next;
  document.getElementById("b-ov").onclick = () => document.body.classList.toggle("ov");
  document.getElementById("b-notes").onclick = () => document.body.classList.toggle("notes");
  document.getElementById("b-fs").onclick = toggleFs;
  ["b-prev", "b-next", "b-ov", "b-notes", "b-fs"].forEach((id) => document.getElementById(id).addEventListener("pointerup", (e) => e.stopPropagation()));

  addEventListener("hashchange", () => { const k = parseInt(location.hash.slice(1), 10); if (Number.isFinite(k)) go(k - 1); });
  const h = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(h) ? h - 1 : 0);
})();
