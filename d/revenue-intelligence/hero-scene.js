/* Revenue Intelligence — hero 3D: one embedding space for customers and products.
   Customer points (steel) and product points (salmon) share a space. The scene cycles slowly
   through the four phases of the decision loop on its own clock (no scroll coupling):
     Embed      segments tighten and rings appear
     Gate→Rank  recommendation lines draw, gated (dashed) candidates fade out
     Allocate   budget pillars rise per segment (the holdout stays empty)
     Measure    the holdout ring brightens
   Reduced motion: a single still frame with lines and pillars visible.
   Layout: on wide screens the projection centre is pushed right so the cloud sits beside the copy;
   on narrow screens the stage itself is only the top band of the hero (see page.css).
   Colours come from CSS tokens via ctx.color(). Follows the division-kit mount contract. */

const SEG_N = 5;          // the last segment is the holdout
const HOLD = SEG_N - 1;
const USERS_PER_SEG = 130;
const PROD_CLUSTERS = 7;
const PROD_PER_CLUSTER = 28;
const EDGE_USERS = 120;
const GATED_USERS = 70;
const CYCLE = 0.16;        // rad/s of the phase clock (~39 s per full loop)
const STILL_P = 0.62;      // reduced-motion frame: lines drawn, pillars up
const WIDE_SHIFT = 0.25;   // projection centre offset (fraction of width) on wide screens

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function dotTexture(THREE) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.85)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* same greedy allocation over concave response curves as demo.js (pillar heights) */
function allocate(curves, budget) {
  const r = (c, b) => c.a * (1 - Math.exp(-b / c.k));
  const alloc = curves.map(() => 0);
  for (let u = 0; u < budget; u++) {
    let best = -1, bi = -1;
    curves.forEach((c, i) => { if (c.hold) return; const m = r(c, alloc[i] + 1) - r(c, alloc[i]); if (m > best) { best = m; bi = i; } });
    if (bi < 0) break;
    alloc[bi]++;
  }
  return alloc;
}

export default function mount({ THREE, renderer, width, height, reducedMotion, color }) {
  const rand = rng(20261215);
  const gauss = () => { let u = 0, v = 0; while (!u) u = rand(); while (!v) v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  const C = {
    user: new THREE.Color(color("--ri-user")),
    prod: new THREE.Color(color("--ri-product")),
    budget: new THREE.Color(color("--ri-budget")),
    hold: new THREE.Color(color("--ri-holdout")),
    gate: new THREE.Color(color("--ri-gate")),
    tick: new THREE.Color(color("--ri-tick")),
    fg: new THREE.Color(color("--fg-2"))
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  const world = new THREE.Group();
  scene.add(world);
  const tex = dotTexture(THREE);
  const disposables = [tex];

  const seg = Array.from({ length: SEG_N }, (_, i) => {
    const a = (i / SEG_N) * Math.PI * 2 + 0.4;
    return new THREE.Vector3(Math.cos(a) * 2.3, (rand() - 0.5) * 0.9, Math.sin(a) * 2.3);
  });

  // customers: gaussian around each segment, with a loose and a tight position
  const nU = SEG_N * USERS_PER_SEG;
  const uHome = new Float32Array(nU * 3);
  const uLoose = new Float32Array(nU * 3);
  const uPos = new Float32Array(nU * 3);
  const uCol = new Float32Array(nU * 3);
  const uSeg = new Uint8Array(nU);
  for (let i = 0; i < nU; i++) {
    const s = Math.floor(i / USERS_PER_SEG);
    uSeg[i] = s;
    const c = seg[s];
    uHome.set([c.x + gauss() * 0.42, c.y + gauss() * 0.3, c.z + gauss() * 0.42], i * 3);
    uLoose.set([c.x * 0.55 + gauss() * 1.1, c.y + gauss() * 0.8, c.z * 0.55 + gauss() * 1.1], i * 3);
    const col = s === HOLD ? C.hold : C.user;
    uCol.set([col.r, col.g, col.b], i * 3);
  }
  const uGeo = new THREE.BufferGeometry();
  uGeo.setAttribute("position", new THREE.BufferAttribute(uPos, 3));
  uGeo.setAttribute("color", new THREE.BufferAttribute(uCol, 3));
  const uMat = new THREE.PointsMaterial({ size: 0.09, map: tex, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  world.add(new THREE.Points(uGeo, uMat));
  disposables.push(uGeo, uMat);

  // products: category clusters between segments
  const nP = PROD_CLUSTERS * PROD_PER_CLUSTER;
  const pPos = new Float32Array(nP * 3);
  const pVec = [];
  for (let c = 0; c < PROD_CLUSTERS; c++) {
    const a = (c / PROD_CLUSTERS) * Math.PI * 2 + 0.9;
    const cen = new THREE.Vector3(Math.cos(a) * 1.75, (rand() - 0.5) * 1.1, Math.sin(a) * 1.75);
    for (let j = 0; j < PROD_PER_CLUSTER; j++) {
      const v = new THREE.Vector3(cen.x + gauss() * 0.28, cen.y + gauss() * 0.24, cen.z + gauss() * 0.28);
      pVec.push(v);
      pPos.set([v.x, v.y, v.z], (c * PROD_PER_CLUSTER + j) * 3);
    }
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ size: 0.14, map: tex, color: C.prod, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
  world.add(new THREE.Points(pGeo, pMat));
  disposables.push(pGeo, pMat);

  // recommendation lines: real nearest two products (holdout excluded); gated lines: a lower candidate
  const near = (u) => pVec.map((p, j) => [p.distanceToSquared(u), j]).sort((a, b) => a[0] - b[0]);
  const pickUsers = (n, from) => Array.from({ length: n }, () => from[Math.floor(rand() * from.length)]);
  const live = [...Array(nU).keys()].filter((i) => uSeg[i] !== HOLD);
  const ePos = [];
  pickUsers(EDGE_USERS, live).forEach((i) => {
    const u = new THREE.Vector3().fromArray(uHome, i * 3);
    for (const [, j] of near(u).slice(0, 2)) ePos.push(u.x, u.y, u.z, pVec[j].x, pVec[j].y, pVec[j].z);
  });
  const eGeo = new THREE.BufferGeometry();
  eGeo.setAttribute("position", new THREE.Float32BufferAttribute(ePos, 3));
  const eMat = new THREE.LineBasicMaterial({ color: C.prod, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  world.add(new THREE.LineSegments(eGeo, eMat));
  const eCount = ePos.length / 3;
  disposables.push(eGeo, eMat);

  const gPos = [];
  pickUsers(GATED_USERS, live).forEach((i) => {
    const u = new THREE.Vector3().fromArray(uHome, i * 3);
    const [, j] = near(u)[2 + Math.floor(rand() * 4)];
    gPos.push(u.x, u.y, u.z, pVec[j].x, pVec[j].y, pVec[j].z);
  });
  const gGeo = new THREE.BufferGeometry();
  gGeo.setAttribute("position", new THREE.Float32BufferAttribute(gPos, 3));
  const gMat = new THREE.LineDashedMaterial({ color: C.gate, dashSize: 0.06, gapSize: 0.05, transparent: true, opacity: 0, depthWrite: false });
  const gated = new THREE.LineSegments(gGeo, gMat);
  gated.computeLineDistances();
  world.add(gated);
  disposables.push(gGeo, gMat);

  // segment rings + budget pillars
  const curves = [{ a: 34, k: 14 }, { a: 52, k: 22 }, { a: 40, k: 30 }, { a: 18, k: 10 }, { a: 0, k: 1, hold: true }];
  const alloc = allocate(curves, 60);
  const maxA = Math.max(...alloc);
  const ringGeo = new THREE.RingGeometry(0.78, 0.8, 64);
  const colGeo = new THREE.BoxGeometry(0.13, 1, 0.13);
  colGeo.translate(0, 0.5, 0);
  disposables.push(ringGeo, colGeo);
  const rings = [], cols = [];
  seg.forEach((c, i) => {
    const hold = i === HOLD;
    const rm = new THREE.MeshBasicMaterial({ color: hold ? C.fg : C.tick, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(ringGeo, rm);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(c.x, c.y - 0.55, c.z);
    world.add(ring);
    rings.push(ring);
    disposables.push(rm);
    const cm = new THREE.MeshBasicMaterial({ color: C.budget, transparent: true, opacity: 0.88 });
    const col = new THREE.Mesh(colGeo, cm);
    col.position.set(c.x, c.y - 0.55, c.z);
    col.scale.set(1, 0.0001, 1);
    col.userData.h = hold ? 0 : 0.25 + (alloc[i] / maxA) * 1.05;
    col.visible = !hold;
    world.add(col);
    cols.push(col);
    disposables.push(cm);
  });

  let wide = width > 900;
  const layout = (w, h) => {
    wide = w > 900;
    if (wide) camera.setViewOffset(w, h, -WIDE_SHIFT * w, 0, w, h);
    else camera.clearViewOffset();
  };
  layout(width, height);

  let lastE = -1;
  const apply = (p, time) => {
    const e = 0.55 + 0.45 * smooth(0, 0.18, p);
    if (Math.abs(e - lastE) > 1e-4) {
      for (let i = 0; i < nU * 3; i++) uPos[i] = uLoose[i] + (uHome[i] - uLoose[i]) * e;
      uGeo.attributes.position.needsUpdate = true;
      lastE = e;
    }
    rings.forEach((r, i) => { r.material.opacity = (i === HOLD ? 0.15 : 0.55) * smooth(0.04, 0.16, p) + (i === HOLD ? 0.75 * smooth(0.8, 0.95, p) : 0); });

    const draw = 0.12 + 0.88 * smooth(0.18, 0.4, p);
    eGeo.setDrawRange(0, Math.max(2, Math.floor((eCount * draw) / 2) * 2));
    const pulse = reducedMotion ? 0 : 0.06 * Math.sin(time * 1.4);
    eMat.opacity = 0.18 + 0.27 * smooth(0.18, 0.34, p) + pulse - 0.12 * smooth(0.55, 0.7, p);
    gMat.opacity = 0.7 * smooth(0.2, 0.27, p) * (1 - smooth(0.36, 0.46, p));
    gated.visible = gMat.opacity > 0.01;

    const g = smooth(0.48, 0.66, p);
    cols.forEach((c) => { c.visible = g > 0.01 && c.userData.h > 0; c.scale.y = Math.max(0.0001, c.userData.h * g); });

    const lift = smooth(0.46, 0.68, p);
    const dist = wide ? 11.4 : 9.6;
    camera.position.set(0, 1.4 + lift * 1.4, dist);
    camera.lookAt(0, wide ? 0.15 : 0.35, 0);
    world.rotation.y = (reducedMotion ? 0.6 : time * 0.045) + p * 1.2;
    world.rotation.x = 0.12;
  };

  return {
    render(time) {
      const p = reducedMotion ? STILL_P : 0.5 - 0.5 * Math.cos(time * CYCLE);
      apply(p, time);
      renderer.render(scene, camera);
    },
    resize(w, h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      layout(w, h);
    },
    dispose() { disposables.forEach((d) => d.dispose?.()); }
  };
}
