/* 봉인된 유리 작업대.
   문서(종이 판)가 밖에서 들어와 유리 상자 안의 세 정거장(해석 → 가리기 → 온디바이스 모델)을
   지나 안쪽 더미에 쌓인다. 모델 코어에서 나가려는 탐침은 유리벽에 닿아 물결만 남기고 사라진다.
   멀리 있는 서버 기둥으로 가는 선은 끊겨 있다. 아무것도 경계를 나가지 않는다.
   스크롤 진행률(p)이 있으면 어느 정거장이 밝은지와 카메라 궤도를 정하고, 없으면 시간에 따라 돈다. */

const BOX = { w: 3.4, h: 2.0, d: 2.4 };
const STATIONS = [-1.05, 0, 1.05];
const DOCS = 7;
const PROBES = 6;
const CYCLE = 9; // 문서 하나가 처음부터 끝까지 가는 초

export default function mount({ THREE, renderer, width, height, reducedMotion, isMobile, color }) {
  const C = {
    accent: new THREE.Color(color("--d-accent")),
    paper: new THREE.Color(color("--lfp-paper")),
    ink: new THREE.Color(color("--bg")),
    line: new THREE.Color(color("--line-bright")),
    dim: new THREE.Color(color("--fg-4")),
    warn: new THREE.Color(color("--am"))
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  const rig = new THREE.Group();
  scene.add(rig);

  const disposables = [];
  const keep = (o) => { disposables.push(o); return o; };

  /* --- 바닥 격자와 둘레 --- */
  const floorY = -BOX.h / 2;
  const grid = new THREE.GridHelper(12, 24, C.line, C.line);
  grid.position.y = floorY - 0.01;
  grid.material.transparent = true;
  grid.material.opacity = 0.18;
  keep(grid.geometry); keep(grid.material);
  rig.add(grid);

  const ringGeo = keep(new THREE.RingGeometry(2.55, 2.58, 128));
  const ringMat = keep(new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  const perimeter = new THREE.Mesh(ringGeo, ringMat);
  perimeter.rotation.x = -Math.PI / 2;
  perimeter.position.y = floorY;
  rig.add(perimeter);

  // 둘레 기둥: 경계가 보이는 벽 (선 하나의 지오메트리로 묶어 드로콜 1회)
  const postPts = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const x = Math.cos(a) * 2.565, z = Math.sin(a) * 2.565;
    postPts.push(new THREE.Vector3(x, floorY, z), new THREE.Vector3(x, floorY + BOX.h * 1.15, z));
  }
  const postGeo = keep(new THREE.BufferGeometry().setFromPoints(postPts));
  const postMat = keep(new THREE.LineBasicMaterial({ color: C.accent, transparent: true, opacity: 0.16 }));
  rig.add(new THREE.LineSegments(postGeo, postMat));

  /* --- 유리 상자 --- */
  const boxGeo = keep(new THREE.BoxGeometry(BOX.w, BOX.h, BOX.d));
  const glassMat = keep(new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, opacity: 0.045, depthWrite: false, side: THREE.DoubleSide }));
  const glass = new THREE.Mesh(boxGeo, glassMat);
  rig.add(glass);
  const edgeGeo = keep(new THREE.EdgesGeometry(boxGeo));
  const edgeMat = keep(new THREE.LineBasicMaterial({ color: C.accent, transparent: true, opacity: 0.85 }));
  rig.add(new THREE.LineSegments(edgeGeo, edgeMat));

  /* --- 정거장 고리 --- */
  const stGeo = keep(new THREE.TorusGeometry(0.46, 0.012, 6, 48));
  const stations = STATIONS.map((x) => {
    const m = keep(new THREE.MeshBasicMaterial({ color: C.line, transparent: true, opacity: 0.6 }));
    const ring = new THREE.Mesh(stGeo, m);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(x, 0, 0);
    rig.add(ring);
    return ring;
  });

  // 모델 코어: 세 번째 정거장 아래 작은 다면체
  const coreGeo = keep(new THREE.IcosahedronGeometry(0.2, 1));
  const coreMat = keep(new THREE.MeshBasicMaterial({ color: C.accent, wireframe: true, transparent: true, opacity: 0.9 }));
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.set(STATIONS[2], -0.62, 0);
  rig.add(core);

  /* --- 문서 --- */
  const docGeo = keep(new THREE.PlaneGeometry(0.42, 0.56));
  const lineGeo = keep(new THREE.PlaneGeometry(0.3, 0.025));
  const barGeo = keep(new THREE.PlaneGeometry(0.3, 0.06));
  const docMat = keep(new THREE.MeshBasicMaterial({ color: C.paper, side: THREE.DoubleSide, transparent: true }));
  const lineMat = keep(new THREE.MeshBasicMaterial({ color: C.dim, side: THREE.DoubleSide, transparent: true }));
  const barMat = keep(new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.DoubleSide, transparent: true }));

  const docs = Array.from({ length: DOCS }, (_, i) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(docGeo, docMat));
    for (let k = 0; k < 5; k++) {
      const l = new THREE.Mesh(lineGeo, lineMat);
      l.position.set(0, 0.18 - k * 0.085, 0.002);
      g.add(l);
    }
    const bars = [0, 2].map((k) => {
      const b = new THREE.Mesh(barGeo, barMat);
      b.position.set(0, 0.18 - k * 0.085 - 0.001, 0.004);
      b.scale.x = 0.001;
      g.add(b);
      return b;
    });
    g.rotation.y = Math.PI / 2;
    rig.add(g);
    return { g, bars, phase: i / DOCS };
  });

  /* --- 탐침과 물결: 나가려다 벽에서 멈춘다 --- */
  const probeGeo = keep(new THREE.SphereGeometry(0.035, 10, 10));
  const probeMat = keep(new THREE.MeshBasicMaterial({ color: C.warn, transparent: true }));
  const rippleGeo = keep(new THREE.RingGeometry(0.05, 0.075, 40));
  const probes = Array.from({ length: PROBES }, (_, i) => {
    const p = new THREE.Mesh(probeGeo, probeMat);
    const rm = keep(new THREE.MeshBasicMaterial({ color: C.warn, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    const ripple = new THREE.Mesh(rippleGeo, rm);
    const a = (i / PROBES) * Math.PI * 2 + 0.4;
    const dir = new THREE.Vector3(Math.cos(a) * 0.55, 0.35 + (i % 3) * 0.2, Math.sin(a));
    dir.normalize();
    // 상자 벽까지의 거리 (축 정렬 상자와의 교차)
    const origin = core.position.clone();
    const tx = (Math.sign(dir.x) * BOX.w / 2 - origin.x) / (dir.x || 1e-6);
    const ty = (Math.sign(dir.y) * BOX.h / 2 - origin.y) / (dir.y || 1e-6);
    const tz = (Math.sign(dir.z) * BOX.d / 2 - origin.z) / (dir.z || 1e-6);
    const tHit = Math.min(...[tx, ty, tz].filter((t) => t > 0));
    const hit = origin.clone().addScaledVector(dir, tHit);
    const n = tHit === tx ? new THREE.Vector3(Math.sign(dir.x), 0, 0) : tHit === ty ? new THREE.Vector3(0, Math.sign(dir.y), 0) : new THREE.Vector3(0, 0, Math.sign(dir.z));
    ripple.position.copy(hit);
    ripple.lookAt(hit.clone().add(n));
    rig.add(p, ripple);
    return { p, ripple, rm, origin, dir, tHit, phase: i / PROBES };
  });

  /* --- 바깥 서버 기둥과 끊긴 선 --- */
  const towerGeo = keep(new THREE.BoxGeometry(0.34, 1.3, 0.34));
  const towerEdge = keep(new THREE.EdgesGeometry(towerGeo));
  const towerMat = keep(new THREE.LineBasicMaterial({ color: C.dim, transparent: true, opacity: 0.55 }));
  const cutMat = keep(new THREE.LineDashedMaterial({ color: C.dim, dashSize: 0.08, gapSize: 0.1, transparent: true, opacity: 0.6 }));
  [[4.6, -1.2], [4.9, 0.6], [4.2, 2.0]].forEach(([x, z]) => {
    const t = new THREE.LineSegments(towerEdge, towerMat);
    t.position.set(x, floorY + 0.65, z);
    rig.add(t);
    // 경계 바깥에서 시작해 서버 앞에서 끊기는 선: 연결이 없다는 표시
    const a = new THREE.Vector3(2.75 * (x / Math.hypot(x, z)), 0.1, 2.75 * (z / Math.hypot(x, z)));
    const b = new THREE.Vector3(x - 0.55, 0.1, z * 0.9);
    const lg = keep(new THREE.BufferGeometry().setFromPoints([a, b]));
    const line = new THREE.Line(lg, cutMat);
    line.computeLineDistances();
    rig.add(line);
  });

  /* --- 프레이밍 --- */
  let progress = 0;
  let aspect = width / height;
  const frame = (w, h) => {
    aspect = w / h;
    camera.aspect = aspect;
    // 장면은 원점에 두고 화면 안 위치만 옮긴다(view offset).
    // 넓으면 오른쪽으로 밀어 글자에 왼쪽을 내주고, 좁으면 제목 위 빈 자리로 올린다.
    const wide = w > 900;
    if (wide) camera.setViewOffset(w, h, -w * 0.2, -h * 0.04, w, h);
    // 좁은 화면: 시선을 아래로 내려 상자를 제목 위 빈 자리에 둔다
    else camera.clearViewOffset();
    camera.userData.lookY = wide ? -0.15 : -4.6;
    camera.userData.dist = wide ? 10.4 : aspect < 0.7 ? 18 : 13;
    camera.updateProjectionMatrix();
  };
  frame(width, height);

  // 스크롤 진행률이 들어오면 그걸 따르고, 없으면(회사형 히어로) 시간에 따라 정거장을 천천히 돈다
  const STEP_SEC = 2.6;
  const station = (t) => (progress > 0 ? Math.min(3, Math.floor(progress * 4)) : Math.floor(t / STEP_SEC) % 4); // 0 놓기 1 해석 2 가리기 3 저장

  const tmp = new THREE.Vector3();
  const place = (t) => {
    const s = station(t);
    // 카메라: 아주 느린 궤도 + 스크롤 진행률
    const ang = -0.55 + (reducedMotion ? 0 : Math.sin(t * 0.07) * 0.12) + progress * 0.5;
    const dist = camera.userData.dist;
    camera.position.set(Math.sin(ang) * dist, 3.3, Math.cos(ang) * dist);
    camera.lookAt(tmp.set(0, camera.userData.lookY, 0));

    stations.forEach((r, i) => {
      const on = i === s - 1 || (s === 0 && i === 0 && progress > 0.02);
      r.material.color.copy(on ? C.accent : C.line);
      r.material.opacity = on ? 1 : 0.5;
      r.rotation.x = reducedMotion ? 0 : t * (0.3 + i * 0.1);
    });
    core.rotation.y = t * 0.5;
    core.scale.setScalar(1 + (s === 2 ? 0.25 : 0) + (reducedMotion ? 0 : Math.sin(t * 2.2) * 0.06));
    ringMat.opacity = s === 3 ? 0.95 : 0.55;

    // 문서: 밖(-4.4)에서 들어와 정거장을 지나 안쪽 더미(1.45)에 멈춘다
    const START = -4.4, END = 1.5;
    docs.forEach((d) => {
      const u = ((t / CYCLE + d.phase) % 1 + 1) % 1;
      const x = START + (END - START) * Math.min(1, u / 0.82);
      const settled = u >= 0.82;
      d.g.position.set(x, settled ? -0.5 + d.phase * 0.12 : Math.sin(u * Math.PI * 3) * 0.05, settled ? -0.3 + d.phase * 0.08 : 0);
      d.g.rotation.x = settled ? -Math.PI / 2 + 0.05 : 0;
      d.g.rotation.y = settled ? 0 : Math.PI / 2;
      // 가리기 정거장을 지나면 검은 띠가 덮인다
      const cover = Math.min(1, Math.max(0.001, (x - STATIONS[1] + 0.25) / 0.5));
      d.bars.forEach((b) => { b.scale.x = cover; });
      const fade = Math.min(1, (x - START) / 0.6);
      d.g.children[0].material.opacity = fade;
    });

    // 탐침: 코어에서 벽까지 가고 물결을 남기고 사라진다
    probes.forEach((pr) => {
      const u = ((t * 0.32 + pr.phase) % 1 + 1) % 1;
      const reach = Math.min(1, u / 0.6);
      pr.p.position.copy(pr.origin).addScaledVector(pr.dir, pr.tHit * reach);
      pr.p.visible = u < 0.6;
      const after = u < 0.6 ? 0 : (u - 0.6) / 0.4;
      pr.ripple.scale.setScalar(1 + after * 5);
      pr.rm.opacity = u < 0.6 ? 0 : 0.85 * (1 - after);
    });
  };

  // 모션 줄이기: 대표 장면 한 장 (문서가 정거장 곳곳에 퍼진 순간)
  const STILL_T = 3.2;

  return {
    render(time) {
      place(reducedMotion ? STILL_T : time);
      renderer.render(scene, camera);
    },
    resize(w, h) { frame(w, h); },
    setProgress(p) { progress = p; },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    }
  };
}
