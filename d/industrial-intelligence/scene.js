/* Industrial Intelligence: a liquid-cooled rack hall.
   Twelve racks sit on one coolant loop. Heat spreads as a thermal map across
   the floor, coolant particles carry it back to the chiller, and a green
   lattice (the physics-aware model) predicts each rack before it gets hot.
   The temperatures come from sim.js, the same toy model as the demo bench.

   mode "hero"  : live simulation, predictive control, random load spikes.
   mode "story" : deterministic, driven by scroll progress through four acts
                  (heat builds -> model appears -> control engages -> gate). */

import { createSim, step, spike, steady, loadsAt, predictFlow, LIMIT, N_RACKS } from "./sim.js";

const ROW = 6;
const PITCH = 1.5;

function rackPos(i) {
  const a = i < ROW;
  const k = a ? i : i - ROW;
  const x = a ? -3.75 + k * PITCH : 3.75 - k * PITCH;
  return { x, z: a ? -1.15 : 1.15, face: a ? 1 : -1 };
}

export default function mount(ctx) {
  const { THREE, renderer, width, height, reducedMotion, isMobile, color, accent } = ctx;
  const story = ctx.mode === "story";

  const C = {
    bg: new THREE.Color(color("--bg")),
    body: new THREE.Color(color("--bg-3")),
    line: new THREE.Color(color("--line")),
    accent: new THREE.Color(accent),
    ramp: ["--ii-t0", "--ii-t1", "--ii-t2", "--ii-t3", "--ii-t4"].map((n) => new THREE.Color(color(n)))
  };
  const tmp = new THREE.Color();
  const TMIN = 18;
  const TMAX = LIMIT + 8;
  function heat(T, out = tmp) {
    const x = Math.min(0.9999, Math.max(0, (T - TMIN) / (TMAX - TMIN))) * (C.ramp.length - 1);
    const k = Math.floor(x);
    return out.copy(C.ramp[k]).lerp(C.ramp[k + 1], x - k);
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.bg, 14, 30);
  const camera = new THREE.PerspectiveCamera(story ? 40 : 36, width / height, 0.1, 80);
  const world = new THREE.Group();
  scene.add(world);

  scene.add(new THREE.HemisphereLight(C.ramp[1], C.bg, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(-4, 9, 6);
  scene.add(key);
  const rim = new THREE.PointLight(C.accent, 6, 14, 1.6); // lambert: per-vertex, cheap on software GL
  rim.position.set(0, 4.2, 0);
  scene.add(rim);

  const disposables = [];
  const keep = (o) => (disposables.push(o), o);

  /* ---------- floor: grid + live thermal map ---------- */
  const grid = new THREE.GridHelper(16, 32, C.line, C.line);
  grid.material.transparent = true;
  grid.material.opacity = 0.35;
  grid.position.y = 0.001;
  world.add(grid);
  keep(grid.geometry); keep(grid.material);

  const TW = 64, TH = 40, FW = 13, FD = 8;
  const texData = new Uint8Array(TW * TH * 4);
  const tex = keep(new THREE.DataTexture(texData, TW, TH, THREE.RGBAFormat));
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(FW, FD)),
    keep(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.01;
  world.add(floor);

  /* ---------- racks ---------- */
  const rackGeo = keep(new THREE.BoxGeometry(0.78, 1.7, 0.9));
  const rackMat = keep(new THREE.MeshLambertMaterial({ color: C.body }));
  const stripGeo = keep(new THREE.BoxGeometry(0.62, 1.38, 0.02));
  const ventTex = keep(makeVentTexture(THREE));
  const bodies = new THREE.InstancedMesh(rackGeo, rackMat, N_RACKS);
  world.add(bodies);
  const m4 = new THREE.Matrix4();
  const plumeGeo = keep(new THREE.PlaneGeometry(0.9, 1));
  plumeGeo.translate(0, 0.5, 0);
  const plumeTex = keep(makePlumeTexture(THREE));
  const ringGeo = keep(new THREE.RingGeometry(0.62, 0.7, 40));

  const racks = [];
  for (let i = 0; i < N_RACKS; i++) {
    const { x, z, face } = rackPos(i);
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    bodies.setMatrixAt(i, m4.makeTranslation(x, 0.85, z));
    const stripMat = keep(new THREE.MeshBasicMaterial({ color: C.ramp[1], map: ventTex }));
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(0, 0.86, face * 0.46);
    g.add(strip);
    const plumeMat = keep(new THREE.MeshBasicMaterial({ map: plumeTex, color: C.ramp[2], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.0 }));
    const plume = new THREE.Mesh(plumeGeo, plumeMat);
    plume.position.y = 1.72;
    g.add(plume);
    const ringMat = keep(new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    g.add(ring);
    world.add(g);
    racks.push({ g, strip, stripMat, plume, plumeMat, ring, ringMat, x, z, phase: i * 0.7 });
  }

  /* ---------- chiller + coolant loop ---------- */
  const chiller = new THREE.Mesh(keep(new THREE.BoxGeometry(1.1, 1.1, 1.6)), rackMat);
  chiller.position.set(-5.9, 0.55, 0);
  world.add(chiller);
  const chillerFace = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.9, 0.9)), keep(new THREE.MeshBasicMaterial({ color: C.ramp[0] })));
  chillerFace.position.set(-5.34, 0.6, 0);
  chillerFace.rotation.y = Math.PI / 2;
  world.add(chillerFace);

  const Y = 0.12;
  const zA = -1.9, zB = 1.9;
  const pts = [
    [-5.3, -0.5], [-4.7, zA], [-3.75, zA], [3.75, zA], [4.9, zA + 0.2], [5.3, 0], [4.9, zB - 0.2], [3.75, zB], [-3.75, zB], [-4.7, zB], [-5.3, 0.5]
  ].map(([x, z]) => new THREE.Vector3(x, Y, z));
  const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal");
  const pipe = new THREE.Mesh(
    keep(new THREE.TubeGeometry(curve, 220, 0.06, 8, true)),
    keep(new THREE.MeshLambertMaterial({ color: C.line }))
  );
  world.add(pipe);

  // Where along the closed loop (u in 0..1) each rack's coolant tap sits.
  const SAMPLES = 400;
  const table = [];
  for (let s = 0; s < SAMPLES; s++) table.push(curve.getPointAt(s / SAMPLES));
  const uOf = (() => {
    return Array.from({ length: N_RACKS }, (_, i) => {
      const { x, z } = rackPos(i);
      const pz = i < ROW ? zA : zB;
      let best = 0, bd = Infinity;
      table.forEach((p, s) => { const d = (p.x - x) ** 2 + (p.z - pz) ** 2; if (d < bd) { bd = d; best = s; } });
      return best / SAMPLES;
    });
  })();
  const uIn = uOf[0] - 0.03, uOut = uOf[N_RACKS - 1] + 0.03;

  const NP = isMobile ? 160 : 280;
  const pPos = new Float32Array(NP * 3);
  const pCol = new Float32Array(NP * 3);
  const pU = new Float32Array(NP);
  for (let k = 0; k < NP; k++) pU[k] = k / NP;
  const pGeo = keep(new THREE.BufferGeometry());
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  const particles = new THREE.Points(pGeo, keep(new THREE.PointsMaterial({ size: isMobile ? 0.11 : 0.09, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })));
  world.add(particles);
  const pv = new THREE.Vector3();

  /* ---------- model lattice: the physics-aware predictor ---------- */
  const latY = 3.0;
  const latPts = [];
  for (let gx = -5; gx <= 5; gx += 1.25) latPts.push(gx, latY, -2.6, gx, latY, 2.6);
  for (let gz = -2.6; gz <= 2.61; gz += 1.3) latPts.push(-5, latY, gz, 5, latY, gz);
  const probeStart = latPts.length / 3;
  for (let i = 0; i < N_RACKS; i++) { const { x, z } = rackPos(i); latPts.push(x, latY, z, x, 1.75, z); }
  const latGeo = keep(new THREE.BufferGeometry());
  latGeo.setAttribute("position", new THREE.Float32BufferAttribute(latPts, 3));
  const latMat = keep(new THREE.LineBasicMaterial({ color: C.accent, transparent: true, opacity: 0 }));
  const lattice = new THREE.LineSegments(latGeo, latMat);
  world.add(lattice);
  void probeStart;

  const nodeGeo = keep(new THREE.OctahedronGeometry(0.11, 0));
  const nodeMat = keep(new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, opacity: 0 }));
  const nodes = racks.map((r) => {
    const m = new THREE.Mesh(nodeGeo, nodeMat);
    m.position.set(r.x, 2.2, r.z);
    world.add(m);
    return m;
  });

  /* ---------- state ---------- */
  const sim = createSim({ workload: 0.95, tin: 20, mode: "predict" });
  let nextSpike = 6;
  let spikeIdx = 0;
  const shown = new Float64Array(N_RACKS).fill(26); // displayed rack temps
  const shownTc = new Float64Array(N_RACKS + 1).fill(18);
  const predicted = new Float64Array(N_RACKS);
  const q = new Float64Array(N_RACKS);
  const tgtT = new Float64Array(N_RACKS);
  const tgtTc = new Float64Array(N_RACKS + 1);
  let shownF = 0.6;
  let modelVis = story ? 0 : 0.55;
  let gateVis = 0;
  let progress = 0;
  let w = width, hgt = height;
  let texTick = 0;
  let flowPhase = 0;
  const noSpikes = new Float64Array(N_RACKS);

  function storyTargets(p) {
    const a = (x0, x1) => Math.min(1, Math.max(0, (p - x0) / (x1 - x0)));
    const workload = 0.45 + 0.6 * a(0.0, 0.25);
    loadsAt(30, Math.min(1, workload), noSpikes, q);
    if (p > 0.1) q[9] += 8 * a(0.1, 0.25);
    const fLow = 0.42;
    const fPred = predictFlow(q, 18).flow;
    const f = fLow + (fPred - fLow) * a(0.5, 0.7);
    steady(q, f, 18, tgtT, tgtTc);
    steady(q, fPred, 18, predicted);
    return { f, model: a(0.25, 0.42), gate: a(0.75, 0.9) };
  }

  function placeCamera(time) {
    const wide = w / hgt > 1.15;
    if (story) {
      const k = progress;
      const aspect = w / hgt;
      const r = 10.2 / Math.min(1, aspect / 1.45) * (0.92 + k * 0.16);
      const az = -0.6 + k * 0.5;
      camera.position.set(Math.sin(az) * r - 0.4, 4.6 + k * 2.4, Math.cos(az) * r);
      camera.lookAt(-0.4, 0.9, 0);
      world.position.x = 0;
    } else {
      const az = 0.62 + (reducedMotion ? 0 : Math.sin(time * 0.05) * 0.12);
      const r = wide ? 18.5 : 21;
      camera.position.set(Math.sin(az) * r, wide ? 8.2 : 10.5, Math.cos(az) * r);
      if (wide) { world.position.x = w > 900 ? 3.4 : 1.4; camera.lookAt(-0.6, 0.4, 0); }
      else { world.position.x = 0; camera.lookAt(0, -2.2, 0); }
    }
  }

  function paintFloor() {
    let i = 0;
    for (let ty = 0; ty < TH; ty++) {
      const wz = (ty / (TH - 1) - 0.5) * FD;
      for (let tx = 0; tx < TW; tx++) {
        const wx = (tx / (TW - 1) - 0.5) * FW;
        let acc = 0;
        for (let r = 0; r < N_RACKS; r++) {
          const dx = wx - racks[r].x, dz = wz - racks[r].z;
          const ex = Math.max(0, shown[r] - 24);
          acc += ex * Math.exp(-(dx * dx + dz * dz) / 1.1);
        }
        heat(24 + Math.min(acc, 40));
        const a = Math.min(1, acc / 26);
        texData[i++] = tmp.r * 255 * a;
        texData[i++] = tmp.g * 255 * a;
        texData[i++] = tmp.b * 255 * a;
        texData[i++] = 255;
      }
    }
    tex.needsUpdate = true;
  }

  function coolantTemp(u) {
    if (u >= uIn && u <= uOut) {
      const x = ((u - uIn) / (uOut - uIn)) * N_RACKS;
      const k = Math.min(N_RACKS - 1, Math.floor(x));
      return shownTc[k] + (shownTc[k + 1] - shownTc[k]) * (x - k);
    }
    // return leg: warm coolant cools back down through the chiller
    const span = 1 - (uOut - uIn);
    const d = (u > uOut ? u - uOut : u + 1 - uOut) / span;
    return shownTc[N_RACKS] + (shownTc[0] - shownTc[N_RACKS]) * Math.min(1, d * 1.4);
  }

  function update(time, dt) {
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 3.5);
    if (story) {
      const tg = storyTargets(progress);
      for (let i = 0; i < N_RACKS; i++) shown[i] += (tgtT[i] - shown[i]) * ease;
      for (let i = 0; i <= N_RACKS; i++) shownTc[i] += (tgtTc[i] - shownTc[i]) * ease;
      shownF += (tg.f - shownF) * ease;
      modelVis += (tg.model - modelVis) * ease;
      gateVis += (tg.gate - gateVis) * ease;
    } else {
      if (!reducedMotion) {
        step(sim, dt * 8);
        if (sim.t > nextSpike) { spike(sim, [9, 3, 11, 6, 1][spikeIdx++ % 5]); nextSpike = sim.t + 70; }
      }
      loadsAt(sim.t, sim.workload, sim.spikes, q);
      steady(q, predictFlow(q, sim.tin).flow, sim.tin, predicted);
      shown.set(sim.T); shownTc.set(sim.Tc); shownF = sim.F;
    }

    for (let i = 0; i < N_RACKS; i++) {
      const r = racks[i];
      heat(shown[i], r.stripMat.color);
      const ex = Math.max(0, (shown[i] - 30) / (TMAX - 30));
      const wob = reducedMotion ? 1 : 1 + 0.08 * Math.sin(time * 2.2 + r.phase);
      r.plume.scale.set(0.8 + ex * 0.4, 0.2 + ex * 2.6 * wob, 1);
      r.plume.quaternion.copy(camera.quaternion);
      heat(shown[i] + 4, r.plumeMat.color);
      r.plumeMat.opacity = Math.min(0.75, ex * 1.1);
      const ok = shown[i] <= LIMIT;
      r.ringMat.color.copy(ok ? C.accent : C.ramp[3]);
      r.ringMat.opacity = gateVis * 0.9;
      nodes[i].position.y = 1.9 + Math.max(0, (predicted[i] - 20) / 30) * 0.9;
      if (!reducedMotion) nodes[i].rotation.y = time * 0.8 + i;
    }
    latMat.opacity = modelVis * 0.55;
    nodeMat.opacity = modelVis;
    rim.intensity = 2 + modelVis * 5;

    flowPhase += reducedMotion ? 0 : dt * (0.012 + shownF * 0.05);
    for (let k = 0; k < NP; k++) {
      const u = (((pU[k] + flowPhase) % 1) + 1) % 1;
      const fi = u * SAMPLES, i0 = Math.floor(fi) % SAMPLES;
      pv.copy(table[i0]).lerp(table[(i0 + 1) % SAMPLES], fi - Math.floor(fi));
      pPos[k * 3] = pv.x; pPos[k * 3 + 1] = pv.y + 0.07; pPos[k * 3 + 2] = pv.z;
      heat(coolantTemp(u) + 6);
      pCol[k * 3] = tmp.r; pCol[k * 3 + 1] = tmp.g; pCol[k * 3 + 2] = tmp.b;
    }
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.color.needsUpdate = true;

    if (reducedMotion || texTick++ % 4 === 0) paintFloor();
  }

  placeCamera(0);
  if (story) storyTargets(0), shown.set(tgtT), shownTc.set(tgtTc);

  return {
    render(time, dt = 0.016) {
      dt = Number.isFinite(dt) ? Math.min(0.1, Math.max(0, dt)) : 0; // rAF stamps can precede the kick time
      placeCamera(time);
      update(time, dt);
      renderer.render(scene, camera);
    },
    resize(nw, nh) {
      w = nw; hgt = nh;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
    },
    setProgress(p) { progress = Math.min(1, Math.max(0, p)); },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    }
  };
}

/* Horizontal vent bands for the rack status strip (white/black mask, tinted by the material). */
function makeVentTexture(THREE) {
  const c = document.createElement("canvas");
  c.width = 4; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 4, 64);
  g.fillStyle = "#000";
  for (let y = 4; y < 64; y += 10) g.fillRect(0, y, 4, 3);
  return new THREE.CanvasTexture(c);
}

/* Soft vertical gradient used for the heat plumes (white, tinted by material). */
function makePlumeTexture(THREE) {
  const c = document.createElement("canvas");
  c.width = 32; c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, "rgba(255,255,255,0.9)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 128);
  const side = g.createLinearGradient(0, 0, 32, 0);
  side.addColorStop(0, "rgba(0,0,0,1)");
  side.addColorStop(0.5, "rgba(0,0,0,0)");
  side.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out";
  g.fillStyle = side;
  g.fillRect(0, 0, 32, 128);
  const t = new THREE.CanvasTexture(c);
  return t;
}
