/* AI Model Foundry — 3D world: a forge ring that turns a 16-plane weight block
   into a 4-plane ingot. Bit-planes (sign/exponent on top, mantissa below) peel
   off as sparks, the grid shrinks (distillation), and the ingot cools from
   ember to the division accent.

   Contract (division-kit): export default mount(ctx) -> { render, resize, setProgress, dispose }.
   ctx.mode === "story" frames the same world for the pinned scroll stage: the
   forge cycle is driven by scroll progress instead of time. Colours come from
   CSS tokens via ctx.color(); nothing is hardcoded here. */

const PLANES = 16;
const KEEP = 4; // planes that survive quantization (FP16 -> 4-bit)
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

export default function mount(ctx) {
  const { THREE, renderer, width, height, reducedMotion, isMobile, color } = ctx;
  const story = ctx.mode === "story";
  const N = isMobile ? 9 : 10; // grid cells per side
  const CORE = isMobile ? 5 : 4; // cells that survive distillation
  const CELL = 0.2;

  
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const cAccent = new THREE.Color(ctx.accent);
  const cEmber = new THREE.Color(color("--mf-ember"));
  const cSteel = new THREE.Color(color("--mf-steel"));
  const cLine = new THREE.Color(color("--line"));
  const cSign = new THREE.Color(color("--mf-ember"));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(story ? 38 : 34, width / height, 0.1, 60);
  const world = new THREE.Group();
  scene.add(world);

  /* light: cold accent key from above, ember point light lives in the forge */
  scene.add(new THREE.AmbientLight(cSteel, 0.35));
  const key = new THREE.DirectionalLight(cAccent, 2.2);
  key.position.set(3, 6, 4);
  scene.add(key);
  const forgeLight = new THREE.PointLight(cEmber, 0, 0, 2);
  forgeLight.position.set(0, 0.4, 0);
  world.add(forgeLight);

  /* forge ring */
  const ringGeo = new THREE.TorusGeometry(2.05, 0.06, 12, 96);
  const ringMat = new THREE.MeshBasicMaterial({ color: cEmber.clone() });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.y = Math.PI / 2;
  ring.position.y = 0.35;
  world.add(ring);
  const ring2Geo = new THREE.TorusGeometry(2.35, 0.012, 6, 120);
  const ring2Mat = new THREE.MeshBasicMaterial({ color: cAccent.clone(), transparent: true, opacity: 0.55 });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.y = Math.PI / 2;
  ring2.position.y = 0.35;
  world.add(ring2);

  /* floor: sparse line grid, the foundry floor */
  const floor = new THREE.GridHelper(14, 28, cLine, cLine);
  floor.position.y = -0.75;
  floor.material.transparent = true;
  floor.material.opacity = 0.55;
  world.add(floor);

  /* weight block: one InstancedMesh, PLANES x N x N cells */
  const count = PLANES * N * N;
  const cellGeo = new THREE.BoxGeometry(CELL * 0.78, 0.05, CELL * 0.78);
  const cellMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const cells = new THREE.InstancedMesh(cellGeo, cellMat, count);
  cells.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  world.add(cells);

  // per-instance static data
  const plane = new Uint8Array(count);
  const gi = new Uint8Array(count);
  const gj = new Uint8Array(count);
  const isCore = new Uint8Array(count);
  const seed = new Float32Array(count);
  const base = [];
  const lo = Math.floor((N - CORE) / 2);
  let k = 0;
  for (let p = 0; p < PLANES; p++) {
    // plane 0 = sign, 1..5 exponent, rest mantissa (FP16 layout, top to bottom)
    const c = p === 0 ? cSign : p <= 5 ? cAccent : cSteel.clone().lerp(cAccent, 0.18);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      plane[k] = p; gi[k] = i; gj[k] = j;
      isCore[k] = i >= lo && i < lo + CORE && j >= lo && j < lo + CORE ? 1 : 0;
      seed[k] = Math.sin(k * 12.9898) * 43758.5453 % 1;
      base.push(c);
      k++;
    }
  }

  /* sparks: points that leave the forge while planes peel */
  const SPARKS = isMobile ? 160 : 320;
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkSeed = new Float32Array(SPARKS);
  for (let i = 0; i < SPARKS; i++) sparkSeed[i] = (Math.sin(i * 78.233) * 43758.5453) % 1;
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: cEmber.clone(), size: isMobile ? 0.05 : 0.04, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  world.add(sparks);

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  const col = new THREE.Color();
  const hot = new THREE.Color();

  let progress = 0;
  let w = width, h = height;

  function frameCamera() {
    camera.aspect = w / h;
    const wide = w / h > 1.25;
    if (story) {
      camera.position.set(0.4, 2.4, wide ? 8.2 : 13);
      camera.lookAt(0, 0.1, 0);
      world.position.set(0, 0, 0);
    } else {
      camera.position.set(-0.6, 2.1, wide ? 8.6 : 12.5);
      camera.lookAt(0, 0.2, 0);
      // desktop: world sits right of the hero copy; narrow: lifted above it
      // very narrow phones get a taller band (page.css), so lift and shrink a bit more
      const tiny = !wide && w <= 380;
      world.position.set(wide ? 2.1 : 0, wide ? 0 : (tiny ? 2.75 : 2.3), 0);
      world.scale.setScalar(wide ? 1 : (tiny ? 0.42 : 0.5));
    }
    camera.updateProjectionMatrix();
  }
  frameCamera();

  /* forge cycle, s in 0..1:
     0.00-0.22 enter   0.22-0.42 heat/calibrate   0.42-0.66 quantize (planes peel)
     0.66-0.86 distill (grid shrinks to core)     0.86-1.00 cool + exit           */
  function pose(t, time) {
    const enter = smooth(0, 0.22, t);
    const heat = smooth(0.18, 0.42, t) * (1 - smooth(0.78, 0.96, t));
    const quant = smooth(0.42, 0.66, t);
    const dist = smooth(0.66, 0.86, t);
    const exit = smooth(0.88, 1, t);
    const bx = lerp(-4.2, 0, enter) + exit * 3.6;

    forgeLight.intensity = 26 * heat;
    ringMat.color.copy(cEmber).multiplyScalar(0.55 + 1.4 * heat);
    ring2.rotation.x = time * 0.25;

    let n = 0;
    for (let k = 0; k < count; k++) {
      const p = plane[k];
      const peel = p >= KEEP ? smooth(0, 1, quant * 1.6 - (p - KEEP) / (PLANES - KEEP) * 0.6) : 0;
      const cut = isCore[k] ? 0 : dist;
      const alive = (1 - peel) * (1 - cut);
      // spacing: 16 planes stacked, survivors pull together
      const pitch = lerp(0.085, 0.07, quant);
      const y = (PLANES / 2 - p) * pitch * (p < KEEP ? 1 : 1) + 0.35 - quant * 0.25;
      const span = lerp(1, 0.86, dist);
      let x = bx + (gi[k] - (N - 1) / 2) * CELL * span;
      let z = (gj[k] - (N - 1) / 2) * CELL * span;
      let yy = y;
      if (peel > 0) { // peeled planes rise and scatter as sparks
        yy += peel * (1.6 + seed[k] * 2.2);
        x += peel * (seed[k] - 0.5) * 2.4;
        z += peel * (Math.cos(k) * 1.4);
      }
      if (cut > 0) { x += cut * (gi[k] - (N - 1) / 2) * 0.12; z += cut * (gj[k] - (N - 1) / 2) * 0.12; yy -= cut * 0.6; }
      const sc = Math.max(0.0001, alive);
      v.set(x, yy, z);
      s.set(sc, sc * (p < KEEP ? lerp(1, 2.4, quant) : 1), sc);
      m4.compose(v, q, s);
      cells.setMatrixAt(k, m4);
      // colour: base -> ember with heat; survivors cool to accent after distillation
      col.copy(base[k]);
      if (p < KEEP) col.lerp(cAccent, dist * 0.7);
      hot.copy(cEmber).multiplyScalar(1.7);
      col.lerp(hot, heat * (p >= KEEP ? 0.85 : 0.6));
      cells.setColorAt(k, col);
      if (alive > 0.01) n++;
    }
    cells.instanceMatrix.needsUpdate = true;
    if (cells.instanceColor) cells.instanceColor.needsUpdate = true;

    // sparks swirl out of the ring while quantizing
    const sOn = smooth(0.38, 0.5, t) * (1 - smooth(0.7, 0.86, t));
    sparkMat.opacity = sOn * 0.9;
    for (let i = 0; i < SPARKS; i++) {
      const life = (time * (0.35 + sparkSeed[i] * 0.5) + sparkSeed[i] * 7) % 1;
      const a = sparkSeed[i] * Math.PI * 2 + time * 0.3;
      const r = 0.4 + life * (1.2 + sparkSeed[i]);
      sparkPos[i * 3] = Math.cos(a) * 0.3 * life + bx * 0.2;
      sparkPos[i * 3 + 1] = 0.3 + life * 2.6 - life * life * 1.4;
      sparkPos[i * 3 + 2] = Math.sin(a) * r;
    }
    sparkGeo.attributes.position.needsUpdate = true;
    return n;
  }

  // reduced motion still frame: mid-quantization explains the most
  const STILL = 0.55;

  return {
    render(time) {
      let t;
      if (story) t = 0.06 + progress * 0.9;
      else t = reducedMotion ? STILL : (time * 0.055) % 1;
      const tt = reducedMotion ? 1.2 : time;
      pose(t, tt);
      if (!reducedMotion) world.rotation.y = Math.sin(time * 0.12) * 0.12 + (story ? progress * 0.35 - 0.75 : -0.7);
      else world.rotation.y = story ? progress * 0.35 - 0.75 : -0.7;
      renderer.render(scene, camera);
    },
    resize(nw, nh) { w = nw; h = nh; frameCamera(); },
    setProgress(p) { progress = Math.min(1, Math.max(0, p)); },
    dispose() {
      [ringGeo, ring2Geo, cellGeo, sparkGeo, floor.geometry].forEach((g) => g.dispose());
      [ringMat, ring2Mat, cellMat, sparkMat, floor.material].forEach((m) => m.dispose());
    }
  };
}
