/* Experience Center 3D stage (simulation): one call turn as a 3D Gantt.
   Contract: company-kit mount(ctx) -> { render, resize, setControl, dispose }.
   The timeline comes from demo.js (window.__vxTurn / "vx:turn"): the end-of-turn wait and the
   filler toggle are the visitor's controls, the BM25 time is measured in this browser, and the
   ASR / LLM / TTS / filler latencies are the demo's stated assumptions. Nothing here is a benchmark. */
const DEFAULT = { eot: 700, ret: 0.05, filler: true, asr: 120, llm: 380, tts: 160, fillerMs: 150, budget: 920, first: 850 };
const KEYS = ["eot", "asr", "ret", "llm", "tts"];
const MS0 = -420;            // caller speech starts this far before the end of the utterance
const MS1 = 1560;            // right edge of the stage
const K = 0.0085;            // scene units per ms
const X = (ms) => (ms - (MS0 + MS1) / 2) * K;
const WAVE_N = 120;

export default function mount({ THREE, renderer, width, height, accent, accent2, color, reducedMotion }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  const c = {
    eot: new THREE.Color(color("--vx-act")),
    asr: new THREE.Color(accent),
    ret: new THREE.Color(color("--ok")),
    llm: new THREE.Color(color("--vx-llm")),
    tts: new THREE.Color(accent2),
    phos: new THREE.Color(accent),
    over: new THREE.Color(color("--vx-over")),
    grid: new THREE.Color(color("--line"))
  };

  /* time grid on the floor, one line per 100 ms */
  const gridPts = [];
  for (let ms = -400; ms <= 1500; ms += 100) gridPts.push(X(ms), -0.01, -2.2, X(ms), -0.01, 2.2);
  gridPts.push(X(MS0), -0.01, 2.2, X(MS1), -0.01, 2.2);
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridPts, 3));
  scene.add(new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: c.grid, transparent: true, opacity: 0.55 })));
  const zeroGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(X(0), 0, -2.3), new THREE.Vector3(X(0), 0, 2.3)]);
  scene.add(new THREE.Line(zeroGeo, new THREE.LineBasicMaterial({ color: c.phos })));

  /* one lane per stage, stepping back in depth */
  const box = new THREE.BoxGeometry(1, 1, 1);
  const edges = new THREE.EdgesGeometry(box);
  const segs = KEYS.map((k, i) => {
    const g = new THREE.Group();
    const fill = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: c[k], transparent: true, opacity: 0.22, depthWrite: false }));
    const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: c[k] }));
    g.add(fill, line);
    g.position.z = 1.6 - i * 0.8;
    scene.add(g);
    return { k, g, fill, cur: { x: 0, w: 0.01 }, to: { x: 0, w: 0.01 } };
  });

  /* budget wall and filler pillar */
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: c.over, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }));
  wall.scale.set(4.6, 2.2, 1);
  wall.rotation.y = Math.PI / 2;
  const wallEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(4.6, 2.2)), new THREE.LineBasicMaterial({ color: c.over }));
  wallEdge.rotation.y = Math.PI / 2;
  const wallG = new THREE.Group();
  wallG.add(wall, wallEdge);
  wallG.position.y = 1.1;
  scene.add(wallG);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.6, 12), new THREE.MeshBasicMaterial({ color: c.phos }));
  pillar.position.y = 1.3;
  scene.add(pillar);

  /* waveforms: caller before 0 ms, reply after the first audio */
  const mkWave = (col) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(WAVE_N * 3), 3));
    const ln = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: col }));
    ln.position.z = 2.05;
    scene.add(ln);
    return geo;
  };
  const callerGeo = mkWave(c.phos);
  const replyGeo = mkWave(c.tts);

  /* playhead */
  const headGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, -2.3), new THREE.Vector3(0, 2.4, -2.3), new THREE.Vector3(0, 2.4, 2.3), new THREE.Vector3(0, 0, 2.3)]);
  const head = new THREE.Line(headGeo, new THREE.LineBasicMaterial({ color: c.phos, transparent: true, opacity: 0.9 }));
  scene.add(head);

  let turn = { ...DEFAULT, ...(window.__vxTurn || {}) };
  let full = 0, first = 0, wallTo = X(turn.budget), pillarTo = 0, wallX = wallTo, pillarX = 0, pillarOn = 1;
  const plan = () => {
    let at = 0;
    segs.forEach((s) => {
      const ms = Math.max(4, turn[s.k] || 0);
      s.to = { x: X(at + ms / 2), w: ms * K };
      at += turn[s.k] || 0;
    });
    full = at;
    first = turn.filler ? turn.eot + turn.fillerMs : full;
    wallTo = X(turn.budget);
    pillarTo = X(turn.eot + turn.fillerMs);
  };
  plan();
  const snap = () => {
    segs.forEach((s) => { s.cur = { ...s.to }; });
    wallX = wallTo; pillarX = pillarTo; pillarOn = turn.filler ? 1 : 0;
  };
  snap();

  const wave = (geo, from, to, amp, seed, time, upto) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < WAVE_N; i++) {
      const u = i / (WAVE_N - 1);
      const ms = from + (to - from) * u;
      const env = Math.sin(Math.PI * u) ** 0.6;
      const v = ms <= upto ? env * amp * (0.55 * Math.sin(ms * 0.045 + seed + time * 3) + 0.45 * Math.sin(ms * 0.13 + seed * 2 - time * 5)) : 0;
      p[i * 3] = X(Math.min(ms, Math.max(from, upto)));
      p[i * 3 + 1] = 0.55 + v;
      p[i * 3 + 2] = 0;
    }
    geo.attributes.position.needsUpdate = true;
  };

  const fit = (w, h) => {
    camera.aspect = w / h;
    const span = (MS1 - MS0) * K * 1.04;
    const hfov = 2 * Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
    const dist = Math.max(9, span / 2 / Math.tan(hfov / 2) + 2.4);
    camera.position.set(0.6, dist * 0.34, dist * 0.96);
    camera.lookAt(0.2, 1.05, 0);
    camera.updateProjectionMatrix();
  };
  fit(width, height);

  const draw = (time, play) => {
    const playMs = MS0 + (MS1 - MS0) * play;
    segs.forEach((s) => {
      s.g.position.x = s.cur.x;
      s.g.scale.set(Math.max(0.02, s.cur.w), 0.5, 0.56);
      s.g.position.y = 0.25;
      const start = s.cur.x - s.cur.w / 2;
      s.fill.material.opacity = X(playMs) >= start ? 0.5 : 0.16;
    });
    wallG.position.x = wallX;
    pillar.position.x = pillarX;
    pillar.scale.y = Math.max(0.001, pillarOn);
    pillar.visible = pillarOn > 0.02;
    head.position.x = X(playMs);
    wave(callerGeo, MS0, 0, 0.42, 1.3, time, Math.min(0, playMs));
    wave(replyGeo, first, Math.min(MS1, first + 520), 0.38, 4.1, time, playMs);
    renderer.render(scene, camera);
  };

  const onTurn = (e) => {
    turn = { ...DEFAULT, ...(e.detail || {}) };
    plan();
    if (reducedMotion) { snap(); draw(0, 1); }
    else phase = 0;
  };
  window.addEventListener("vx:turn", onTurn);

  const CYCLE = 4.2; // seconds per sweep
  let phase = 0;
  return {
    render(time, dt = 0.016) {
      if (reducedMotion) { snap(); draw(0, 1); return; }
      const a = 1 - Math.exp(-dt * 7);
      segs.forEach((s) => { s.cur.x += (s.to.x - s.cur.x) * a; s.cur.w += (s.to.w - s.cur.w) * a; });
      wallX += (wallTo - wallX) * a;
      pillarX += (pillarTo - pillarX) * a;
      pillarOn += ((turn.filler ? 1 : 0) - pillarOn) * a;
      phase = (phase + dt / CYCLE) % 1.15;
      draw(time, Math.min(1, phase));
    },
    resize(w, h) { fit(w, h); },
    setControl() { /* demo.js recomputes the turn and dispatches "vx:turn" */ },
    dispose() {
      window.removeEventListener("vx:turn", onTurn);
      scene.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
    }
  };
}
