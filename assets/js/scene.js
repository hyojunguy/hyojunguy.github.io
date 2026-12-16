/* "Technology Universe" — 22개 디비전이 5개 그룹 성단으로 떠 있는 3D 지도.
   원점의 코어(원천 공학)에서 그룹 중심으로, 그룹 중심에서 디비전 노드로 선이 뻗는다.
   마우스를 올리거나 목록에 포커스를 두면 노드가 커지고, 누르면 그 디비전으로 간다.

   이 파일은 main.js 가 동적 import 한다. 실패하면 정적 SVG 지도와 목록이 그대로 남는다.

   성능 가드
   - DPR 상한 2, 저사양(터치 · 좁은 화면)은 1.5
   - 탭이 숨겨지거나 무대가 화면 밖이면 렌더 루프 정지 (IntersectionObserver)
   - prefers-reduced-motion 이면 자동 회전 없이 필요할 때만 한 장씩 그린다
   - 색은 전부 호출자가 CSS 토큰에서 읽어 넘긴다. 이 파일에 색 리터럴은 없다. */

import * as THREE from "three";

const NODE_R = 0.27;
const HIT_R = 0.75;
const ACTIVE_SCALE = 1.9;

function haloTexture(ink) {
  // 알파 마스크. 색은 스프라이트 재질이 입힌다.
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, ink);
  grd.addColorStop(0.25, ink);
  grd.addColorStop(1, "transparent");
  g.globalAlpha = 1;
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  // 바깥으로 갈수록 빠르게 사라지게 한 번 더 깎는다.
  g.globalCompositeOperation = "destination-in";
  const fade = g.createRadialGradient(32, 32, 4, 32, 32, 32);
  fade.addColorStop(0, ink);
  fade.addColorStop(1, "transparent");
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * @param {object} o
 * @param {HTMLCanvasElement} o.canvas
 * @param {HTMLElement} o.host        크기를 재는 무대 요소
 * @param {{groups:any[], nodes:any[]}} o.layout
 * @param {{node:(slug:string)=>string, line:string, core:string, star:string, ink:string}} o.colors  #rrggbb
 * @param {boolean} o.reducedMotion
 * @param {boolean} o.low
 * @param {(slug:string|null)=>void} o.onHover
 * @param {(slug:string)=>void} o.onSelect
 * @param {(pts:{key:string,x:number,y:number,front:boolean}[])=>void} [o.onFrame]
 * @param {(err:any)=>void} [o.onFail]
 */
export function initUniverse(o) {
  const { canvas, host, layout, colors, reducedMotion, low } = o;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    return null;
  }
  if (!renderer.getContext()) return null;
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 300);
  const world = new THREE.Group();
  scene.add(world);

  const disposables = [];
  const keep = (x) => (disposables.push(x), x);

  /* ---- 별 ---- */
  {
    const N = low ? 380 : 900;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 34 + Math.random() * 46;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(p) * Math.cos(t);
      pos[i * 3 + 1] = r * Math.cos(p) * 0.6;
      pos[i * 3 + 2] = r * Math.sin(p) * Math.sin(t);
    }
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = keep(new THREE.PointsMaterial({
      size: 0.16, color: colors.star, transparent: true, opacity: 0.55, depthWrite: false, sizeAttenuation: true
    }));
    scene.add(new THREE.Points(g, m)); // 별은 world 밖 — 우주가 돌 때 배경은 천천히만 흐른다
  }

  /* ---- 코어: 원천 공학 · 연구 ---- */
  const coreGeo = keep(new THREE.IcosahedronGeometry(0.95, 1));
  const core = new THREE.LineSegments(
    keep(new THREE.EdgesGeometry(coreGeo)),
    keep(new THREE.LineBasicMaterial({ color: colors.core, transparent: true, opacity: 0.7 }))
  );
  world.add(core);

  const halo = keep(haloTexture(colors.ink));
  const coreGlow = new THREE.Sprite(keep(new THREE.SpriteMaterial({
    map: halo, color: colors.core, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending
  })));
  coreGlow.scale.setScalar(4.2);
  world.add(coreGlow);

  /* ---- 선: 코어 → 그룹, 그룹 → 디비전 (정점 색) ---- */
  {
    const seg = [];
    const col = [];
    const line = new THREE.Color(colors.line);
    for (const g of layout.groups) {
      seg.push(0, 0, 0, ...g.center);
      col.push(line.r, line.g, line.b, line.r, line.g, line.b);
    }
    for (const n of layout.nodes) {
      const g = layout.groups[n.groupIndex];
      const c = new THREE.Color(colors.node(n.slug));
      seg.push(...g.center, ...n.pos);
      col.push(line.r, line.g, line.b, c.r, c.g, c.b);
    }
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    world.add(new THREE.LineSegments(g, keep(new THREE.LineBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false
    }))));
  }

  /* ---- 그룹 궤도 고리 ---- */
  const rings = layout.groups.map((g, i) => {
    const pts = [];
    const R = 2.85;
    for (let k = 0; k < 96; k++) {
      const a = (k / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R));
    }
    const geo = keep(new THREE.BufferGeometry().setFromPoints(pts));
    const ring = new THREE.LineLoop(geo, keep(new THREE.LineBasicMaterial({
      color: colors.line, transparent: true, opacity: 0.3, depthWrite: false
    })));
    ring.position.set(...g.center);
    ring.rotation.set(0.5 + i * 0.35, i * 0.6, 0.2 * i);
    world.add(ring);
    return ring;
  });

  /* ---- 디비전 노드 ---- */
  const nodeGeo = keep(new THREE.SphereGeometry(NODE_R, low ? 14 : 22, low ? 10 : 16));
  const hitGeo = keep(new THREE.SphereGeometry(HIT_R, 8, 6));
  const hitMat = keep(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  const nodes = layout.nodes.map((n) => {
    const color = colors.node(n.slug);
    const mesh = new THREE.Mesh(nodeGeo, keep(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 })));
    mesh.position.set(...n.pos);
    const glow = new THREE.Sprite(keep(new THREE.SpriteMaterial({
      map: halo, color, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending
    })));
    glow.scale.setScalar(1.7);
    mesh.add(glow);
    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.userData.slug = n.slug;
    mesh.add(hit);
    world.add(mesh);
    return { slug: n.slug, group: n.group, mesh, glow, hit, s: 1, dim: 1 };
  });
  const hitTargets = nodes.map((n) => n.hit);

  /* ---- 선택 표시: 활성 노드를 감싸는 고리 (항상 카메라를 본다) ---- */
  const markGeo = keep(new THREE.RingGeometry(0.78, 0.84, 48));
  const markMat = keep(new THREE.MeshBasicMaterial({ color: colors.core, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  const mark = new THREE.Mesh(markGeo, markMat);
  scene.add(mark);

  /* ---- 상태 ---- */
  const st = {
    hover: null, focus: null, inView: true, visible: !document.hidden, suspended: false,
    running: true, raf: 0, yaw: 0.35, tx: 0, ty: 0, mx: 0, my: 0, dirty: true, w: 1, h: 1
  };
  const active = () => st.hover || st.focus;

  function resize() {
    const r = host.getBoundingClientRect();
    st.w = Math.max(1, Math.round(r.width));
    st.h = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.5 : 2));
    renderer.setSize(st.w, st.h, false);
    const aspect = st.w / st.h;
    camera.aspect = aspect;
    // 세로로 긴 무대에서는 뒤로 물러나 네 성단이 다 들어오게 한다.
    const dist = 30 / Math.min(1, aspect * 1.05);
    camera.position.set(0, dist * 0.2, dist);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    st.dirty = true;
    kick();
  }

  /* ---- 포인터 ---- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(hitTargets, false)[0];
    return hit ? hit.object.userData.slug : null;
  }
  function setHover(slug) {
    if (slug === st.hover) return;
    st.hover = slug;
    canvas.style.cursor = slug ? "pointer" : "";
    st.dirty = true;
    o.onHover?.(active());
    kick();
  }
  const onMove = (e) => {
    st.tx = (e.offsetX / Math.max(1, st.w) - 0.5) * 2;
    st.ty = (e.offsetY / Math.max(1, st.h) - 0.5) * 2;
    setHover(pick(e));
    if (reducedMotion) st.dirty = true;
  };
  const onLeave = () => { st.tx = st.ty = 0; setHover(null); };
  const onClick = (e) => {
    const slug = pick(e);
    if (slug) o.onSelect?.(slug);
  };
  canvas.addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("pointerleave", onLeave, { passive: true });
  canvas.addEventListener("click", onClick);

  /* ---- 일시정지 조건 ---- */
  const io = new IntersectionObserver((es) => {
    st.inView = es.some((x) => x.isIntersecting);
    kick();
  });
  io.observe(host);
  const onVis = () => { st.visible = !document.hidden; kick(); };
  document.addEventListener("visibilitychange", onVis);
  const ro = new ResizeObserver(() => resize());
  ro.observe(host);

  const lost = (e) => {
    e.preventDefault();
    stop();
    o.onFail?.(new Error("WebGL context lost"));
  };
  canvas.addEventListener("webglcontextlost", lost);

  /* ---- 프레임 ---- */
  const clock = new THREE.Clock();
  const v = new THREE.Vector3();
  const lerp = (a, b, k) => a + (b - a) * k;

  function emitLabels() {
    if (!o.onFrame) return;
    world.updateMatrixWorld();
    o.onFrame(layout.groups.map((g) => {
      v.set(...g.center).applyMatrix4(world.matrixWorld).project(camera);
      return { key: g.key, x: (v.x * 0.5 + 0.5) * st.w, y: (-v.y * 0.5 + 0.5) * st.h, front: v.z < 1 };
    }));
  }

  function step(dt) {
    const a = active();
    const aGroup = a ? nodes.find((n) => n.slug === a)?.group : null;
    // 무언가를 가리키는 동안에는 회전을 멈춘다. 움직이는 과녁은 누르기 어렵다.
    if (!reducedMotion && !a) st.yaw += dt * 0.07;
    const k = reducedMotion ? 1 : Math.min(1, dt * 3);
    st.mx = lerp(st.mx, st.tx, k);
    st.my = lerp(st.my, st.ty, k);
    world.rotation.y = st.yaw + st.mx * 0.18;
    world.rotation.x = 0.12 + st.my * 0.1;
    core.rotation.y += reducedMotion ? 0 : dt * 0.25;

    const kk = reducedMotion ? 1 : Math.min(1, dt * 8);
    for (const n of nodes) {
      const on = n.slug === a;
      const dim = !a ? 1 : n.group === aGroup ? 0.85 : 0.4;
      n.s = lerp(n.s, on ? ACTIVE_SCALE : 1, kk);
      n.dim = lerp(n.dim, dim, kk);
      n.mesh.scale.setScalar(n.s);
      n.mesh.material.opacity = 0.35 + 0.65 * n.dim;
      n.glow.material.opacity = on ? 0.95 : 0.5 * n.dim;
    }
    rings.forEach((r, i) => {
      r.material.opacity = !aGroup ? 0.3 : layout.groups[i].key === aGroup ? 0.6 : 0.14;
    });

    const target = nodes.find((n) => n.slug === a);
    if (target) {
      target.mesh.getWorldPosition(mark.position);
      mark.quaternion.copy(camera.quaternion);
      mark.scale.setScalar(target.s);
      mark.material.color.set(colors.node(target.slug));
      markMat.opacity = lerp(markMat.opacity, 0.9, kk);
    } else {
      markMat.opacity = lerp(markMat.opacity, 0, kk);
    }
  }

  function draw() {
    renderer.render(scene, camera);
    emitLabels();
    st.dirty = false;
  }

  const canRun = () => st.running && st.inView && st.visible && !st.suspended;

  function frame() {
    st.raf = 0;
    if (!canRun()) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    step(dt);
    draw();
    // 동작 줄이기: 변화가 끝나면 루프를 놓는다. 다음 입력이 다시 깨운다.
    if (!reducedMotion) st.raf = requestAnimationFrame(frame);
  }

  function kick() {
    if (!canRun() || st.raf) return;
    clock.getDelta(); // 쉬던 시간만큼 한 번에 튀지 않게
    st.raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (!st.running) return;
    st.running = false;
    if (st.raf) cancelAnimationFrame(st.raf);
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVis);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("click", onClick);
    disposables.forEach((d) => d.dispose?.());
    renderer.dispose();
  }

  resize();
  // 첫 장은 즉시 그린다. 동작 줄이기에서도 빈 캔버스가 남지 않는다.
  step(0);
  draw();
  kick();

  return {
    setFocus(slug) {
      if (st.focus === slug) return;
      st.focus = slug;
      o.onHover?.(active());
      kick();
    },
    setSuspended(on) {
      st.suspended = !!on;
      kick();
    },
    get frames() { return renderer.info.render.frame; },
    stop
  };
}
