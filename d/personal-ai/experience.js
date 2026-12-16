/* Experience Center 3D (simulation). Contract: company-kit mount(ctx) -> { render, resize, setControl, action, dispose }.
   A procedural companion character (mori) greets the visitor. flow.js dispatches "pa:event" on [data-co-xp];
   agents materialize behind the character, each with its own work visual (research orbit, booking grid,
   document stack, finance bars), then the character delivers the result. Nothing here is a real engine. */

const TONES = { mint: 0x3ccfb4, peach: 0xf2a98a, lilac: 0xb9a3f0 };
const IDS = ["research", "booking", "document", "finance"];

export default function mount({ THREE, renderer, canvas, width, height, accent, accent2, color, controls, reducedMotion }) {
  const root = canvas.closest("[data-co-xp]");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  const disposables = [];
  const keep = (o) => { disposables.push(o); return o; };

  scene.add(new THREE.HemisphereLight(0xfff1e6, 0x2a1d18, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(2.5, 4, 5);
  scene.add(sun);

  const accC = new THREE.Color(accent);
  const acc2C = new THREE.Color(accent2);
  const okC = new THREE.Color(color("--ok") || "#5fd39a");
  const lineC = new THREE.Color(color("--line-bright") || "#665");

  /* ---------- character ---------- */
  const mat = (c, extra = {}) => keep(new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0, ...extra }));
  const geo = (g) => keep(g);
  const ch = new THREE.Group();
  scene.add(ch);
  const skin = mat(TONES[controls.tone] ?? TONES.mint);
  const shirt = mat(0x3f86b8);
  const body = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.52, 0.55, 6, 16)), shirt);
  body.position.y = 0.55;
  ch.add(body);
  const head = new THREE.Group();
  head.position.y = 1.62;
  ch.add(head);
  const skull = new THREE.Mesh(geo(new THREE.SphereGeometry(0.72, 32, 24)), skin);
  skull.scale.set(0.95, 1.08, 0.9);
  head.add(skull);
  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(geo(new THREE.SphereGeometry(0.22, 16, 12)), skin);
    ear.position.set(0.68 * s, 0.02, -0.05);
    ear.scale.set(0.6, 1, 1);
    head.add(ear);
  });
  const white = mat(0xffffff, { roughness: 0.3 });
  const dark = mat(0x16263a, { roughness: 0.25 });
  const cheekM = mat(0xf29aa8, { roughness: 0.8 });
  const eyes = [-1, 1].map((s) => {
    const g = new THREE.Group();
    g.position.set(0.25 * s, 0.1, 0.56);
    const w = new THREE.Mesh(geo(new THREE.SphereGeometry(0.17, 20, 16)), white);
    w.scale.set(0.9, 1.15, 0.5);
    const p = new THREE.Mesh(geo(new THREE.SphereGeometry(0.085, 16, 12)), dark);
    p.position.set(0, -0.01, 0.07);
    g.add(w, p);
    head.add(g);
    const cheek = new THREE.Mesh(geo(new THREE.SphereGeometry(0.1, 12, 8)), cheekM);
    cheek.position.set(0.38 * s, -0.17, 0.52);
    cheek.scale.set(1, 0.6, 0.3);
    head.add(cheek);
    return { g, p };
  });
  const mouth = new THREE.Mesh(geo(new THREE.SphereGeometry(0.1, 16, 10)), dark);
  mouth.position.set(0, -0.3, 0.6);
  mouth.scale.set(1.3, 0.35, 0.4);
  head.add(mouth);
  const stalk = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.04, 0.05, 0.28, 8)), mat(0xf0c45c));
  stalk.position.y = 0.88;
  const bulb = new THREE.Mesh(geo(new THREE.SphereGeometry(0.12, 16, 12)), mat(0xf6d36c, { emissive: 0x6a4a10, emissiveIntensity: 0.4 }));
  bulb.position.y = 1.06;
  head.add(stalk, bulb);
  const arms = [-1, 1].map((s) => {
    const pivot = new THREE.Group();
    pivot.position.set(0.55 * s, 0.85, 0);
    const arm = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.13, 0.42, 4, 10)), shirt);
    arm.position.y = -0.3;
    pivot.add(arm);
    pivot.rotation.z = 0.18 * s;
    ch.add(pivot);
    return pivot;
  });
  const shadow = new THREE.Mesh(geo(new THREE.CircleGeometry(0.8, 32)), keep(new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 })));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.02;
  scene.add(shadow);

  /* ---------- agents ---------- */
  const glow = (c, o = 1) => keep(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o }));
  const wire = (c) => keep(new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: 0.9 }));
  const agents = {};
  IDS.forEach((id, i) => {
    const g = new THREE.Group();
    const x = [-2.55, -0.9, 0.9, 2.55][i];
    g.position.set(x, [2.2, 2.95, 2.95, 2.2][i], -1.4);
    g.scale.setScalar(0.001);
    scene.add(g);
    const tint = i % 2 ? acc2C : accC;
    const core = new THREE.Mesh(
      geo([new THREE.IcosahedronGeometry(0.34, 0), new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.BoxGeometry(0.44, 0.56, 0.06), new THREE.OctahedronGeometry(0.36, 0)][i]),
      wire(tint)
    );
    g.add(core);
    const ring = new THREE.Mesh(geo(new THREE.RingGeometry(0.55, 0.6, 48)), glow(tint, 0));
    g.add(ring);
    const parts = [];
    if (id === "research") {
      for (let k = 0; k < 8; k++) {
        const m = new THREE.Mesh(geo(new THREE.SphereGeometry(0.05, 8, 6)), glow(tint));
        g.add(m);
        parts.push(m);
      }
    } else if (id === "booking") {
      for (let k = 0; k < 9; k++) {
        const m = new THREE.Mesh(geo(new THREE.BoxGeometry(0.12, 0.12, 0.02)), glow(lineC, 0.9));
        m.position.set(((k % 3) - 1) * 0.17, (1 - Math.floor(k / 3)) * 0.17 - 0.62, 0);
        g.add(m);
        parts.push(m);
      }
    } else if (id === "document") {
      for (let k = 0; k < 5; k++) {
        const m = new THREE.Mesh(geo(new THREE.BoxGeometry(0.5, 0.02, 0.36)), glow(tint, 0.85));
        m.position.set(0, -0.5 + k * 0.05, 0);
        m.scale.setScalar(0.001);
        g.add(m);
        parts.push(m);
      }
    } else {
      for (let k = 0; k < 4; k++) {
        const m = new THREE.Mesh(geo(new THREE.BoxGeometry(0.1, 0.4, 0.1)), glow(tint, 0.9));
        m.position.set((k - 1.5) * 0.16, -0.7, 0);
        m.scale.y = 0.001;
        g.add(m);
        parts.push(m);
      }
    }
    const linkGeo = geo(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]));
    const link = new THREE.Line(linkGeo, keep(new THREE.LineBasicMaterial({ color: tint, transparent: true, opacity: 0 })));
    scene.add(link);
    const spark = new THREE.Mesh(geo(new THREE.SphereGeometry(0.05, 8, 6)), glow(tint, 0));
    scene.add(spark);
    agents[id] = { g, core, ring, parts, link, spark, tint, state: "off", target: 0, prog: 0, dur: 1.6, held: false };
  });

  /* ---------- state from flow.js ---------- */
  let mood = "greet";
  let moodT = 0;
  let clock = 0;
  const onEvent = (e) => {
    const d = e.detail || {};
    const a = agents[d.id];
    if (d.type === "reset") {
      IDS.forEach((id) => Object.assign(agents[id], { state: "off", target: 0, prog: 0, held: false }));
      mood = "idle";
    } else if (d.type === "listen") mood = "listen";
    else if (d.type === "think") mood = "think";
    else if (d.type === "spawn" && a) Object.assign(a, { state: "spawn", target: 1, prog: 0 });
    else if (d.type === "work" && a) Object.assign(a, { state: "work", prog: 0, dur: Math.max(0.2, (d.dur || 1600) / 1000) });
    else if (d.type === "wait" && a) Object.assign(a, { state: "wait", prog: 1 });
    else if (d.type === "done" && a) Object.assign(a, { state: "done", prog: 1, held: !!d.held });
    else if (d.type === "deliver") mood = "deliver";
    moodT = 0;
    if (reducedMotion) {
      IDS.forEach((id) => { const x = agents[id]; if (x.state === "work") x.prog = 1; });
      draw(clock, 0, true);
    }
  };
  root?.addEventListener("pa:event", onEvent);

  /* ---------- camera ---------- */
  let aspect = width / height;
  const aim = () => {
    const narrow = aspect < 1.1;
    camera.fov = narrow ? 46 : 36;
    camera.position.set(0, narrow ? 2.1 : 1.9, narrow ? 9.4 : 8.6);
    camera.lookAt(0, narrow ? 1.6 : 1.45, 0);
    camera.updateProjectionMatrix();
  };
  aim();

  const headWorld = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const lerp = (a, b, k) => a + (b - a) * k;

  function draw(time, dt, snap = false) {
    const t = reducedMotion ? 0 : time;
    const k = snap ? 1 : Math.min(1, dt * 6);
    moodT += dt;

    // character: idle bob, blink, mood poses
    const bob = reducedMotion ? 0 : Math.sin(t * 2) * 0.04;
    ch.position.y = bob + (mood === "deliver" && !reducedMotion ? Math.max(0, Math.sin(moodT * 7)) * 0.18 * Math.max(0, 1 - moodT / 1.4) : 0);
    const blink = reducedMotion ? 1 : (t % 3.6 < 0.12 ? 0.15 : 1);
    eyes.forEach(({ g, p }) => {
      g.scale.y = blink;
      const up = mood === "think" ? 0.05 : 0;
      p.position.y = lerp(p.position.y, up - 0.01, k);
    });
    const talking = mood === "deliver" || mood === "listen" || mood === "greet";
    mouth.scale.y = talking && !reducedMotion ? 0.35 + Math.abs(Math.sin(t * 11)) * 0.45 : 0.35;
    head.rotation.z = lerp(head.rotation.z, mood === "think" ? 0.14 : mood === "listen" ? -0.1 : 0, k);
    head.rotation.y = reducedMotion ? 0 : Math.sin(t * 0.7) * 0.08;
    const wave = (mood === "greet" || mood === "deliver") && !reducedMotion ? Math.sin(t * 8) * 0.35 : 0;
    arms[1].rotation.z = lerp(arms[1].rotation.z, (mood === "greet" || mood === "deliver") ? 2.5 + wave : 0.18, k);
    if (mood === "greet" && moodT > 3.2) mood = "idle";
    bulb.material.emissiveIntensity = mood === "think" || IDS.some((id) => agents[id].state === "work") ? 0.6 + (reducedMotion ? 0.3 : Math.sin(t * 6) * 0.3) : 0.4;

    head.getWorldPosition(headWorld);
    headWorld.y += 0.6;
    IDS.forEach((id, i) => {
      const a = agents[id];
      const want = a.state === "off" ? 0.001 : a.state === "done" && mood === "deliver" ? 0.75 : 1;
      const s = lerp(a.g.scale.x, want, snap ? 1 : Math.min(1, dt * 5));
      a.g.scale.setScalar(Math.max(0.001, s));
      if (a.state === "work" && !reducedMotion) a.prog = Math.min(1, a.prog + dt / a.dur);
      const p = a.prog;
      a.core.rotation.set(t * 0.6 + i, t * 0.9 + i, 0);
      const doneC = a.state === "done" ? (a.held ? lineC : okC) : a.tint;
      a.core.material.color.lerp(doneC, k);
      a.ring.material.opacity = a.state === "wait" ? 0.55 + (reducedMotion ? 0.2 : Math.sin(t * 5) * 0.3) : a.state === "done" ? 0.5 : 0;
      a.ring.material.color.copy(a.state === "done" ? doneC : a.tint);
      // per-agent work visual
      if (id === "research") a.parts.forEach((m, j) => {
        const ang = j / a.parts.length * Math.PI * 2 + t * (a.state === "work" ? 2.4 : 0.6);
        const r = 0.55 + (a.state === "work" ? 0.1 * Math.sin(t * 3 + j) : 0);
        m.position.set(Math.cos(ang) * r, Math.sin(ang * 2) * 0.15, Math.sin(ang) * r);
        m.visible = a.state !== "off";
      });
      if (id === "booking") a.parts.forEach((m, j) => {
        const hit = j === 4 && p > 0.6;
        m.material.color.copy(hit ? (a.state === "done" ? doneC : accC) : lineC);
        m.material.opacity = j / 9 < p ? 0.95 : 0.35;
      });
      if (id === "document") a.parts.forEach((m, j) => m.scale.setScalar(Math.max(0.001, Math.min(1, p * 5 - j))));
      if (id === "finance") a.parts.forEach((m, j) => { m.scale.y = Math.max(0.001, p * [0.6, 1, 0.75, 1.3][j]); m.position.y = -0.7 + 0.2 * m.scale.y; });
      // link from character to agent, with a travelling spark while working
      const on = a.state !== "off";
      a.g.getWorldPosition(tmp);
      const pos = a.link.geometry.attributes.position;
      pos.setXYZ(0, headWorld.x, headWorld.y, headWorld.z);
      pos.setXYZ(1, tmp.x, tmp.y, tmp.z);
      pos.needsUpdate = true;
      a.link.material.opacity = on ? 0.5 : 0;
      const f = a.state === "work" && !reducedMotion ? (t * 0.9 + i * 0.25) % 1 : a.state === "done" && mood === "deliver" && !reducedMotion ? 1 - Math.min(1, moodT * 0.8) : -1;
      a.spark.material.opacity = f >= 0 ? 0.95 : 0;
      if (f >= 0) a.spark.position.lerpVectors(headWorld, tmp, f);
    });
    renderer.render(scene, camera);
  }

  return {
    render(time, dt = 0.016) { clock = time; draw(time, dt); },
    resize(w, h) { camera.aspect = w / h; aspect = camera.aspect; aim(); },
    setControl(name, value) {
      if (name === "tone" && TONES[value] != null) { skin.color.setHex(TONES[value]); mood = "greet"; moodT = 0; }
    },
    action() {},
    dispose() {
      root?.removeEventListener("pa:event", onEvent);
      disposables.forEach((d) => d.dispose?.());
    }
  };
}
