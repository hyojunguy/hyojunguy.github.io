/* Experience center: receiver bench in 3D.
   Contract: company-kit mount(ctx) -> { render, resize, setControl, action, dispose }.
   Every window is computed in the browser by dsp.js (symbols -> optional carrier offset -> AWGN ->
   normalised cumulants |C40|, C42 -> nearest theoretical centroid). The newest window sits on the
   I/Q graticule at the front; older windows recede behind it like phosphor persistence.
   It is a reduced model (5 modulations, 2 features, known noise power), not the Rust engine.
   Controls: mod · snr · cfo (checkbox) · view (tunnel | face). Actions: batch (50 windows) · reset. */
import { makeWindow, alphabet, N } from "./dsp.js";

const DEPTH = 9;          // windows kept on screen (newest + 8 behind it)
const GAP = 0.62;         // z distance between windows
const SCALE = 1.42;       // I/Q units -> world units
const HALF = 2.6;         // half size of the graticule
const STEP_S = 0.3;       // seconds between windows when motion is allowed

const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);

export default function mount({ THREE, renderer, width, height, accent, accent2, color, controls, reducedMotion, readout, t }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  const cOk = new THREE.Color(accent);
  const cBad = new THREE.Color(color("--am"));
  const cRef = new THREE.Color(accent2);
  const cGrid = new THREE.Color(color("--line"));
  const cAxis = new THREE.Color(color("--line-bright"));
  const owned = [];
  const keep = (o) => { owned.push(o); return o; };

  /* graticule: 8 x 8 divisions + I/Q axes */
  const gl = [];
  for (let i = 0; i <= 8; i++) {
    const v = -HALF + (i * 2 * HALF) / 8;
    gl.push(-HALF, v, 0, HALF, v, 0, v, -HALF, 0, v, HALF, 0);
  }
  const gridGeo = keep(new THREE.BufferGeometry());
  gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gl, 3));
  const gridMat = keep(new THREE.LineBasicMaterial({ color: cGrid, transparent: true, opacity: 0.9 }));
  scene.add(new THREE.LineSegments(gridGeo, gridMat));
  const axGeo = keep(new THREE.BufferGeometry());
  axGeo.setAttribute("position", new THREE.Float32BufferAttribute([-HALF, 0, 0, HALF, 0, 0, 0, -HALF, 0, 0, HALF, 0, 0, 0, 0, 0, 0, -GAP * (DEPTH - 1)], 3));
  const axMat = keep(new THREE.LineBasicMaterial({ color: cAxis }));
  scene.add(new THREE.LineSegments(axGeo, axMat));

  /* ideal constellation of the selected modulation (reference rings) */
  const ringGeo = keep(new THREE.RingGeometry(0.075, 0.1, 20));
  const ringMat = keep(new THREE.MeshBasicMaterial({ color: cRef, transparent: true, opacity: 0.95, side: THREE.DoubleSide }));
  const refs = new THREE.InstancedMesh(ringGeo, ringMat, 64);
  scene.add(refs);
  const m4 = new THREE.Matrix4();
  const placeRefs = (mod) => {
    const A = alphabet(mod);
    A.forEach(([i, q], k) => { m4.makeTranslation(i * SCALE, q * SCALE, 0.01); refs.setMatrixAt(k, m4); });
    refs.count = A.length;
    refs.instanceMatrix.needsUpdate = true;
  };

  /* one Points layer per window in the persistence stack */
  const layers = Array.from({ length: DEPTH }, (_, k) => {
    const geo = keep(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    geo.setDrawRange(0, 0);
    const mat = keep(new THREE.PointsMaterial({ color: cOk, size: k === 0 ? 0.05 : 0.035, sizeAttenuation: true, transparent: true, opacity: 1 }));
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    return { geo, mat, pts, ok: true, used: false };
  });

  const st = {
    mod: controls.mod ?? "QPSK",
    snr: controls.snr ?? 10,
    cfo: !!controls.cfo,
    view: controls.view ?? "tunnel",
    hist: [],
    acc: 0
  };

  const aim = () => {
    if (st.view === "face") { camera.position.set(0, 0, 8.6); camera.lookAt(0, 0, 0); }
    else { camera.position.set(4.4, 2.6, 6.4); camera.lookAt(0, 0, -2.2); }
  };
  aim();

  const cfoLabel = () => readout("cfo", st.cfo ? t("demo.cfoOn") : t("demo.cfoOff"));
  const tally = () => {
    const k = st.hist.filter(Boolean).length;
    readout("tally", fmt(t("demo.tally"), { n: st.hist.length, k }));
  };

  /* compute one window and push it to the front of the stack */
  const step = () => {
    const w = makeWindow(st.mod, st.snr, st.cfo);
    const back = layers.pop();
    const arr = back.geo.attributes.position.array;
    for (let k = 0; k < N; k++) {
      arr[k * 3] = Math.max(-HALF, Math.min(HALF, w.yi[k] * SCALE));
      arr[k * 3 + 1] = Math.max(-HALF, Math.min(HALF, w.yq[k] * SCALE));
      arr[k * 3 + 2] = 0;
    }
    back.geo.attributes.position.needsUpdate = true;
    back.geo.setDrawRange(0, N);
    back.ok = w.ok;
    back.used = true;
    layers.unshift(back);
    layers.forEach((l, i) => {
      l.pts.position.z = -i * GAP;
      l.mat.color.copy(l.ok ? cOk : cBad);
      l.mat.opacity = l.used ? Math.max(0.08, 1 - i / DEPTH) : 0;
      l.mat.size = i === 0 ? 0.05 : 0.035;
    });

    st.hist.push(w.ok);
    if (st.hist.length > 20) st.hist.shift();
    readout("guess", `${w.guess} · ${w.ok ? t("demo.right") : t("demo.wrong")}`);
    readout("f40", w.f40.toFixed(2));
    readout("f42", w.f42.toFixed(2));
    readout("evm", w.evm == null ? "n/a" : `${(w.evm * 100).toFixed(1)}%`);
    tally();
  };

  const clearStack = () => {
    layers.forEach((l) => { l.used = false; l.mat.opacity = 0; l.geo.setDrawRange(0, 0); });
    st.hist = [];
    readout("batch", "");
  };

  const announceSnr = () => document.dispatchEvent(new CustomEvent("cs:snr", { detail: st.snr }));

  placeRefs(st.mod);
  cfoLabel();
  readout("snr", `${st.snr} dB`);
  readout("batch", "");
  step();
  announceSnr();

  return {
    render(time, dt = 0.016) {
      if (!reducedMotion) {
        st.acc += dt;
        if (st.acc >= STEP_S) { st.acc = 0; step(); }
        const s = time * 0.18;
        if (st.view === "tunnel") { camera.position.x = 4.4 + Math.sin(s) * 0.35; camera.lookAt(0, 0, -2.2); }
      }
      renderer.render(scene, camera);
    },
    resize(w, h) { camera.aspect = w / h; camera.updateProjectionMatrix(); },
    setControl(name, value) {
      if (name === "mod") { st.mod = value; placeRefs(value); clearStack(); step(); }
      if (name === "snr") { st.snr = Number(value); readout("snr", `${st.snr} dB`); clearStack(); step(); announceSnr(); }
      if (name === "cfo") { st.cfo = !!value; cfoLabel(); clearStack(); step(); }
      if (name === "view") { st.view = value; aim(); }
    },
    action(name, all) {
      if (name === "batch") {
        let k = 0;
        for (let i = 0; i < 50; i++) if (makeWindow(st.mod, st.snr, st.cfo).ok) k++;
        readout("batch", fmt(t("demo.batch"), { k, pct: `${Math.round((k / 50) * 100)}%` }));
        step();
      }
      if (name === "reset") {
        st.mod = all.mod ?? "QPSK"; st.snr = all.snr ?? 10; st.cfo = !!all.cfo; st.view = all.view ?? "tunnel";
        placeRefs(st.mod); aim(); cfoLabel(); readout("snr", `${st.snr} dB`); clearStack(); step(); announceSnr();
      }
    },
    dispose() {
      owned.forEach((o) => o.dispose());
      refs.dispose();
    }
  };
}
