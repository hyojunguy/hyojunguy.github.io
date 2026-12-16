/* Video Vision 3D 히어로: 야간 도시 디지털 트윈.
   카메라 절두체가 거리를 훑고, 시야 안의 객체가 검출 박스로 켜지고, 궤적이 남고,
   VLM 이 확인한 이벤트가 경보 기둥으로 솟아 옆의 이벤트 원장 기둥에 한 번씩 쌓인다.
   색은 전부 CSS 토큰. 성능: 픽셀 비율 상한 1.25(모바일 1), 그리기 호출 약 20회
   (바닥면·방향광 제거, 기둥선은 건물 모서리와 합침, 경보 4개, 객체 48/32, 궤적 10). */

const GRID = 7;          // 블록 7×7
const PITCH = 6;         // 블록+도로 간격
const HALF = (GRID * PITCH) / 2; // 21
const CAM_H = 4.2;
const CAM_RANGE = 11.5;
const CAM_FOV = 0.9;     // 수평 시야(rad)
const TRAIL = 10;
const LEDGER_MAX = 36;
const BEACONS = 4;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const lerp = (a, b, t) => a + (b - a) * t;
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/* 스텝별 목표: det 검출 · gate 게이트 대비 · track 궤적 · alert 경보 · ledger 원장 · 카메라 자세 */
const STATES = {
  "-1": { det: 1, gate: 0, track: 1, alert: 1, ledger: 1, az: 0.75, el: 0.72, dist: 52, tx: 2, tz: 0 },
  0: { det: 0, gate: 0, track: 0, alert: 0, ledger: 0, az: 0.35, el: 0.42, dist: 34, tx: -2, tz: -2 },
  1: { det: 1, gate: 1, track: 0, alert: 0, ledger: 0, az: 0.95, el: 0.62, dist: 40, tx: 0, tz: 0 },
  2: { det: 1, gate: 1, track: 1, alert: 0, ledger: 0, az: 1.45, el: 0.5, dist: 30, tx: 3, tz: 3 },
  3: { det: 1, gate: 0.7, track: 1, alert: 1, ledger: 0.25, az: 2.0, el: 0.66, dist: 44, tx: 4, tz: 0 },
  4: { det: 1, gate: 0.4, track: 0.6, alert: 1, ledger: 1, az: 0.6, el: 0.5, dist: 46, tx: 18, tz: -3 }
};
const MIX_KEYS = ["det", "gate", "track", "alert", "ledger", "az", "el", "dist", "tx", "tz"];

export default function mount(ctx) {
  const { THREE, renderer, width, height, reducedMotion, isMobile, accent, color } = ctx;
  const C = {
    accent: new THREE.Color(accent),
    alert: new THREE.Color(color("--am")),
    bg: new THREE.Color(color("--bg")),
    ground: new THREE.Color(color("--bg-2")),
    block: new THREE.Color(color("--bg-3")),
    edge: new THREE.Color(color("--line-bright")),
    grid: new THREE.Color(color("--line")),
    idle: new THREE.Color(color("--fg-4")),
    sky: new THREE.Color(color("--fg-2"))
  };
  const r = rng(20261215);
  const disposables = [];
  const keep = (o) => (disposables.push(o), o);

  renderer.setClearColor(C.bg, 0);
  renderer.setPixelRatio(Math.min(renderer.getPixelRatio(), isMobile ? 1 : 1.25)); // 성능: 고밀도 화면에서도 낮게
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.bg, 48, 110);
  const camera = new THREE.PerspectiveCamera(isMobile ? 46 : 38, width / height, 0.1, 240);

  scene.add(new THREE.HemisphereLight(C.sky, C.ground, 1.6));

  /* --- 도로 격자 (바닥면은 그리지 않는다: 무대 배경이 바닥) --- */
  const streets = [];
  for (let i = 0; i <= GRID; i++) streets.push(-HALF + i * PITCH);
  {
    const pts = [];
    streets.forEach((s) => {
      pts.push(s, 0.01, -HALF - 6, s, 0.01, HALF + 6);
      pts.push(-HALF - 6, 0.01, s, HALF + 6, 0.01, s);
    });
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    scene.add(new THREE.LineSegments(g, keep(new THREE.LineBasicMaterial({ color: C.grid, transparent: true, opacity: 0.9 }))));
  }

  /* --- 건물: 블록마다 2×2 필지, 일부는 광장 --- */
  const lots = [];
  for (let bx = 0; bx < GRID; bx++) {
    for (let bz = 0; bz < GRID; bz++) {
      const cx = -HALF + bx * PITCH + PITCH / 2;
      const cz = -HALF + bz * PITCH + PITCH / 2;
      for (let k = 0; k < 4; k++) {
        if (r() < 0.18) continue;
        const ox = (k % 2 ? 1 : -1) * 1.05;
        const oz = (k < 2 ? 1 : -1) * 1.05;
        const center = Math.hypot(cx, cz) / HALF;
        const h = 0.6 + Math.pow(r(), 2.2) * (7.5 - center * 4.5);
        lots.push({ x: cx + ox, z: cz + oz, w: 1.6 + r() * 0.3, d: 1.6 + r() * 0.3, h });
      }
    }
  }
  const camSpots = [[-15, -9], [3, -15], [15, 3], [-9, 9], [9, 15], [-3, -3]];
  const boxGeo = keep(new THREE.BoxGeometry(1, 1, 1));
  boxGeo.translate(0, 0.5, 0);
  const blockMat = keep(new THREE.MeshLambertMaterial({ color: C.block }));
  const blocks = new THREE.InstancedMesh(boxGeo, blockMat, lots.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const s3 = new THREE.Vector3();
  lots.forEach((l, i) => {
    m4.compose(v.set(l.x, 0, l.z), q.identity(), s3.set(l.w, l.h, l.d));
    blocks.setMatrixAt(i, m4);
  });
  scene.add(blocks);
  {
    const pts = [];
    lots.forEach(({ x, z, w, d, h }) => {
      const a = [x - w / 2, z - d / 2], b = [x + w / 2, z - d / 2], c = [x + w / 2, z + d / 2], e = [x - w / 2, z + d / 2];
      [[a, b], [b, c], [c, e], [e, a]].forEach(([p, n]) => pts.push(p[0], h, p[1], n[0], h, n[1]));
      [a, b, c, e].forEach((p) => pts.push(p[0], 0, p[1], p[0], h, p[1]));
    });
    camSpots.forEach(([x, z]) => pts.push(x + 0.6, 0, z + 0.6, x + 0.6, CAM_H, z + 0.6)); // 카메라 기둥도 같은 호출로
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    scene.add(new THREE.LineSegments(g, keep(new THREE.LineBasicMaterial({ color: C.edge, transparent: true, opacity: 0.55 }))));
  }

  /* --- 카메라: 교차로 기둥 + 절두체 --- */
  const frustumGeo = (() => {
    const a = Math.tan(CAM_FOV / 2) * CAM_RANGE, b = a * 0.55, z = -CAM_RANGE;
    const p = [0, 0, 0, -a, -b, z, a, -b, z, 0, 0, 0, a, -b, z, a, b, z, 0, 0, 0, a, b, z, -a, b, z, 0, 0, 0, -a, b, z, -a, -b, z];
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    return g;
  })();
  const frustumEdge = (() => {
    const a = Math.tan(CAM_FOV / 2) * CAM_RANGE, b = a * 0.55, z = -CAM_RANGE;
    const c = [[-a, -b], [a, -b], [a, b], [-a, b]];
    const p = [];
    c.forEach(([x, y], i) => {
      p.push(0, 0, 0, x, y, z);
      const [nx, ny] = c[(i + 1) % 4];
      p.push(x, y, z, nx, ny, z);
    });
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    return g;
  })();
  /* 성능: 카메라 6대의 절두체 면·모서리·머리를 각각 한 번의 그리기로 합친다.
     정점은 매 프레임 CPU 에서 변환하고(6×28 점), 밝기는 가산 혼합 정점색으로 낸다(검정 = 투명). */
  const fSrc = frustumGeo.attributes.position.array;
  const eSrc = frustumEdge.attributes.position.array;
  const FV = fSrc.length / 3, EV = eSrc.length / 3, NC = camSpots.length;
  const fPos = new Float32Array(NC * FV * 3), fCol = new Float32Array(fPos.length);
  const ePos = new Float32Array(NC * EV * 3), eCol = new Float32Array(ePos.length);
  const mkDyn = (pos, col) => {
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
    return g;
  };
  const fGeo = mkDyn(fPos, fCol), eGeo = mkDyn(ePos, eCol);
  const fMesh = new THREE.Mesh(fGeo, keep(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })));
  const eMesh = new THREE.LineSegments(eGeo, keep(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  fMesh.frustumCulled = false; eMesh.frustumCulled = false;
  scene.add(fMesh, eMesh);
  const headGeo = keep(new THREE.BoxGeometry(0.5, 0.35, 0.7));
  const heads = new THREE.InstancedMesh(headGeo, keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1) })), NC);
  heads.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(heads);
  const camEuler = new THREE.Euler(-0.36, 0, 0, "YXZ");
  const camM = new THREE.Matrix4();
  const cams = camSpots.map(([x, z]) => {
    const base = Math.atan2(-(0 - x), -(0 - z)) + (r() - 0.5) * 1.4; // 대체로 도심 쪽을 본다
    return { pos: new THREE.Vector3(x + 0.6, CAM_H, z + 0.6), base, phase: r() * 6.28, speed: 0.22 + r() * 0.18, yaw: base, active: 0, activeS: 0 };
  });
  const xform = (src, dst, n, off) => {
    const e = camM.elements;
    for (let i = 0; i < n; i++) {
      const sx = src[i * 3], sy = src[i * 3 + 1], sz = src[i * 3 + 2], o = off + i * 3;
      dst[o] = e[0] * sx + e[4] * sy + e[8] * sz + e[12];
      dst[o + 1] = e[1] * sx + e[5] * sy + e[9] * sz + e[13];
      dst[o + 2] = e[2] * sx + e[6] * sy + e[10] * sz + e[14];
    }
  };
  const tint = (dst, n, off, k) => {
    for (let i = 0; i < n; i++) { const o = off + i * 3; dst[o] = C.accent.r * k; dst[o + 1] = C.accent.g * k; dst[o + 2] = C.accent.b * k; }
  };

  /* --- 이동 객체: 도로 차선을 따라 움직인다 --- */
  const N = isMobile ? 32 : 48;
  const agents = [];
  for (let i = 0; i < N; i++) {
    const vehicle = r() < 0.35;
    const axis = r() < 0.5 ? "x" : "z";
    const lane = streets[1 + Math.floor(r() * (streets.length - 2))] + (r() < 0.5 ? -0.55 : 0.55);
    const dir = r() < 0.5 ? -1 : 1;
    agents.push({
      vehicle, axis, lane, dir,
      t: -HALF + r() * HALF * 2,
      speed: (vehicle ? 2.4 + r() * 1.8 : 0.55 + r() * 0.5) * dir,
      det: 0, seen: false, trail: [], acc: 0, cool: 1 + r() * 4
    });
  }
  const agentGeo = keep(new THREE.BoxGeometry(1, 1, 1));
  agentGeo.translate(0, 0.5, 0);
  const agentMesh = new THREE.InstancedMesh(agentGeo, keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1) })), N);
  agentMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(agentMesh);
  const tmpC = new THREE.Color();

  // 검출 박스: 객체마다 12 모서리
  const boxPos = new Float32Array(N * 24 * 3);
  const boxGeoL = keep(new THREE.BufferGeometry());
  boxGeoL.setAttribute("position", new THREE.BufferAttribute(boxPos, 3).setUsage(THREE.DynamicDrawUsage));
  const boxMat = keep(new THREE.LineBasicMaterial({ color: C.accent, transparent: true, opacity: 0.95 }));
  const boxLines = new THREE.LineSegments(boxGeoL, boxMat);
  boxLines.frustumCulled = false;
  scene.add(boxLines);

  // 궤적: 객체마다 TRAIL-1 선분, 색으로 페이드 (가산 혼합이라 검정 = 투명)
  const trPos = new Float32Array(N * (TRAIL - 1) * 2 * 3);
  const trCol = new Float32Array(trPos.length);
  const trGeo = keep(new THREE.BufferGeometry());
  trGeo.setAttribute("position", new THREE.BufferAttribute(trPos, 3).setUsage(THREE.DynamicDrawUsage));
  trGeo.setAttribute("color", new THREE.BufferAttribute(trCol, 3).setUsage(THREE.DynamicDrawUsage));
  const trails = new THREE.LineSegments(trGeo, keep(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
  trails.frustumCulled = false;
  scene.add(trails);

  /* --- 이벤트 원장 기둥: 도시 동쪽 가장자리에 판이 쌓인다 --- */
  const LX = HALF + 7, LZ = -4;
  const plateGeo = keep(new THREE.BoxGeometry(4.2, 0.16, 2.6));
  const plateMat = keep(new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, opacity: 0.0, depthWrite: false }));
  const plates = new THREE.InstancedMesh(plateGeo, plateMat, LEDGER_MAX);
  for (let i = 0; i < LEDGER_MAX; i++) {
    m4.compose(v.set(LX, 0.4 + i * 0.34, LZ), q.identity(), s3.set(1, 1, 1));
    plates.setMatrixAt(i, m4);
  }
  plates.count = 0;
  scene.add(plates);
  const ledgerFrame = (() => {
    const g = keep(new THREE.EdgesGeometry(new THREE.BoxGeometry(5, LEDGER_MAX * 0.34 + 0.8, 3.4)));
    const m = keep(new THREE.LineBasicMaterial({ color: C.accent, transparent: true, opacity: 0 }));
    const l = new THREE.LineSegments(g, m);
    l.position.set(LX, (LEDGER_MAX * 0.34 + 0.8) / 2, LZ);
    scene.add(l);
    return m;
  })();
  let ledgerCount = 6;

  /* --- 경보 기둥 (VLM 이 확인한 이벤트) --- */
  const beamGeo = keep(new THREE.CylinderGeometry(0.06, 0.06, 1, 6, 1, true));
  beamGeo.translate(0, 0.5, 0);
  const gemGeo = keep(new THREE.OctahedronGeometry(0.42));
  const beacons = Array.from({ length: BEACONS }, () => {
    const beamMat = keep(new THREE.MeshBasicMaterial({ color: C.alert, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    const gemMat = keep(new THREE.MeshBasicMaterial({ color: C.alert, transparent: true, opacity: 0 }));
    const beam = new THREE.Mesh(beamGeo, beamMat);
    const gem = new THREE.Mesh(gemGeo, gemMat);
    scene.add(beam, gem);
    return { beam, gem, beamMat, gemMat, life: -1, x: 0, z: 0, agent: null };
  });
  let spawnClock = 0.4;

  /* --- 상태 --- */
  let step = -1;
  let progress = 0;
  const mix = { ...STATES["-1"] };
  let clock = 0;

  const agentPos = (a) => (a.axis === "x" ? [a.t, a.lane] : [a.lane, a.t]);

  function simulate(dt, time) {
    // 카메라 스윕
    cams.forEach((c) => {
      c.yaw = c.base + Math.sin(time * c.speed + c.phase) * 0.75;
      c.active = 0;
    });
    // 객체 이동 + 검출
    agents.forEach((a) => {
      a.t += a.speed * dt;
      if (a.t > HALF + 4) a.t = -HALF - 4;
      if (a.t < -HALF - 4) a.t = HALF + 4;
      const [x, z] = agentPos(a);
      let seen = false;
      for (const c of cams) {
        const dx = x - c.pos.x, dz = z - c.pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 1.5 || d > CAM_RANGE) continue;
        if (Math.abs(wrapAngle(Math.atan2(-dx, -dz) - c.yaw)) < CAM_FOV / 2) { seen = true; c.active++; }
      }
      a.seen = seen;
      a.det = lerp(a.det, seen ? 1 : 0, Math.min(1, dt * 7));
      a.acc += dt;
      if (a.acc > 0.11) {
        a.acc = 0;
        a.trail.unshift([x, z]);
        if (a.trail.length > TRAIL) a.trail.pop();
      }
      if (a.cool > 0) a.cool -= dt;
    });
    cams.forEach((c) => { c.activeS = lerp(c.activeS, c.active > 0 ? 1 : 0, Math.min(1, dt * 4)); });

    // 경보 생성: 검출된 객체 하나를 VLM 이 "확인"
    spawnClock -= dt;
    if (spawnClock <= 0) {
      spawnClock = 0.9 + Math.random() * 0.9;
      const cand = agents.filter((a) => a.seen && a.cool <= 0);
      const slot = beacons.find((b) => b.life < 0);
      if (cand.length && slot) {
        const a = cand[Math.floor(Math.random() * cand.length)];
        a.cool = 6;
        const [x, z] = agentPos(a);
        Object.assign(slot, { life: 0, x, z, agent: a });
      }
    }
    beacons.forEach((b) => {
      if (b.life < 0) return;
      b.life += dt;
      if (b.life > 3.2) {
        b.life = -1;
        ledgerCount = ledgerCount >= LEDGER_MAX ? 8 : ledgerCount + 1;
      }
    });
  }

  function paint() {
    // 카메라 절두체: 게이트 단계에선 활동 있는 카메라만 밝다
    cams.forEach((c, i) => {
      const on = lerp(0.55, lerp(0.12, 1, c.activeS), mix.gate);
      camEuler.y = c.yaw;
      camM.makeRotationFromEuler(camEuler).setPosition(c.pos);
      xform(fSrc, fPos, FV, i * FV * 3);
      xform(eSrc, ePos, EV, i * EV * 3);
      tint(fCol, FV, i * FV * 3, 0.075 * on + 0.015);
      tint(eCol, EV, i * EV * 3, 0.18 + 0.6 * on);
      heads.setMatrixAt(i, camM);
      heads.setColorAt(i, tmpC.copy(C.idle).lerp(C.accent, lerp(1, c.activeS, mix.gate)));
    });
    fGeo.attributes.position.needsUpdate = true; fGeo.attributes.color.needsUpdate = true;
    eGeo.attributes.position.needsUpdate = true; eGeo.attributes.color.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;
    if (heads.instanceColor) heads.instanceColor.needsUpdate = true;
    // 객체 + 검출 박스 + 궤적
    let bi = 0, ti = 0;
    const showBox = mix.det > 0.02, showTrail = mix.track > 0.02;
    const seg = (arr, o, x0, y0, z0, x1, y1, z1) => { arr[o] = x0; arr[o + 1] = y0; arr[o + 2] = z0; arr[o + 3] = x1; arr[o + 4] = y1; arr[o + 5] = z1; };
    const ar = C.accent.r, ag = C.accent.g, ab = C.accent.b;
    agents.forEach((a, i) => {
      const [x, z] = agentPos(a);
      const sx = a.vehicle ? (a.axis === "x" ? 1.05 : 0.5) : 0.32;
      const sz = a.vehicle ? (a.axis === "x" ? 0.5 : 1.05) : 0.32;
      const sy = a.vehicle ? 0.42 : 0.62;
      m4.compose(v.set(x, 0, z), q.identity(), s3.set(sx, sy, sz));
      agentMesh.setMatrixAt(i, m4);
      const d = a.det * mix.det;
      tmpC.copy(C.idle).multiplyScalar(0.75).lerp(C.accent, d);
      if (a.cool > 4.5 && mix.alert > 0.01) tmpC.lerp(C.alert, Math.min(1, (a.cool - 4.5) / 1.5) * mix.alert);
      agentMesh.setColorAt(i, tmpC);

      // 박스 (검출 강도로 크기, 0 이면 점으로 접힌다). 숨겨진 단계에선 버퍼를 건드리지 않는다
      if (showBox) {
      const k = d > 0.05 ? 1 : 0;
      const hx = (sx / 2 + 0.18) * k, hz = (sz / 2 + 0.18) * k, hy = (sy + 0.22) * k;
      const corners = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]];
      for (let e = 0; e < 4; e++) {
        const [ax, az] = corners[e], [nx, nz] = corners[(e + 1) % 4];
        seg(boxPos, bi, x + ax, 0.02, z + az, x + nx, 0.02, z + nz); bi += 6;
        seg(boxPos, bi, x + ax, hy, z + az, x + nx, hy, z + nz); bi += 6;
        seg(boxPos, bi, x + ax, 0.02, z + az, x + ax, hy, z + az); bi += 6;
      }
      }
      if (!showTrail) return;
      // 궤적
      const strength = mix.track * Math.max(a.det, 0.12 * mix.det);
      for (let s = 0; s < TRAIL - 1; s++) {
        const p0 = a.trail[s] || [x, z], p1 = a.trail[s + 1] || p0;
        seg(trPos, ti, p0[0], 0.08, p0[1], p1[0], 0.08, p1[1]);
        const f0 = strength * (1 - s / TRAIL), f1 = strength * (1 - (s + 1) / TRAIL);
        seg(trCol, ti, ar * f0, ag * f0, ab * f0, ar * f1, ag * f1, ab * f1);
        ti += 6;
      }
    });
    agentMesh.instanceMatrix.needsUpdate = true;
    if (agentMesh.instanceColor) agentMesh.instanceColor.needsUpdate = true;
    if (showBox) boxGeoL.attributes.position.needsUpdate = true;
    boxMat.opacity = 0.95 * mix.det;
    boxLines.visible = showBox;
    if (showTrail) { trGeo.attributes.position.needsUpdate = true; trGeo.attributes.color.needsUpdate = true; }
    trails.visible = showTrail;

    // 경보 기둥: 솟았다가, 원장 단계면 원장 기둥으로 날아간다
    beacons.forEach((b) => {
      const live = b.life >= 0 && mix.alert >= 0.02;
      b.beam.visible = b.gem.visible = live;
      if (!live) return;
      const rise = Math.min(1, b.life / 0.6);
      const fade = b.life > 2.6 ? 1 - (b.life - 2.6) / 0.6 : 1;
      const fly = mix.ledger > 0.5 ? Math.min(1, Math.max(0, (b.life - 1.4) / 1.4)) : 0;
      const top = 6 * rise;
      b.beam.position.set(b.x, 0, b.z);
      b.beam.scale.set(1, Math.max(0.001, top), 1);
      b.beamMat.opacity = 0.75 * mix.alert * fade * (1 - fly);
      const e = fly * fly * (3 - 2 * fly);
      b.gem.position.set(lerp(b.x, LX, e), lerp(top + 0.4, 0.6 + ledgerCount * 0.34, e) + Math.sin(e * Math.PI) * 6, lerp(b.z, LZ, e));
      b.gem.rotation.y = b.life * 2;
      b.gemMat.opacity = mix.alert * (fly > 0 ? 1 : fade);
    });

    // 원장 기둥
    plates.count = Math.round(ledgerCount * Math.min(1, mix.ledger * 1.2));
    plates.visible = plates.count > 0;
    plateMat.opacity = 0.55 * mix.ledger;
    ledgerFrame.opacity = 0.5 * mix.ledger;
  }

  function placeCamera(time) {
    const drift = reducedMotion ? 0 : time * 0.025;
    const az = mix.az + drift + progress * 0.35;
    const el = mix.el;
    const tx = mix.tx, tz = mix.tz;
    const dist = mix.dist * (isMobile ? 1.3 : 1);
    camera.position.set(tx + Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist, tz + Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(tx, 1.2, tz);
  }

  function frameView(w, h) {
    camera.aspect = w / h;
    // 넓은 화면: 도시를 오른쪽으로 밀어 왼쪽 글자 자리를 비운다
    if (w >= 900 && w / h > 1.15) camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  frameView(width, height);

  // 정지 화면(모션 줄이기)도 의미 있게: 몇 초 미리 돌려 궤적과 경보를 채운다
  for (let i = 0; i < 90; i++) { clock += 1 / 30; simulate(1 / 30, clock); }
  if (reducedMotion) {
    const a = agents.find((x) => x.seen);
    const slot = beacons[0];
    if (a && slot.life < 0) { const [x, z] = agentPos(a); Object.assign(slot, { life: 1.0, x, z, agent: a }); a.cool = 6; }
  }

  return {
    render(time, dt) {
      const target = STATES[String(step)] || STATES["-1"];
      if (reducedMotion) {
        MIX_KEYS.forEach((k) => { mix[k] = target[k]; });
      } else {
        clock += dt;
        simulate(dt, clock);
        const kk = Math.min(1, dt * 2.2);
        MIX_KEYS.forEach((k) => { mix[k] = lerp(mix[k], target[k], kk); });
      }
      paint();
      placeCamera(clock);
      renderer.render(scene, camera);
    },
    resize(w, h) { frameView(w, h); },
    setProgress(p) { progress = p; },
    setStep(s) { step = s; },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
      blocks.dispose(); agentMesh.dispose(); plates.dispose(); heads.dispose();
    }
  };
}
