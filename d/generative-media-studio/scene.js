/* Generative Media Studio — 밤의 사운드 스테이지.
   콘티 보드의 패널이 샷이 되어 무대 위로 날아가고, 턴테이블 위 캐릭터가 돌고,
   음악 파형 링이 뛰고, 마지막에 모니터가 검수 프레임을 띄운다.
   모든 지오메트리는 절차적으로 만든다. 색은 CSS 토큰에서만 온다 (ctx.color). */

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* 렌즈: 풀프레임 세로 24mm 기준 수직 화각 */
export const lensFov = (mm) => (2 * Math.atan(24 / (2 * mm)) * 180) / Math.PI;
/* 카메라-피사체 거리는 렌즈와 무관하게 고정한다. 그래야 초점거리가 실제로 프레이밍을 바꾼다
   (24mm 와이드 ~ 85mm 허리 위). 이동(돌리·크레인)만 거리를 바꾼다. */
export const SHOT_DIST = 4.4;
export const lensDist = () => SHOT_DIST;
/* 렌즈별 시선 높이: 긴 렌즈일수록 가슴 쪽을 본다 */
const lensAim = (mm) => (mm >= 85 ? 1.55 : mm >= 50 ? 1.2 : 1.05);
/* 데모에서 피사체가 카메라 축에 대해 돌아서는 각도: 3/4 측면이라 앞뒤로 움직이는 팔다리가 읽힌다 */
const DEMO_FACE = -0.85;

/* 아키타입 포즈 (라디안, 앞쪽이 +) */
const POSES = {
  sprinter: { lean: 0.6, lS: -1.05, lE: 1.4, rS: 1.25, rE: 1.2, lH: 1.25, lK: 1.5, rH: -0.6, rK: 0.35, armOut: 0.08, y: -0.1 },
  boxer:    { lean: 0.18, lS: 0.95, lE: 2.45, rS: 0.7, rE: 2.55, lH: 0.35, lK: 0.45, rH: -0.3, rK: 0.45, armOut: 0.32, y: -0.08 },
  climber:  { lean: 0.05, lS: 2.85, lE: 0.3, rS: 2.2, rE: 0.9, lH: 1.25, lK: 1.7, rH: -0.05, rK: 0.15, armOut: 0.12, y: 0.12 }
};

/* 조명 프리셋: [키, 림, 반구, 빔 불투명도] 강도 */
const LIGHTS = {
  tungsten: { key: 3.2, rim: 2.4, hemi: 0.45, beam: 0.07, keyTone: "tungsten" },
  neon:     { key: 0.7, rim: 5.0, hemi: 0.25, beam: 0.04, keyTone: "cool" },
  overcast: { key: 1.0, rim: 0.5, hemi: 1.9,  beam: 0.0,  keyTone: "cool" }
};

/* 스토리 카메라 키프레임: [진행률, 위치, 시선, fov] */
const KEYS = [
  [0.0,  [8.2, 3.1, 7.4],  [0.3, 1.3, 0],     38],
  [0.1,  [-2.6, 2.3, 2.2], [-4.9, 2.1, -2.7], 40],
  [0.38, [2.4, 1.5, 5.4],  [0, 1.15, 0],      30],
  [0.64, [0.4, 0.5, 4.6],  [0, 1.0, 0],       46],
  [0.9,  [1.0, 2.1, 3.4],  [4.6, 2.1, -2.2],  38],
  [1.0,  [1.2, 2.1, 3.2],  [4.6, 2.1, -2.2],  36]
];

function sketchPanel(THREE, i, ink, paper, accent) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 160;
  const g = c.getContext("2d");
  g.fillStyle = paper; g.fillRect(0, 0, 256, 160);
  g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(6, 6, 244, 148);
  g.lineWidth = 2; g.lineCap = "round";
  const hz = 104 - (i % 3) * 14;
  g.beginPath(); g.moveTo(12, hz); g.lineTo(244, hz); g.stroke();
  // 인물 실루엣 (막대 인형)
  const x = 70 + i * 22, s = i % 2 ? 0.8 : 1.1;
  g.beginPath(); g.arc(x, hz - 62 * s, 9 * s, 0, Math.PI * 2); g.stroke();
  g.beginPath();
  g.moveTo(x, hz - 52 * s); g.lineTo(x + 4, hz - 24 * s);
  g.lineTo(x - 10, hz); g.moveTo(x + 4, hz - 24 * s); g.lineTo(x + 16, hz);
  g.moveTo(x + 1, hz - 46 * s); g.lineTo(x + 18, hz - 34 * s); g.moveTo(x + 1, hz - 46 * s); g.lineTo(x - 14, hz - 38 * s);
  g.stroke();
  // 카메라 무브 화살표
  g.strokeStyle = accent; g.lineWidth = 3;
  g.beginPath();
  if (i % 3 === 0) { g.moveTo(180, 40); g.lineTo(230, 40); g.lineTo(222, 33); g.moveTo(230, 40); g.lineTo(222, 47); }
  else if (i % 3 === 1) { g.arc(196, 52, 22, Math.PI * 0.9, Math.PI * 0.1, true); }
  else { g.moveTo(214, 70); g.lineTo(214, 24); g.lineTo(207, 32); g.moveTo(214, 24); g.lineTo(221, 32); }
  g.stroke();
  g.fillStyle = ink; g.font = "600 15px ui-monospace, monospace";
  g.fillText(`SH ${String(i + 1).padStart(2, "0")}`, 14, 146);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ctx.frame: "hero"(기본, 글 단을 피해 무대를 옆으로 민다) | "full"(체험관 무대처럼 화면 전체가 프레임)
   ctx.startMode: "story" | "demo"   ctx.autoplay: 히어로에서 스크롤 없이 콘티 → 무대 → 검수 순으로 천천히 오간다 */
export default function mount({ THREE, renderer, width, height, reducedMotion, isMobile, accent, color, frame = "hero", startMode = "story", autoplay = false }) {
  const C = (v) => new THREE.Color(color(v));
  const col = {
    accent: new THREE.Color(accent),
    bg: C("--bg"), bg2: C("--bg-2"), bg3: C("--bg-3"),
    fg: C("--fg"), fg3: C("--fg-3"), fg4: C("--fg-4"),
    tungsten: C("--gm-tungsten"), cool: C("--gm-cool"), ok: C("--ok")
  };
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = col.bg.clone();
  scene.fog = new THREE.Fog(col.bg.clone(), 11, 28);
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
  const disposables = [];
  const keep = (o) => (disposables.push(o), o);

  /* ---------- 무대: 바닥 + 사이클로라마 ---------- */
  const floor = new THREE.Mesh(keep(new THREE.CircleGeometry(14, 64)), keep(new THREE.MeshLambertMaterial({ color: col.bg2 })));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const cyc = new THREE.Mesh(
    keep(new THREE.CylinderGeometry(10, 10, 9, 64, 1, true, Math.PI * 0.45, Math.PI * 1.1)),
    keep(new THREE.MeshLambertMaterial({ color: col.bg3, side: THREE.BackSide }))
  );
  cyc.position.set(0, 4.5, 0);
  scene.add(cyc);

  // 바닥 테이프 마크 (액센트 T 자)
  const tapeMat = keep(new THREE.MeshBasicMaterial({ color: col.accent, transparent: true, opacity: 0.75 }));
  const tapeGeo = keep(new THREE.PlaneGeometry(0.42, 0.05));
  [[2.6, 2.4], [-2.2, 3.1], [3.6, -0.6], [-3.4, 0.8]].forEach(([x, z], i) => {
    const a = new THREE.Mesh(tapeGeo, tapeMat); a.rotation.x = -Math.PI / 2; a.rotation.z = i * 0.7; a.position.set(x, 0.01, z);
    const b = a.clone(); b.rotation.z += Math.PI / 2; b.scale.x = 0.6;
    scene.add(a, b);
  });

  /* ---------- 턴테이블 + 캐릭터 ---------- */
  const table = new THREE.Group();
  scene.add(table);
  const disc = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.45, 1.5, 0.14, 64)), keep(new THREE.MeshLambertMaterial({ color: col.bg3 })));
  disc.position.y = 0.07;
  table.add(disc);
  const rim = new THREE.Mesh(keep(new THREE.TorusGeometry(1.48, 0.018, 8, 96)), keep(new THREE.MeshBasicMaterial({ color: col.accent })));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.145;
  table.add(rim);

  const skin = keep(new THREE.MeshLambertMaterial({ color: col.fg }));
  const capsule = (r, len) => keep(new THREE.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 6, 12));
  function limb(len, r) {
    const root = new THREE.Group();
    const m = new THREE.Mesh(capsule(r, len), skin); m.position.y = -len / 2; root.add(m);
    const end = new THREE.Group(); end.position.y = -len; root.add(end);
    return { root, end };
  }
  const fig = new THREE.Group();
  fig.position.y = 0.14;
  table.add(fig);
  const pelvis = new THREE.Group(); pelvis.position.y = 0.97; fig.add(pelvis);
  const hipMesh = new THREE.Mesh(capsule(0.13, 0.34), skin); hipMesh.rotation.z = Math.PI / 2; pelvis.add(hipMesh);
  const torso = new THREE.Group(); pelvis.add(torso);
  const torsoMesh = new THREE.Mesh(capsule(0.17, 0.62), skin); torsoMesh.position.y = 0.31; torso.add(torsoMesh);
  const chest = new THREE.Group(); chest.position.y = 0.55; torso.add(chest);
  const head = new THREE.Mesh(keep(new THREE.SphereGeometry(0.12, 24, 16)), skin); head.position.y = 0.24; chest.add(head);
  const visor = new THREE.Mesh(keep(new THREE.BoxGeometry(0.16, 0.035, 0.05)), keep(new THREE.MeshBasicMaterial({ color: col.accent })));
  visor.position.set(0, 0.25, 0.105); chest.add(visor);
  const J = {};
  for (const side of ["l", "r"]) {
    const sx = side === "l" ? 1 : -1;
    const ua = limb(0.31, 0.06), la = limb(0.29, 0.05);
    ua.root.position.set(0.22 * sx, 0, 0); chest.add(ua.root); ua.end.add(la.root);
    const th = limb(0.46, 0.08), sh = limb(0.45, 0.065);
    th.root.position.set(0.1 * sx, -0.03, 0); pelvis.add(th.root); th.end.add(sh.root);
    J[side] = { ua: ua.root, la: la.root, th: th.root, sh: sh.root, sx };
  }
  const pose = { ...POSES.sprinter };
  let poseTarget = POSES.sprinter;
  function applyPose(t) {
    const b = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.03;
    torso.rotation.x = pose.lean + b;
    for (const s of ["l", "r"]) {
      const j = J[s];
      j.ua.rotation.x = -pose[s + "S"]; j.ua.rotation.z = pose.armOut * j.sx;
      j.la.rotation.x = -pose[s + "E"];
      j.th.rotation.x = -pose[s + "H"];
      j.sh.rotation.x = pose[s + "K"];
    }
    pelvis.position.y = 0.97 + pose.y + b * 0.3;
  }

  // 접지 그림자 (방사형 캔버스)
  const shC = document.createElement("canvas"); shC.width = shC.height = 64;
  const shG = shC.getContext("2d");
  const grd = shG.createRadialGradient(32, 32, 2, 32, 32, 32);
  grd.addColorStop(0, `#${col.bg.getHexString()}`); grd.addColorStop(1, `#${col.bg.getHexString()}00`);
  shG.fillStyle = grd; shG.fillRect(0, 0, 64, 64);
  const shadow = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.4, 1.4)), keep(new THREE.MeshBasicMaterial({ map: keep(new THREE.CanvasTexture(shC)), transparent: true, opacity: 0.8, depthWrite: false })));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.146; table.add(shadow);

  /* ---------- 음악 파형 링 ---------- */
  const BARS = 72;
  const barGeo = keep(new THREE.BoxGeometry(0.06, 1, 0.06)); barGeo.translate(0, 0.5, 0);
  const bars = new THREE.InstancedMesh(barGeo, keep(new THREE.MeshBasicMaterial({ color: col.accent })), BARS);
  scene.add(bars);
  const dummy = new THREE.Object3D();
  const levels = new Float32Array(BARS);
  let audioFn = null;

  /* ---------- 조명 ---------- */
  const hemi = new THREE.HemisphereLight(col.cool, col.bg2, 0.35); scene.add(hemi);
  const key = new THREE.DirectionalLight(col.tungsten, 3.2);
  key.position.set(-3.4, 4.4, 3.4); key.target.position.set(0, 1, 0); scene.add(key, key.target);
  const rimL = new THREE.DirectionalLight(col.accent, 2.4);
  rimL.position.set(1.6, 3.6, -3.8); rimL.target.position.set(0, 1.2, 0); scene.add(rimL, rimL.target);
  

  // 소프트박스 + 스탠드 + 빔
  const standMat = keep(new THREE.MeshLambertMaterial({ color: col.fg4 }));
  const beamMats = [];
  function softbox(pos, tone) {
    const g = new THREE.Group(); g.position.set(...pos);
    const pole = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.025, 0.03, pos[1], 8)), standMat); pole.position.y = -pos[1] / 2; g.add(pole);
    const face = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.9, 0.62)), keep(new THREE.MeshBasicMaterial({ color: tone, side: THREE.DoubleSide })));
    g.add(face);
    const bm = keep(new THREE.MeshBasicMaterial({ color: tone, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beamMats.push(bm);
    const len = Math.hypot(pos[0], pos[1] - 1, pos[2]);
    const beam = new THREE.Mesh(keep(new THREE.ConeGeometry(1.25, len, 32, 1, true)), bm);
    beam.position.z = len / 2; beam.rotation.x = -Math.PI / 2; g.add(beam);
    g.lookAt(0, 1, 0);
    scene.add(g);
    return { g, face };
  }
  const sbKey = softbox([-3.4, 3.2, 3.4], col.tungsten);
  const sbRim = softbox([1.6, 3.3, -3.8], col.accent);

  /* ---------- 카메라 리그 (돌리 트랙 위) ---------- */
  const rig = new THREE.Group();
  const darkMat = keep(new THREE.MeshLambertMaterial({ color: col.bg3 }));
  const body = new THREE.Mesh(keep(new THREE.BoxGeometry(0.34, 0.3, 0.52)), darkMat); body.position.y = 1.35; rig.add(body);
  const lens = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.09, 0.11, 0.3, 20)), darkMat); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.35, -0.4); rig.add(lens);
  const tally = new THREE.Mesh(keep(new THREE.SphereGeometry(0.03, 10, 8)), keep(new THREE.MeshBasicMaterial({ color: col.accent }))); tally.position.set(0.12, 1.53, 0.1); rig.add(tally);
  [0, 2.09, 4.19].forEach((a) => {
    const leg = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.015, 0.02, 1.35, 6)), standMat);
    leg.position.set(Math.sin(a) * 0.22, 0.62, Math.cos(a) * 0.22); leg.rotation.set(Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3); rig.add(leg);
  });
  scene.add(rig);
  const railMat = keep(new THREE.MeshLambertMaterial({ color: col.fg4, }));
  for (const dx of [-0.3, 0.3]) {
    const r = new THREE.Mesh(keep(new THREE.BoxGeometry(0.04, 0.04, 3.4)), railMat);
    r.position.set(3.0 + dx * Math.cos(0.45), 0.03, 2.2 - dx * Math.sin(0.45)); r.rotation.y = 0.45; scene.add(r);
  }

  /* ---------- 콘티 보드 → 샷 필름스트립 ---------- */
  const board = new THREE.Mesh(keep(new THREE.PlaneGeometry(3.4, 2.4)), keep(new THREE.MeshLambertMaterial({ color: col.bg2 })));
  board.position.set(-4.9, 2.1, -2.7); board.rotation.y = 0.75; scene.add(board);
  const paper = `#${col.fg.getHexString()}`, ink = `#${col.bg.getHexString()}`, acc = `#${col.accent.getHexString()}`;
  const panels = [];
  const panelGeo = keep(new THREE.PlaneGeometry(0.96, 0.6));
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(panelGeo, keep(new THREE.MeshBasicMaterial({ map: keep(sketchPanel(THREE, i, ink, paper, acc)), side: THREE.DoubleSide, toneMapped: false, transparent: true })));
    const cx = (i % 3) - 1, cy = i < 3 ? 0.36 : -0.38;
    const home = new THREE.Vector3(cx * 1.06, cy, 0.02).applyEuler(board.rotation).add(board.position);
    const a = -0.95 + i * 0.38;
    const arc = new THREE.Vector3(Math.sin(a) * 4.2, 3.35 + Math.cos(i * 1.7) * 0.12, -Math.cos(a) * 4.2 + 0.6);
    m.position.copy(home); m.rotation.copy(board.rotation);
    panels.push({ m, home, arc, homeQ: m.quaternion.clone(), arcQ: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a * 0.8, 0)) });
    scene.add(m);
  }

  /* ---------- 플레이백 모니터 + 검수 프레임 ---------- */
  const mon = new THREE.Group(); mon.position.set(4.6, 2.1, -2.2); mon.rotation.y = -0.95; scene.add(mon);
  const bezel = new THREE.Mesh(keep(new THREE.BoxGeometry(3.4, 2.0, 0.1)), darkMat); bezel.position.z = -0.06; mon.add(bezel);
  const screenMat = keep(new THREE.MeshBasicMaterial({ color: col.bg3, toneMapped: false }));
  const screen = new THREE.Mesh(keep(new THREE.PlaneGeometry(3.2, 1.8)), screenMat); mon.add(screen);
  const monPole = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.04, 0.05, 1.1, 8)), standMat); monPole.position.y = -1.55; mon.add(monPole);
  new THREE.TextureLoader().load("/assets/video/10-mediagen.jpg", (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace; disposables.push(tex);
    // 포스터 아래쪽에 한국어 자막이 박혀 있다. 자막 띠 위쪽만 같은 비율로 잘라 쓴다 (영문 페이지에도 글자가 안 보이게)
    tex.repeat.set(0.74, 0.74); tex.offset.set(0.13, 0.26);
    screenMat.map = tex; screenMat.needsUpdate = true;
    dirty = true;
  }, undefined, () => { /* 그림 없이도 모니터는 남는다 */ });
  const gateGeo = keep(new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.3, 1.3)));
  const gateMat = keep(new THREE.LineBasicMaterial({ color: col.ok, transparent: true, opacity: 0 }));
  const gate = new THREE.LineSegments(gateGeo, gateMat); gate.position.z = 0.02; mon.add(gate);

  /* ---------- 먼지 (빛 속 입자) ---------- */
  const N = isMobile ? 140 : 280;
  const dp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { dp[i * 3] = (Math.random() - 0.5) * 9; dp[i * 3 + 1] = Math.random() * 5; dp[i * 3 + 2] = (Math.random() - 0.5) * 8; }
  const dustGeo = keep(new THREE.BufferGeometry()); dustGeo.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dustGeo, keep(new THREE.PointsMaterial({ color: col.tungsten, size: 0.025, transparent: true, opacity: 0.55, depthWrite: false })));
  scene.add(dust);

  /* ---------- 상태 ---------- */
  let progress = autoplay ? 0.5 : 0, mode = startMode === "demo" ? "demo" : "story", modeMix = mode === "demo" ? 1 : 0, dirty = true;
  const LOOP = 36;
  const shot = { subject: "sprinter", move: "dolly", lens: 50, light: "tungsten" };
  let lightTarget = LIGHTS.tungsten;
  const lightCur = { ...LIGHTS.tungsten };
  let takeStart = 0, now = 0;
  let vw = width, vh = height;

  const posA = new THREE.Vector3(), tgtA = new THREE.Vector3(), posB = new THREE.Vector3(), tgtB = new THREE.Vector3();
  function storyCam(p, outPos, outTgt) {
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
    const [p0, a0, t0, f0] = KEYS[i], [p1, a1, t1, f1] = KEYS[i + 1];
    const t = ease(clamp01((p - p0) / (p1 - p0)));
    outPos.set(lerp(a0[0], a1[0], t), lerp(a0[1], a1[1], t), lerp(a0[2], a1[2], t));
    outTgt.set(lerp(t0[0], t1[0], t), lerp(t0[1], t1[1], t), lerp(t0[2], t1[2], t));
    return lerp(f0, f1, t);
  }
  const TAKE = 4.5;
  function demoCam(time, outPos, outTgt) {
    const u = reducedMotion ? 0.5 : ease(((time - takeStart) % TAKE) / TAKE);
    const d = lensDist(shot.lens);
    const tgtY = lensAim(shot.lens) + (shot.subject === "climber" ? 0.2 : 0);
    outTgt.set(0, tgtY, 0);
    let ang = 0.35, dist = d, y = tgtY + 0.15;
    if (shot.move === "dolly") dist = lerp(d * 1.45, d, u);
    else if (shot.move === "orbit") ang = lerp(-0.75, 0.95, u);
    else if (shot.move === "crane") { y = lerp(0.45, 3.4, u); }
    outPos.set(Math.sin(ang) * dist, y, Math.cos(ang) * dist);
    return lensFov(shot.lens);
  }

  function frameOffset(fov) {
    camera.fov = vw / vh < 1 ? Math.min(75, fov * 1.45) : fov;
    camera.aspect = vw / vh;
    // 글 단이 왼쪽(데스크톱) / 아래(모바일)에 있으니 피사체를 반대쪽으로 민다
    // 모바일 히어로는 글 단이 화면 아래 2/3 을 차지하니 무대를 머리 위 빈 띠로 올린다.
    // 데모에서는 위쪽에 붙는 뷰파인더 띠(약 40svh) 가운데로 맞춘다.
    // 히어로 데스크톱: 글 단이 왼쪽이니 무대를 오른쪽 1/4 지점으로 민다.
    // 히어로 모바일: 캔버스가 글 위의 띠 안에만 있으니 밀 필요가 없다. 체험관(full)도 그대로.
    if (frame === "hero" && vw >= 900) camera.setViewOffset(vw, vh, -vw * 0.27, 0, vw, vh);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  function setLights(dt) {
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 4);
    for (const n of ["key", "rim", "hemi", "beam"]) lightCur[n] = lerp(lightCur[n], lightTarget[n], k);
    key.intensity = lightCur.key; rimL.intensity = lightCur.rim; hemi.intensity = lightCur.hemi;
    key.color.lerp(lightTarget.keyTone === "tungsten" ? col.tungsten : col.cool, k);
    sbKey.face.material.color.copy(key.color);
    beamMats.forEach((m) => { m.opacity = lightCur.beam; });
    sbRim.face.material.color.copy(col.accent).multiplyScalar(0.4 + lightCur.rim / 5);
  }

  function render(time, dt = 0.016) {
    now = time;
    if (autoplay && !reducedMotion) {
      const u = (time % LOOP) / LOOP;
      progress = 0.06 + 0.86 * (0.5 - 0.5 * Math.cos(u * Math.PI * 2));
    }
    const p = progress;
    const mk = reducedMotion ? 1 : 1 - Math.exp(-dt * 3);
    modeMix = lerp(modeMix, mode === "demo" ? 1 : 0, mk);
    if (Math.abs(modeMix - (mode === "demo" ? 1 : 0)) < 0.002) modeMix = mode === "demo" ? 1 : 0;

    // 카메라
    const fA = storyCam(p, posA, tgtA);
    const fB = demoCam(time, posB, tgtB);
    const m = ease(modeMix);
    const drift = reducedMotion ? 0 : Math.sin(time * 0.25) * 0.12 * (1 - m);
    camera.position.lerpVectors(posA, posB, m); camera.position.x += drift;
    camera.lookAt(tgtA.lerp(tgtB, m));
    frameOffset(lerp(fA, fB, m));

    // 캐릭터: 턴테이블 회전 + 포즈 보간
    const pk = reducedMotion ? 1 : 1 - Math.exp(-dt * 5);
    for (const n in poseTarget) pose[n] = lerp(pose[n], poseTarget[n], pk);
    applyPose(time);
    const TAU = Math.PI * 2;
    const spin = reducedMotion ? -0.45 : (time * 0.32) % TAU;
    const toFront = ((((0.35 + DEMO_FACE - spin + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
    table.rotation.y = spin + toFront * m;

    // 패널 비행: 보드 → 무대 위 호
    const fly = smooth(0.14, 0.36, p) * (1 - m * 0.3);
    panels.forEach(({ m: pm, home, arc, homeQ, arcQ }, i) => {
      const f = smooth(i * 0.06, 0.64 + i * 0.06, fly);
      pm.position.lerpVectors(home, arc, f);
      pm.position.y += Math.sin(f * Math.PI) * 0.6 + (reducedMotion ? 0 : Math.sin(time * 0.8 + i) * 0.04 * f);
      pm.quaternion.slerpQuaternions(homeQ, arcQ, f);
    });

    // 파형 링
    const amp = lerp(0.12 + smooth(0.48, 0.64, p) * 0.55, 0.28, m);
    const live = audioFn ? audioFn() : null;
    const beat = reducedMotion ? 0.6 : Math.pow(1 - ((time * 112 / 60) % 1), 3);
    for (let i = 0; i < BARS; i++) {
      const a = (i / BARS) * Math.PI * 2;
      const proc = 0.35 + 0.35 * Math.sin(i * 0.53 + time * 2.4) * Math.sin(i * 0.21 - time * 1.3) + 0.3 * beat;
      const target = live ? 0.05 + live[i % live.length] * 1.6 : amp * Math.max(0.05, proc);
      levels[i] = reducedMotion ? target : lerp(levels[i], target, 1 - Math.exp(-dt * 14));
      dummy.position.set(Math.sin(a) * 1.95, 0, Math.cos(a) * 1.95);
      dummy.rotation.y = a;
      dummy.scale.set(1, Math.max(0.02, levels[i]), 1);
      dummy.updateMatrix();
      bars.setMatrixAt(i, dummy.matrix);
    }
    bars.instanceMatrix.needsUpdate = true;

    // 모니터 + 검수 프레임
    const monOn = 0.25 + smooth(0.66, 0.86, p) * 0.75;
    screenMat.color.copy(col.bg3).lerp(col.fg, screenMat.map ? monOn : 0.1);
    gateMat.opacity = smooth(0.82, 0.92, p) * (1 - m);
    gate.scale.setScalar(1 + (1 - smooth(0.82, 0.92, p)) * 0.25);

    // 리그: 스토리에서는 돌리 트랙 위를 오가고, 데모에서는 숨는다 (그 카메라가 곧 시점)
    const dollyU = reducedMotion ? 0.4 : (Math.sin(time * 0.4) + 1) / 2;
    const along = lerp(-1.3, 1.3, dollyU);
    rig.position.set(3.0 + Math.sin(0.45) * along, 0, 2.2 + Math.cos(0.45) * along);
    rig.lookAt(0, 0, 0);
    rig.rotateY(Math.PI);
    rig.visible = m < 0.5;
    tally.visible = reducedMotion || Math.floor(time * 1.25) % 2 === 0;

    if (!reducedMotion) {
      const arr = dustGeo.attributes.position.array;
      for (let i = 1; i < arr.length; i += 3) { arr[i] += dt * 0.06; if (arr[i] > 5) arr[i] = 0; }
      dustGeo.attributes.position.needsUpdate = true;
    }
    setLights(dt);
    renderer.render(scene, camera);
    dirty = false;
  }

  return {
    render,
    resize(w, h) { vw = w; vh = h; },
    setProgress(p) { progress = clamp01(p); },
    setMode(next) { mode = next === "demo" ? "demo" : "story"; },
    setShot(next) {
      Object.assign(shot, next);
      poseTarget = POSES[shot.subject] || POSES.sprinter;
      lightTarget = LIGHTS[shot.light] || LIGHTS.tungsten;
      takeStart = now;
    },
    /* fn() → 0..1 레벨 배열 (WebAudio 분석기). null 이면 절차적 파형 */
    setAudio(fn) { audioFn = fn; },
    get progress() { return progress; },
    get dirty() { return dirty; },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
      bars.dispose();
    }
  };
}
