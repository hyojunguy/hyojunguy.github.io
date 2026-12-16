/* 히어로 3D: 회사 표식 역할의 느린 격자 매듭. division-kit 의 mount 계약을 따른다. */
export default function mount({ THREE, renderer, width, height, accent, color, reducedMotion, isMobile }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  camera.position.set(0, 0, 9);

  const group = new THREE.Group();
  scene.add(group);
  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.9, 0.5, isMobile ? 80 : 110, 8, 2, 3),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(accent), wireframe: true, transparent: true, opacity: 0.55 })
  );
  group.add(knot);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.4, 0.01, 4, 120),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(color("--co-accent-2")), transparent: true, opacity: 0.7 })
  );
  ring.rotation.x = Math.PI / 2.4;
  group.add(ring);

  const place = (w) => { group.position.x = w > 900 ? 2.6 : 0; group.position.y = w > 900 ? 0.3 : 1.2; };
  place(width);
  let progress = 0;
  return {
    render(t) {
      const s = reducedMotion ? 0 : t;
      knot.rotation.set(s * 0.12, s * 0.2 + progress, 0);
      ring.rotation.z = s * 0.05;
      renderer.render(scene, camera);
    },
    resize(w, h) { camera.aspect = w / h; camera.updateProjectionMatrix(); place(w); },
    setProgress(p) { progress = p * Math.PI; },
    dispose() { knot.geometry.dispose(); knot.material.dispose(); ring.geometry.dispose(); ring.material.dispose(); }
  };
}
