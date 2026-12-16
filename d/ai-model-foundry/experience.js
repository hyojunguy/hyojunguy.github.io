/* Experience center: the quantization error terrain.
   demo.js does the real rounding in the browser; this scene only draws its
   result. The 128×128 weight slice is pooled into a 64×64 field of columns
   (max of each 2×2 cell). Height = rounding error |w − q| (or the original
   |w| in "weight" view), on a square-root scale so FP16 reads as flat and
   per-tensor formats with outliers show spikes. Colours come from CSS tokens.
   Contract (company-kit): mount(ctx) -> { render, resize, setControl, action, dispose }. */
import { onResult, ROWS, COLS } from "./demo.js";

const G = 64;                  // pooled grid side
const CELL = ROWS / G;         // 2
const ERR_REF = 0.02;          // ~ one row scale of the synthetic weights
const W_REF = 0.08;
const HMAX = 2.4;

export default function mount(ctx) {
  const { THREE, renderer, width, height, reducedMotion, isMobile, color, controls } = ctx;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(isMobile ? 46 : 38, width / height, 0.1, 100);
  const target = new THREE.Vector3(0, 0.5, 0);

  const cLow = new THREE.Color(color("--mf-steel"));
  const cMid = new THREE.Color(ctx.accent);
  const cHigh = new THREE.Color(color("--mf-ember"));
  const cFloor = new THREE.Color(color("--line"));

  scene.add(new THREE.HemisphereLight(0xffffff, cFloor, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(4, 8, 5);
  scene.add(key);

  const SIZE = 6, step = SIZE / G;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(SIZE + 0.4, SIZE + 0.4),
    new THREE.MeshBasicMaterial({ color: cFloor, transparent: true, opacity: 0.35 })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const geo = new THREE.BoxGeometry(step * 0.82, 1, step * 0.82);
  geo.translate(0, 0.5, 0);
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const bars = new THREE.InstancedMesh(geo, mat, G * G);
  bars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(bars);

  const cur = new Float32Array(G * G).fill(0.001);
  const goal = new Float32Array(G * G).fill(0.001);
  const m4 = new THREE.Matrix4();
  const col = new THREE.Color();
  let view = controls.view || "error";
  let data = null;
  let angle = 0.7;

  function pool() {
    if (!data) return;
    const { w, o } = data;
    for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++) {
      let m = 0;
      for (let dy = 0; dy < CELL; dy++) for (let dx = 0; dx < CELL; dx++) {
        const i = (gy * CELL + dy) * COLS + gx * CELL + dx;
        const v = view === "weight" ? Math.abs(w[i]) / W_REF : Math.abs(w[i] - o[i]) / ERR_REF;
        if (v > m) m = v;
      }
      goal[gy * G + gx] = Math.max(0.001, Math.sqrt(Math.min(1, m)));
    }
  }

  function place() {
    let k = 0;
    for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++, k++) {
      const h = cur[k];
      m4.makeScale(1, Math.max(0.002, h * HMAX), 1);
      m4.setPosition((gx - G / 2 + 0.5) * step, 0, (gy - G / 2 + 0.5) * step);
      bars.setMatrixAt(k, m4);
      if (h < 0.5) col.copy(cLow).lerp(cMid, h * 2);
      else col.copy(cMid).lerp(cHigh, (h - 0.5) * 2);
      bars.setColorAt(k, col);
    }
    bars.instanceMatrix.needsUpdate = true;
    if (bars.instanceColor) bars.instanceColor.needsUpdate = true;
  }

  function frameCamera() {
    const r = width / height < 1 ? 11.5 : 9.2;
    camera.position.set(Math.sin(angle) * r, r * 0.62, Math.cos(angle) * r);
    camera.lookAt(target);
  }

  const off = onResult((res) => {
    data = res;
    pool();
    if (reducedMotion) { cur.set(goal); place(); }
  });
  place();
  frameCamera();

  return {
    render(time, dt = 0.016) {
      if (!reducedMotion) {
        angle += dt * 0.08;
        const a = 1 - Math.pow(0.002, dt);   // ~0.4 s ease
        let moving = false;
        for (let k = 0; k < cur.length; k++) {
          const d = goal[k] - cur[k];
          if (Math.abs(d) > 1e-4) { cur[k] += d * a; moving = true; }
        }
        if (moving) place();
        frameCamera();
      }
      renderer.render(scene, camera);
    },
    resize(w, h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      frameCamera();
    },
    setControl(name, value) {
      if (name !== "view") return;
      view = value;
      pool();
      if (reducedMotion) { cur.set(goal); place(); }
    },
    action(name, all) {
      if (name !== "reset") return;
      angle = 0.7;
      view = (all && all.view) || "error";
      pool();
      if (reducedMotion) { cur.set(goal); place(); }
      frameCamera();
    },
    dispose() {
      off();
      geo.dispose();
      mat.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
    }
  };
}
