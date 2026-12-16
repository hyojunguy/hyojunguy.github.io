/* Hero 3D: "Your World". A small low-poly world with memory points on its surface and three
   satellites on their own orbits: Companion, Intelligence, Execution. division-kit mount contract. */
export default function mount({ THREE, renderer, width, height, accent, color, reducedMotion, isMobile }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0.6, 10);
  const acc = new THREE.Color(accent);
  const acc2 = new THREE.Color(color("--co-accent-2") || "#7fd8c4");
  const fg = new THREE.Color(color("--fg-2") || "#ddd");
  const own = [];
  const keep = (o) => { own.push(o); return o; };

  const world = new THREE.Group();
  scene.add(world);
  const planet = new THREE.Mesh(
    keep(new THREE.IcosahedronGeometry(1.55, isMobile ? 2 : 3)),
    keep(new THREE.MeshBasicMaterial({ color: acc, wireframe: true, transparent: true, opacity: 0.28 }))
  );
  const inner = new THREE.Mesh(
    keep(new THREE.IcosahedronGeometry(1.5, 2)),
    keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(color("--bg-3") || "#221a16"), transparent: true, opacity: 0.85 }))
  );
  world.add(inner, planet);

  // memory points scattered on the surface
  const N = isMobile ? 140 : 260;
  const pts = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    pts.set([Math.cos(a) * r * 1.6, y * 1.6, Math.sin(a) * r * 1.6], i * 3);
  }
  const pg = keep(new THREE.BufferGeometry());
  pg.setAttribute("position", new THREE.BufferAttribute(pts, 3));
  const memory = new THREE.Points(pg, keep(new THREE.PointsMaterial({ color: acc2, size: 0.045, transparent: true, opacity: 0.9 })));
  world.add(memory);

  // three pillars as satellites on tilted orbits
  const sats = [
    { r: 2.5, tilt: 0.35, speed: 0.32, c: acc, size: 0.16 },
    { r: 3.15, tilt: -0.55, speed: 0.22, c: acc2, size: 0.13 },
    { r: 3.8, tilt: 1.05, speed: 0.15, c: fg, size: 0.11 }
  ].map((s, i) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(s.tilt, 0, s.tilt * 0.4);
    const orbit = new THREE.Mesh(keep(new THREE.TorusGeometry(s.r, 0.006, 4, 160)), keep(new THREE.MeshBasicMaterial({ color: s.c, transparent: true, opacity: 0.35 })));
    orbit.rotation.x = Math.PI / 2;
    const ball = new THREE.Mesh(keep(new THREE.SphereGeometry(s.size, 16, 12)), keep(new THREE.MeshBasicMaterial({ color: s.c })));
    pivot.add(orbit, ball);
    world.add(pivot);
    return { ...s, ball, phase: i * 2.1 };
  });

  const place = (w) => {
    const wide = w > 900;
    // narrow: lift and shrink so the planet clears the eyebrow line above the title
    world.position.set(wide ? 3.1 : 0.4, wide ? 0.2 : 3.2, 0);
    world.scale.setScalar(wide ? 1 : 0.5);
  };
  place(width);
  let progress = 0;
  return {
    render(t) {
      const s = reducedMotion ? 0 : t;
      planet.rotation.y = s * 0.08 + progress;
      inner.rotation.y = planet.rotation.y;
      memory.rotation.y = s * 0.08 + progress;
      memory.material.opacity = reducedMotion ? 0.9 : 0.7 + Math.sin(s * 1.3) * 0.2;
      sats.forEach((o) => {
        const a = o.phase + s * o.speed;
        o.ball.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r);
      });
      renderer.render(scene, camera);
    },
    resize(w, h) { camera.aspect = w / h; camera.updateProjectionMatrix(); place(w); },
    setProgress(p) { progress = p * Math.PI * 0.6; },
    dispose() { own.forEach((o) => o.dispose()); }
  };
}
