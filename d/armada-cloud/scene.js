/* Armada Cloud hero: the fleet chart.
   Five cluster "ships" float on a chart grid, joined by lanes. Amber pulses are workloads,
   the ring above is the control plane. Decorative only (aria-hidden): the status of each
   capability is written in the page text, not implied here.
   Render budget: unlit materials (no lights), one instanced mesh per kind, DPR capped,
   draws capped at 30 per second, and nothing recomputed that has not changed. */

const SHIPS = [
  { pos: [-4.6, 0, 0.9],  yaw: 0.35,  other: 3, mine: 5 },
  { pos: [-1.7, 0, -2.7], yaw: -0.2,  other: 4, mine: 4 },
  { pos: [2.4, 0, -2.3],  yaw: 0.25,  other: 2, mine: 6 },
  { pos: [4.9, 0, 0.8],   yaw: -0.4,  other: 5, mine: 4 },
  { pos: [0.5, 0, 2.9],   yaw: 0.1,   other: 3, mine: 3 }
];
const LANES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 4], [2, 4]];
const RACKS = 12;      // racks per ship (2 rows x 6)
const PER_LANE = 2;    // pulses per lane
const MIN_DT = 1 / 30; // draw cap

export default function mount({ THREE, renderer, width, height, reducedMotion, accent, color }) {
  const C = {
    accent: new THREE.Color(accent),
    cargo: new THREE.Color(color("--ac-cargo") || color("--am")),
    line: new THREE.Color(color("--line")),
    lineB: new THREE.Color(color("--line-bright")),
    hull: new THREE.Color(color("--bg-3")),
    dim: new THREE.Color(color("--fg-4"))
  };
  const own = [];
  const keep = (o) => { own.push(o); return o; };

  renderer.setClearColor(0x000000, 0);
  let w = width, h = height;
  // pixel cost dominates on a full-bleed canvas: DPR 1 on wide screens, 1.25 elsewhere
  const capDpr = () => {
    const want = Math.min(window.devicePixelRatio || 1, w >= 1100 ? 1 : 1.25);
    if (renderer.getPixelRatio() !== want) { renderer.setPixelRatio(want); renderer.setSize(w, h, false); }
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 80);
  const fleet = new THREE.Group();
  scene.add(fleet);

  /* chart: grid + bearing rings, one geometry each */
  {
    const pts = [];
    const R = 14;
    for (let i = -R; i <= R; i += 1) pts.push(-R, 0, i, R, 0, i, i, 0, -R, i, 0, R);
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    const grid = new THREE.LineSegments(g, keep(new THREE.LineBasicMaterial({ color: C.line, transparent: true, opacity: 0.5 })));
    grid.position.y = -0.25;
    fleet.add(grid);
    const ring = [];
    [3, 6.2, 9.5].forEach((r) => {
      for (let k = 0; k < 64; k++) {
        const a0 = (k / 64) * Math.PI * 2, a1 = ((k + 1) / 64) * Math.PI * 2;
        ring.push(Math.cos(a0) * r, -0.24, Math.sin(a0) * r, Math.cos(a1) * r, -0.24, Math.sin(a1) * r);
      }
    });
    const rg = keep(new THREE.BufferGeometry());
    rg.setAttribute("position", new THREE.Float32BufferAttribute(ring, 3));
    fleet.add(new THREE.LineSegments(rg, keep(new THREE.LineBasicMaterial({ color: C.lineB, transparent: true, opacity: 0.45 }))));
  }

  /* ships: shared geometry and materials, racks as one instanced mesh per ship */
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.1, -0.34); hullShape.lineTo(0.75, -0.34); hullShape.lineTo(1.3, 0);
  hullShape.lineTo(0.75, 0.34); hullShape.lineTo(-1.1, 0.34); hullShape.lineTo(-1.1, -0.34);
  const hullGeo = keep(new THREE.ExtrudeGeometry(hullShape, { depth: 0.24, bevelEnabled: false }));
  hullGeo.rotateX(-Math.PI / 2);
  const edgeGeo = keep(new THREE.EdgesGeometry(hullGeo));
  const rackGeo = keep(new THREE.BoxGeometry(0.2, 0.18, 0.2));
  const hullMat = keep(new THREE.MeshBasicMaterial({ color: C.hull }));
  const edgeMat = keep(new THREE.LineBasicMaterial({ color: C.accent, transparent: true, opacity: 0.85 }));
  const rackMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));

  const ships = SHIPS.map((s, i) => {
    const g = new THREE.Group();
    g.position.set(...s.pos);
    g.rotation.y = s.yaw;
    g.add(new THREE.Mesh(hullGeo, hullMat));
    g.add(new THREE.LineSegments(edgeGeo, edgeMat));
    const racks = keep(new THREE.InstancedMesh(rackGeo, rackMat, RACKS));
    const m = new THREE.Matrix4();
    for (let k = 0; k < RACKS; k++) {
      const col = k % 6, row = Math.floor(k / 6);
      m.makeTranslation(-0.85 + col * 0.27, 0.33, row ? 0.13 : -0.13);
      racks.setMatrixAt(k, m);
      racks.setColorAt(k, k < s.other ? C.dim : k < s.other + s.mine ? C.accent : C.lineB);
    }
    g.add(racks);
    fleet.add(g);
    return { g, phase: i * 1.7 };
  });

  /* control-plane ring and beams (one LineSegments for all beams) */
  const ctrlMat = keep(new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, opacity: 0.75 }));
  const ctrl = new THREE.Group();
  ctrl.position.set(0, 4.4, 0);
  const ring1 = new THREE.Mesh(keep(new THREE.TorusGeometry(1.7, 0.03, 4, 48)), ctrlMat);
  const ring2 = new THREE.Mesh(keep(new THREE.TorusGeometry(1.15, 0.018, 4, 36)), ctrlMat);
  ring1.rotation.x = ring2.rotation.x = Math.PI / 2;
  ctrl.add(ring1, ring2);
  fleet.add(ctrl);
  {
    const bp = [];
    SHIPS.forEach((s) => bp.push(s.pos[0] * 0.22, 4.4, s.pos[2] * 0.22, s.pos[0], 0.4, s.pos[2]));
    const bg = keep(new THREE.BufferGeometry());
    bg.setAttribute("position", new THREE.Float32BufferAttribute(bp, 3));
    fleet.add(new THREE.LineSegments(bg, keep(new THREE.LineBasicMaterial({ color: C.accent, transparent: true, opacity: 0.3 }))));
  }

  /* lanes (one LineSegments) + cargo pulses (one instanced mesh) */
  const laneMat = keep(new THREE.LineBasicMaterial({ color: C.accent, transparent: true, opacity: 0.45 }));
  const lp = [];
  const curves = LANES.map(([a, b]) => {
    const A = new THREE.Vector3(...SHIPS[a].pos).setY(0.15);
    const B = new THREE.Vector3(...SHIPS[b].pos).setY(0.15);
    const mid = A.clone().add(B).multiplyScalar(0.5);
    mid.y = 0.9 + A.distanceTo(B) * 0.09;
    const curve = new THREE.QuadraticBezierCurve3(A, mid, B);
    const p = curve.getPoints(16);
    for (let k = 0; k < p.length - 1; k++) lp.push(p[k].x, p[k].y, p[k].z, p[k + 1].x, p[k + 1].y, p[k + 1].z);
    return curve;
  });
  const lg = keep(new THREE.BufferGeometry());
  lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
  fleet.add(new THREE.LineSegments(lg, laneMat));
  const pkts = keep(new THREE.InstancedMesh(keep(new THREE.OctahedronGeometry(0.08)), keep(new THREE.MeshBasicMaterial({ color: C.cargo })), curves.length * PER_LANE));
  fleet.add(pkts);

  /* layout: wide screens put the fleet right of the title, narrow screens lift it above the copy */
  function layout() {
    const aspect = w / h;
    camera.aspect = aspect;
    if (aspect > 1.25) {
      camera.fov = 38;
      fleet.position.set(4.6, 0, 0);
      camera.position.set(2.2, 6.2, 11.5);
      camera.lookAt(3.2, -0.4, 0);
    } else if (aspect > 0.95) {
      camera.fov = 40;
      fleet.position.set(1.6, 0, 0);
      camera.position.set(0.8, 7.2, 12.5);
      camera.lookAt(0.8, -1.2, 0);
    } else {
      camera.fov = 52;
      fleet.position.set(0, 0, 0);
      camera.position.set(0, 12, 12.5);
      camera.lookAt(0, -7.4, 0); // fleet sits in the upper part, the copy sits below it
    }
    camera.updateProjectionMatrix();
    capDpr();
  }
  layout();

  const mtx = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3(1, 1, 1);
  const v = new THREE.Vector3();
  const eul = new THREE.Euler();
  let lastDraw = -1;

  function render(time) {
    if (!reducedMotion && lastDraw >= 0 && time - lastDraw < MIN_DT) return;
    lastDraw = time;
    const tt = reducedMotion ? 0 : time;

    ctrl.rotation.y = tt * 0.12;
    ctrl.position.y = 4.4 + Math.sin(tt * 0.6) * 0.08;
    ships.forEach((s) => {
      s.g.position.y = Math.sin(tt * 0.8 + s.phase) * 0.06;
      s.g.rotation.z = Math.sin(tt * 0.6 + s.phase) * 0.025;
    });

    let n = 0;
    curves.forEach((curve, li) => {
      for (let j = 0; j < PER_LANE; j++) {
        let u = (tt * 0.12 + j / PER_LANE + li * 0.137) % 1;
        if (li % 2) u = 1 - u;
        curve.getPoint(u, v);
        q.setFromEuler(eul.set(0, tt * 2 + j, 0));
        mtx.compose(v, q, sc);
        pkts.setMatrixAt(n++, mtx);
      }
    });
    pkts.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
  }

  return {
    render,
    resize(nw, nh) { w = nw; h = nh; layout(); lastDraw = -1; },
    dispose() { own.forEach((o) => o.dispose?.()); }
  };
}
