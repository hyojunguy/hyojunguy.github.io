/* ValuationProof · 3D 세계 "Company twin"
   원천 문서(재무제표 더미 · 계약서 · 자산) 가 원장 종이 위에 놓이고,
   스크롤에 따라 조정 항목이 들려 옮겨지고(NORMALIZE), 가치 타워가 층층이 서고(VALUE),
   해시 사슬 고리가 타워를 감싼다(SEAL). 타워 높이는 데모의 현재가치로 움직인다.
   모션 언어: 장부처럼 또박또박. 부유하지 않고, 정해진 자리로 미끄러져 들어간다.
   드로 콜을 줄이려고 반복 형상은 인스턴싱하고, 윤곽선은 한 지오메트리로 굽는다. */

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function mount({ THREE, renderer, width, height, reducedMotion, accent, color }) {
  const C = {
    acc: new THREE.Color(accent),
    fg: new THREE.Color(color("--fg")),
    fg2: new THREE.Color(color("--fg-2")),
    fg3: new THREE.Color(color("--fg-3")),
    bg: new THREE.Color(color("--bg")),
    cy: new THREE.Color(color("--cy"))
  };
  const disposables = [];
  const keep = (o) => (disposables.push(o), o);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.bg, 10, 24);
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);

  // 빛: 황동빛 키 라이트 + 차가운 림
  scene.add(new THREE.HemisphereLight(C.fg3, C.bg, 0.9));
  const key = new THREE.DirectionalLight(C.acc, 2.4);
  key.position.set(-4, 7, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(C.cy, 0.7);
  rim.position.set(5, 2.5, -5);
  scene.add(rim);

  const world = new THREE.Group();
  scene.add(world);

  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const compose = (x, y, z, ry, sx, sy, sz) => m4.compose(v.set(x, y, z), q.setFromEuler(e.set(0, ry, 0)), sc.set(sx, sy, sz));

  // ── 원장 종이: 가로 괘선 + 이중 세로선 ─────────────────────────────
  {
    const pts = [];
    for (let i = 0; i <= 30; i++) { const z = -5 + i * (10 / 30); pts.push(-6.5, 0, z, 6.5, 0, z); }
    for (const x of [-2.6, -2.5, 2.5, 2.6]) pts.push(x, 0, -5, x, 0, 5);
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    world.add(new THREE.LineSegments(g, keep(new THREE.LineBasicMaterial({ color: C.fg3, transparent: true, opacity: 0.16 }))));
  }

  const box = keep(new THREE.BoxGeometry(1, 1, 1));
  const boxEdgePos = new THREE.EdgesGeometry(box).attributes.position.array.slice();

  // ── 시산표 행: 괘선 위의 얇은 막대. 일부는 조정 항목 ─────────────────
  const ROWS = 34;
  const rows = new THREE.InstancedMesh(box, keep(new THREE.MeshLambertMaterial()), ROWS);
  const rowData = [];
  for (let i = 0; i < ROWS; i++) {
    const side = i % 2 ? 1 : -1;
    const len = 0.4 + rnd() * 1.6;
    const adj = i % 5 === 2;
    rowData.push({ x0: side * (2.8 + len / 2), z0: -4.7 + Math.floor(i / 2) * 0.567, len, adj, xT: side * 1.25, zT: 2.6 + (i % 4) * 0.34 });
    rows.setColorAt(i, adj ? C.acc : C.fg3);
  }
  world.add(rows);

  // ── 원천 문서: 종이 인스턴스 + 정육면체 인스턴스, 윤곽선은 하나로 굽는다 ──
  const anchors = {
    statements: new THREE.Vector3(-3.4, 0.6, -1.6),
    contracts: new THREE.Vector3(3.3, 0.4, -1.9),
    assets: new THREE.Vector3(0.4, 0.6, -3.9)
  };
  const docs = []; // [x,y,z,ry,sx,sy,sz]
  for (let i = 0; i < 11; i++) docs.push([-3.4, 0.04 + i * 0.05, -1.6, (rnd() - 0.5) * 0.12, 1.1, 0.025, 1.45]);
  for (let i = 0; i < 6; i++) docs.push([3.3 + (i - 2.5) * 0.08, 0.04 + i * 0.05, -1.9, -0.5 + i * 0.16, 1.1, 0.025, 1.45]);
  [[0, 0, 0, 0.62], [0.7, 0, 0.2, 0.42], [-0.55, 0, 0.35, 0.34], [0.2, 0, -0.65, 0.48], [-0.35, 0.62, -0.1, 0.3], [0.95, 0, -0.5, 0.26]]
    .forEach(([x, y, z, s]) => docs.push([0.4 + x, y + s / 2, -3.9 + z, 0.3, s, s, s]));

  const paperMat = keep(new THREE.MeshLambertMaterial({ color: C.fg2, emissive: C.acc, emissiveIntensity: 0 }));
  const docMesh = new THREE.InstancedMesh(box, paperMat, docs.length);
  const edgeArr = new Float32Array(boxEdgePos.length * docs.length);
  docs.forEach((d, i) => {
    compose(...d);
    docMesh.setMatrixAt(i, m4);
    for (let k = 0; k < boxEdgePos.length; k += 3) {
      v.set(boxEdgePos[k], boxEdgePos[k + 1], boxEdgePos[k + 2]).applyMatrix4(m4);
      edgeArr.set([v.x, v.y, v.z], i * boxEdgePos.length + k);
    }
  });
  world.add(docMesh);
  const edgeGeo = keep(new THREE.BufferGeometry());
  edgeGeo.setAttribute("position", new THREE.BufferAttribute(edgeArr, 3));
  const edgeMat = keep(new THREE.LineBasicMaterial({ color: C.acc, transparent: true, opacity: 0.35 }));
  world.add(new THREE.LineSegments(edgeGeo, edgeMat));

  const brass = keep(new THREE.MeshPhongMaterial({ color: C.acc, specular: C.fg, shininess: 60, emissive: C.acc, emissiveIntensity: 0.06 }));
  const seal = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28)), brass);
  seal.position.set(3.55, 0.38, -1.55);
  world.add(seal);

  // ── 스캐너 막대 (SOURCE 단계) ────────────────────────────────────
  const scanMat = keep(new THREE.MeshBasicMaterial({ color: C.acc, transparent: true, opacity: 0, depthWrite: false }));
  const scan = new THREE.Mesh(box, scanMat);
  scan.scale.set(0.03, 1.4, 9);
  scan.position.y = 0.7;
  world.add(scan);

  // ── 가치 타워: FCF 1..5 + 잔존가치 ──────────────────────────────────
  const SEG = 6;
  const ghostMat = keep(new THREE.LineBasicMaterial({ color: C.acc, transparent: true, opacity: 0.5 }));
  const boxEdges = keep(new THREE.EdgesGeometry(box));
  const solidMats = [], segs = [];
  for (let i = 0; i < SEG; i++) {
    const isTv = i === SEG - 1;
    const mat = keep(new THREE.MeshPhongMaterial({
      color: isTv ? C.acc : C.acc.clone().lerp(C.fg2, 0.35),
      specular: C.fg, shininess: isTv ? 70 : 40, transparent: true, opacity: 0,
      emissive: C.acc, emissiveIntensity: isTv ? 0.12 : 0.05
    }));
    solidMats.push(mat);
    const holder = new THREE.Group();
    holder.add(new THREE.Mesh(box, mat), new THREE.LineSegments(boxEdges, ghostMat));
    world.add(holder);
    segs.push({ holder, w: isTv ? 1.15 : 0.95 });
  }
  const heights = { cur: [0.25, 0.25, 0.26, 0.26, 0.27, 1.9], tgt: [0.25, 0.25, 0.26, 0.26, 0.27, 1.9] };
  let refEv = 0;
  const segBase = (i) => { let y = 0.02; for (let k = 0; k < i; k++) y += heights.cur[k] + 0.05; return y; };

  // ── 근거 실: 층 → 원천 문서 (한 지오메트리) + 펄스 (점 7개) ────────────
  const threadDefs = [[0, "statements"], [1, "statements"], [2, "statements"], [3, "statements"], [4, "statements"], [5, "assets"], [-1, "contracts"]];
  const N = 20;
  const threadPos = new Float32Array(threadDefs.length * (N - 1) * 2 * 3);
  const threadGeo = keep(new THREE.BufferGeometry());
  threadGeo.setAttribute("position", new THREE.BufferAttribute(threadPos, 3));
  const threadMat = keep(new THREE.LineBasicMaterial({ color: C.acc, transparent: true, opacity: 0.2 }));
  world.add(new THREE.LineSegments(threadGeo, threadMat));
  const pulsePos = new Float32Array(threadDefs.length * 3);
  const pulseGeo = keep(new THREE.BufferGeometry());
  pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePos, 3));
  const pulseMat = keep(new THREE.PointsMaterial({ color: C.acc, size: 0.11, transparent: true, opacity: 0 }));
  world.add(new THREE.Points(pulseGeo, pulseMat));
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3());
  const pA = new THREE.Vector3(), pB = new THREE.Vector3();

  // ── 해시 사슬 고리 (SEAL) ──────────────────────────────────────────
  const ring = new THREE.Group();
  ring.rotation.x = 0.18;
  world.add(ring);
  const LINKS = 16, RR = 1.75;
  const linkMesh = new THREE.InstancedMesh(box, brass, LINKS);
  ring.add(linkMesh);
  const linkPts = [];
  for (let i = 0; i < LINKS; i++) { const a = (i / LINKS) * Math.PI * 2; linkPts.push(new THREE.Vector3(Math.cos(a) * RR, 0, Math.sin(a) * RR)); }
  const chainMat = keep(new THREE.LineBasicMaterial({ color: C.acc, transparent: true, opacity: 0 }));
  ring.add(new THREE.LineLoop(keep(new THREE.BufferGeometry().setFromPoints(linkPts)), chainMat));
  let lastD = -1;

  // ── 상태 ────────────────────────────────────────────────────────
  let progress = 0;
  let w = width, h = height;
  const target = new THREE.Vector3();

  /* 넓은 화면: 글이 왼쪽에 있으니 투영 중심을 오른쪽으로 민다.
     좁은 화면: 글 카드가 아래를 덮으니 세계를 위로 올린다. */
  function layout() {
    const wide = w > 900;
    world.position.z = wide ? 0 : -1.2;
    if (wide) camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.2, w, h);
  }
  layout();

  function apply(time, dt) {
    const p = progress;
    const a = ss(0.0, 0.24, p);          // SOURCE
    const b = ss(0.24, 0.5, p);          // NORMALIZE
    const c = ss(0.5, 0.74, p);          // VALUE
    const d = ss(0.76, 0.97, p);         // SEAL

    const k = reducedMotion ? 1 : Math.min(1, dt * 5);
    for (let i = 0; i < SEG; i++) heights.cur[i] += (heights.tgt[i] - heights.cur[i]) * k;

    // 시산표 행 → 조정 항목은 들려서 가운데 조정 열로
    for (let i = 0; i < ROWS; i++) {
      const r = rowData[i];
      const t = r.adj ? b : 0;
      compose(r.x0 + (r.xT - r.x0) * t, 0.03 + Math.sin(t * Math.PI) * 0.6, r.z0 + (r.zT - r.z0) * t, 0, r.adj ? r.len * (1 - 0.4 * t) : r.len, 0.05, 0.16);
      rows.setMatrixAt(i, m4);
    }
    rows.instanceMatrix.needsUpdate = true;

    // 문서: SOURCE 단계에서 스캐너가 지나가며 달아오른다
    scan.position.x = -5.5 + a * 11;
    scanMat.opacity = Math.sin(a * Math.PI) * 0.55;
    paperMat.emissiveIntensity = 0.04 + Math.sin(a * Math.PI) * 0.18 + d * 0.06;
    edgeMat.opacity = 0.3 + 0.4 * Math.max(Math.sin(a * Math.PI), c * 0.6);

    // 타워: VALUE 전에는 유령 윤곽, 이후 황동으로 찬다 (아래층부터 순서대로)
    for (let i = 0; i < SEG; i++) {
      const s = segs[i];
      const local = ss(i / (SEG + 1), (i + 2) / (SEG + 1), c);
      const hh = Math.max(0.02, heights.cur[i]);
      s.holder.position.y = segBase(i) + hh / 2;
      s.holder.scale.set(s.w, hh, s.w);
      solidMats[i].opacity = i === SEG - 1 ? 0.14 + 0.84 * local : 0.3 + 0.68 * local;
    }
    ghostMat.opacity = 0.7 - 0.2 * c;

    // 근거 실
    const tOp = 0.14 + 0.55 * Math.max(c, d * 0.8);
    threadMat.opacity = tOp;
    pulseMat.opacity = reducedMotion ? 0 : tOp;
    let o = 0;
    threadDefs.forEach(([seg, name], j) => {
      pA.set(0, seg >= 0 ? segBase(seg) + heights.cur[seg] * 0.5 : 0.05, 0);
      pB.copy(anchors[name]);
      curve.v0.copy(pA);
      curve.v1.copy(pA).add(pB).multiplyScalar(0.5);
      curve.v1.y += 1.1 + j * 0.08;
      curve.v2.copy(pB);
      curve.getPoint(0, v);
      for (let n = 1; n < N; n++) {
        threadPos[o++] = v.x; threadPos[o++] = v.y; threadPos[o++] = v.z;
        curve.getPoint(n / (N - 1), v);
        threadPos[o++] = v.x; threadPos[o++] = v.y; threadPos[o++] = v.z;
      }
      curve.getPoint(((time * 0.22) + j / threadDefs.length) % 1, v);
      pulsePos.set([v.x, v.y, v.z], j * 3);
    });
    threadGeo.attributes.position.needsUpdate = true;
    pulseGeo.attributes.position.needsUpdate = true;

    // 사슬
    ring.position.y = Math.min(segBase(SEG) * 0.55, 2.4);
    if (Math.abs(d - lastD) > 0.001) {
      lastD = d;
      for (let i = 0; i < LINKS; i++) {
        const on = ss(i / LINKS * 0.8, i / LINKS * 0.8 + 0.2, d) + 0.0001;
        const ang = (i / LINKS) * Math.PI * 2;
        compose(linkPts[i].x, 0, linkPts[i].z, -ang, 0.2 * on, 0.12 * on, 0.12 * on);
        linkMesh.setMatrixAt(i, m4);
      }
      linkMesh.instanceMatrix.needsUpdate = true;
    }
    linkMesh.visible = d > 0.001;
    chainMat.opacity = 0.75 * d;
    if (!reducedMotion) ring.rotation.y = time * 0.18;

    // 카메라: 천천히 공전, 가치 단계에서 타워 쪽으로 기운다
    const R = (w > 900 ? 10.2 : 12.5) - c * 0.8;
    const ang = (reducedMotion ? 0.32 : 0.32 + Math.sin(time * 0.06) * 0.14) - p * 0.55;
    target.set(0, 1.0 + c * 0.9, world.position.z);
    camera.position.set(target.x + Math.sin(ang) * R, 4.6 - c * 1.2 + d * 0.6, target.z + Math.cos(ang) * R);
    camera.lookAt(target);
  }

  return {
    render(time, dt) {
      apply(time, dt || 0.016);
      renderer.render(scene, camera);
    },
    resize(nw, nh) {
      w = nw; h = nh;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      layout();
    },
    setProgress(p) { progress = p; },
    /* 데모가 부른다: { pv:[5], pvTv, ev } → 층 높이. 첫 값이 기준(전체 3.0)이고 이후는 비례 */
    setValuation(val) {
      if (!val || !Number.isFinite(val.ev) || val.ev <= 0) return;
      if (!refEv) refEv = val.ev;
      const scale = 3.0 / refEv;
      heights.tgt = [...val.pv, val.pvTv].map((x) => Math.min(4.2, Math.max(0.04, x * scale)));
    },
    dispose() {
      rows.dispose(); docMesh.dispose(); linkMesh.dispose();
      disposables.forEach((x) => x.dispose?.());
    }
  };
}
