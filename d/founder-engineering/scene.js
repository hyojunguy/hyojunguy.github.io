/* 발사대 청사진.
   발사대 위에 아이디어 노드(호박색 다면체)가 자라고, 흩어져 있던 여섯 단이 차례로 날아와
   그 아래에 쌓인다: 지원사업·R&D(부스터) → 콘텐츠 엔진 → 회사 설립 → 시장 지도 →
   단위 경제성 → 사업계획. 다 쌓이면 노즐에 점화 불꽃이 켜지고 잠시 머문 뒤 다시 청사진으로 돌아간다.
   선은 청사진 잉크(accent), 아이디어와 점화는 호박색. 모션 줄이기면 다 쌓인 한 장만 그린다. */

const STAGES = [
  { h: 0.56, r: 0.46 }, // 0 지원사업·R&D 부스터
  { h: 0.4, r: 0.44 },  // 1 콘텐츠 엔진
  { h: 0.42, r: 0.42 }, // 2 회사 설립
  { h: 0.36, r: 0.4 },  // 3 시장 지도
  { h: 0.34, r: 0.38 }, // 4 단위 경제성
  { h: 0.32, r: 0.36 }  // 5 사업계획
];
const PAD_Y = 0.16;
const GAP = 0.035;
const CYCLE = 15;          // 한 번 조립하고 머무는 초
const GROW = 0.1;          // 아이디어가 자라는 구간
const ASSEMBLE = 0.66;     // 여기까지 여섯 단이 다 붙는다
const IGNITE = 0.7;
const FADE = 0.93;
const EXHAUST = 90;

const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

export default function mount({ THREE, renderer, width, height, reducedMotion, isMobile, color }) {
  const C = {
    ink: new THREE.Color(color("--d-accent")),
    amber: new THREE.Color(color("--am")),
    line: new THREE.Color(color("--line-bright")),
    dim: new THREE.Color(color("--fg-4")),
    bg: new THREE.Color(color("--bg"))
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  const rig = new THREE.Group();
  scene.add(rig);

  const bin = [];
  const keep = (o) => { bin.push(o); return o; };

  /* --- 청사진 바닥: 격자 + 발사대 동심원 + 치수선 --- */
  const grid = new THREE.GridHelper(14, 28, C.line, C.line);
  grid.material.transparent = true;
  grid.material.opacity = 0.16;
  keep(grid.geometry); keep(grid.material);
  rig.add(grid);

  const padRings = [0.7, 1.05, 1.6, 2.3].map((rad, i) => {
    const g = keep(new THREE.RingGeometry(rad, rad + (i === 1 ? 0.03 : 0.012), 128));
    const m = keep(new THREE.MeshBasicMaterial({ color: i === 1 ? C.ink : C.line, transparent: true, opacity: i === 1 ? 0.8 : 0.35, side: THREE.DoubleSide }));
    const ring = new THREE.Mesh(g, m);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.005;
    rig.add(ring);
    return ring;
  });

  // 발사대 상판 (육각 기둥의 윤곽)
  const padGeo = keep(new THREE.CylinderGeometry(0.78, 0.86, PAD_Y, 6));
  const padEdge = keep(new THREE.EdgesGeometry(padGeo));
  const padMat = keep(new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: 0.7 }));
  const pad = new THREE.LineSegments(padEdge, padMat);
  pad.position.y = PAD_Y / 2;
  rig.add(pad);

  // 방사형 치수 눈금
  const tickPts = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r0 = 2.3, r1 = i % 4 === 0 ? 2.52 : 2.4;
    tickPts.push(new THREE.Vector3(Math.cos(a) * r0, 0.006, Math.sin(a) * r0), new THREE.Vector3(Math.cos(a) * r1, 0.006, Math.sin(a) * r1));
  }
  const tickGeo = keep(new THREE.BufferGeometry().setFromPoints(tickPts));
  const tickMat = keep(new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: 0.45 }));
  rig.add(new THREE.LineSegments(tickGeo, tickMat));

  /* --- 정비탑 (격자 구조물) --- */
  const tower = new THREE.Group();
  const towerH = 3.6;
  const tw = 0.42;
  const towerPts = [];
  const corners = [[-tw, -tw], [tw, -tw], [tw, tw], [-tw, tw]];
  corners.forEach(([x, z]) => towerPts.push(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, towerH, z)));
  for (let y = 0; y <= towerH + 1e-6; y += 0.45) {
    for (let i = 0; i < 4; i++) {
      const [x0, z0] = corners[i];
      const [x1, z1] = corners[(i + 1) % 4];
      towerPts.push(new THREE.Vector3(x0, y, z0), new THREE.Vector3(x1, y, z1));
      if (y + 0.45 <= towerH + 1e-6) towerPts.push(new THREE.Vector3(x0, y, z0), new THREE.Vector3(x1, y + 0.45, z1));
    }
  }
  const towerGeo = keep(new THREE.BufferGeometry().setFromPoints(towerPts));
  const towerMat = keep(new THREE.LineBasicMaterial({ color: C.line, transparent: true, opacity: 0.55 }));
  tower.add(new THREE.LineSegments(towerGeo, towerMat));
  tower.position.set(-1.45, 0, -0.35);
  rig.add(tower);

  // 정비탑에서 로켓으로 뻗는 팔 (단이 붙을 때 그 높이로 내려온다)
  const armGeo = keep(new THREE.BoxGeometry(1.0, 0.02, 0.02));
  const armMat = keep(new THREE.MeshBasicMaterial({ color: C.ink, transparent: true, opacity: 0.85 }));
  const arm = new THREE.Mesh(armGeo, armMat);
  arm.position.set(-0.95, 1, -0.17);
  arm.rotation.y = -0.33;
  rig.add(arm);

  /* --- 단 (스택) --- */
  let y = PAD_Y + 0.05;
  const stages = STAGES.map((s, i) => {
    const g = new THREE.Group();
    const edgeMat = keep(new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: 0.95 }));
    // 위·아래 테두리 + 세로 패널선 4개: 청사진처럼 읽히는 최소 선
    const lines = [];
    for (const yy of [-s.h / 2, s.h / 2]) {
      const rr = yy < 0 ? s.r : s.r * 0.97;
      for (let k = 0; k < 48; k++) {
        const a0 = (k / 48) * Math.PI * 2, a1 = ((k + 1) / 48) * Math.PI * 2;
        lines.push(new THREE.Vector3(Math.cos(a0) * rr, yy, Math.sin(a0) * rr), new THREE.Vector3(Math.cos(a1) * rr, yy, Math.sin(a1) * rr));
      }
    }
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.4 + i * 0.3;
      lines.push(new THREE.Vector3(Math.cos(a) * s.r, -s.h / 2, Math.sin(a) * s.r), new THREE.Vector3(Math.cos(a) * s.r * 0.97, s.h / 2, Math.sin(a) * s.r * 0.97));
    }
    const lg = keep(new THREE.BufferGeometry().setFromPoints(lines));
    g.add(new THREE.LineSegments(lg, edgeMat));

    // 부스터에는 지느러미 3개
    if (i === 0) {
      const finGeo = keep(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, s.h * 0.2, 0), new THREE.Vector3(0.36, -s.h / 2 - 0.12, 0),
        new THREE.Vector3(0.36, -s.h / 2 - 0.12, 0), new THREE.Vector3(0, -s.h / 2, 0)
      ]));
      for (let k = 0; k < 3; k++) {
        const fin = new THREE.LineSegments(finGeo, edgeMat);
        fin.position.x = 0;
        fin.rotation.y = (k / 3) * Math.PI * 2;
        const wrap = new THREE.Group();
        wrap.add(fin);
        fin.position.set(s.r, 0, 0);
        wrap.rotation.y = (k / 3) * Math.PI * 2 + 0.5;
        g.add(wrap);
      }
    }
    // 오른쪽으로 빠지는 치수 콜아웃 선
    const cg = keep(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(s.r + 0.06, 0, 0), new THREE.Vector3(s.r + 0.5 + (i % 2) * 0.18, 0, 0),
      new THREE.Vector3(s.r + 0.5 + (i % 2) * 0.18, -0.06, 0), new THREE.Vector3(s.r + 0.5 + (i % 2) * 0.18, 0.06, 0)
    ]));
    const cm = keep(new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: 0.6 }));
    const callout = new THREE.LineSegments(cg, cm);
    g.add(callout);

    const home = y + s.h / 2;
    y += s.h + GAP;
    // 날아오기 전 자리: 발사대 둘레 바닥에 흩어진 부품
    const a = (i / STAGES.length) * Math.PI * 2 + 0.9;
    const from = new THREE.Vector3(Math.cos(a) * 2.0, s.h / 2 + 0.02, Math.sin(a) * 2.0);
    rig.add(g);
    return { g, home, from, edgeMat, cm, s };
  });
  const stackTop = y;

  /* --- 노즈콘 + 아이디어 노드 --- */
  const coneEdge = keep(new THREE.EdgesGeometry(new THREE.ConeGeometry(0.36, 0.5, 10, 1, true), 1));
  bin.push(coneEdge);
  const coneLineMat = keep(new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: 0.9 }));
  const cone = new THREE.Group();
  cone.add(new THREE.LineSegments(coneEdge, coneLineMat));
  rig.add(cone);

  const ideaGeo = keep(new THREE.IcosahedronGeometry(0.2, 1));
  const ideaMat = keep(new THREE.MeshBasicMaterial({ color: C.amber, wireframe: true, transparent: true, opacity: 0.95 }));
  const idea = new THREE.Mesh(ideaGeo, ideaMat);
  rig.add(idea);
  const haloGeo = keep(new THREE.RingGeometry(0.28, 0.3, 64));
  const haloMat = keep(new THREE.MeshBasicMaterial({ color: C.amber, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
  const halo = new THREE.Mesh(haloGeo, haloMat);
  rig.add(halo);

  /* --- 점화: 노즐 불꽃 + 배기 입자 --- */
  const flameGeo = keep(new THREE.ConeGeometry(0.26, 0.7, 20, 1, true));
  const flameMat = keep(new THREE.MeshBasicMaterial({ color: C.amber, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.rotation.x = Math.PI;
  flame.position.y = PAD_Y + 0.02;
  rig.add(flame);

  const exGeo = keep(new THREE.BufferGeometry());
  const exPos = new Float32Array(EXHAUST * 3);
  exGeo.setAttribute("position", new THREE.BufferAttribute(exPos, 3));
  const exMat = keep(new THREE.PointsMaterial({ color: C.amber, size: isMobile ? 0.05 : 0.04, transparent: true, opacity: 0, depthWrite: false }));
  const exhaust = new THREE.Points(exGeo, exMat);
  rig.add(exhaust);
  const seeds = Array.from({ length: EXHAUST }, (_, i) => ({ a: (i * 2.399) % (Math.PI * 2), s: 0.4 + ((i * 37) % 100) / 100, ph: ((i * 53) % 100) / 100 }));

  /* --- 프레이밍 --- */
  let progress = 0;
  let wide = width > 900;
  const frame = (w, h) => {
    wide = w > 900;
    camera.aspect = w / h;
    const aspect = w / h;
    rig.position.set(wide ? 2.1 : 0, wide ? -1.15 : -0.35, 0);
    camera.userData.dist = wide ? 9.4 : aspect < 0.7 ? 14.5 : 11.5;
    camera.userData.lookY = wide ? 0.25 : 1.05;
    camera.updateProjectionMatrix();
  };
  frame(width, height);

  const tmp = new THREE.Vector3();
  const place = (t) => {
    const u = ((t / CYCLE) % 1 + 1) % 1;
    const ang = 0.55 + (reducedMotion ? 0 : Math.sin(t * 0.06) * 0.14) + progress * 0.35;
    const dist = camera.userData.dist;
    camera.position.set(Math.sin(ang) * dist + rig.position.x * 0.3, 3.0, Math.cos(ang) * dist);
    camera.lookAt(tmp.set(rig.position.x * 0.62, camera.userData.lookY, 0));

    const fadeOut = u > FADE ? 1 - (u - FADE) / (1 - FADE) : 1;

    // 단: 순서대로 날아와 쌓인다
    let topY = PAD_Y + 0.05;
    let attaching = -1;
    stages.forEach((st, i) => {
      const w0 = GROW + (i / STAGES.length) * (ASSEMBLE - GROW);
      const w1 = GROW + ((i + 1) / STAGES.length) * (ASSEMBLE - GROW);
      const k = ease((u - w0) / (w1 - w0));
      if (u >= w0 && u < w1) attaching = i;
      const lift = Math.sin(k * Math.PI) * 0.9;
      st.g.position.set(st.from.x * (1 - k), st.from.y + (st.home - st.from.y) * k + lift, st.from.z * (1 - k));
      st.g.rotation.y = (1 - k) * 1.4 + (reducedMotion ? 0 : t * 0.04);
      const placed = k >= 1;
      st.edgeMat.opacity = (placed ? 0.95 : 0.35 + k * 0.5) * fadeOut;
      st.edgeMat.color.copy(placed || k > 0.5 ? C.ink : C.dim);
      st.cm.opacity = (placed ? 0.6 : 0) * fadeOut;
      if (k > 0) topY = Math.max(topY, st.g.position.y + st.s.h / 2);
      if (placed) topY = Math.max(topY, st.home + st.s.h / 2);
    });

    // 정비탑 팔이 지금 붙는 단의 높이를 따라간다
    const armY = attaching >= 0 ? stages[attaching].home : stackTop - 0.2;
    arm.position.y += (armY - arm.position.y) * (reducedMotion ? 1 : 0.08);

    // 아이디어: 발사대에서 자라고, 쌓이는 스택 꼭대기로 밀려 올라간다
    const grow = ease(u / GROW);
    const assembled = u >= ASSEMBLE;
    const coneK = ease((u - ASSEMBLE + 0.04) / 0.06);
    const coneY = stackTop + 0.25;
    cone.position.set(0, coneY + (1 - coneK) * 0.8, 0);
    cone.scale.setScalar(Math.max(0.001, coneK));
    coneLineMat.opacity = 0.9 * fadeOut;
    const ideaY = assembled ? coneY + 0.38 + (1 - coneK) * 0.6 : topY + 0.32;
    idea.position.set(0, ideaY, 0);
    const pulse = reducedMotion ? 0 : Math.sin(t * 2.4) * 0.06;
    idea.scale.setScalar(Math.max(0.001, grow * (1 + pulse)) * fadeOut + 0.001);
    idea.rotation.y = t * 0.6;
    idea.rotation.x = t * 0.25;
    halo.position.copy(idea.position);
    halo.lookAt(camera.position);
    halo.scale.setScalar(1 + (reducedMotion ? 0 : (t * 0.8) % 1) * 0.8);
    haloMat.opacity = 0.55 * grow * fadeOut * (reducedMotion ? 1 : 1 - ((t * 0.8) % 1));

    // 점화
    const ig = u >= IGNITE ? ease((u - IGNITE) / 0.06) * fadeOut : 0;
    flame.visible = exhaust.visible = ig > 0.01;
    flameMat.opacity = ig * (0.55 + (reducedMotion ? 0 : Math.sin(t * 31) * 0.12));
    flame.scale.set(1, 0.8 + ig * 0.5 + (reducedMotion ? 0 : Math.sin(t * 23) * 0.08), 1);
    flame.position.y = PAD_Y + 0.05 - 0.35 * flame.scale.y;
    exMat.opacity = ig * 0.85;
    for (let i = 0; i < EXHAUST; i++) {
      const sd = seeds[i];
      const q = reducedMotion ? sd.ph : ((t * 0.9 * sd.s + sd.ph) % 1);
      const r = 0.2 + q * 1.6 * sd.s;
      exPos[i * 3] = Math.cos(sd.a) * r;
      exPos[i * 3 + 1] = 0.04 + Math.sin(q * Math.PI) * 0.22 * sd.s;
      exPos[i * 3 + 2] = Math.sin(sd.a) * r;
    }
    exGeo.attributes.position.needsUpdate = true;

    padMat.color.copy(ig > 0.1 ? C.amber : C.ink);
    padRings[1].material.opacity = 0.5 + ig * 0.45;
    padRings.forEach((r, i) => { r.rotation.z = reducedMotion ? 0 : t * (i % 2 ? 0.05 : -0.03); });
  };

  // 모션 줄이기: 다 쌓이고 점화한 순간 한 장
  const STILL_T = CYCLE * 0.8;

  return {
    render(time) {
      place(reducedMotion ? STILL_T : time);
      renderer.render(scene, camera);
    },
    resize(w, h) { frame(w, h); },
    setProgress(p) { progress = p; },
    dispose() { bin.forEach((d) => d.dispose?.()); }
  };
}
