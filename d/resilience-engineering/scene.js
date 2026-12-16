/* Resilience Engineering — "night-shift control room".
   Three datacenter plinths on a dark survey floor, WAN arcs carrying packets,
   heartbeat rings that tick (discrete, not floaty). Faults paint red, detection amber,
   repair traffic violet. Renders from a view model: storyView(p) in the hero loop,
   sim.view() in the experience center. Colours come from CSS tokens via ctx.color().
   ctx.framing: "hero" pushes the world right of the copy on wide screens; "stage" centres it. */
import { NODES, LINKS, SITES, storyView } from "./sim.js";

const SITE_ANGLE = { A: (210 * Math.PI) / 180, B: (90 * Math.PI) / 180, C: (330 * Math.PI) / 180 };
const R_SITE = 4.3;
const R_NODE = 1.05;

export default function mount(ctx) {
  const { THREE, renderer, canvas, reducedMotion, isMobile, color } = ctx;
  const col = (v) => new THREE.Color(color(v));
  const C = {
    acc: new THREE.Color(ctx.accent),
    ok: col("--d-accent"),
    warn: col("--am"),
    fault: col("--rz-fault"),
    repair: col("--vi"),
    dim: col("--fg-4"),
    line: col("--line"),
    bg: col("--bg"),
    bg2: col("--bg-2"),
    bg3: col("--bg-3"),
    fg: col("--fg-2")
  };

  let W = ctx.width, H = ctx.height;
  let narrow = W < 900;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.bg, 14, 34);
  const camera = new THREE.PerspectiveCamera(36, W / H, 0.1, 80);

  scene.add(new THREE.HemisphereLight(C.fg, C.bg, 0.55));
  const rim = new THREE.DirectionalLight(C.acc, 1.4);
  rim.position.set(-6, 9, -8);
  scene.add(rim);
  const key = new THREE.DirectionalLight(C.fg, 0.5);
  key.position.set(5, 7, 9);
  scene.add(key);

  const disposables = [];
  const keep = (o) => (disposables.push(o), o);

  /* --- survey floor: line grid + concentric range rings --- */
  {
    const pts = [];
    const E = 26, step = 1.3;
    for (let x = -E; x <= E + 0.01; x += step) pts.push(x, 0, -E, x, 0, E, -E, 0, x, E, 0, x);
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    const m = keep(new THREE.LineBasicMaterial({ color: C.line, transparent: true, opacity: 0.55 }));
    scene.add(new THREE.LineSegments(g, m));
    for (const r of [7.2, 9.6]) {
      const rg = keep(new THREE.RingGeometry(r, r + 0.02, 128));
      const rm = keep(new THREE.MeshBasicMaterial({ color: C.acc, transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
      const ring = new THREE.Mesh(rg, rm);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.01;
      scene.add(ring);
    }
  }

  /* --- sites --- */
  const sitePos = {};
  const siteObj = {};
  const plinthGeo = keep(new THREE.CylinderGeometry(1.95, 2.1, 0.32, 6));
  const plinthEdge = keep(new THREE.EdgesGeometry(plinthGeo));
  for (const s of SITES) {
    const a = SITE_ANGLE[s];
    const p = new THREE.Vector3(Math.cos(a) * R_SITE, 0, Math.sin(a) * R_SITE);
    sitePos[s] = p;
    const grp = new THREE.Group();
    grp.position.copy(p);
    const mat = keep(new THREE.MeshLambertMaterial({ color: C.bg3 }));
    const plinth = new THREE.Mesh(plinthGeo, mat);
    plinth.position.y = 0.16;
    const edgeMat = keep(new THREE.LineBasicMaterial({ color: C.acc, transparent: true, opacity: 0.55 }));
    const edge = new THREE.LineSegments(plinthEdge, edgeMat);
    edge.position.y = 0.16;
    grp.add(plinth, edge);
    scene.add(grp);
    siteObj[s] = { grp, mat, edgeMat, sink: 0 };
  }

  /* --- nodes (rack towers) --- */
  const rackGeo = keep(new THREE.BoxGeometry(0.62, 1.5, 0.62));
  const rackEdge = keep(new THREE.EdgesGeometry(rackGeo));
  const rackLineMat = keep(new THREE.LineBasicMaterial({ color: col("--line-bright") }));
  const capGeo = keep(new THREE.BoxGeometry(0.66, 0.07, 0.66));
  const stripGeo = keep(new THREE.BoxGeometry(0.12, 1.2, 0.02));
  const ringGeo = keep(new THREE.RingGeometry(0.48, 0.54, 40));
  const nodeObj = {};
  const pickables = [];
  NODES.forEach((n) => {
    const center = sitePos[n.site];
    const k = Number(n.id[1]) - 1;
    const a = SITE_ANGLE[n.site] + Math.PI + (k - 1) * 1.15; // fan the three racks around the plinth, facing outward
    const pos = new THREE.Vector3(center.x + Math.cos(a) * R_NODE * 0.85, 0.32, center.z + Math.sin(a) * R_NODE * 0.85);
    const g = new THREE.Group();
    g.position.copy(pos);
    const body = new THREE.Mesh(rackGeo, keep(new THREE.MeshLambertMaterial({ color: C.bg3 })));
    body.position.y = 0.75;
    body.userData = { type: "node", id: n.id };
    pickables.push(body);
    const outline = new THREE.LineSegments(rackEdge, rackLineMat);
    outline.position.y = 0.75;
    const capMat = keep(new THREE.MeshBasicMaterial({ color: C.ok }));
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 1.53;
    const stripMat = keep(new THREE.MeshBasicMaterial({ color: C.ok }));
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(0, 0.78, 0.32);
    const face = new THREE.Group();
    face.add(body, outline, cap, strip);
    face.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); // +z (the LED strips) faces away from the plinth centre
    g.add(face);
    const ringMat = keep(new THREE.MeshBasicMaterial({ color: C.ok, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    g.add(ring);
    scene.add(g);
    nodeObj[n.id] = { g, face, capMat, stripMat, ring, ringMat, phase: (k * 0.17 + SITES.indexOf(n.site) * 0.31) % 1, sink: 0, hover: 0, top: pos.clone().setY(1.95) };
  });

  /* --- bit-rot specks (one small cloud per node) --- */
  const speckGeo = keep(new THREE.BufferGeometry());
  const SPECKS = 14;
  const speckPos = new Float32Array(NODES.length * SPECKS * 3);
  speckGeo.setAttribute("position", new THREE.BufferAttribute(speckPos, 3));
  const speckMat = keep(new THREE.PointsMaterial({ color: C.fault, size: isMobile ? 0.09 : 0.07, transparent: true, opacity: 0.95, depthWrite: false }));
  const specks = new THREE.Points(speckGeo, speckMat);
  scene.add(specks);

  /* --- site hubs + WAN arcs --- */
  const hubY = 2.6;
  const linkObj = {};
  const tubeMatFor = () => keep(new THREE.MeshBasicMaterial({ color: C.acc, transparent: true, opacity: 0.8 }));
  LINKS.forEach((l) => {
    const a = sitePos[l.a].clone().setY(hubY);
    const b = sitePos[l.b].clone().setY(hubY);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.multiplyScalar(0.55).setY(hubY + 1.9);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const mat = tubeMatFor();
    const tube = new THREE.Mesh(keep(new THREE.TubeGeometry(curve, 32, 0.035, 5)), mat);
    const pick = new THREE.Mesh(keep(new THREE.TubeGeometry(curve, 16, 0.28, 5)), keep(new THREE.MeshBasicMaterial({ visible: false })));
    pick.userData = { type: "link", id: l.id };
    pickables.push(pick);
    scene.add(tube, pick);
    linkObj[l.id] = { curve, mat, hover: 0 };
  });
  const hubGeo = keep(new THREE.OctahedronGeometry(0.2));
  const hubMat = keep(new THREE.MeshBasicMaterial({ color: C.acc }));
  const spokeMat = keep(new THREE.LineBasicMaterial({ color: C.acc, transparent: true, opacity: 0.35 }));
  const hubs = {};
  for (const s of SITES) {
    const hub = new THREE.Mesh(hubGeo, hubMat);
    hub.position.copy(sitePos[s]).setY(hubY);
    scene.add(hub);
    hubs[s] = hub;
    const pts = [];
    NODES.filter((n) => n.site === s).forEach((n) => pts.push(hub.position.x, hubY, hub.position.z, nodeObj[n.id].top.x, 1.88, nodeObj[n.id].top.z));
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    scene.add(new THREE.LineSegments(g, spokeMat));
  }

  /* --- packets on WAN arcs (instanced) --- */
  const PER = 7;
  const pktGeo = keep(new THREE.SphereGeometry(0.075, 8, 6));
  const pktMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const packets = new THREE.InstancedMesh(pktGeo, pktMat, LINKS.length * PER);
  packets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(packets);

  /* --- repair shards (violet, node -> node) --- */
  const MAXF = 8;
  const shardGeo = keep(new THREE.OctahedronGeometry(0.13));
  const shardMat = keep(new THREE.MeshBasicMaterial({ color: C.repair }));
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, MAXF * 3);
  shards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(shards);
  const tmpM = new THREE.Matrix4();
  const tmpV = new THREE.Vector3();
  const tmpQ = new THREE.Quaternion();
  const ZERO = new THREE.Vector3(0, 0, 0);
  const ONE = new THREE.Vector3(1, 1, 1);
  const flowCurve = (from, to) => {
    const a = nodeObj[from].top, b = nodeObj[to].top;
    const mid = a.clone().add(b).multiplyScalar(0.5).setY(Math.max(a.y, b.y) + 1.6 + a.distanceTo(b) * 0.12);
    return new THREE.QuadraticBezierCurve3(a, mid, b);
  };
  const curveCache = new Map();

  /* --- state -> visuals --- */
  const NODE_COL = { ok: C.ok, down: C.fault, fenced: C.dim, gone: C.dim, rot: C.ok, rotfound: C.warn, repair: C.repair };
  const LINK_COL = { up: C.acc, reroute: C.warn, cut: C.fault, down: C.fault };
  let mode = "story";
  let progress = 0;
  let camP = null; // camera progress, separate from the story state when the hero loops
  let step = -1;
  const framing = ctx.framing || "hero";
  let simView = null;
  let hoverId = null;
  let pickCb = null;

  function applyView(vm, t) {
    const tick = Math.floor(t * 2); // heartbeat every 500 ms
    const inTick = t * 2 - tick;
    for (const n of NODES) {
      const o = nodeObj[n.id];
      const st = vm.nodes[n.id];
      const c = NODE_COL[st] || C.ok;
      let flick = 1;
      if (st === "down" && !reducedMotion) flick = (Math.floor(t * 9 + o.phase * 5) % 3) ? 1 : 0.25;
      o.capMat.color.copy(c).multiplyScalar(flick);
      o.stripMat.color.copy(st === "rot" ? C.ok : c).multiplyScalar(st === "fenced" || st === "gone" ? 0.55 : flick);
      // sink a destroyed site's racks into the plinth
      const sinkTarget = st === "gone" ? 1 : 0;
      o.sink += (sinkTarget - o.sink) * (reducedMotion ? 1 : 0.08);
      o.face.scale.y = 1 - o.sink * 0.9;
      o.face.position.y = 0;
      // heartbeat ring: alive nodes tick; detected-dead ones hold a static red ring
      const hovered = mode === "lab" && hoverId === n.id;
      if (st === "fenced") {
        o.ringMat.color.copy(C.fault); o.ringMat.opacity = 0.75; o.ring.scale.setScalar(1.25);
      } else if (st === "down" || st === "gone") {
        o.ringMat.opacity = 0;
      } else {
        const ph = reducedMotion ? 0.35 : (inTick + o.phase) % 1;
        o.ringMat.color.copy(st === "rotfound" ? C.warn : C.ok);
        o.ringMat.opacity = (1 - ph) * 0.55;
        o.ring.scale.setScalar(1 + ph * 1.5);
      }
      if (hovered) { o.ringMat.color.copy(C.fg); o.ringMat.opacity = 0.9; o.ring.scale.setScalar(1.35); }
    }
    // bit-rot specks
    let si = 0;
    NODES.forEach((n) => {
      const st = vm.nodes[n.id];
      const show = st === "rot" || st === "rotfound";
      const top = nodeObj[n.id].top;
      for (let k = 0; k < SPECKS; k++, si++) {
        if (!show) { speckPos[si * 3 + 1] = -50; continue; }
        const j = reducedMotion ? k * 1.7 : k * 1.7 + Math.floor(t * 6) * 0.9;
        speckPos[si * 3] = top.x + Math.sin(j * 2.3) * 0.42;
        speckPos[si * 3 + 1] = 0.45 + ((Math.sin(j * 1.1) + 1) / 2) * 1.35;
        speckPos[si * 3 + 2] = top.z + Math.cos(j * 3.1) * 0.42;
      }
    });
    speckGeo.attributes.position.needsUpdate = true;
    speckMat.color.copy(Object.values(vm.nodes).includes("rotfound") ? C.warn : C.fault);

    for (const s of SITES) {
      const gone = vm.sites[s] === "gone";
      siteObj[s].edgeMat.color.copy(gone ? C.fault : C.acc);
      siteObj[s].edgeMat.opacity = gone ? 0.35 : 0.55;
      hubs[s].visible = !gone;
    }

    // links + packets
    let pi = 0;
    LINKS.forEach((l) => {
      const st = vm.links[l.id];
      const lo = linkObj[l.id];
      const goneEnd = vm.sites[l.a] === "gone" || vm.sites[l.b] === "gone";
      const hov = mode === "lab" && hoverId === l.id;
      lo.mat.color.copy(goneEnd ? C.dim : hov ? C.fg : LINK_COL[st] || C.acc);
      lo.mat.opacity = st === "cut" && !reducedMotion ? 0.45 + 0.45 * (Math.floor(t * 6) % 2) : st === "down" ? 0.5 : 0.8;
      const live = (st === "up" || st === "reroute") && !goneEnd;
      const speed = st === "reroute" ? 0.42 : 0.22;
      for (let k = 0; k < PER; k++, pi++) {
        if (!live) { tmpM.compose(ZERO, tmpQ.identity(), ZERO); packets.setMatrixAt(pi, tmpM); continue; }
        const dir = k % 2 ? 1 : -1;
        let u = ((reducedMotion ? 0 : t * speed) + k / PER) % 1;
        if (dir < 0) u = 1 - u;
        lo.curve.getPoint(u, tmpV);
        tmpM.compose(tmpV, tmpQ.identity(), ONE);
        packets.setMatrixAt(pi, tmpM);
        packets.setColorAt(pi, st === "reroute" ? C.warn : C.acc);
      }
    });
    packets.instanceMatrix.needsUpdate = true;
    if (packets.instanceColor) packets.instanceColor.needsUpdate = true;

    // repair shards: 3 per flow, trailing
    const nowMs = performance.now();
    let fi = 0;
    for (const f of vm.flows.slice(0, MAXF)) {
      const keyId = f.from + ">" + f.to;
      let cv = curveCache.get(keyId);
      if (!cv) { cv = flowCurve(f.from, f.to); curveCache.set(keyId, cv); }
      const prog = f.prog ?? Math.min(1, (nowMs - f.t0) / f.dur);
      for (let k = 0; k < 3; k++) {
        const u = Math.max(0, Math.min(1, prog - k * 0.07));
        cv.getPoint(u, tmpV);
        const s = (prog <= 0 || prog >= 1) ? 0 : 1 - k * 0.25;
        tmpM.compose(tmpV, tmpQ.identity(), tmpV.clone().set(s, s, s));
        shards.setMatrixAt(fi * 3 + k, tmpM);
      }
      fi++;
    }
    for (let i = fi * 3; i < MAXF * 3; i++) { tmpM.compose(ZERO, tmpQ.identity(), ZERO); shards.setMatrixAt(i, tmpM); }
    shards.instanceMatrix.needsUpdate = true;
  }

  /* --- camera: oblique survey view, nudged toward Site B as the story advances --- */
  const target = new THREE.Vector3(0, 0.9, 0.4);
  function placeCamera(t) {
    const drift = reducedMotion ? 0 : Math.sin(t * 0.07) * 0.16;
    const story = mode === "story" ? (camP ?? progress) : 0;
    const az = Math.PI / 2 + 0.38 + drift - story * 0.3;
    const el = 0.62 - story * 0.08;
    const fit = 6.9 / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect); // keep the triangle inside the frame
    const dist = Math.max(23, fit) * (1 - story * 0.13 - (mode === "lab" ? 0.06 : 0));
    camera.position.set(target.x + Math.cos(az) * Math.cos(el) * dist, target.y + Math.sin(el) * dist, target.z + Math.sin(az) * Math.cos(el) * dist);
    camera.lookAt(target);
    // fog follows the camera so a far mobile framing doesn't swallow the world
    scene.fog.near = dist - 8;
    scene.fog.far = dist + 14;
  }
  function frameView(w, h) {
    camera.aspect = w / h;
    // hero on wide screens: push the world out from under the copy (to the right).
    // narrow hero and the experience stage give the world its own box, so it stays centred.
    narrow = w < 900;
    if (framing === "hero" && !narrow) camera.setViewOffset(w, h, -w * 0.2, h * 0.02, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.04, w, h);
    camera.updateProjectionMatrix();
  }
  frameView(W, H);

  /* --- picking (lab mode only; the DOM buttons are the accessible path) --- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hit = (ev) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(pickables, false)[0];
    return h ? h.object.userData : null;
  };
  let moveQueued = false;
  const onMove = (ev) => {
    if (mode !== "lab" || moveQueued) return;
    moveQueued = true;
    requestAnimationFrame(() => {
      moveQueued = false;
      const u = hit(ev);
      const id = u ? u.id : null;
      if (id !== hoverId) { hoverId = id; canvas.style.cursor = id ? "pointer" : ""; ctx.redraw?.(); }
    });
  };
  const onClick = (ev) => {
    if (mode !== "lab") return;
    const u = hit(ev);
    if (u && pickCb) pickCb(u);
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("click", onClick);

  let lastT = 0;
  return {
    render(time) {
      lastT = time;
      const vm = mode === "lab" && simView ? simView() : storyView(progress, step);
      applyView(vm, time);
      placeCamera(time);
      renderer.render(scene, camera);
    },
    resize(w, h) { W = w; H = h; frameView(w, h); },
    setProgress(p) { progress = p; },
    setCamera(p) { camP = p; },
    setStep(s) { step = s; },
    setMode(m) { mode = m; if (m !== "lab") { hoverId = null; canvas.style.cursor = ""; } },
    bindSim(fn) { simView = fn; },
    onPick(fn) { pickCb = fn; },
    get time() { return lastT; },
    dispose() {
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("click", onClick);
      disposables.forEach((d) => d.dispose?.());
      packets.dispose(); shards.dispose();
    }
  };
}
