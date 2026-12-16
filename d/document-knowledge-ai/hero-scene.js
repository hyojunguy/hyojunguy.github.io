/* Hero 3D: the lamplit archive (division-kit mount contract).
   Scanned pages drift in under a warm reading lamp, settle into a wall (SCAN), split into typed
   blocks (PARSE), pull into a knowledge graph (LINK), and a query lights a path back to its
   source page (ASK). The pipeline runs on its own clock and loops; with reduced motion it holds
   one frame at the ASK state. Procedural only: no images are fetched.
   Colours come from CSS tokens via ctx.color(); nothing is hardcoded here.
   Narrow screens: the stage is a band above the hero copy (see page.css), so nothing here
   ever sits behind text. */

const LAYOUTS = [
  // [type, x, y, w, h] in page units (0..1, top-left origin). type: 0 heading, 1 text, 2 table, 3 figure
  [[0, .1, .07, .6, .07], [1, .1, .2, .8, .3], [2, .1, .55, .8, .25], [1, .1, .84, .8, .09]],
  [[0, .1, .07, .5, .07], [3, .1, .2, .8, .32], [1, .1, .58, .38, .34], [1, .52, .58, .38, .34]],
  [[0, .1, .07, .66, .07], [1, .1, .2, .38, .72], [1, .52, .2, .38, .4], [2, .52, .64, .38, .28]],
  [[0, .1, .07, .44, .07], [2, .1, .2, .8, .36], [3, .1, .62, .38, .3], [1, .52, .62, .38, .3]]
];
const PW = 0.78, PH = PW * 1.32;

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const seg = (p, a, b) => { const x = clamp01((p - a) / (b - a)); return x * x * (3 - 2 * x); };
const CYCLE = 26; // seconds for scan -> ask -> back
const HOLD_P = 0.9; // reduced-motion still frame: graph formed, citation path lit
const PHASE_AT = [0.27, 0.5, 0.76]; // progress where PARSE, LINK, ASK begin
/* forward ramp, hold on the answer, ease back, short rest on the scattered pages */
function cycleProgress(t) {
  const u = (t % CYCLE) / CYCLE;
  if (u < 0.05) return 0;
  if (u < 0.5) return seg(u, 0.05, 0.5);
  if (u < 0.64) return 1;
  if (u < 0.96) return 1 - seg(u, 0.64, 0.96);
  return 0;
}
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export default function mount({ THREE, renderer, width, height, reducedMotion, isMobile, accent, color }) {
  const tok = (n) => new THREE.Color(color(n));
  const C = {
    bg: tok("--bg"), fg: tok("--fg"), fg3: tok("--fg-3"), line: tok("--line-bright"),
    cy: tok("--cy"), vi: tok("--vi"), am: tok("--am"), acc: new THREE.Color(accent)
  };
  const paper = C.acc.clone().lerp(C.fg, 0.55);
  const ink = C.bg.clone().lerp(C.fg3, 0.28);
  const TYPE_COL = [C.acc, C.fg3, C.cy, C.vi];

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.bg, 9, 21);
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
  camera.position.set(0, 0, 9.5);

  scene.add(new THREE.HemisphereLight(C.cy.clone().lerp(C.fg, 0.5), C.bg, 0.9));
  const lamp = new THREE.DirectionalLight(C.acc.clone().lerp(C.am, 0.4), 2.2);
  lamp.position.set(3, 4, 6);
  scene.add(lamp);

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- page textures (one per layout) ---------- */
  const hex = (c) => `#${c.getHexString()}`;
  const textures = LAYOUTS.map((lay) => {
    const cv = document.createElement("canvas");
    cv.width = 192; cv.height = 254;
    const g = cv.getContext("2d");
    g.fillStyle = hex(paper); g.fillRect(0, 0, cv.width, cv.height);
    for (const [type, x, y, w, h] of lay) {
      const X = x * cv.width, Y = y * cv.height, W = w * cv.width, H = h * cv.height;
      g.fillStyle = hex(ink); g.strokeStyle = hex(ink);
      if (type === 0) { g.fillRect(X, Y, W, H); }
      else if (type === 1) {
        for (let ly = Y + 3; ly < Y + H - 2; ly += 9) g.fillRect(X, ly, W * (ly + 12 > Y + H ? 0.6 : 1), 3);
      } else if (type === 2) {
        g.lineWidth = 1.5; g.strokeRect(X, Y, W, H);
        for (let r = 1; r < 4; r++) { g.beginPath(); g.moveTo(X, Y + (H * r) / 4); g.lineTo(X + W, Y + (H * r) / 4); g.stroke(); }
        for (let c = 1; c < 3; c++) { g.beginPath(); g.moveTo(X + (W * c) / 3, Y); g.lineTo(X + (W * c) / 3, Y + H); g.stroke(); }
      } else {
        g.fillStyle = hex(C.acc.clone().lerp(paper, 0.45)); g.fillRect(X, Y, W, H);
        g.strokeStyle = hex(ink); g.lineWidth = 2;
        g.beginPath(); g.moveTo(X, Y + H); g.lineTo(X + W * 0.4, Y + H * 0.45); g.lineTo(X + W * 0.65, Y + H * 0.7); g.lineTo(X + W, Y + H * 0.3); g.stroke();
      }
    }
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 4;
    return tx;
  });

  /* ---------- pages ---------- */
  const N = isMobile ? 15 : 28;
  const COLS = isMobile ? 3 : 7;
  const rand = rng(20261215);
  const pageGeo = new THREE.PlaneGeometry(PW, PH);
  const pageMats = textures.map((map) => new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, transparent: true }));
  const pages = [];
  const perVariant = [0, 0, 0, 0];
  for (let i = 0; i < N; i++) perVariant[i % 4]++;
  const pageMeshes = pageMats.map((m, v) => {
    const im = new THREE.InstancedMesh(pageGeo, m, perVariant[v]);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    world.add(im);
    return im;
  });
  const slot = [0, 0, 0, 0];
  const rows = Math.ceil(N / COLS);
  for (let i = 0; i < N; i++) {
    const v = i % 4;
    const c = i % COLS, r = Math.floor(i / COLS);
    const dx = c - (COLS - 1) / 2, dy = (rows - 1) / 2 - r;
    pages.push({
      v, slot: slot[v]++,
      s: [rand(), rand(), rand(), rand()],
      wall: new THREE.Vector3(dx * (PW + 0.14), dy * (PH + 0.16), -0.1 * dx * dx),
      wallRotY: -dx * 0.07,
      obj: new THREE.Object3D()
    });
  }

  /* ---------- blocks (4 per page) ---------- */
  const B = N * 4;
  const blockGeo = new THREE.BoxGeometry(1, 1, 1);
  const blockMat = new THREE.MeshLambertMaterial();
  const blocks = new THREE.InstancedMesh(blockGeo, blockMat, B);
  blocks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  world.add(blocks);
  const K = 7;
  const GR = isMobile ? 2.0 : 2.4;
  const centers = Array.from({ length: K }, (_, k) => {
    const y = 1 - ((k + 0.5) / K) * 2, rad = Math.sqrt(1 - y * y), th = k * 2.39996;
    return new THREE.Vector3(Math.cos(th) * rad * GR * 1.25, y * GR * 0.85, Math.sin(th) * rad * GR);
  });
  const binfo = [];
  pages.forEach((pg, pi) => LAYOUTS[pg.v].forEach(([type, x, y, w, h]) => {
    const k = Math.floor(rand() * K);
    const off = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(1.15);
    binfo.push({
      page: pi, type, k,
      local: new THREE.Vector3((x + w / 2 - 0.5) * PW, (0.5 - (y + h / 2)) * PH, 0.02),
      size: new THREE.Vector3(w * PW * 0.92, h * PH * 0.92, 0.035),
      graph: centers[k].clone().add(off),
      col: TYPE_COL[type].clone()
    });
  }));

  /* edges: inside a cluster mostly, a few bridges */
  const pairs = [];
  const byK = Array.from({ length: K }, () => []);
  binfo.forEach((b, i) => byK[b.k].push(i));
  binfo.forEach((b, i) => {
    const mates = byK[b.k];
    for (let n = 0; n < 2 && mates.length > 1; n++) {
      const j = mates[Math.floor(rand() * mates.length)];
      if (j !== i) pairs.push(i, j);
    }
    if (rand() < 0.22) { const j = Math.floor(rand() * B); if (binfo[j].k !== b.k) pairs.push(i, j); }
  });
  const edgePos = new Float32Array(pairs.length * 3);
  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute("position", new THREE.BufferAttribute(edgePos, 3).setUsage(THREE.DynamicDrawUsage));
  const edgeMat = new THREE.LineBasicMaterial({ color: C.line.clone().lerp(C.acc, 0.35), transparent: true, opacity: 0, depthWrite: false });
  const edges = new THREE.LineSegments(edgeGeo, edgeMat);
  edges.frustumCulled = false;
  world.add(edges);

  /* query path: one block from each of five clusters, ending at a source page */
  const path = [];
  for (let k = 0; k < K && path.length < 5; k += 1) { const j = byK[(k * 3) % K][0]; if (j != null && !path.includes(j)) path.push(j); }
  const onPath = new Set(path);
  const pathPos = new Float32Array((path.length + 2) * 3);
  const pathGeo = new THREE.BufferGeometry();
  pathGeo.setAttribute("position", new THREE.BufferAttribute(pathPos, 3).setUsage(THREE.DynamicDrawUsage));
  const pathMat = new THREE.LineBasicMaterial({ color: C.acc.clone().lerp(C.fg, 0.3), transparent: true, opacity: 0, depthWrite: false });
  const pathLine = new THREE.Line(pathGeo, pathMat);
  pathLine.frustumCulled = false;
  world.add(pathLine);

  const orb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.2, 1),
    new THREE.MeshStandardMaterial({ color: C.acc, emissive: C.acc, emissiveIntensity: 0.9, roughness: 0.3, flatShading: true })
  );
  world.add(orb);
  const srcPage = pages[binfo[path[path.length - 1]].page];
  const citeMat = pageMats[srcPage.v].clone();
  citeMat.opacity = 0;
  const cite = new THREE.Mesh(pageGeo, citeMat);
  world.add(cite);

  /* reading-room dust under the lamp */
  const D = isMobile ? 90 : 160;
  const dust = new Float32Array(D * 3);
  for (let i = 0; i < D; i++) { dust[i * 3] = (rand() - 0.5) * 14; dust[i * 3 + 1] = (rand() - 0.5) * 9; dust[i * 3 + 2] = (rand() - 0.7) * 10; }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dust, 3));
  const dustMat = new THREE.PointsMaterial({ color: C.acc, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false });
  const motes = new THREE.Points(dustGeo, dustMat);
  scene.add(motes);

  /* ---------- layout ---------- */
  // wide: the hero copy owns the left half, so the world lives on the right.
  // compact: the stage is its own band above the copy; centre the world and fit it in the band.
  let wide = width >= 900;
  let aspect = width / height;
  const ORB = new THREE.Vector3(-1.1, -1.75, 1.6);
  const CITE = new THREE.Vector3(2.5, 1.7, 0.6);
  const place = () => {
    const fit = Math.min(1, aspect / 1.6);
    world.position.set(wide ? 3.3 : 0, wide ? -0.2 : -0.1, 0);
    world.scale.setScalar(wide ? 0.7 : 0.62 * Math.max(0.7, fit));
    CITE.x = wide ? 2.5 : 2.1;
  };
  place();

  /* ---------- per-frame ---------- */
  let progress = reducedMotion ? HOLD_P : 0;
  let phase = -1;
  let onPhase = null;
  let t0 = null; // the loop starts mid-PARSE so the first screen already shows blocks
  const phaseOf = (p) => (p < PHASE_AT[0] ? 0 : p < PHASE_AT[1] ? 1 : p < PHASE_AT[2] ? 2 : 3);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qI = new THREE.Quaternion(), e = new THREE.Euler();
  const v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), tmpCol = new THREE.Color();
  const bpos = binfo.map(() => new THREE.Vector3());

  function render(time) {
    const tt = reducedMotion ? 0 : time;
    if (t0 === null) t0 = time;
    if (!reducedMotion) progress = cycleProgress(time - t0 + CYCLE * 0.3);
    const p = progress;
    const ph = phaseOf(p);
    if (ph !== phase) { phase = ph; onPhase?.(ph); }
    const k1 = seg(p, 0.02, 0.26), k2 = seg(p, 0.27, 0.5), k3 = seg(p, 0.5, 0.74), k4 = seg(p, 0.76, 0.97);

    // pages: stream → wall, then fade as they become blocks
    pages.forEach((pg) => {
      const [a, b, c, d] = pg.s;
      const ang = a * Math.PI * 2 + tt * (0.05 + b * 0.05);
      const R = 1.8 + c * 2.6;
      const sx = Math.cos(ang) * R * (wide ? 0.45 : 0.8) + (wide ? 1.2 : 0), sy = Math.sin(ang * 0.7 + d * 6) * 1.3 + (b - 0.5) * 1.8;
      const sz = -1.2 - d * 5 + Math.sin(tt * 0.3 + a * 9) * 0.4;
      pg.obj.position.set(sx + (pg.wall.x - sx) * k1, sy + (pg.wall.y - sy) * k1, sz + (pg.wall.z - sz) * k1);
      e.set(Math.sin(tt * 0.4 + a * 7) * 0.6 * (1 - k1), (ang + b) * (1 - k1) + pg.wallRotY * k1, Math.sin(tt * 0.3 + c * 5) * 0.45 * (1 - k1));
      pg.obj.quaternion.setFromEuler(e);
      const sc = 1 - 0.12 * k2;
      pg.obj.scale.set(sc, sc, sc);
      pg.obj.position.z -= k2 * 0.4;
      pg.obj.updateMatrix();
      pageMeshes[pg.v].setMatrixAt(pg.slot, k3 >= 0.999 ? m4.makeScale(0, 0, 0) : pg.obj.matrix);
    });
    pageMeshes.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    pageMats.forEach((m) => { m.opacity = 1 - 0.82 * k2 - 0.18 * k3; m.depthWrite = k2 < 0.5; });

    // blocks: hidden → lifted off the page → pulled into the graph
    const rot = tt * 0.06 + p * 1.4;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    binfo.forEach((b, i) => {
      if (k2 <= 0.001) { blocks.setMatrixAt(i, m4.makeScale(0, 0, 0)); return; }
      const pg = pages[b.page];
      v3.copy(b.local).applyMatrix4(pg.obj.matrix);
      v3.z += 0.25 * k2;
      const gx = b.graph.x * cr + b.graph.z * sr, gz = -b.graph.x * sr + b.graph.z * cr;
      const gy = b.graph.y + (reducedMotion ? 0 : Math.sin(tt * 0.8 + i) * 0.05);
      v3.set(v3.x + (gx - v3.x) * k3, v3.y + (gy - v3.y) * k3, v3.z + (gz - v3.z) * k3);
      bpos[i].copy(v3);
      q.copy(pg.obj.quaternion).slerp(qI, k3);
      const node = 0.13 * (1 + (onPath.has(i) ? 0.9 * k4 : 0));
      s3.set(b.size.x + (node - b.size.x) * k3, b.size.y + (node - b.size.y) * k3, b.size.z + (node - b.size.z) * k3).multiplyScalar(k2);
      blocks.setMatrixAt(i, m4.compose(v3, q, s3));
      tmpCol.copy(b.col);
      if (onPath.has(i)) tmpCol.lerp(C.fg, 0.75 * k4);
      else if (k4 > 0) tmpCol.lerp(C.bg, 0.45 * k4);
      blocks.setColorAt(i, tmpCol);
    });
    blocks.instanceMatrix.needsUpdate = true;
    blocks.visible = k2 > 0.001;
    if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;

    // edges
    edgeMat.opacity = 0.55 * k3 * (1 - 0.5 * k4);
    edges.visible = k3 > 0.001;
    if (edges.visible) {
      for (let n = 0; n < pairs.length; n++) bpos[pairs[n]].toArray(edgePos, n * 3);
      edgeGeo.attributes.position.needsUpdate = true;
    }

    // query: orb → path nodes → source page
    const showQ = k4 > 0.001;
    orb.visible = pathLine.visible = cite.visible = showQ;
    if (showQ) {
      orb.position.copy(ORB);
      orb.scale.setScalar(0.4 + 0.6 * k4);
      orb.rotation.set(tt * 0.5, tt * 0.7, 0);
      cite.position.copy(CITE);
      cite.rotation.set(0, -0.35, 0.04);
      citeMat.opacity = k4;
      ORB.toArray(pathPos, 0);
      path.forEach((j, n) => bpos[j].toArray(pathPos, (n + 1) * 3));
      CITE.toArray(pathPos, (path.length + 1) * 3);
      pathGeo.attributes.position.needsUpdate = true;
      pathGeo.setDrawRange(0, Math.max(2, Math.ceil(k4 * (path.length + 2))));
      pathMat.opacity = Math.min(1, k4 * 1.4);
    }

    motes.rotation.y = tt * 0.01;
    motes.position.y = reducedMotion ? 0 : Math.sin(tt * 0.15) * 0.15;

    camera.position.set(Math.sin(tt * 0.1) * 0.3 + (wide ? 0 : 0), Math.cos(tt * 0.08) * 0.15, 9.5 - 1.2 * k3 + 0.4 * k4);
    camera.lookAt(world.position.x * 0.12, wide ? 0 : world.position.y * 0.15, 0);
    renderer.render(scene, camera);
  }

  return {
    render,
    resize(w, h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      wide = w >= 900;
      aspect = w / h;
      place();
    },
    /* the page shows which stage is on screen (SCAN / PARSE / LINK / ASK) */
    onPhase(fn) { onPhase = fn; if (phase >= 0) fn(phase); },
    dispose() {
      textures.forEach((t) => t.dispose());
      pageMats.forEach((m) => m.dispose());
      [pageGeo, blockGeo, edgeGeo, pathGeo, dustGeo, orb.geometry].forEach((g) => g.dispose());
      [blockMat, edgeMat, pathMat, dustMat, citeMat, orb.material].forEach((m) => m.dispose());
    }
  };
}
