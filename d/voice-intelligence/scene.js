/* Voice Intelligence — "phosphor call trace".
   A call pipeline laid out like an oscilloscope trace, left to right:
   phone line -> caller waveform -> live ASR tokens -> reasoning (+ grounding docs)
   -> action execution -> synthesized reply waveform.
   One turn loops every CYCLE seconds. Scroll progress (setProgress) moves the camera
   from a wide shot onto each station in turn and dims the others.
   Colours come only from CSS tokens via ctx.color(). */

const CYCLE = 7;
const ST_X = [-6.4, -3.5, -0.6, 2.2, 4.8, 7.3]; // line, wave, asr, reason, act, reply
const BUS_Y = -1.3;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const window01 = (u, a, b, fade = 0.04) => smooth(a - fade, a, u) * (1 - smooth(b, b + fade, u));

export default function mount({ THREE, renderer, width, height, reducedMotion, isMobile, accent, color }) {
  const C = {
    acc: new THREE.Color(accent),
    reply: new THREE.Color(color("--co-accent-2")),
    act: new THREE.Color(color("--vx-act")),
    dim: new THREE.Color(color("--fg-4")),
    soft: new THREE.Color(color("--fg-3")),
    bg: new THREE.Color(color("--bg"))
  };

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.bg, 12, 34);
  const camera = new THREE.PerspectiveCamera(isMobile ? 50 : 38, width / height, 0.1, 90);

  const owned = [];
  const own = (o) => (owned.push(o), o);
  /* every material registers the station it belongs to (-1 = always full) */
  const mats = [];
  const mat = (c, opacity, station = -1, extra = {}) => {
    const m = own(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false, ...extra }));
    mats.push({ m, base: opacity, station });
    return m;
  };
  const lineMat = (c, opacity, station = -1) => {
    const m = own(new THREE.LineBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false }));
    mats.push({ m, base: opacity, station });
    return m;
  };
  const segs = (pts, m) => {
    const g = own(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return new THREE.LineSegments(g, m);
  };

  /* ---------- graticule: the scope screen behind the trace ---------- */
  {
    const minor = [], major = [];
    for (let x = -18; x <= 18; x += 0.75) (Math.abs(x % 3) < 0.01 ? major : minor).push(x, -4.5, -3, x, 5, -3);
    for (let y = -4.5; y <= 5; y += 0.75) (Math.abs((y + 4.5) % 3) < 0.01 ? major : minor).push(-18, y, -3, 18, y, -3);
    scene.add(segs(minor, lineMat(C.dim, 0.13)));
    scene.add(segs(major, lineMat(C.soft, 0.16)));
  }

  /* ---------- signal bus + stems ---------- */
  scene.add(segs([-7.4, BUS_Y, 0, 8.8, BUS_Y, 0], lineMat(C.soft, 0.55)));
  ST_X.forEach((x, i) => scene.add(segs([x, BUS_Y, 0, x, -0.55, 0], lineMat(i === 5 ? C.reply : C.acc, 0.35, i))));

  /* bus pulses (points travelling left -> right; mint before the action, cyan after) */
  const PULSES = isMobile ? 26 : 44;
  const pulseGeo = own(new THREE.BufferGeometry());
  const pPos = new Float32Array(PULSES * 3), pCol = new Float32Array(PULSES * 3), pSeed = [];
  for (let i = 0; i < PULSES; i++) pSeed.push(Math.random());
  pulseGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pulseGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  const pulseMat = own(new THREE.PointsMaterial({ size: isMobile ? 0.14 : 0.1, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false }));
  scene.add(new THREE.Points(pulseGeo, pulseMat));

  /* ---------- 0 · phone line coming in from off-screen ---------- */
  const lineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-17, 2.6, -2.4), new THREE.Vector3(-12, 1.8, -1.2),
    new THREE.Vector3(-8.6, -0.2, -0.3), new THREE.Vector3(ST_X[0], 0, 0)
  ]);
  scene.add(new THREE.Mesh(own(new THREE.TubeGeometry(lineCurve, 80, 0.022, 6)), mat(C.soft, 0.7, 0)));
  const PK = 10;
  const packets = new THREE.InstancedMesh(own(new THREE.BoxGeometry(0.16, 0.08, 0.08)), mat(C.acc, 0.95, 0), PK);
  scene.add(packets);
  const jack = new THREE.Group();
  jack.position.set(ST_X[0], 0, 0);
  jack.add(new THREE.Mesh(own(new THREE.TorusGeometry(0.62, 0.018, 8, 64)), mat(C.acc, 0.9, 0)));
  jack.add(new THREE.Mesh(own(new THREE.TorusGeometry(0.4, 0.012, 8, 48)), mat(C.acc, 0.5, 0)));
  const jackCore = new THREE.Mesh(own(new THREE.CircleGeometry(0.16, 32)), mat(C.acc, 0.85, 0));
  jack.add(jackCore);
  scene.add(jack);

  /* ---------- waveform helper (caller + reply) ---------- */
  const BAR_GEO = own(new THREE.BoxGeometry(1, 1, 1));
  function waveform(cx, span, n, c, station) {
    const mesh = new THREE.InstancedMesh(BAR_GEO, mat(c, 0.92, station), n);
    scene.add(mesh);
    const step = span / (n - 1);
    return { mesh, n, x0: cx - span / 2, step };
  }
  const caller = waveform(ST_X[1], 2.6, isMobile ? 40 : 56, C.acc, 1);
  const reply = waveform(ST_X[5], 2.4, isMobile ? 36 : 50, C.reply, 5);
  /* end-of-turn gate: lights during the silence after the caller stops */
  const eot = new THREE.Mesh(own(new THREE.PlaneGeometry(0.035, 2.2)), mat(C.act, 0.0, 1));
  eot.position.set(ST_X[1] + 1.55, 0.3, 0);
  scene.add(eot);

  const dummy = new THREE.Object3D();
  function drawWave(w, time, active, sweep, seed) {
    for (let i = 0; i < w.n; i++) {
      const f = i / (w.n - 1);
      /* syllable envelope along the utterance: bursts with gaps, tapering at both ends */
      const syl = Math.sin(Math.PI * f) * (0.3 + 0.7 * Math.abs(Math.sin(f * Math.PI * 4.3 + seed)));
      const env = 0.35 + 0.65 * Math.abs(Math.sin(time * 6.1 + seed + f * 2.4));
      const osc = Math.abs(Math.sin(i * 0.71 + time * 9 + seed) * 0.55 + Math.sin(i * 0.23 - time * 4.7) * 0.45);
      const reach = sweep >= 1 ? 1 : smooth(sweep - 0.25, sweep, f) * (1 - smooth(sweep, sweep + 0.02, f)) + (f < sweep - 0.25 ? 0.55 : 0);
      const live = 1.5 * syl * (0.45 + 0.55 * osc) * env * active * Math.min(1, reach + 0.12);
      const rest = 0.32 * syl * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.37 + seed)));
      const h = 0.04 + Math.max(live, rest);
      dummy.position.set(w.x0 + i * w.step, 0.3, 0);
      dummy.scale.set(0.045, h, 0.045);
      dummy.updateMatrix();
      w.mesh.setMatrixAt(i, dummy.matrix);
    }
    w.mesh.instanceMatrix.needsUpdate = true;
  }

  /* ---------- 2 · ASR tokens streaming out as word-plates ---------- */
  const TOK_W = [0.52, 0.3, 0.72, 0.42, 0.6, 0.34, 0.56, 0.46, 0.3, 0.66, 0.4];
  const tokPos = [];
  {
    let x = 0, row = 0;
    TOK_W.forEach((w) => {
      if (x + w > 2.3) { x = 0; row++; }
      tokPos.push([ST_X[2] - 1.15 + x + w / 2, 1.0 - row * 0.34]);
      x += w + 0.08;
    });
  }
  const tokens = new THREE.InstancedMesh(own(new THREE.PlaneGeometry(1, 0.17)), mat(C.acc, 0.9, 2), TOK_W.length);
  scene.add(tokens);
  const caret = new THREE.Mesh(own(new THREE.PlaneGeometry(0.03, 0.22)), mat(C.soft, 0.9, 2));
  scene.add(caret);
  const tokCol = new THREE.Color();
  function drawTokens(u) {
    let last = null;
    TOK_W.forEach((w, k) => {
      const at = 0.05 + k * 0.026;
      const g = smooth(at, at + 0.02, u) * (1 - smooth(0.96, 0.99, u));
      dummy.position.set(tokPos[k][0], tokPos[k][1], 0);
      dummy.scale.set(Math.max(0.0001, w * g), Math.max(0.0001, g), 1);
      dummy.updateMatrix();
      tokens.setMatrixAt(k, dummy.matrix);
      /* the newest token is still a partial hypothesis: soft colour until confirmed */
      const partial = u > at && u < at + 0.05;
      tokens.setColorAt(k, tokCol.copy(partial ? C.soft : C.acc));
      if (g > 0.5) last = k;
    });
    tokens.instanceMatrix.needsUpdate = true;
    if (tokens.instanceColor) tokens.instanceColor.needsUpdate = true;
    const k = last ?? 0;
    caret.position.set(tokPos[k][0] + TOK_W[k] / 2 + 0.07, tokPos[k][1], 0);
    caret.visible = last !== null;
  }

  /* ---------- 3 · reasoning core + grounding documents ---------- */
  const reason = new THREE.Group();
  reason.position.set(ST_X[3], 0.3, 0);
  const shell = new THREE.Mesh(own(new THREE.IcosahedronGeometry(0.58, 1)), mat(C.acc, 0.55, 3, { wireframe: true }));
  const coreM = mat(C.acc, 0.35, 3);
  const core = new THREE.Mesh(own(new THREE.IcosahedronGeometry(0.26, 0)), coreM);
  reason.add(shell, core);
  const DOCS = 7;
  const docGeo = own(new THREE.PlaneGeometry(0.3, 0.4));
  const docs = [];
  const docRing = new THREE.Group();
  for (let i = 0; i < DOCS; i++) {
    const a = (i / DOCS) * Math.PI * 2;
    const m = mat(C.soft, 0.45, 3, { side: THREE.DoubleSide });
    const d = new THREE.Mesh(docGeo, m);
    d.position.set(Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0);
    docRing.add(d);
    docs.push({ d, m });
  }
  const linkPts = [];
  for (let i = 0; i < DOCS; i++) { const a = (i / DOCS) * Math.PI * 2; linkPts.push(0, 0, 0, Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0); }
  docRing.add(segs(linkPts, lineMat(C.dim, 0.5, 3)));
  const hitLink = segs([0, 0, 0, 1, 0, 0], lineMat(C.act, 0, 3));
  docRing.add(hitLink);
  reason.add(docRing);
  scene.add(reason);

  /* ---------- 4 · actions: three tool slabs, one executes per turn ---------- */
  const act = new THREE.Group();
  act.position.set(ST_X[4], 0.3, 0);
  const slabGeo = own(new THREE.BoxGeometry(1.4, 0.3, 0.5));
  const slabEdge = own(new THREE.EdgesGeometry(slabGeo));
  const barGeo = own(new THREE.PlaneGeometry(1, 0.1));
  barGeo.translate(0.5, 0, 0); /* grows from its left edge */
  const checkGeo = own(new THREE.BufferGeometry());
  checkGeo.setAttribute("position", new THREE.Float32BufferAttribute([-0.09, 0, 0, -0.02, -0.07, 0, -0.02, -0.07, 0, 0.11, 0.08, 0], 3));
  const slabs = [0.55, 0, -0.55].map((y) => {
    const fillM = mat(C.act, 0.08, 4);
    const edgeM = lineMat(C.soft, 0.7, 4);
    const barM = mat(C.act, 0.95, 4);
    const checkM = lineMat(C.act, 0, 4);
    const g = new THREE.Group();
    g.position.y = y;
    const bar = new THREE.Mesh(barGeo, barM);
    bar.position.set(-0.6, 0, 0.26);
    const check = new THREE.LineSegments(checkGeo, checkM);
    check.position.set(0.5, 0.02, 0.27);
    /* idle slots: a faint row of argument stubs so the slab reads as a tool signature */
    const stub = new THREE.Mesh(own(new THREE.PlaneGeometry(0.5, 0.05)), mat(C.soft, 0.35, 4));
    stub.position.set(-0.32, 0.07, 0.26);
    g.add(new THREE.Mesh(slabGeo, fillM), new THREE.LineSegments(slabEdge, edgeM), bar, check, stub);
    act.add(g);
    return { g, fillM, edgeM, bar, barM, checkM };
  });
  scene.add(act);

  /* ---------- state ---------- */
  let progress = 0;
  const cam = { x: 0, z: 15, ly: 0, focus: 0, k: 0 };
  let W = width, H = height;
  let wideZ = 15;

  function layout(w, h) {
    W = w; H = h;
    camera.aspect = w / h;
    const vfov = (camera.fov * Math.PI) / 180;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const half = w >= 900 ? 9.2 : 6.2;
    wideZ = Math.min(26, Math.max(12, half / Math.tan(hfov / 2)));
    /* desktop: push the trace into the right column, where the scope frame sits */
    if (w >= 900) camera.setViewOffset(w, h, -w * 0.19, 0, w, h);
    else camera.clearViewOffset(); /* mobile: the world is its own band above the copy */
    camera.updateProjectionMatrix();
  }
  layout(width, height);

  function targets() {
    /* progress encoding (set by the page): 0 = wide shot, 0.1..1 = focus on station 0..5 */
    const f = clamp01((progress - 0.1) / 0.9) * 5;
    const i = Math.min(4, Math.floor(f));
    const focusX = ST_X[i] + (ST_X[i + 1] - ST_X[i]) * (f - i);
    const k = reducedMotion ? 0 : smooth(0, 0.1, progress);
    return { focusX, f, k };
  }

  function emphasis(f, k) {
    mats.forEach(({ m, base, station }) => {
      if (station < 0) return;
      const near = Math.exp(-((station - f) ** 2) / 0.9);
      const w = 1 - (reducedMotion ? smooth(0, 0.1, progress) : k) * (1 - Math.max(0.22, near));
      m.userData.emph = w;
      m.userData.base = base;
    });
  }
  const applyOpacity = (m, live) => { m.opacity = live * (m.userData.emph ?? 1); };

  function frameAt(time, dt) {
    const T = targets();
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 3.2);
    cam.k += (T.k - cam.k) * ease;
    cam.focus += (T.f - cam.focus) * ease;
    const fx = T.focusX;
    cam.x += ((1 - cam.k) * 0.4 + cam.k * (fx - 0.5) - cam.x) * ease;
    cam.z += (wideZ + (7.4 - wideZ) * cam.k - cam.z) * ease;
    camera.position.set(cam.x, 1.2 - 0.25 * cam.k, cam.z);
    camera.lookAt(cam.x + 0.5 * cam.k, 0.1, 0);
    emphasis(cam.focus, cam.k);

    /* turn clock: reduced motion shows a composite still where every station reads */
    const u = reducedMotion ? null : (time % CYCLE) / CYCLE;
    const uOf = (still) => (u === null ? still : u);
    const turn = Math.floor(time / CYCLE);

    /* line + packets: frames arrive while the caller speaks */
    const inflow = u === null ? 1 : 0.25 + 0.75 * window01(u, 0.0, 0.36);
    for (let i = 0; i < PK; i++) {
      const t = ((time * 0.32 + i / PK) % 1);
      const p = lineCurve.getPointAt(t);
      dummy.position.copy(p);
      const s = inflow * smooth(0, 0.08, t) * (1 - smooth(0.92, 1, t));
      dummy.scale.setScalar(Math.max(0.0001, s));
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      packets.setMatrixAt(i, dummy.matrix);
    }
    packets.instanceMatrix.needsUpdate = true;
    jack.rotation.z = u === null ? 0.3 : time * 0.4;
    jackCore.scale.setScalar(0.8 + 0.4 * inflow * (u === null ? 1 : 0.5 + 0.5 * Math.sin(time * 8)));

    /* caller speech then silence (end-of-turn window) */
    const uc = uOf(0.22);
    const speaking = window01(uc, 0.0, 0.34, 0.03);
    drawWave(caller, u === null ? 1.3 : time, speaking, u === null ? 1 : clamp01(uc / 0.34), 0);
    const eotOn = u === null ? 0.9 : window01(uc, 0.36, 0.46, 0.02) * (0.6 + 0.4 * Math.sin(time * 18));

    drawTokens(uOf(0.5));

    /* reasoning: spin up, pick one document */
    const ur = uOf(0.55);
    const think = window01(ur, 0.44, 0.62, 0.04);
    shell.rotation.set(time * 0.15, time * (0.2 + think * 1.2), 0);
    if (u !== null) docRing.rotation.z = time * 0.08;
    core.scale.setScalar(1 + 0.35 * think);
    const pick = u === null ? 2 : turn % DOCS;
    docs.forEach(({ d, m }, i) => {
      const hit = i === pick ? think : 0;
      m.color.copy(C.soft).lerp(C.act, hit);
      m.userData.live = 0.4 + 0.55 * hit;
      d.scale.setScalar(1 + 0.25 * hit);
    });
    const a = (pick / DOCS) * Math.PI * 2;
    hitLink.geometry.attributes.position.setXYZ(1, Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0);
    hitLink.geometry.attributes.position.needsUpdate = true;

    /* action executes */
    const ua = uOf(0.8);
    const fire = smooth(0.6, 0.66, ua) * (1 - smooth(0.95, 0.99, ua));
    const run = u === null ? 1 : smooth(0.62, 0.74, ua) * (1 - smooth(0.95, 0.99, ua)); /* execution progress */
    const done = u === null ? 1 : smooth(0.74, 0.77, ua) * (1 - smooth(0.95, 0.99, ua));
    const chosen = u === null ? 1 : turn % 3;
    /* the previous turn's call stays visibly "done" until this turn's call starts */
    const prev = (turn + 2) % 3;
    const held = u === null ? 0 : 1 - smooth(0.56, 0.6, ua);
    slabs.forEach((s, i) => {
      const on = i === chosen ? fire : 0;
      s.g.position.z = 0.35 * on;
      s.fillM.userData.live = 0.08 + 0.4 * on;
      s.edgeM.color.copy(C.soft).lerp(C.act, on);
      const isPrev = i === prev && i !== chosen && held > 0;
      const p = i === chosen ? run : isPrev ? 1 : 0;
      s.bar.scale.x = Math.max(0.0001, 0.95 * p);
      s.barM.userData.live = p > 0.001 ? (isPrev ? 0.5 * held : 0.95) : 0;
      s.checkM.userData.live = i === chosen ? 0.95 * done : isPrev ? 0.6 * held : 0;
    });

    /* reply waveform */
    const uy = uOf(0.85);
    const speakingBack = window01(uy, 0.68, 0.97, 0.03);
    drawWave(reply, u === null ? 2.1 : time, speakingBack, u === null ? 1 : clamp01((uy - 0.68) / 0.29), 1.7);

    /* bus pulses */
    for (let i = 0; i < PULSES; i++) {
      const x = -7.4 + (((u === null ? pSeed[i] * 10 : time * 1.6 + pSeed[i] * 16.2) % 16.2));
      pPos[i * 3] = x; pPos[i * 3 + 1] = BUS_Y; pPos[i * 3 + 2] = 0;
      const c = x > ST_X[4] + 0.6 ? C.reply : C.acc;
      pCol[i * 3] = c.r; pCol[i * 3 + 1] = c.g; pCol[i * 3 + 2] = c.b;
    }
    pulseGeo.attributes.position.needsUpdate = true;
    pulseGeo.attributes.color.needsUpdate = true;

    /* opacities: base x emphasis, with live overrides for animated materials */
    mats.forEach(({ m, base }) => applyOpacity(m, m.userData.live ?? base));
    eot.material.opacity = eotOn * (eot.material.userData.emph ?? 1);
    hitLink.material.opacity = think * 0.9 * (hitLink.material.userData.emph ?? 1);
    coreM.opacity = (0.3 + 0.5 * think) * (coreM.userData.emph ?? 1);

    renderer.render(scene, camera);
  }

  return {
    render(time, dt) { frameAt(time, dt || 0.016); },
    resize(w, h) { layout(w, h); },
    setProgress(p) { progress = clamp01(p); },
    dispose() { owned.forEach((o) => o.dispose?.()); }
  };
}
