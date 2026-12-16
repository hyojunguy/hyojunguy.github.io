/* Communication Systems — RF 스펙트럼 필드.
   기지국이 파면을 내보내고, 앞쪽 바닥은 시간이 흐르는 스펙트로그램(능선형 워터폴),
   오른쪽 위에는 성상도가 떠 있다. 스크롤 진행률 p 가 이야기를 민다:
     0.00 송신(파면) → 0.33 다중경로·재머(스펙트럼이 흔들림) → 0.66 수신 체인(성상도가 맞춰짐)
     → 1.00 식별·빔 고정(빔이 단말을 잡는다).
   색은 전부 CSS 토큰에서 온다(ctx.accent, ctx.color). 시간에 따른 움직임만 있고 레이아웃은 건드리지 않는다. */

const TAU = Math.PI * 2;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const x = clamp01((v - a) / (b - a)); return x * x * (3 - 2 * x); };
const bump = (a, b, c, d, v) => smooth(a, b, v) * (1 - smooth(c, d, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* 재현 가능한 난수 (모션 줄이기에서 매번 같은 그림) */
function prng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function mount(ctx) {
  const { THREE, renderer, width, height, reducedMotion, isMobile, color, accent } = ctx;
  const rand = prng(1337);
  const gauss = () => { const u = Math.max(1e-9, rand()); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * rand()); };

  const C = {
    acc: new THREE.Color(accent),
    amb: new THREE.Color(color("--am")),
    dim: new THREE.Color(color("--line-bright")),
    soft: new THREE.Color(color("--line")),
    ink: new THREE.Color(color("--fg-3")),
    bg: new THREE.Color(color("--bg"))
  };

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.bg, 12, 36);
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
  const disposables = [];
  const keep = (o) => (disposables.push(o), o);

  /* ---------- 바닥 격자: 극좌표 (기지국 셀 느낌) ---------- */
  const polar = keep(new THREE.PolarGridHelper(18, 12, 9, 96, C.soft, C.soft));
  polar.position.set(0, -0.02, -8);
  polar.material.transparent = true;
  polar.material.opacity = 0.55;
  scene.add(polar);

  /* ---------- 워터폴: 행마다 한 줄의 스펙트럼, 앞이 최신 ---------- */
  const ROWS = isMobile ? 34 : 46;
  const COLS = isMobile ? 96 : 136;
  const X0 = -9, X1 = 9, Z_FRONT = 3.2, Z_BACK = -7.5, H = 2.3;
  // 행마다 고정된 선 하나. 새 행이 오면 가장 오래된 선을 다시 써서 맨 앞으로 보낸다.
  // 매 프레임 할 일은 행 위치(z)를 옮기는 것뿐이라 소프트웨어 GL 에서도 가볍다.
  let head = 0;
  const wMat = keep(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95 }));
  const lines = [];
  for (let r = 0; r < ROWS; r++) {
    const g = keep(new THREE.BufferGeometry());
    const pos = new Float32Array(COLS * 3);
    for (let i = 0; i < COLS; i++) pos[i * 3] = lerp(X0, X1, i / (COLS - 1));
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(COLS * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, H / 2, 0), 10);
    const ln = new THREE.Line(g, wMat);
    lines.push(ln);
    scene.add(ln);
  }

  // 스펙트럼 상태: 다중경로(m), 재머(j)
  const sp = { m: 0, j: 0 };
  const rect = (x, c, bw) => smooth(c - bw / 2 - 0.012, c - bw / 2, x) * (1 - smooth(c + bw / 2, c + bw / 2 + 0.012, x));
  const peak = (x, c, bw) => Math.exp(-((x - c) ** 2) / (2 * bw * bw));
  function spectrumRow(out, t) {
    const hop = [0.36, 0.44, 0.52, 0.4, 0.48][((Math.floor(t / 0.55) % 5) + 5) % 5];
    const chirp = 0.58 + 0.34 * ((((t * 0.22) % 1) + 1) % 1);
    for (let i = 0; i < COLS; i++) {
      const x = i / (COLS - 1);
      let v = 0.035 + 0.03 * rand();                                   // 잡음 바닥
      v += 0.5 * rect(x, 0.17, 0.15) * (0.9 + 0.1 * rand());            // OFDM 블록
      v += 0.85 * peak(x, 0.305, 0.004);                                // 파일럿 톤
      v += 0.55 * peak(x, hop, 0.009);                                  // 주파수 도약
      v += 0.6 * Math.exp(-(((x - 0.78) / 0.035) ** 4));               // 단일 반송파(QAM)
      v += sp.j * 0.75 * peak(x, chirp, 0.007);                         // 소인 재머
      if (sp.m > 0.001) v *= 1 - sp.m * 0.55 * (0.5 + 0.5 * Math.sin(x * 46 + t * 2.4)); // 주파수 선택적 페이딩
      out[i] = Math.min(1, v);
    }
  }
  const row = new Float32Array(COLS);
  const tmp = new THREE.Color();
  function heightColor(v) {
    if (v < 0.5) return tmp.copy(C.dim).lerp(C.acc, v / 0.5);
    return tmp.copy(C.acc).lerp(C.amb, smooth(0.62, 0.95, v));
  }
  function pushRow(t) {
    head = (head + 1) % ROWS;
    spectrumRow(row, t);
    const g = lines[head].geometry;
    const pos = g.attributes.position.array, col = g.attributes.color.array;
    for (let i = 0; i < COLS; i++) {
      pos[i * 3 + 1] = row[i] * H;
      const c = heightColor(row[i]);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.attributes.position.needsUpdate = true;
    g.attributes.color.needsUpdate = true;
  }
  const ROW_DT = 0.07;
  for (let r = ROWS - 1; r >= 0; r--) pushRow(-r * ROW_DT); // 처음부터 꽉 찬 기록

  function placeRows(frac) {
    // frac: 다음 행까지 남은 시간 비율 → 선이 끊김 없이 뒤로 흘러간다
    const dz = (Z_FRONT - Z_BACK) / (ROWS - 1);
    for (let r = 0; r < ROWS; r++) {
      const ln = lines[(head - r + ROWS) % ROWS];
      ln.position.z = Z_FRONT - (r + frac) * dz;
    }
  }

  /* ---------- 기지국 + 파면 ---------- */
  const TOWERS = [[-6.5, -11], [0.8, -13.5], [7, -10.5]];
  const towerMat = keep(new THREE.LineBasicMaterial({ color: C.ink }));
  const rings = [];
  const ringGeo = keep(new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: 97 }, (_, i) => new THREE.Vector3(Math.cos((i / 96) * TAU), 0, Math.sin((i / 96) * TAU)))
  ));
  TOWERS.forEach(([x, z], ti) => {
    const h = ti === 1 ? 4 : 3.1;
    const pts = [
      [x, 0, z, x, h, z],
      [x - 0.5, 0, z + 0.3, x, h * 0.62, z], [x + 0.5, 0, z + 0.3, x, h * 0.62, z],
      [x - 0.28, h - 0.15, z, x - 0.28, h - 0.85, z], [x + 0.28, h - 0.15, z, x + 0.28, h - 0.85, z]
    ].flat();
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    scene.add(new THREE.LineSegments(g, towerMat));
    for (let k = 0; k < 4; k++) {
      const m = keep(new THREE.LineBasicMaterial({ color: C.acc, transparent: true, opacity: 0 }));
      const ring = new THREE.Line(ringGeo, m);
      ring.position.set(x, 0.04, z);
      ring.userData = { phase: k / 4, speed: 0.16 + ti * 0.03 };
      scene.add(ring);
      rings.push(ring);
    }
  });
  const mainTip = new THREE.Vector3(TOWERS[1][0], 4, TOWERS[1][1]);

  /* ---------- 빔: 주 기지국에서 나가는 와이어 로브 ---------- */
  const LOBE = 10;
  const beamPos = new Float32Array((LOBE * 2 + 2) * 3);
  const beamGeo = keep(new THREE.BufferGeometry());
  beamGeo.setAttribute("position", new THREE.BufferAttribute(beamPos, 3).setUsage(THREE.DynamicDrawUsage));
  const beamMat = keep(new THREE.LineBasicMaterial({ color: C.acc, transparent: true, opacity: 0.55 }));
  scene.add(new THREE.LineSegments(beamGeo, beamMat));
  const axisPos = new Float32Array(6);
  const axisGeo = keep(new THREE.BufferGeometry());
  axisGeo.setAttribute("position", new THREE.BufferAttribute(axisPos, 3).setUsage(THREE.DynamicDrawUsage));
  const axisMat = keep(new THREE.LineDashedMaterial({ color: C.amb, dashSize: 0.35, gapSize: 0.25, transparent: true, opacity: 0.9 }));
  const axis = new THREE.Line(axisGeo, axisMat);
  scene.add(axis);

  // 단말: 작은 와이어 팔면체
  const devGeo = keep(new THREE.OctahedronGeometry(0.32, 0));
  const devMat = keep(new THREE.MeshBasicMaterial({ color: C.amb, wireframe: true }));
  const device = new THREE.Mesh(devGeo, devMat);
  scene.add(device);

  const dir = new THREE.Vector3(), side = new THREE.Vector3(), upv = new THREE.Vector3(), tgt = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  function writeBeam(aim, lock) {
    dir.copy(aim).sub(mainTip);
    const L = dir.length();
    dir.normalize();
    side.crossVectors(dir, UP).normalize();
    upv.crossVectors(side, dir).normalize();
    const w = lerp(1.9, 0.75, lock); // 고정될수록 로브가 좁아진다
    let k = 0;
    for (let i = 0; i < LOBE; i++) {
      const a = (i / LOBE) * TAU;
      const ex = mainTip.x + dir.x * L + (side.x * Math.cos(a) + upv.x * Math.sin(a) * 0.55) * w;
      const ey = mainTip.y + dir.y * L + (side.y * Math.cos(a) + upv.y * Math.sin(a) * 0.55) * w;
      const ez = mainTip.z + dir.z * L + (side.z * Math.cos(a) + upv.z * Math.sin(a) * 0.55) * w;
      beamPos.set([mainTip.x, mainTip.y, mainTip.z, ex, ey, ez], k); k += 6;
    }
    beamPos.set([mainTip.x, mainTip.y, mainTip.z, aim.x, aim.y, aim.z], k);
    beamGeo.attributes.position.needsUpdate = true;
    axisPos.set([mainTip.x, mainTip.y, mainTip.z, aim.x, aim.y, aim.z]);
    axisGeo.attributes.position.needsUpdate = true;
    axis.computeLineDistances();
  }

  /* ---------- 성상도: 16-QAM, 잡음과 위상 회전이 스크롤로 풀린다 ---------- */
  const CON = new THREE.Group();
  const LV = [-3, -1, 1, 3];
  const IDEAL = [];
  LV.forEach((i) => LV.forEach((q) => IDEAL.push([i / 3, q / 3])));
  const PER = isMobile ? 14 : 26;
  const NPT = IDEAL.length * PER;
  const cPos = new Float32Array(NPT * 3);
  const cGeo = keep(new THREE.BufferGeometry());
  cGeo.setAttribute("position", new THREE.BufferAttribute(cPos, 3).setUsage(THREE.DynamicDrawUsage));
  const cMat = keep(new THREE.PointsMaterial({ color: C.acc, size: isMobile ? 0.07 : 0.055, transparent: true, opacity: 0.95, fog: false }));
  CON.add(new THREE.Points(cGeo, cMat));
  const frame = keep(new THREE.BufferGeometry());
  frame.setAttribute("position", new THREE.Float32BufferAttribute([
    -1.5, -1.5, 0, 1.5, -1.5, 0, 1.5, -1.5, 0, 1.5, 1.5, 0, 1.5, 1.5, 0, -1.5, 1.5, 0, -1.5, 1.5, 0, -1.5, -1.5, 0,
    -1.5, 0, 0, 1.5, 0, 0, 0, -1.5, 0, 0, 1.5, 0
  ], 3));
  const frameMat = keep(new THREE.LineBasicMaterial({ color: C.dim, transparent: true, opacity: 0.9, fog: false }));
  CON.add(new THREE.LineSegments(frame, frameMat));
  scene.add(CON);
  const noise = new Float32Array(NPT * 2);
  const refreshNoise = () => { for (let i = 0; i < noise.length; i++) noise[i] = gauss(); };
  refreshNoise();
  function writeConstellation(t, clean, m) {
    const sigma = lerp(0.36, 0.045, clean) + m * 0.12;
    const rot = (1 - clean) * (0.5 + 0.35 * Math.sin(t * 0.9)); // 남은 반송파 오프셋
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let s = 0; s < IDEAL.length; s++) {
      for (let k = 0; k < PER; k++) {
        const n = s * PER + k;
        const [i0, q0] = IDEAL[s];
        const i1 = i0 * cr - q0 * sr + noise[n * 2] * sigma;
        const q1 = i0 * sr + q0 * cr + noise[n * 2 + 1] * sigma;
        cPos[n * 3] = Math.max(-1.45, Math.min(1.45, i1 * 1.12));
        cPos[n * 3 + 1] = Math.max(-1.45, Math.min(1.45, q1 * 1.12));
        cPos[n * 3 + 2] = 0;
      }
    }
    cGeo.attributes.position.needsUpdate = true;
  }

  /* ---------- 카메라 경로 ---------- */
  let aspect = width / height;
  const wide = () => aspect > 1.15;
  const KEYS = () => wide()
    ? [
        { p: 0,    pos: [3.5, 6.2, 11.5], look: [-1.8, 1.1, -4.5] },
        { p: 0.34, pos: [-4.5, 2.4, 6.5], look: [1.5, 0.8, -3.5] },
        { p: 0.67, pos: [3, 3.4, 4.6],    look: [3.6, 2.6, -2.6] },
        { p: 1,    pos: [-1, 10.5, 7],    look: [-1.6, 0, -6.5] }
      ]
    : [
        { p: 0,    pos: [0.6, 8.5, 15],   look: [0, 1.4, -5] },
        { p: 0.34, pos: [-3, 3, 9.5],     look: [0.5, 0.8, -3.5] },
        { p: 0.67, pos: [1.6, 3.6, 7],    look: [2.6, 2.8, -2.6] },
        { p: 1,    pos: [0, 13, 9],       look: [0, 0, -6.5] }
      ];
  let keys = KEYS();
  const vA = new THREE.Vector3(), vB = new THREE.Vector3();
  function placeCamera(p, t) {
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1].p) i++;
    const a = keys[i], b = keys[i + 1];
    const u = smooth(0, 1, (p - a.p) / (b.p - a.p));
    camera.position.set(...a.pos).lerp(vA.set(...b.pos), u);
    vB.set(...a.look).lerp(vA.set(...b.look), u);
    if (!reducedMotion) { camera.position.x += Math.sin(t * 0.13) * 0.35; camera.position.y += Math.sin(t * 0.21) * 0.15; }
    camera.lookAt(vB);
    // 성상도 위치: 넓으면 오른쪽 위, 좁으면 중앙 위
    if (wide()) CON.position.set(4.6, 3.3, -2.8); else CON.position.set(2.1, 4.1, -3.6);
    CON.quaternion.copy(camera.quaternion);
  }
  function setAspect(w, h) {
    aspect = w / h;
    camera.aspect = aspect;
    camera.fov = aspect < 0.8 ? 55 : 42;
    camera.updateProjectionMatrix();
    keys = KEYS();
  }
  setAspect(width, height);

  /* ---------- 루프 ---------- */
  let target = 0, prog = 0, acc = 0, noiseAcc = 0;
  const T_STILL = 4.2; // 모션 줄이기: 이 시각의 정지 화면

  function update(time, dt) {
    const t = reducedMotion ? T_STILL : time;
    prog = reducedMotion ? target : prog + (target - prog) * Math.min(1, dt * 3.5);
    const p = prog;
    sp.m = bump(0.14, 0.3, 0.5, 0.62, p);
    sp.j = bump(0.12, 0.28, 0.6, 0.78, p);
    const clean = smooth(0.42, 0.68, p);
    const lock = smooth(0.7, 0.92, p);

    if (!reducedMotion) {
      acc += dt;
      while (acc > ROW_DT) { acc -= ROW_DT; pushRow(t); }
      noiseAcc += dt;
      if (noiseAcc > 0.05) { noiseAcc = 0; refreshNoise(); }
    } else {
      for (let r = ROWS - 1; r >= 0; r--) pushRow(t - r * ROW_DT); // 정지 화면도 현재 상태를 반영
    }
    placeRows(reducedMotion ? 0 : acc / ROW_DT);

    rings.forEach((ring) => {
      const ph = (ring.userData.phase + t * ring.userData.speed) % 1;
      ring.scale.setScalar(0.25 + ph * 11);
      ring.material.opacity = Math.pow(1 - ph, 1.6) * lerp(0.75, 0.35, lock);
    });

    const dx = Math.sin(t * 0.35) * 4.2;
    device.position.set(dx, 0.7 + Math.sin(t * 1.3) * 0.08, -1.2);
    device.rotation.y = t * 0.8;
    const scan = tgt.set(Math.sin(t * 0.55) * 7.5, 0.4, -1.5);
    tgt.lerp(device.position, lock);
    writeBeam(scan, lock);
    beamMat.opacity = lerp(0.3, 0.7, lock);
    axisMat.opacity = lerp(0.25, 1, lock);
    devMat.opacity = 1;

    writeConstellation(t, clean, sp.m);
    cMat.color.copy(C.acc).lerp(C.amb, lock * 0.6);
    placeCamera(p, t);
  }

  return {
    render(time, dt) {
      update(time, dt);
      renderer.render(scene, camera);
    },
    resize(w, h) { setAspect(w, h); },
    setProgress(p) { target = clamp01(p); },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
      polar.geometry?.dispose?.();
    }
  };
}
