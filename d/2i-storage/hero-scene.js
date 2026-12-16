/* 히어로 3D: 랙에 꽂힌 스토리지 섀시 여섯 대. 스크롤을 내리면 드라이브 슬레드가 앞으로 빠져나온다.
   division-kit 의 mount 계약을 따른다. 표지 그림일 뿐 어떤 상태도 표시하지 않는다.
   슬레드·LED 는 InstancedMesh 두 개라 드로우콜이 적다. */
const UNITS = 6;
const BAYS = 12;
const N = UNITS * BAYS;

export default function mount({ THREE, renderer, width, height, accent, color, reducedMotion, isMobile }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  const acc = new THREE.Color(accent);
  const acc2 = new THREE.Color(color("--co-accent-2"));
  const line = new THREE.Color(color("--line-bright"));
  const fill = new THREE.Color(color("--bg-3"));
  const sledCol = fill.clone().lerp(acc2, 0.42);
  const own = [];
  const keep = (x) => { own.push(x); return x; };

  const rack = new THREE.Group();
  scene.add(rack);
  const W = 3.2, H = 0.62, D = 2.2, GAP = 0.1;
  const total = UNITS * (H + GAP);

  const postGeo = keep(new THREE.BoxGeometry(0.06, total + 0.5, 0.06));
  const postMat = keep(new THREE.MeshBasicMaterial({ color: line }));
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => {
    const p = new THREE.Mesh(postGeo, postMat);
    p.position.set(sx * (W / 2 + 0.12), 0, sz * (D / 2));
    rack.add(p);
  });

  const boxGeo = keep(new THREE.BoxGeometry(W, H, D));
  const edgeGeo = keep(new THREE.EdgesGeometry(boxGeo));
  const bodyMat = keep(new THREE.MeshBasicMaterial({ color: fill, transparent: true, opacity: 0.32, depthWrite: false }));
  const edgeMat = keep(new THREE.LineBasicMaterial({ color: line }));
  for (let u = 0; u < UNITS; u++) {
    const y = -total / 2 + u * (H + GAP) + H / 2;
    const body = new THREE.Mesh(boxGeo, bodyMat);
    const edges = new THREE.LineSegments(edgeGeo, edgeMat);
    body.position.y = edges.position.y = y;
    rack.add(body, edges);
  }

  const sw = (W * 0.9) / BAYS - 0.03;
  const sledGeo = keep(new THREE.BoxGeometry(sw, H * 0.78, D * 0.92));
  const sledMat = keep(new THREE.MeshBasicMaterial({ color: sledCol }));
  const sleds = keep(new THREE.InstancedMesh(sledGeo, sledMat, N));
  const ledGeo = keep(new THREE.BoxGeometry(0.06, 0.06, 0.02));
  const ledMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const leds = keep(new THREE.InstancedMesh(ledGeo, ledMat, N));
  rack.add(sleds, leds);

  const slot = [];
  for (let u = 0; u < UNITS; u++) {
    const y = -total / 2 + u * (H + GAP) + H / 2;
    for (let b = 0; b < BAYS; b++) {
      const x = -W * 0.45 + ((b + 0.5) * W * 0.9) / BAYS;
      slot.push({ x, y, k: (u * BAYS + b) / N });
    }
  }
  const m = new THREE.Matrix4();
  let progress = 0;
  let lastLed = -1;
  const pose = () => {
    for (let i = 0; i < N; i++) {
      const { x, y, k } = slot[i];
      const out = Math.max(0, Math.min(1, progress * 2.4 - k * 1.2));
      const z = 0.04 + out * (1.2 + (i % 2) * 0.5);
      m.makeTranslation(x, y, z);
      sleds.setMatrixAt(i, m);
      m.makeTranslation(x, y + H * 0.25, z + (D * 0.92) / 2 + 0.012);
      leds.setMatrixAt(i, m);
    }
    sleds.instanceMatrix.needsUpdate = true;
    leds.instanceMatrix.needsUpdate = true;
  };
  const blink = (tick) => {
    for (let i = 0; i < N; i++) leds.setColorAt(i, (i % 5 === 0 || (tick + i * 7) % 23 === 0) ? acc : acc2);
    leds.instanceColor.needsUpdate = true;
  };
  pose();
  blink(0);

  const place = (w) => {
    const wide = w > 900;
    rack.position.set(wide ? 3.1 : 1.2, wide ? -0.1 : 1.1, 0);
    rack.scale.setScalar(wide ? 1 : isMobile ? 0.72 : 0.82);
  };
  place(width);
  camera.position.set(-4.8, 2.6, 10.5);
  camera.lookAt(1.2, 0, 0);

  let posed = 0;
  return {
    render(t) {
      const s = reducedMotion ? 0 : t;
      rack.rotation.y = -0.55 + Math.sin(s * 0.15) * 0.12 + progress * 0.5;
      if (posed !== progress) { pose(); posed = progress; }
      const tick = Math.floor(s * 3);
      if (tick !== lastLed) { blink(tick); lastLed = tick; }
      renderer.render(scene, camera);
    },
    resize(w, h) { camera.aspect = w / h; camera.updateProjectionMatrix(); place(w); },
    setProgress(p) { progress = Math.max(0, Math.min(1, p)); },
    dispose() { own.forEach((x) => x.dispose()); }
  };
}
