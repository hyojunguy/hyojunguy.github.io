/* Hero 3D: a sealed capsule. Rose points (raw data) drift and stay inside a dashed boundary;
   a thin lime stream is the only thing that leaves. Follows the division-kit mount contract. */
const INSIDE = 900;
const OUT = 14;
const RX = 1.55;
const RY = 2.6;
const RZ = 0.9;

export default function mount({ THREE, renderer, width, height, accent, color, reducedMotion, isMobile }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0, 10);
  const signal = new THREE.Color(color("--co-accent-2"));
  const rose = new THREE.Color(accent);

  const group = new THREE.Group();
  scene.add(group);

  // phone slab outline
  const slab = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.9, 3.7, 0.22)),
    new THREE.LineBasicMaterial({ color: rose, transparent: true, opacity: 0.75 })
  );
  group.add(slab);

  // dashed boundary ellipse
  const pts = Array.from({ length: 129 }, (_, i) => {
    const a = (i / 128) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * (RX + 0.55), Math.sin(a) * (RY + 0.45), 0);
  });
  const boundGeo = new THREE.BufferGeometry().setFromPoints(pts);
  const bound = new THREE.Line(boundGeo, new THREE.LineDashedMaterial({ color: signal, dashSize: 0.12, gapSize: 0.1, transparent: true, opacity: 0.7 }));
  bound.computeLineDistances();
  group.add(bound);

  // raw data cloud, confined
  const n = isMobile ? INSIDE / 2 : INSIDE;
  const seed = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    seed[i * 4] = Math.random() * Math.PI * 2;
    seed[i * 4 + 1] = Math.acos(2 * Math.random() - 1);
    seed[i * 4 + 2] = Math.cbrt(Math.random()) * 0.95;
    seed[i * 4 + 3] = 0.2 + Math.random() * 0.6;
  }
  const dPos = new Float32Array(n * 3);
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
  const cloud = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: rose, size: 0.035, transparent: true, opacity: 0.85 }));
  group.add(cloud);

  // the one outgoing stream
  const sPos = new Float32Array(OUT * 3);
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  const stream = new THREE.Points(sGeo, new THREE.PointsMaterial({ color: signal, size: 0.09 }));
  group.add(stream);

  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 1), new THREE.MeshBasicMaterial({ color: rose, wireframe: true }));
  group.add(core);

  const place = (w) => {
    const wide = w > 900;
    group.position.set(wide ? 2.7 : 0, wide ? 0 : 1.1, 0);
    group.scale.setScalar(wide ? 1 : 0.78);
  };
  place(width);
  let progress = 0;

  return {
    render(t) {
      const s = reducedMotion ? 0 : t;
      for (let i = 0; i < n; i++) {
        const th = seed[i * 4] + s * seed[i * 4 + 3] * 0.35;
        const ph = seed[i * 4 + 1];
        const r = seed[i * 4 + 2];
        dPos[i * 3] = Math.sin(ph) * Math.cos(th) * r * RX;
        dPos[i * 3 + 1] = Math.cos(ph) * r * RY;
        dPos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r * RZ;
      }
      dGeo.attributes.position.needsUpdate = true;
      for (let i = 0; i < OUT; i++) {
        const k = ((s * 0.22 + i / OUT) % 1);
        sPos[i * 3] = 0.3 + k * 4.2;
        sPos[i * 3 + 1] = 0.15 * Math.sin(k * 6);
        sPos[i * 3 + 2] = 0;
      }
      sGeo.attributes.position.needsUpdate = true;
      core.rotation.set(s * 0.4, s * 0.6, 0);
      group.rotation.y = -0.35 + Math.sin(s * 0.15) * 0.12 + progress;
      renderer.render(scene, camera);
    },
    resize(w, h) { camera.aspect = w / h; camera.updateProjectionMatrix(); place(w); },
    setProgress(p) { progress = p * 0.6; },
    dispose() {
      [slab, bound, cloud, stream, core].forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
    }
  };
}
