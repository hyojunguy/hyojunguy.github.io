/* 체험관 3D (시뮬레이션): 중앙 코어와 노드 링, 요청 패킷이 오간다.
   계약: company-kit 의 mount(ctx) -> { render, resize, setControl, action, dispose }
   조작: nodes(노드 수) · load(요청 밀도, 화면 연출용 값) · view(orbit | top) · 동작 pulse / reset.
   숫자는 입력값을 그대로 보여 줄 뿐 성능 지표가 아니다. */
const MAX_NODES = 16;
const MAX_PACKETS = 160;

export default function mount({ THREE, renderer, width, height, accent, accent2, color, controls, reducedMotion }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  const acc = new THREE.Color(accent);
  const acc2 = new THREE.Color(accent2);
  const dim = new THREE.Color(color("--line-bright"));

  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), new THREE.MeshBasicMaterial({ color: acc, wireframe: true }));
  scene.add(core);
  const nodeGeo = new THREE.OctahedronGeometry(0.22, 0);
  const nodes = Array.from({ length: MAX_NODES }, () => {
    const m = new THREE.Mesh(nodeGeo, new THREE.MeshBasicMaterial({ color: acc2, wireframe: true }));
    scene.add(m);
    return m;
  });
  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAX_NODES * 6), 3));
  const edges = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: dim, transparent: true, opacity: 0.8 }));
  scene.add(edges);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.98, 1, 96), new THREE.MeshBasicMaterial({ color: acc, transparent: true, opacity: 0, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);

  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(MAX_PACKETS * 3);
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const packets = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: acc, size: 0.09, sizeAttenuation: true }));
  scene.add(packets);
  const lanes = Array.from({ length: MAX_PACKETS }, (_, i) => ({ node: i % MAX_NODES, t: (i * 0.618) % 1, dir: i % 2 ? 1 : -1 }));

  let n = controls.nodes ?? 8;
  let load = controls.load ?? 40;
  let view = controls.view ?? "orbit";
  let pulse = -1;
  const R = 3;
  const posOf = (i, time) => {
    const a = (i / n) * Math.PI * 2 + time * 0.08;
    return [Math.cos(a) * R, Math.sin(i * 1.7) * 0.35, Math.sin(a) * R];
  };
  const aimCamera = () => {
    if (view === "top") camera.position.set(0, 9.5, 0.01);
    else camera.position.set(0, 3.2, 8.4);
    camera.lookAt(0, 0, 0);
  };
  aimCamera();

  return {
    render(time, dt = 0.016) {
      const t = reducedMotion ? 0 : time;
      const ep = edgeGeo.attributes.position.array;
      nodes.forEach((m, i) => {
        m.visible = i < n;
        if (i >= n) return;
        const [x, y, z] = posOf(i, t);
        m.position.set(x, y, z);
        m.rotation.y = t * 0.6 + i;
        ep.set([0, 0, 0, x, y, z], i * 6);
      });
      edgeGeo.setDrawRange(0, n * 2);
      edgeGeo.attributes.position.needsUpdate = true;

      const active = Math.round((load / 100) * MAX_PACKETS);
      lanes.forEach((l, i) => {
        if (i >= active) { pPos.set([0, -99, 0], i * 3); return; }
        if (!reducedMotion) l.t = (l.t + dt * (0.25 + load / 160)) % 1;
        const [x, y, z] = posOf(l.node % n, t);
        const k = l.dir > 0 ? l.t : 1 - l.t;
        pPos.set([x * k, y * k, z * k], i * 3);
      });
      pGeo.attributes.position.needsUpdate = true;

      core.rotation.set(t * 0.2, t * 0.3, 0);
      if (pulse >= 0) {
        pulse += reducedMotion ? 1 : dt * 0.9;
        const s = 1 + pulse * 4;
        ring.scale.set(s, s, s);
        ring.material.opacity = Math.max(0, 0.8 - pulse);
        if (pulse > 1) { pulse = -1; ring.material.opacity = 0; }
      }
      renderer.render(scene, camera);
    },
    resize(w, h) { camera.aspect = w / h; camera.updateProjectionMatrix(); },
    setControl(name, value) {
      if (name === "nodes") n = Math.max(3, Math.min(MAX_NODES, value));
      if (name === "load") load = value;
      if (name === "view") { view = value; aimCamera(); }
    },
    action(name, all) {
      if (name === "pulse") pulse = 0;
      if (name === "reset") { n = all.nodes ?? 8; load = all.load ?? 40; pulse = -1; ring.material.opacity = 0; }
    },
    dispose() {
      [core, ...nodes, ring].forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
      edgeGeo.dispose(); edges.material.dispose(); pGeo.dispose(); packets.material.dispose();
    }
  };
}
