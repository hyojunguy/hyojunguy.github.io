/* Agent CompanyOS — 아이소메트릭 회사 층.
   네 개의 부서 방(세무·회계·인사·운영)에서 에이전트가 서류를 들고 직교 경로로 움직인다.
   가운데 승인 게이트를 지나야 서류가 승인색으로 바뀌고, 일부는 뒤쪽 증거 원장 탑에 블록을 쌓는다.
   위에 떠 있는 Personal CEO 콘솔은 로드맵이라 점선·반투명으로만 그린다.
   모션 언어: 사무적이고 끊어지는 이동(직선 구간 + 정지), 카메라는 직교 투영. 색은 전부 토큰. */

import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const ROOM_HALF = 2.2;
const ROOM_C = 3;
const PLATE = 5.9;
const SPEED = 1.5;
const LEDGER_Z = -5.25;
const LEDGER_MAX = 13;
const DEG = Math.PI / 180;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ROOMS = [
  { key: "tax", ko: "세무 / TAX", en: "TAX", sx: -1, sz: -1 },
  { key: "acc", ko: "회계 / ACCT", en: "ACCOUNTING", sx: 1, sz: -1 },
  { key: "hr", ko: "인사 / HR", en: "HR", sx: -1, sz: 1 },
  { key: "ops", ko: "운영 / OPS", en: "OPS", sx: 1, sz: 1 }
];
const DESKS = [[-1.05, -0.95], [0.95, -1.1], [-0.55, 1.05], [1.1, 0.75]];

/* 스텝별 카메라·강조 목표. -1 = 히어로(전경) */
const STEPS = {
  "-1": { lx: 0, ly: 0, lz: 0, zoom: 1, theta: 45, phi: 33, rooms: [0, 0, 0, 0], gate: 0, ledger: 0, ceo: 0.22 },
  0: { lx: 1.4, ly: 0, lz: 1.4, zoom: 1.12, theta: 40, phi: 33, rooms: [0, 0, 0, 1], gate: 0, ledger: 0, ceo: 0.12 },
  1: { lx: 0, ly: 0, lz: -2.2, zoom: 1.12, theta: 48, phi: 35, rooms: [1, 1, 0, 0], gate: 0, ledger: 0, ceo: 0.12 },
  2: { lx: 0, ly: 0.4, lz: 0, zoom: 1.32, theta: 42, phi: 30, rooms: [0, 0, 0, 0], gate: 1, ledger: 0, ceo: 0.12 },
  3: { lx: 0, ly: 0.8, lz: -3.6, zoom: 1.3, theta: 52, phi: 30, rooms: [0, 0, 0, 0], gate: 0.3, ledger: 1, ceo: 0.12 },
  4: { lx: 0, ly: 2.2, lz: 0, zoom: 0.86, theta: 45, phi: 40, rooms: [0.45, 0.45, 0.45, 0.45], gate: 0.3, ledger: 0.3, ceo: 1 }
};

export default function mount(ctx) {
  const { THREE, renderer, reducedMotion, isMobile, lang, accent, color } = ctx;
  const C = {
    acc: accent,
    bg2: color("--bg-2"),
    bg3: color("--bg-3"),
    line: color("--line"),
    lineB: color("--line-bright"),
    fg: color("--fg"),
    fg2: color("--fg-2"),
    fg3: color("--fg-3"),
    cy: color("--cy"),
    road: color("--st-roadmap")
  };
  const rand = rng(20261215);
  const disposables = [];
  const track = (o) => (disposables.push(o), o);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);

  /* ---------- 빛: 늦은 오후 사무실. 따뜻한 키 + 차가운 림 ---------- */
  scene.add(new THREE.AmbientLight(new THREE.Color(C.fg), 1.5));
  const key = new THREE.DirectionalLight(new THREE.Color(C.acc), 2.4);
  key.position.set(6, 10, 3);
  scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color(C.cy), 0.7);
  rim.position.set(-7, 5, -6);
  scene.add(rim);

  /* ---------- 재질 ---------- */
  const lam = (c, extra = {}) => track(new THREE.MeshLambertMaterial({ color: new THREE.Color(c), ...extra }));
  const basic = (c, extra = {}) => track(new THREE.MeshBasicMaterial({ color: new THREE.Color(c), ...extra }));
  const M = {
    plate: lam(C.bg2),
    floor: lam(C.bg3),
    wall: lam(C.lineB),
    desk: lam(C.line),
    agent: lam(C.fg2),
    head: lam(C.fg),
    paper: basic(C.fg),
    approved: basic(C.acc),
    screen: basic(C.acc, { transparent: true, opacity: 0.75 }),
    block: lam(C.bg3, { emissive: new THREE.Color(C.acc), emissiveIntensity: 0.12 }),
    edge: track(new THREE.LineBasicMaterial({ color: new THREE.Color(C.lineB) })),
    edgeAcc: track(new THREE.LineBasicMaterial({ color: new THREE.Color(C.acc), transparent: true, opacity: 0.9 })),
    grid: track(new THREE.LineBasicMaterial({ color: new THREE.Color(C.line), transparent: true, opacity: 0.55 }))
  };
  const geo = (g) => track(g);
  const box = (w, h, d) => geo(new THREE.BoxGeometry(w, h, d));

  /* ---------- 정적 기하: 재질별로 하나로 합친다 (드로콜 최소화) ---------- */
  const world = new THREE.Group();
  scene.add(world);
  const bins = new Map();
  const edgeGeos = [];
  const put = (mat, g, x, y, z, edges = true) => {
    g.translate(x, y, z);
    if (!bins.has(mat)) bins.set(mat, []);
    bins.get(mat).push(g);
    if (edges) edgeGeos.push(new THREE.EdgesGeometry(g));
    return g;
  };

  put(M.plate, new THREE.BoxGeometry(PLATE * 2, 0.3, PLATE * 2), 0, -0.15, 0);
  {
    const pts = [];
    for (let i = -PLATE; i <= PLATE + 1e-6; i += 0.9833) {
      pts.push(i, 0.002, -PLATE, i, 0.002, PLATE, -PLATE, 0.002, i, PLATE, 0.002, i);
    }
    const g = geo(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    world.add(new THREE.LineSegments(g, M.grid));
  }

  /* ---------- 라벨 스프라이트 ---------- */
  const label = (text, hex, w = 3.4) => {
    const cv = document.createElement("canvas");
    cv.width = 768;
    cv.height = 128;
    const g = cv.getContext("2d");
    g.font = "500 50px 'JetBrains Mono', ui-monospace, monospace";
    g.fillStyle = hex;
    g.textBaseline = "middle";
    g.fillText(text, 12, 64);
    const tex = track(new THREE.CanvasTexture(cv));
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false })));
    sp.scale.set(w, w / 6, 1);
    sp.center.set(0, 0.5);
    sp.renderOrder = 2;
    sp.userData.tw = Math.min(1, (g.measureText(text).width + 12) / cv.width);
    return sp;
  };

  /* ---------- 방 ---------- */
  const glowGeo = geo(new THREE.PlaneGeometry(ROOM_HALF * 2 - 0.1, ROOM_HALF * 2 - 0.1));
  const WH = 0.95;
  const rooms = ROOMS.map((r, i) => {
    const cx = r.sx * ROOM_C;
    const cz = r.sz * ROOM_C;
    put(M.floor, new THREE.BoxGeometry(ROOM_HALF * 2, 0.08, ROOM_HALF * 2), cx, 0.04, cz);
    const glow = new THREE.Mesh(glowGeo, basic(C.acc, { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(cx, 0.09, cz);
    world.add(glow);
    // 카메라 반대편(-x, -z) 벽만 세운다: 절개도
    put(M.wall, new THREE.BoxGeometry(ROOM_HALF * 2, WH, 0.08), cx, WH / 2 + 0.08, cz - ROOM_HALF);
    const xWall = (len, z) => put(M.wall, new THREE.BoxGeometry(0.08, WH, len), cx - ROOM_HALF, WH / 2 + 0.08, cz + z);
    if (r.sx > 0) {
      const seg = ROOM_HALF - 0.6; // 복도에서 들어오는 문 자리
      xWall(seg, -ROOM_HALF + seg / 2);
      xWall(seg, ROOM_HALF - seg / 2);
    } else {
      xWall(ROOM_HALF * 2, 0);
    }
    DESKS.slice(0, 3).forEach(([dx, dz]) => {
      put(M.desk, new THREE.BoxGeometry(0.9, 0.34, 0.52), cx + dx, 0.25, cz + dz, false);
      put(M.screen, new THREE.BoxGeometry(0.5, 0.3, 0.04), cx + dx, 0.58, cz + dz - 0.18, false);
    });
    // 라벨은 방 앞쪽 모서리 바닥에 눕히듯 둔다 (벽·콘솔과 겹치지 않게)
    const lb = label(lang === "en" ? r.en : r.ko, C.fg3, 3.2);
    lb.position.set(cx - ROOM_HALF + 0.2, 0.25, cz + ROOM_HALF - 0.35);
    world.add(lb);
    return { ...r, i, cx, cz, glow, lb, lbW: 3.2 };
  });

  /* ---------- 승인 게이트 (가운데) ---------- */
  [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]].forEach(([x, z]) =>
    put(M.wall, new THREE.BoxGeometry(0.09, 1.25, 0.09), x, 0.625, z, false)
  );
  const ringMat = basic(C.acc, { transparent: true, opacity: 0.5 });
  const ring = new THREE.Mesh(geo(new THREE.TorusGeometry(0.78, 0.035, 6, 40)), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 1.3;
  world.add(ring);
  const padMat = basic(C.acc, { transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending });
  const pad = new THREE.Mesh(geo(new THREE.CircleGeometry(0.75, 32)), padMat);
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.01;
  world.add(pad);

  /* 정적 기하를 합친다 */
  bins.forEach((list, mat) => {
    const merged = geo(mergeGeometries(list, false));
    list.forEach((g) => g.dispose());
    world.add(new THREE.Mesh(merged, mat));
  });
  {
    const merged = geo(mergeGeometries(edgeGeos, false));
    edgeGeos.forEach((g) => g.dispose());
    world.add(new THREE.LineSegments(merged, M.edge));
  }

  /* ---------- 증거 원장 탑 (뒤쪽 복도 끝): 인스턴스 + 합친 테두리 ---------- */
  const STEP_Y = 0.27;
  const blockGeo = box(0.78, 0.2, 0.78);
  const blocks = new THREE.InstancedMesh(blockGeo, M.block, LEDGER_MAX);
  const blockEdgeList = [];
  const tmp = new THREE.Object3D();
  for (let i = 0; i < LEDGER_MAX; i++) {
    tmp.position.set(0, 0.12 + i * STEP_Y, LEDGER_Z);
    tmp.updateMatrix();
    blocks.setMatrixAt(i, tmp.matrix);
    const e = new THREE.EdgesGeometry(blockGeo);
    e.translate(0, 0.12 + i * STEP_Y, LEDGER_Z);
    blockEdgeList.push(e);
  }
  world.add(blocks);
  const blockEdgesGeo = geo(mergeGeometries(blockEdgeList, false));
  blockEdgeList.forEach((g) => g.dispose());
  const perBlock = blockEdgesGeo.attributes.position.count / LEDGER_MAX;
  world.add(new THREE.LineSegments(blockEdgesGeo, M.edgeAcc));
  const chainPts = [];
  for (let i = 0; i < LEDGER_MAX - 1; i++) chainPts.push(0.46, 0.22 + i * STEP_Y, LEDGER_Z + 0.46, 0.46, 0.39 + i * STEP_Y, LEDGER_Z + 0.46);
  const chainGeo = geo(new THREE.BufferGeometry());
  chainGeo.setAttribute("position", new THREE.Float32BufferAttribute(chainPts, 3));
  world.add(new THREE.LineSegments(chainGeo, M.edgeAcc));
  const ledLabel = label(lang === "en" ? "LEDGER" : "원장 / LEDGER", C.fg3, 2.8);
  ledLabel.center.set(1, 0.5);
  ledLabel.position.set(-0.55, 0.3, LEDGER_Z + 0.4);
  // 캔버스 왼쪽 정렬 텍스트라 오른쪽 기준점을 쓰면 빈 여백이 생긴다: 텍스트 폭만큼 잘라 쓴다
  {
    const m = ledLabel.material.map.image.getContext("2d").measureText(lang === "en" ? "LEDGER" : "원장 / LEDGER").width + 24;
    const k = m / 768;
    ledLabel.material.map.repeat.set(k, 1);
    ledLabel.scale.set(2.8 * k, 2.8 / 6, 1);
  }
  world.add(ledLabel);
  let ledgerCount = 6;
  const setLedger = (n) => {
    ledgerCount = n;
    blocks.count = n;
    blockEdgesGeo.setDrawRange(0, n * perBlock);
    chainGeo.setDrawRange(0, Math.max(0, n - 1) * 2);
  };
  setLedger(ledgerCount);

  /* ---------- Personal CEO 콘솔 (로드맵: 점선·반투명) ---------- */
  const ceo = new THREE.Group();
  ceo.position.y = 5.4;
  const roadMat = track(new THREE.LineDashedMaterial({ color: new THREE.Color(C.road), dashSize: 0.22, gapSize: 0.16, transparent: true, opacity: 0.3 }));
  {
    const pts = [];
    const ringPts = (r, seg) => {
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2;
        const a1 = ((i + 1) / seg) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a0) * r, 0, Math.sin(a0) * r), new THREE.Vector3(Math.cos(a1) * r, 0, Math.sin(a1) * r));
      }
    };
    ringPts(2.4, 72);
    ringPts(1.5, 48);
    rooms.forEach((r) => pts.push(new THREE.Vector3(r.cx * 0.5, 0, r.cz * 0.5), new THREE.Vector3(r.cx, -4.4, r.cz)));
    const lines = new THREE.LineSegments(geo(new THREE.BufferGeometry().setFromPoints(pts)), roadMat);
    lines.computeLineDistances();
    ceo.add(lines);
  }
  const consoleBox = new THREE.Mesh(box(2.1, 0.06, 1.1), basic(C.road, { transparent: true, opacity: 0.1, depthWrite: false }));
  consoleBox.position.y = 0.35;
  ceo.add(consoleBox);
  const ceoLabel = label(lang === "en" ? "PERSONAL CEO / ROADMAP" : "PERSONAL CEO / 로드맵", C.road, 4.4);
  ceoLabel.position.set(1.4, 0.7, 1.6);
  ceo.add(ceoLabel);
  scene.add(ceo);

  /* ---------- 에이전트: 몸·머리·서류 각각 인스턴스 하나 ---------- */
  const agentCount = isMobile ? 6 : 9;
  const bodies = new THREE.InstancedMesh(geo(new THREE.CylinderGeometry(0.15, 0.17, 0.36, 10)), M.agent, agentCount);
  const heads = new THREE.InstancedMesh(geo(new THREE.SphereGeometry(0.11, 12, 8)), M.head, agentCount);
  const docs = new THREE.InstancedMesh(box(0.3, 0.025, 0.4), M.paper, agentCount);
  world.add(bodies, heads, docs);
  const paperC = new THREE.Color(C.fg);
  const approvedC = new THREE.Color(C.acc);
  const deskPoint = (room, k) => {
    const [dx, dz] = DESKS[k];
    return [room.cx + dx, room.cz + dz + 0.48];
  };
  const routeFor = (a) => {
    const from = rooms[a.room];
    const toIdx = (a.room + 1 + Math.floor(rand() * 3)) % 4;
    const to = rooms[toIdx];
    const lane = a.lane;
    const [fx] = deskPoint(from, a.desk);
    const desk2 = Math.floor(rand() * 3);
    const [tx, tz] = deskPoint(to, desk2);
    const wps = [
      { x: fx, z: from.cz },
      { x: lane, z: from.cz },
      { x: lane, z: 0, gate: true }
    ];
    if (rand() < 0.45) wps.push({ x: lane, z: LEDGER_Z + 0.75, ledger: true });
    wps.push({ x: lane, z: to.cz }, { x: tx, z: to.cz }, { x: tx, z: tz, desk: true });
    a.room = toIdx;
    a.desk = desk2;
    return wps;
  };
  const agents = [];
  for (let i = 0; i < agentCount; i++) {
    const room = i % 4;
    const desk = Math.floor(i / 4) % 3;
    const [x, z] = deskPoint(rooms[room], desk);
    agents.push({ x, z, rot: 0, spin: 0, approved: false, room, desk, lane: ((i % 3) - 1) * 0.2, wps: [], wi: 0, wait: 0.4 + rand() * 2.2 });
  }
  const syncAgents = () => {
    agents.forEach((a, i) => {
      tmp.rotation.set(0, a.rot, 0);
      tmp.position.set(a.x, 0.26, a.z);
      tmp.updateMatrix();
      bodies.setMatrixAt(i, tmp.matrix);
      tmp.position.y = 0.55;
      tmp.updateMatrix();
      heads.setMatrixAt(i, tmp.matrix);
      tmp.rotation.set(0, a.rot + a.spin, 0);
      tmp.position.y = 0.78;
      tmp.updateMatrix();
      docs.setMatrixAt(i, tmp.matrix);
      docs.setColorAt(i, a.approved ? approvedC : paperC);
    });
    bodies.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;
    docs.instanceMatrix.needsUpdate = true;
    docs.instanceColor.needsUpdate = true;
  };

  let gateFlash = 0;
  let ledgerFlash = 0;

  const stepAgent = (a, dt) => {
    if (a.wait > 0) {
      a.wait -= dt;
      a.spin += dt * 2.4; // 책상에서 처리 중
      return;
    }
    if (a.wi >= a.wps.length) {
      a.wps = routeFor(a);
      a.wi = 0;
      a.approved = false;
      a.spin = 0;
    }
    const w = a.wps[a.wi];
    const dx = w.x - a.x;
    const dz = w.z - a.z;
    const d = Math.hypot(dx, dz);
    const s = SPEED * dt;
    if (d <= s) {
      a.x = w.x;
      a.z = w.z;
      a.wi++;
      if (w.gate) {
        a.wait = 0.55;
        a.approved = true;
        gateFlash = 1;
      } else if (w.ledger) {
        a.wait = 0.35;
        ledgerFlash = 1;
        setLedger(ledgerCount >= LEDGER_MAX ? 4 : ledgerCount + 1);
      } else if (w.desk) {
        a.wait = 1 + rand() * 1.4;
      }
    } else {
      a.x += (dx / d) * s;
      a.z += (dz / d) * s;
      a.rot = Math.atan2(dx, dz);
    }
  };

  // 모션 줄이기: 움직이지 않는 한 장. 몇몇은 복도·게이트·원장 앞에 세워 둔다.
  if (reducedMotion) {
    const poses = [[0.2, 1.6, true], [-0.2, 0, true], [0, LEDGER_Z + 0.8, true], [-0.2, -2.6, false]];
    poses.slice(0, Math.min(poses.length, agents.length)).forEach(([x, z, ok], i) => Object.assign(agents[i], { x, z, approved: ok }));
    setLedger(8);
  }
  syncAgents();

  /* ---------- 카메라 ---------- */
  let W = ctx.width;
  let H = ctx.height;
  let step = -1;
  let progress = 0;
  const cur = { ...STEPS["-1"], rooms: [0, 0, 0, 0] };
  const target = () => STEPS[String(step)] || STEPS["-1"];

  const frustum = () => {
    const a = W / H;
    const portrait = a < 1.05;
    const S = portrait ? 19 / a : 14.5;
    const hh = S / 2;
    const hw = hh * a;
    let shiftX = 0;
    let shiftY = 0;
    // 좁은 화면은 무대가 글 위의 띠라 가운데에 둔다. 넓은 화면은 글 오른쪽으로 민다.
    if (W >= 900 && !portrait) shiftX = (0.7 - 0.5) * 2 * hw;
    else if (portrait) shiftY = (0.5 - (step >= 0 ? 0.26 : 0.24)) * 2 * hh;
    camera.left = -hw - shiftX;
    camera.right = hw - shiftX;
    camera.top = hh - shiftY;
    camera.bottom = -hh - shiftY;
    camera.zoom = cur.zoom;
    camera.updateProjectionMatrix();
  };

  const place = (time) => {
    const drift = reducedMotion ? 0 : Math.sin(time * 0.09) * 2.5;
    const th = (cur.theta + drift + (step >= 0 ? (progress - 0.5) * 14 : 0)) * DEG;
    const ph = cur.phi * DEG;
    const R = 40;
    camera.position.set(
      cur.lx + Math.cos(ph) * Math.sin(th) * R,
      cur.ly + Math.sin(ph) * R,
      cur.lz + Math.cos(ph) * Math.cos(th) * R
    );
    camera.lookAt(cur.lx, cur.ly, cur.lz);
  };

  const ease = (k) => {
    const t = target();
    for (const f of ["lx", "ly", "lz", "zoom", "theta", "phi", "gate", "ledger", "ceo"]) cur[f] += (t[f] - cur[f]) * k;
    for (let i = 0; i < 4; i++) cur.rooms[i] += (t.rooms[i] - cur.rooms[i]) * k;
  };

  const applyLevels = (time) => {
    const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(time * 3.2);
    rooms.forEach((r, i) => (r.glow.material.opacity = cur.rooms[i] * (0.16 + 0.08 * pulse)));
    ringMat.opacity = 0.35 + 0.55 * Math.max(cur.gate * (0.6 + 0.4 * pulse), gateFlash);
    padMat.opacity = 0.08 + 0.3 * Math.max(cur.gate, gateFlash * 0.8);
    M.block.emissiveIntensity = 0.04 + 0.4 * Math.max(cur.ledger * (0.7 + 0.3 * pulse), ledgerFlash * 0.7);
    roadMat.opacity = 0.18 + 0.72 * cur.ceo;
    ceoLabel.material.opacity = Math.max(0, (cur.ceo - 0.3) / 0.7);
    consoleBox.material.opacity = 0.05 + 0.18 * cur.ceo;
    ceo.position.y = 5.4 + (reducedMotion ? 0 : Math.sin(time * 0.6) * 0.08);
    ceo.rotation.y = reducedMotion ? 0.3 : time * 0.05;
  };

  /* ---------- 라벨 가림 처리 ----------
     방 라벨이 스텝 카드나 HUD 칩 아래로 들어가면 숨긴다(반투명 카드 너머로 비치지 않게).
     라벨 앵커를 화면 좌표로 투영해 카드·칩의 사각형과 겹치는지 본다. */
  const v3 = new THREE.Vector3();
  const blockers = () => {
    const out = [];
    document.querySelectorAll(".cos-hero .dv-hero__copy > *, .cos-hud").forEach((n) => {
      const b = n.getBoundingClientRect();
      if (b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < innerHeight) out.push(b);
    });
    return out;
  };
  const occlude = () => {
    const cv = renderer.domElement.getBoundingClientRect();
    if (!cv.width) return;
    const rects = blockers();
    const pxPerUnit = (cv.width * camera.zoom) / (camera.right - camera.left);
    for (const r of rooms) {
      r.lb.getWorldPosition(v3).project(camera);
      const x0 = cv.left + ((v3.x + 1) / 2) * cv.width;
      const yc = cv.top + ((1 - v3.y) / 2) * cv.height;
      const w = r.lbW * r.lb.userData.tw * pxPerUnit; // 캔버스 폭 중 실제 글자가 차지하는 비율
      const h = (r.lbW / 6) * pxPerUnit;
      const box = { l: x0, r: x0 + w, t: yc - h / 2, b: yc + h / 2 };
      const hit = rects.some((b) => box.l < b.right + 6 && box.r > b.left - 6 && box.t < b.bottom + 6 && box.b > b.top - 6);
      const goal = hit ? 0 : 1;
      const m = r.lb.material;
      m.opacity += (goal - m.opacity) * (reducedMotion ? 1 : 0.25);
      r.lb.visible = m.opacity > 0.02;
    }
  };

  frustum();
  place(0);

  return {
    render(time, dt) {
      if (!reducedMotion) {
        for (const a of agents) stepAgent(a, dt);
        syncAgents();
        gateFlash = Math.max(0, gateFlash - dt * 1.6);
        ledgerFlash = Math.max(0, ledgerFlash - dt * 1.4);
        ease(1 - Math.exp(-dt * 2.6));
      } else {
        ease(1);
      }
      frustum();
      place(time);
      applyLevels(time);
      camera.updateMatrixWorld();
      occlude();
      renderer.render(scene, camera);
    },
    resize(w, h) {
      W = w;
      H = h;
      frustum();
    },
    setProgress(p) {
      progress = p;
    },
    setStep(s) {
      step = Number.isFinite(s) ? Math.max(-1, Math.min(4, s)) : -1;
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    }
  };
}
