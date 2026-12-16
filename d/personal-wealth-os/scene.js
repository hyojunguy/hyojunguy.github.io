/* Personal Wealth OS — balance-sheet terrain.
   Financial assets rise as a hill, real estate as a flat-topped plateau, cash flow runs as a
   river between them, and the retirement horizon is a line across the far terrain. Past that
   line the land sinks when the scenario runs out of money.
   The scene only draws. Numbers come from demo.js (an illustrative model) via setScenario(). */

const W = 16;   // x extent
const D = 12;   // z extent (far edge z = -6 is the horizon)

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const gauss = (dx, dz, s) => Math.exp(-(dx * dx + dz * dz) / (2 * s * s));
const riverX = (z) => 0.35 + 1.05 * Math.sin(z * 0.55 + 0.6) - 0.04 * z;

/* layer weights at a point (used for tinting) */
function layers(x, z) {
  const inv = gauss(x + 3.2, z + 0.6, 1.9);
  const d = Math.hypot((x - 2.9) / 2.2, (z + 1.1) / 1.6);
  const re = 1 / (1 + Math.pow(d, 6));
  return { inv, re };
}

function heightAt(x, z, s) {
  let h = 0.16 * Math.sin(x * 0.7 + 1.3) * Math.cos(z * 0.6) + 0.08 * Math.sin(x * 1.7 - z * 1.1);
  const { inv, re } = layers(x, z);
  h += (0.5 + 2.4 * s.inv) * inv;
  h += (0.45 + 1.5 * s.re) * re;
  h += 0.5 * gauss(x + 0.6, z - 2.7, 0.8) + 0.32 * gauss(x - 1.4, z - 3.5, 0.6); // cash reserves
  const w = 0.22 + 0.6 * s.flow;
  const dx = x - riverX(z);
  h -= (0.3 + 0.45 * s.flow) * Math.exp(-(dx * dx) / (w * w));
  const zr = horizonZ(s);
  if (z < zr) {
    const t = smooth(0, 2.4, zr - z) * (1 - s.funded);
    h = h * (1 - t) - t * 0.9;
  }
  const edge = (1 - smooth(6.2, 8, Math.abs(x))) * (1 - smooth(4.4, 6, Math.abs(z)));
  return h * (0.25 + 0.75 * edge);
}
const horizonZ = (s) => -1.2 - 3.4 * s.horizon;

/* camera keyframes: hero, survey, flow, rules, decide (the experience center frames "decide") */
const KEYS = [
  { p: 0.0,  pos: [6.4, 6.0, 10.2], tgt: [0.2, 0.2, -0.8] },
  { p: 0.16, pos: [0.0, 9.6, 8.4],  tgt: [0.0, 0.0, -0.4] },
  { p: 0.4,  pos: [2.6, 1.9, 7.4],  tgt: [0.4, 0.2, -2.4] },
  { p: 0.64, pos: [0.02, 13.5, 0.9], tgt: [0.0, 0.0, 0.0] },
  { p: 0.9,  pos: [-4.6, 3.4, 7.8], tgt: [0.2, 0.2, -4.0] }
];
function keyAt(p) {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i], b = KEYS[i + 1];
    if (p <= b.p) {
      const t = smooth(a.p, b.p, p);
      return { pos: a.pos.map((v, k) => v + (b.pos[k] - v) * t), tgt: a.tgt.map((v, k) => v + (b.tgt[k] - v) * t) };
    }
  }
  const z = KEYS[KEYS.length - 1];
  return { pos: z.pos, tgt: z.tgt };
}
/* per-step emphasis: survey, flow, rules, decide */
const bump = (p, c, w = 0.16) => Math.max(0, 1 - Math.abs(p - c) / w);

const VERT = /* glsl */ `
  attribute vec3 aKind;
  varying vec3 vW;
  varying vec3 vKind;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vKind = aKind;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const FRAG = /* glsl */ `
  uniform vec3 uBg, uLow, uAssets, uRe, uFlow, uHorizon;
  uniform float uContour, uGrid, uFlowFocus, uHorizonFocus, uZr, uFogNear, uFogFar;
  varying vec3 vW;
  varying vec3 vKind;
  void main() {
    float h = vW.y;
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
    float lit = 0.55 + 0.45 * max(dot(n, normalize(vec3(-0.4, 0.9, 0.35))), 0.0);
    vec3 col = mix(uLow, uAssets * 0.55, smoothstep(-0.6, 2.8, h));
    col = mix(col, uRe * 0.6, vKind.y * 0.75);
    col = mix(col, uAssets * 0.75, vKind.x * smoothstep(0.4, 2.6, h) * 0.6);
    col *= lit;
    float k = h * 5.0;
    float f = abs(fract(k - 0.5) - 0.5) / max(fwidth(k), 1e-4);
    float line = 1.0 - min(f, 1.0);
    vec3 lineCol = mix(uAssets, uRe, vKind.y);
    col += line * lineCol * (0.22 + 0.5 * uContour);
    col = mix(col, uFlow, vKind.z * (0.55 + 0.4 * uFlowFocus));
    float beyond = smoothstep(0.0, 0.6, uZr - vW.z);
    col = mix(col, uHorizon * 0.5, beyond * (0.18 + 0.3 * uHorizonFocus));
    vec2 gq = vW.xz;
    vec2 g = abs(fract(gq - 0.5) - 0.5) / max(fwidth(gq), vec2(1e-4));
    float grid = 1.0 - min(min(g.x, g.y), 1.0);
    col += grid * uAssets * 0.22 * uGrid;
    float dist = length(vW - cameraPosition);
    col = mix(col, uBg, smoothstep(uFogNear, uFogFar, dist));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
const GLOW_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.0, d);
    a = a * a * uAlpha;
    gl_FragColor = vec4(uColor * a, a);
    #include <colorspace_fragment>
  }
`;
const GLOW_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

/* framing: "hero" (default) leaves room for the hero copy; "stage" centres the terrain in a framed
   box (the experience center), with no copy to dodge. */
export default function mount({ THREE, renderer, width, height, reducedMotion, isMobile, color, framing = "hero" }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
  let vw = width, vh = height;

  const C = (name) => new THREE.Color(color(name));
  const uniforms = {
    uBg: { value: C("--bg") },
    uLow: { value: C("--bg-3") },
    uAssets: { value: C("--d-accent") },
    uRe: { value: C("--pw-re") },
    uFlow: { value: C("--pw-flow") },
    uHorizon: { value: C("--pw-horizon") },
    uContour: { value: 0 }, uGrid: { value: 0 }, uFlowFocus: { value: 0 }, uHorizonFocus: { value: 0 },
    uZr: { value: -3 }, uFogNear: { value: 9 }, uFogFar: { value: 21 }
  };

  /* terrain */
  const segX = isMobile ? 88 : 128, segZ = isMobile ? 66 : 96;
  const geo = new THREE.PlaneGeometry(W, D, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const kind = new Float32Array(pos.count * 3);
  geo.setAttribute("aKind", new THREE.BufferAttribute(kind, 3));
  const terrain = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms }));
  scene.add(terrain);

  /* cash-flow particles along the river */
  const NP = isMobile ? 140 : 280;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(NP * 3);
  const seeds = Array.from({ length: NP }, () => ({ t: Math.random(), j: Math.random() * 2 - 1 }));
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: C("--pw-flow"), size: isMobile ? 0.09 : 0.07, transparent: true, opacity: 0.9, depthWrite: false });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* retirement horizon line + low sun */
  const NL = 120;
  const lGeo = new THREE.BufferGeometry();
  const lPos = new Float32Array(NL * 3);
  lGeo.setAttribute("position", new THREE.BufferAttribute(lPos, 3));
  const line = new THREE.Line(lGeo, new THREE.LineBasicMaterial({ color: C("--pw-horizon"), transparent: true, opacity: 0.95 }));
  scene.add(line);
  const sun = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.ShaderMaterial({
      vertexShader: GLOW_VERT, fragmentShader: GLOW_FRAG, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, uniforms: { uColor: { value: C("--pw-horizon") }, uAlpha: { value: 0.55 } }
    })
  );
  sun.position.set(0.5, 0.2, -9.5);
  scene.add(sun);

  /* scenario state: target vs current (eased) */
  const tgt = { inv: 0.55, re: 0.45, flow: 0.4, horizon: 0.33, funded: 0.6 };
  const cur = { ...tgt };
  let dirty = true;
  let firstScenario = true;

  function rebuildTerrain() {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      pos.setY(i, heightAt(x, z, cur));
      const l = layers(x, z);
      const w = 0.22 + 0.6 * cur.flow;
      const dx = x - riverX(z);
      kind[i * 3] = l.inv;
      kind[i * 3 + 1] = l.re;
      kind[i * 3 + 2] = Math.exp(-(dx * dx) / (w * w * 0.35)) * smooth(-6, -4.5, z);
    }
    pos.needsUpdate = true;
    geo.attributes.aKind.needsUpdate = true;
    const zr = horizonZ(cur);
    uniforms.uZr.value = zr;
    for (let i = 0; i < NL; i++) {
      const x = -7.4 + (14.8 * i) / (NL - 1);
      lPos[i * 3] = x; lPos[i * 3 + 1] = heightAt(x, zr, cur) + 0.04; lPos[i * 3 + 2] = zr;
    }
    lGeo.attributes.position.needsUpdate = true;
    sun.material.uniforms.uAlpha.value = 0.25 + 0.45 * cur.funded;
  }

  function placeParticles(time) {
    const speed = 0.015 + 0.05 * cur.flow;
    const w = 0.22 + 0.6 * cur.flow;
    for (let i = 0; i < NP; i++) {
      const s = seeds[i];
      const u = (s.t + (reducedMotion ? 0 : time * speed)) % 1;
      const z = -5.6 + 11.2 * u;
      const x = riverX(z) + s.j * w * 0.45;
      pPos[i * 3] = x; pPos[i * 3 + 1] = heightAt(x, z, cur) + 0.06; pPos[i * 3 + 2] = z;
    }
    pGeo.attributes.position.needsUpdate = true;
  }

  /* camera */
  let progress = 0;
  const camPos = new THREE.Vector3(...KEYS[0].pos);
  const camTgt = new THREE.Vector3(...KEYS[0].tgt);
  const wantPos = new THREE.Vector3(), wantTgt = new THREE.Vector3();

  function frameCamera() {
    const narrow = vw / vh < 1;
    camera.fov = narrow ? 58 : 42;
    camera.aspect = vw / vh;
    if (framing === "stage") {
      camera.clearViewOffset();
    } else if (vw >= 900) {
      // desktop: hero copy sits left, so the terrain shifts right
      const side = 1 - 2 * smooth(0.02, 0.14, progress);
      camera.setViewOffset(vw, vh, -vw * 0.2 * side, 0, vw, vh);
    } else {
      // narrow: copy sits low, lift the terrain into the upper part of the frame
      camera.setViewOffset(vw, vh, 0, vh * 0.12, vw, vh);
    }
    camera.updateProjectionMatrix();
  }

  function applyFocus(p) {
    uniforms.uContour.value = Math.max(bump(p, 0.16), bump(p, 0.64)) ;
    uniforms.uFlowFocus.value = bump(p, 0.4);
    uniforms.uGrid.value = bump(p, 0.64, 0.14);
    uniforms.uHorizonFocus.value = Math.max(bump(p, 0.9), smooth(0.85, 1, p));
  }

  frameCamera();
  rebuildTerrain();

  let lastFrameP = -1;
  /* dynamic resolution: on slow (often software) GL, drop the render scale instead of the frame rate */
  const baseDpr = renderer.getPixelRatio();
  let scale = 1, slowEma = 0.016, frameN = 0;
  function adaptResolution(dt) {
    frameN++;
    slowEma += (Math.min(dt, 0.5) - slowEma) * 0.3;
    if (frameN > 3 && slowEma > 0.05 && scale > 0.5) {
      scale = Math.max(0.5, scale * 0.7);
      renderer.setPixelRatio(baseDpr * scale);
      frameN = 0;
    }
  }
  return {
    render(time, dt = 0.016) {
      if (!reducedMotion) adaptResolution(dt);
      // ease scenario
      let moving = false;
      for (const k in tgt) {
        const d = tgt[k] - cur[k];
        if (Math.abs(d) > 0.0008) { cur[k] += reducedMotion ? d : d * Math.min(1, dt * 3.2); moving = true; }
        else cur[k] = tgt[k];
      }
      if (moving || dirty) { rebuildTerrain(); dirty = false; }
      placeParticles(time);

      // camera follows the story, with a slow drift in the hero
      const k = keyAt(progress);
      wantPos.set(...k.pos); wantTgt.set(...k.tgt);
      if (!reducedMotion && progress < 0.08) {
        wantPos.x += Math.sin(time * 0.11) * 0.6;
        wantPos.y += Math.sin(time * 0.07) * 0.25;
      }
      if (isMobile || vw / vh < 1) wantPos.multiplyScalar(1.18);
      const e = reducedMotion ? 1 : Math.min(1, dt * 2.6);
      camPos.lerp(wantPos, e); camTgt.lerp(wantTgt, e);
      camera.position.copy(camPos);
      camera.lookAt(camTgt);
      if (progress !== lastFrameP) { frameCamera(); applyFocus(progress); lastFrameP = progress; }
      sun.lookAt(camera.position);
      renderer.render(scene, camera);
    },
    resize(w, h) { vw = w; vh = h; if (scale < 1) renderer.setPixelRatio(baseDpr * scale); frameCamera(); },
    setProgress(p) { progress = p; },
    /* normalized 0..1 inputs: inv, re, flow, horizon, funded */
    setScenario(s) {
      for (const key of Object.keys(tgt)) if (typeof s[key] === "number") tgt[key] = clamp01(s[key]);
      if (firstScenario) { Object.assign(cur, tgt); firstScenario = false; } // first state appears as-is, no easing
      dirty = true;
    },
    dispose() {
      geo.dispose(); terrain.material.dispose(); pGeo.dispose(); pMat.dispose();
      lGeo.dispose(); line.material.dispose(); sun.geometry.dispose(); sun.material.dispose();
    }
  };
}
