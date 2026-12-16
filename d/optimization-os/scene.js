/* Optimization OS — "solution landscape" world.
   A procedural objective surface drawn as survey contours. A solver marker descends it:
   gets trapped in a local basin, escapes, settles in the global basin, then the landscape
   shifts (a perturbation) and it re-descends with a warm start.
   ILLUSTRATIVE: the surface is a hand-built function, not a real roster objective.
   The hero plays the story on its own (a slow loop); setProgress(p) takes over if a page drives it.
   With reduced motion it holds still on the verified optimum. */

const STORY_S = 22;  // seconds per loop
const PHASES = [0.3, 0.56, 0.78]; // progress where MODEL -> SEARCH -> VERIFY -> RE-OPTIMIZE

// basins: [u, v, amplitude, sigma]  (negative amplitude = valley)
const WELLS_A = [
  [0.36, 0.2, -1.3, 0.21],   // global basin
  [-0.42, -0.2, -0.82, 0.19], // trap basin
  [-0.08, 0.62, -0.6, 0.17],
  [0.18, -0.58, -0.55, 0.19],
  [-0.08, 0.0, 0.95, 0.22],   // ridge between trap and global
  [-0.72, 0.52, 0.75, 0.24],
  [0.7, -0.62, 0.8, 0.22],
  [0.78, 0.7, 0.5, 0.2]
];
// after perturbation: the optimum drifts and a bump rises where it used to be
const WELLS_B = WELLS_A.map((w, i) => (i === 0 ? [0.52, 0.42, -1.25, 0.2] : w.slice()));
WELLS_B.push([0.3, 0.12, 0.42, 0.12]);
WELLS_A.push([0.3, 0.12, 0.0, 0.12]);

const START = [-0.16, -0.5];
const H = 2.3;      // height scale
const HALF = 6.2;   // world half-size

function heightAt(u, v, m) {
  let h = 0.16 * Math.sin(3.1 * u + 0.4) * Math.cos(3.7 * v) + 0.22 * (u * u + v * v);
  for (let i = 0; i < WELLS_A.length; i++) {
    const a = WELLS_A[i], b = WELLS_B[i];
    const x = a[0] + (b[0] - a[0]) * m, z = a[1] + (b[1] - a[1]) * m;
    const amp = a[2] + (b[2] - a[2]) * m, s = a[3] + (b[3] - a[3]) * m;
    const dx = u - x, dz = v - z;
    h += amp * Math.exp(-(dx * dx + dz * dz) / (2 * s * s));
  }
  return h;
}

function descend(from, m, steps = 160, rate = 0.012) {
  const pts = [];
  let [u, v] = from;
  const e = 1e-3;
  for (let i = 0; i < steps; i++) {
    const gu = (heightAt(u + e, v, m) - heightAt(u - e, v, m)) / (2 * e);
    const gv = (heightAt(u, v + e, m) - heightAt(u, v - e, m)) / (2 * e);
    const g = Math.hypot(gu, gv);
    if (g < 0.02) break;
    const step = Math.min(rate, rate * g);
    u -= (gu / g) * step;
    v -= (gv / g) * step;
    pts.push([u, v]);
  }
  return pts;
}

// deterministic "annealing hop": wobbly walk from the trap over the ridge
function hop(from, to, n = 60) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
  const pts = [];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const k = 0.09 * Math.sin(Math.PI * t);
    pts.push([from[0] + (to[0] - from[0]) * t + rnd() * k, from[1] + (to[1] - from[1]) * t + rnd() * k]);
  }
  return pts;
}

function buildPath() {
  const p1 = descend(START, 0);
  const trap = p1[p1.length - 1];
  const p2 = hop(trap, [0.1, 0.02]);
  const p3 = descend(p2[p2.length - 1], 0);
  const opt = p3[p3.length - 1];
  const p4 = descend(opt, 1);
  return { segs: [p1, p2, p3, p4] };
}

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function mount({ THREE, renderer, width, height, reducedMotion, isMobile, accent, color }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 200);

  const cAccent = new THREE.Color(accent);
  const cHigh = new THREE.Color(color("--vi"));
  const cBase = new THREE.Color(color("--bg-3"));
  const cInk = new THREE.Color(color("--fg"));
  const cDim = new THREE.Color(color("--fg-3"));

  const world = new THREE.Group();
  scene.add(world);

  /* ---- terrain ---- */
  const SEG = isMobile ? 80 : 112;
  const geo = new THREE.PlaneGeometry(HALF * 2, HALF * 2, SEG, SEG);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const hAttr = new Float32Array(pos.count);
  geo.setAttribute("aH", new THREE.BufferAttribute(hAttr, 1));
  let curM = -1;
  function shapeTerrain(m) {
    if (Math.abs(m - curM) < 0.002) return false;
    curM = m;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) / HALF, v = pos.getZ(i) / HALF;
      const h = heightAt(u, v, m);
      pos.setY(i, h * H);
      hAttr[i] = h;
    }
    pos.needsUpdate = true;
    geo.attributes.aH.needsUpdate = true;
    return true;
  }
  shapeTerrain(0);

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms: {
      uLine: { value: cAccent },
      uHigh: { value: cHigh },
      uBase: { value: cBase },
      uHalf: { value: HALF },
      uPulse: { value: 0 },
      uOpt: { value: new THREE.Vector2(0, 0) }
    },
    vertexShader: /* glsl */`
      attribute float aH;
      varying float vH;
      varying vec2 vXZ;
      void main() {
        vH = aH;
        vXZ = position.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uLine, uHigh, uBase;
      uniform float uHalf, uPulse;
      uniform vec2 uOpt;
      varying float vH;
      varying vec2 vXZ;
      float iso(float x) {
        float w = max(fwidth(x), 1e-4);
        float d = abs(fract(x - 0.5) - 0.5);
        return 1.0 - smoothstep(0.0, w * 1.5, d);
      }
      void main() {
        float h01 = clamp((vH + 1.2) / 2.4, 0.0, 1.0);
        float major = iso(vH * 4.0);
        float minor = iso(vH * 16.0) * 0.28;
        vec2 g = vXZ / (uHalf * 2.0) * 24.0;
        float grid = max(iso(g.x), iso(g.y)) * 0.08;
        float valley = 1.0 - h01;
        vec3 col = uBase * (0.35 + 0.4 * h01);
        col = mix(col, uHigh * 0.55, smoothstep(0.62, 1.0, h01) * 0.55);
        col += uLine * (major * (0.35 + 0.75 * valley) + minor * valley + grid);
        float d = length(vXZ - uOpt);
        col += uLine * uPulse * (1.0 - smoothstep(0.0, 1.6, d)) * 0.35;
        float r = length(vXZ) / uHalf;
        float fade = 1.0 - smoothstep(0.62, 0.98, r);
        gl_FragColor = vec4(col, fade * 0.96);
      }`
  });
  const terrain = new THREE.Mesh(geo, mat);
  world.add(terrain);

  /* ---- candidate samples (search population) ---- */
  const NS = isMobile ? 260 : 520;
  const sp = new Float32Array(NS * 3);
  const suv = [];
  let s = 11;
  const r01 = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < NS; i++) {
    const a = r01() * Math.PI * 2, rr = Math.sqrt(r01()) * 0.78;
    suv.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const sMat = new THREE.PointsMaterial({ color: cDim, size: isMobile ? 0.07 : 0.055, transparent: true, opacity: 0.55, depthWrite: false });
  const samples = new THREE.Points(sGeo, sMat);
  world.add(samples);

  /* ---- solver path + marker ---- */
  const { segs } = buildPath();
  const flat = segs.flat();
  const bounds = [];
  let acc = 0;
  for (const sg of segs) { bounds.push([acc, acc + sg.length - 1]); acc += sg.length; }
  const tPos = new Float32Array(flat.length * 3);
  const tGeo = new THREE.BufferGeometry();
  tGeo.setAttribute("position", new THREE.BufferAttribute(tPos, 3));
  tGeo.setDrawRange(0, 0);
  const trail = new THREE.Line(tGeo, new THREE.LineBasicMaterial({ color: cAccent, transparent: true, opacity: 0.95 }));
  world.add(trail);

  const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), new THREE.MeshBasicMaterial({ color: cInk }));
  world.add(marker);
  const plumb = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), new THREE.MeshBasicMaterial({ color: cAccent, transparent: true, opacity: 0.6 }));
  world.add(plumb);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.33, 48), new THREE.MeshBasicMaterial({ color: cAccent, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  world.add(ring);
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 7, 8, 1, true), new THREE.MeshBasicMaterial({ color: cAccent, transparent: true, opacity: 0, depthWrite: false }));
  world.add(beacon);

  const toWorld = (u, v, m, lift = 0.06) => new THREE.Vector3(u * HALF, heightAt(u, v, m) * H + lift, v * HALF);

  function placeSamples(m) {
    for (let i = 0; i < NS; i++) {
      const [u, v] = suv[i];
      sp[i * 3] = u * HALF; sp[i * 3 + 1] = heightAt(u, v, m) * H + 0.05; sp[i * 3 + 2] = v * HALF;
    }
    sGeo.attributes.position.needsUpdate = true;
  }
  function placeTrail(m) {
    for (let i = 0; i < flat.length; i++) {
      const [u, v] = flat[i];
      tPos[i * 3] = u * HALF; tPos[i * 3 + 1] = heightAt(u, v, m) * H + 0.07; tPos[i * 3 + 2] = v * HALF;
    }
    tGeo.attributes.position.needsUpdate = true;
  }
  placeSamples(0);
  placeTrail(0);

  /* ---- camera framing ---- */
  let W = width, Ht = height;
  function frame(w, h) {
    W = w; Ht = h;
    // the contour shader runs per pixel over the whole viewport: cap the render scale on large screens
    if (w > 1200) {
      const pr = Math.min(devicePixelRatio || 1, 1.5);
      if (renderer.getPixelRatio() > pr) { renderer.setPixelRatio(pr); renderer.setSize(w, h, false); }
    }
    camera.aspect = w / h;
    const portrait = w / h < 1;
    camera.userData.dist = portrait ? 25 : w / h < 1.4 ? 19.5 : 17.5;
    if (w / h > 1.25) camera.setViewOffset(w, h, -w * 0.15, -h * 0.03, w, h);
    else if (portrait) camera.setViewOffset(w, h, 0, h * 0.14, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  frame(width, height);

  let auto = true;
  let target = reducedMotion ? 0.62 : 0;
  let shown = target;
  let phase = -1;
  const phaseSubs = [];
  const phaseOf = (p) => PHASES.filter((x) => p >= x).length;
  // loop: hold a beat at the start and the end, then glide back
  const storyAt = (time) => {
    const t = (time % STORY_S) / STORY_S;
    return t < 0.06 ? 0 : t > 0.9 ? 1 : (t - 0.06) / 0.84;
  };

  function pointAt(p) {
    // p -> [index along flat path (float), morph]
    const seg = (k, a, b) => bounds[k][0] + (bounds[k][1] - bounds[k][0]) * smooth(a, b, p);
    let idx = 0;
    if (p < 0.38) idx = seg(0, 0.18, 0.38);
    else if (p < 0.48) idx = seg(1, 0.38, 0.48);
    else if (p < 0.6) idx = seg(2, 0.48, 0.58);
    else if (p < 0.86) idx = bounds[2][1];
    else idx = seg(3, 0.86, 0.99);
    const m = smooth(0.72, 0.86, p);
    return { idx, m };
  }

  return {
    render(time, dt) {
      if (auto && !reducedMotion) target = storyAt(time);
      shown = reducedMotion ? target : shown + (target - shown) * (1 - Math.exp(-dt * 5));
      const { idx, m } = pointAt(shown);
      if (shapeTerrain(m)) { placeSamples(m); placeTrail(m); }

      const i0 = Math.floor(idx), f = idx - i0;
      const a = flat[i0], b = flat[Math.min(flat.length - 1, i0 + 1)];
      const u = a[0] + (b[0] - a[0]) * f, v = a[1] + (b[1] - a[1]) * f;
      const bob = reducedMotion ? 0 : Math.sin(time * 2.2) * 0.06;
      const mp = toWorld(u, v, m, 0.42 + bob);
      marker.position.copy(mp);
      marker.rotation.y = reducedMotion ? 0.6 : time * 0.9;
      const ground = toWorld(u, v, m, 0.02);
      plumb.position.set(mp.x, (mp.y + ground.y) / 2, mp.z);
      plumb.scale.y = Math.max(0.01, mp.y - ground.y);
      ring.position.copy(ground);

      // trail: show everything walked so far; before the perturbation hide the warm-start leg
      tGeo.setDrawRange(0, Math.max(0, Math.ceil(idx) + 1));

      // verified optimum: pulse + beacon
      const found = smooth(0.56, 0.62, shown) * (1 - smooth(0.74, 0.8, shown)) + smooth(0.97, 1.0, shown);
      const pulse = reducedMotion ? 0.6 : 0.5 + 0.5 * Math.sin(time * 3.0);
      mat.uniforms.uPulse.value = found * pulse;
      mat.uniforms.uOpt.value.set(ground.x, ground.z);
      beacon.material.opacity = found * 0.35;
      beacon.position.set(ground.x, ground.y + 3.5, ground.z);
      const rs = 1 + found * (reducedMotion ? 0.6 : 0.6 + 0.4 * Math.sin(time * 3.0));
      ring.scale.set(rs, rs, rs);

      sMat.opacity = (reducedMotion ? 0.5 : 0.4 + 0.18 * Math.sin(time * 1.3)) * (1 - 0.75 * smooth(0.3, 0.6, shown));

      // camera: slow survey orbit + scroll-driven swing
      const dist = camera.userData.dist;
      const az = -0.75 + shown * 0.9 + (reducedMotion ? 0 : Math.sin(time * 0.12) * 0.08);
      const el = 0.68 - shown * 0.12;
      camera.position.set(Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
      camera.lookAt(0, -0.6, 0);

      const ph = phaseOf(shown);
      if (ph !== phase) { phase = ph; phaseSubs.forEach((f) => f(ph)); }

      renderer.render(scene, camera);
    },
    onPhase(f) { phaseSubs.push(f); if (phase >= 0) f(phase); },
    resize(w, h) { frame(w, h); },
    setProgress(p) { auto = false; target = p; },
    dispose() {
      geo.dispose(); mat.dispose(); sGeo.dispose(); sMat.dispose(); tGeo.dispose(); trail.material.dispose();
      [marker, plumb, ring, beacon].forEach((o) => { o.geometry.dispose(); o.material.dispose(); });
    }
  };
}
