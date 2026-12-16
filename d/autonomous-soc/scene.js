/* Autonomous SOC — 관제 지구본.
   경보가 지구 표면에서 입자로 날아와 에이전트 코어로 모이고(수집), 잡음은 궤도 밖으로 밀려나고(분류),
   분류 단계에서 관련 경보는 심각도별 세 줄(높음·중간·낮음)로 정렬되고, 남은 경보가 인시던트 그래프로 엮이고(상관), 봉쇄 껍질이 닫힌다(봉쇄). 진행률 p(0..1)가 단계를 정한다.
   색은 전부 ctx.color() 로 CSS 토큰에서 읽는다. */

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

// 결정적 난수 (매번 같은 세계)
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export default function mount({ THREE, renderer, width, height, reducedMotion, isMobile, accent, color }) {
  const rand = rng(20261215);
  const R = 2.2;
  const C_ACC = new THREE.Color(accent);
  const C_AM = new THREE.Color(color("--am"));
  const C_OK = new THREE.Color(color("--ok"));
  const C_LINE = new THREE.Color(color("--line-bright"));
  const C_DIM = new THREE.Color(color("--fg-4")).multiplyScalar(0.35);

  renderer.setClearAlpha(0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 200);
  const world = new THREE.Group();
  const globe = new THREE.Group();
  world.add(globe);
  scene.add(world);
  const disposables = [];
  const keep = (...xs) => { disposables.push(...xs); return xs[0]; };

  // 둥근 점 스프라이트: 색이 아니라 밝기 마스크라 리터럴 색이 없다
  const S = 32, data = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(x - S / 2 + 0.5, y - S / 2 + 0.5) / (S / 2);
    const f = Math.max(0, 1 - d) ** 1.6, i = (y * S + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = 255; data[i + 3] = Math.round(255 * f);
  }
  const sprite = keep(new THREE.DataTexture(data, S, S));
  sprite.needsUpdate = true;

  /* ---- 지구본: 점 격자를 텍스처 한 장에 구워 구 하나로 그린다 (점 수천 개보다 훨씬 싸다) ---- */
  const TW = isMobile ? 1024 : 1024, TH = TW / 2;
  const tc = document.createElement("canvas");
  tc.width = TW; tc.height = TH;
  const g = tc.getContext("2d");
  g.fillStyle = color("--bg-2");
  g.fillRect(0, 0, TW, TH);
  g.fillStyle = color("--fg-4");
  const ROWS = isMobile ? 70 : 90, rDot = TH / ROWS * 0.22;
  for (let r = 0; r < ROWS; r++) {
    const lat = ((r + 0.5) / ROWS - 0.5) * Math.PI;
    const cols = Math.max(1, Math.round(ROWS * 2 * Math.cos(lat)));
    const y = ((r + 0.5) / ROWS) * TH;
    for (let c = 0; c < cols; c++) {
      // 대륙처럼 보이는 결정적 밀도 마스크
      const lon = (c / cols) * Math.PI * 2;
      const n = Math.sin(lon * 2.1 + 1.3) * Math.cos(lat * 2.7) + Math.sin(lon * 4.3 - lat * 3.1) * 0.6;
      g.globalAlpha = n > 0.15 ? 0.95 : 0.35;
      g.beginPath();
      g.ellipse(((c + 0.5) / cols) * TW, y, rDot / Math.max(0.12, Math.cos(lat)), rDot, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.globalAlpha = 1;
  const globeTex = keep(new THREE.CanvasTexture(tc));
  globeTex.colorSpace = THREE.SRGBColorSpace;
  globeTex.generateMipmaps = false;
  globeTex.minFilter = THREE.LinearFilter;
  globe.add(new THREE.Mesh(keep(new THREE.SphereGeometry(R, 48, 32)), keep(new THREE.MeshBasicMaterial({ map: globeTex }))));

  const ringMat = keep(new THREE.LineBasicMaterial({ color: C_LINE, transparent: true, opacity: 0.45 }));
  const ring = (radius, y, rotX = 0, rotY = 0) => {
    const pts = [];
    for (let i = 0; i <= 96; i++) { const a = (i / 96) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius)); }
    const l = new THREE.Line(keep(new THREE.BufferGeometry().setFromPoints(pts)), ringMat);
    l.rotation.set(rotX, rotY, 0);
    globe.add(l);
  };
  ring(R * 1.002, 0);
  ring(R * Math.cos(0.6), R * Math.sin(0.6));
  ring(R * Math.cos(0.6), -R * Math.sin(0.6));
  [0, Math.PI / 3, (2 * Math.PI) / 3].forEach((ry) => ring(R * 1.002, 0, Math.PI / 2, ry));

  // 가장자리 광: 화면을 향한 원 두 겹 (가산 혼합 구보다 싸다)
  const rimMat = keep(new THREE.LineBasicMaterial({ color: C_ACC.clone(), transparent: true, opacity: 0.55 }));
  const rimMat2 = keep(new THREE.LineBasicMaterial({ color: C_ACC.clone(), transparent: true, opacity: 0.18 }));
  const rimPts = (rad) => Array.from({ length: 129 }, (_, i) => { const a = (i / 128) * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * rad, Math.sin(a) * rad, 0); });
  const rim = new THREE.Group();
  rim.add(new THREE.Line(keep(new THREE.BufferGeometry().setFromPoints(rimPts(R * 1.03))), rimMat));
  rim.add(new THREE.Line(keep(new THREE.BufferGeometry().setFromPoints(rimPts(R * 1.12))), rimMat2));
  world.add(rim);

  /* ---- 에이전트 코어와 인시던트 노드 (지구 앞, 오른쪽 위) ---- */
  const C = new THREE.Vector3(0.55, 0.95, R + 0.55);
  const core = new THREE.Mesh(keep(new THREE.OctahedronGeometry(0.2, 0)), keep(new THREE.MeshBasicMaterial({ color: C_AM, wireframe: true })));
  core.position.copy(C);
  world.add(core);

  const K = 9;
  const nodes = [];
  for (let k = 0; k < K; k++) {
    const u = rand() * Math.PI * 2, v = Math.acos(2 * rand() - 1), rr = 0.38 + rand() * 0.32;
    nodes.push(new THREE.Vector3(C.x + Math.sin(v) * Math.cos(u) * rr, C.y + Math.cos(v) * rr * 0.8, C.z + Math.sin(v) * Math.sin(u) * rr * 0.6));
  }
  const nodeGeo = keep(new THREE.SphereGeometry(0.055, 12, 8));
  const nodeMat = keep(new THREE.MeshBasicMaterial({ color: C_ACC.clone(), transparent: true, opacity: 0 }));
  const nodeMeshes = nodes.map((p) => { const m = new THREE.Mesh(nodeGeo, nodeMat); m.position.copy(p); world.add(m); return m; });

  const EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 5], [5, 2], [1, 6], [6, 7], [7, 3], [4, 8], [8, 6], [5, 7]];
  const edgePos = new Float32Array(EDGES.length * 6);
  EDGES.forEach(([a, b], i) => { edgePos.set([nodes[a].x, nodes[a].y, nodes[a].z, nodes[b].x, nodes[b].y, nodes[b].z], i * 6); });
  const edgeGeo = keep(new THREE.BufferGeometry());
  edgeGeo.setAttribute("position", new THREE.BufferAttribute(edgePos, 3));
  const edgeMat = keep(new THREE.LineBasicMaterial({ color: C_ACC.clone(), transparent: true, opacity: 0 }));
  world.add(new THREE.LineSegments(edgeGeo, edgeMat));

  const shellMat = keep(new THREE.MeshBasicMaterial({ color: C_OK, wireframe: true, transparent: true, opacity: 0 }));
  const shell = new THREE.Mesh(keep(new THREE.IcosahedronGeometry(0.95, 1)), shellMat);
  shell.position.copy(C);
  shell.scale.setScalar(0.001);
  world.add(shell);

  /* ---- 분류 레인: 심각도별 세 줄 (코어 왼쪽) ---- */
  const LANE_X0 = C.x - 1.55, LANE_W = 1.15, LANE_GAP = 0.42;
  const laneY = (sev) => C.y + (1 - sev) * LANE_GAP;
  const C_SEV = [C_ACC, C_AM, new THREE.Color(color("--fg-2"))];
  // 레인 뒤 어두운 판: 지구본 점무늬 위에서도 레인이 읽히게
  const plateMat = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(color("--bg")), transparent: true, opacity: 0, depthWrite: false }));
  const plate = new THREE.Mesh(keep(new THREE.PlaneGeometry(LANE_W + 0.36, LANE_GAP * 3 + 0.05)), plateMat);
  plate.position.set(LANE_X0 + LANE_W / 2, laneY(1), C.z - 0.03);
  world.add(plate);
  const laneMat = keep(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false }));
  const lanePts = [], laneCols = [];
  [0, 1, 2].forEach((sv) => {
    lanePts.push(new THREE.Vector3(LANE_X0 - 0.1, laneY(sv) - 0.1, C.z), new THREE.Vector3(LANE_X0 + LANE_W + 0.1, laneY(sv) - 0.1, C.z));
    laneCols.push(...C_SEV[sv].toArray(), ...C_SEV[sv].toArray());
  });
  const laneGeo = keep(new THREE.BufferGeometry().setFromPoints(lanePts));
  laneGeo.setAttribute("color", new THREE.Float32BufferAttribute(laneCols, 3));
  world.add(new THREE.LineSegments(laneGeo, laneMat));

  /* ---- 경보 입자: 표면 → 코어 베지어 ---- */
  const M = isMobile ? 110 : 150;
  const al = [];
  for (let i = 0; i < M; i++) {
    // 앞쪽 반구에 출발점을 모은다 (궤적이 보이게)
    let x, y, z;
    do { x = rand() * 2 - 1; y = rand() * 2 - 1; z = rand() * 2 - 1; } while (x * x + y * y + z * z > 1 || z < -0.25);
    const S0 = new THREE.Vector3(x, y, z).normalize().multiplyScalar(R * 1.01);
    al.push({
      S0, ctrl: S0.clone().multiplyScalar(1.7).add(new THREE.Vector3(0, 0.6, 0.4)),
      speed: 0.07 + rand() * 0.09, off: rand(),
      rel: i % 3 === 0, node: Math.floor(i / 3) % K, sev: Math.floor(i / 3) % 3, slot: rand(),
      jit: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.8),
      orbitA: rand() * Math.PI * 2, orbitR: R * (1.35 + rand() * 0.25), orbitY: (rand() - 0.5) * 0.5
    });
  }
  const aPos = new Float32Array(M * 3), aCol = new Float32Array(M * 3);
  const aGeo = keep(new THREE.BufferGeometry());
  aGeo.setAttribute("position", new THREE.BufferAttribute(aPos, 3));
  aGeo.setAttribute("color", new THREE.BufferAttribute(aCol, 3));
  world.add(new THREE.Points(aGeo, keep(new THREE.PointsMaterial({
    size: isMobile ? 0.16 : 0.12, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }))));

  // 희미한 경보 경로 (분류가 시작되면 사라진다)
  const routeMat = keep(new THREE.LineBasicMaterial({ color: C_ACC, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
  const routePts = [];
  al.slice(0, isMobile ? 12 : 18).forEach((a) => {
    const pts = new THREE.QuadraticBezierCurve3(a.S0, a.ctrl, C).getPoints(24);
    for (let i = 0; i < pts.length - 1; i++) routePts.push(pts[i], pts[i + 1]);
  });
  world.add(new THREE.LineSegments(keep(new THREE.BufferGeometry().setFromPoints(routePts)), routeMat));

  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), col = new THREE.Color();
  const bez = (a, u, out) => {
    const iu = 1 - u;
    return out.set(
      iu * iu * a.S0.x + 2 * iu * u * a.ctrl.x + u * u * C.x,
      iu * iu * a.S0.y + 2 * iu * u * a.ctrl.y + u * u * C.y,
      iu * iu * a.S0.z + 2 * iu * u * a.ctrl.z + u * u * C.z
    );
  };

  let progress = 0;
  let baseDist = 9;
  let baseX = 0;

  function layout(w, h) {
    camera.aspect = w / h;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    if (w >= 900) {
      baseDist = 9.5;
      const hh = baseDist * tan, hw = hh * camera.aspect;
      baseX = hw * 0.43;
      world.position.set(baseX, -0.15, 0);
    } else {
      baseDist = Math.max(9.5, (R * 1.45) / (tan * camera.aspect));
      const hh = baseDist * tan;
      baseX = 0;
      world.position.set(0, hh * 0.4, 0);
    }
    camera.position.set(0, 0, baseDist);
    camera.updateProjectionMatrix();
  }
  layout(width, height);

  function update(time) {
    const p = progress;
    const w2 = smooth(0.18, 0.42, p); // 분류
    const w3 = smooth(0.42, 0.66, p); // 상관
    const w4 = smooth(0.7, 0.92, p);  // 봉쇄

    globe.rotation.y = time * 0.05 + p * 0.8;
    world.rotation.x = lerp(0.12, 0.04, w3);
    world.rotation.y = lerp(-0.18, -0.32, w3);
    camera.position.z = baseDist * (1 - 0.1 * w3);
    // 봉쇄 단계: 껍질이 무대 프레임 안에 머물도록 세계를 살짝 안쪽으로 당긴다
    world.position.x = baseX * (1 - 0.3 * w4);
    const triage = w2 * (1 - w3); // 분류 단계에서만 보이는 레인

    for (let i = 0; i < M; i++) {
      const a = al[i];
      const u = (time * a.speed + a.off) % 1;
      bez(a, u, tmp);
      if (a.rel) {
        // 분류: 심각도 레인 위 자리 → 상관: 인시던트 노드
        tmp2.set(LANE_X0 + a.slot * LANE_W, laneY(a.sev) + Math.sin(time * 1.5 + a.slot * 9) * 0.03, C.z);
        tmp2.lerp(tmp.copy(nodes[a.node]).addScaledVector(a.jit, 0.04), w3);
        bez(a, u, tmp);
        tmp.lerp(tmp2, w2);
        col.copy(C_ACC).lerp(C_SEV[a.sev], w2).lerp(C_AM, w3 * 0.6).lerp(C_OK, w4);
      } else {
        const ang = a.orbitA + time * 0.06;
        tmp2.set(Math.cos(ang) * a.orbitR, a.orbitY, Math.sin(ang) * a.orbitR);
        tmp.lerp(tmp2, w2);
        col.copy(C_ACC).multiplyScalar(lerp(0.75, 1, Math.sin(u * Math.PI))).lerp(C_DIM, w2);
      }
      aPos[i * 3] = tmp.x; aPos[i * 3 + 1] = tmp.y; aPos[i * 3 + 2] = tmp.z;
      aCol[i * 3] = col.r; aCol[i * 3 + 1] = col.g; aCol[i * 3 + 2] = col.b;
    }
    aGeo.attributes.position.needsUpdate = true;
    aGeo.attributes.color.needsUpdate = true;

    routeMat.opacity = 0.16 * (1 - w2);
    laneMat.opacity = 0.9 * triage;
    plateMat.opacity = 0.72 * triage;
    nodeMat.opacity = w3;
    nodeMat.color.copy(C_ACC).lerp(C_OK, w4);
    nodeMeshes.forEach((m, k) => m.scale.setScalar(0.4 + w3 * (0.8 + 0.2 * Math.sin(time * 2 + k))));
    edgeMat.opacity = 0.85 * w3;
    edgeMat.color.copy(C_ACC).lerp(C_OK, w4);
    core.rotation.set(time * 0.6, time * 0.9, 0);
    core.scale.setScalar(1 - 0.5 * w4);
    shell.scale.setScalar(Math.max(0.001, 0.85 * w4));
    shell.rotation.y = time * 0.15;
    shellMat.opacity = 0.55 * w4;
    rimMat.color.copy(C_ACC).lerp(C_OK, w4);
    rimMat2.color.copy(rimMat.color);
    rim.quaternion.copy(world.quaternion).invert();
  }

  return {
    render(time) {
      update(reducedMotion ? 0 : time);
      renderer.render(scene, camera);
    },
    resize(w, h) { layout(w, h); },
    setProgress(p) { progress = p; },
    dispose() { disposables.forEach((d) => d.dispose?.()); }
  };
}
