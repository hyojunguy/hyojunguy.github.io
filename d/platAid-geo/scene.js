/*
 * PlatAid GEO — "Answer Cartography"
 * 웹 지식 그래프 위로 질문 하나가 세 개의 답변 엔진을 거쳐 브랜드 추천에 닿는다.
 * 인용된 출처 노드가 켜지고, 출처 → 엔진 링크가 그려진다.
 * 색은 전부 CSS 토큰(ctx.color)에서 온다. 지오메트리는 절차 생성.
 * 진행률(p): 0 = 히어로(전부 켜짐), 0..1 = 시네마틱 4단계(질문 → 엔진 → 인용 → 추천).
 */
export default function mount(ctx) {
  const { THREE, renderer, width, height, reducedMotion, isMobile, accent, color, lang } = ctx;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  const world = new THREE.Group();
  scene.add(world);

  const C = {
    acc: new THREE.Color(accent),
    web: new THREE.Color(color("--pg-web")),
    rival: new THREE.Color(color("--pg-rival")),
    rivalLit: new THREE.Color(color("--pg-rival-lit")),
    fg: new THREE.Color(color("--fg")),
    eng: [color("--pg-eng-a"), color("--pg-eng-b"), color("--pg-eng-c")].map((c) => new THREE.Color(c))
  };

  // 결정론 난수 (매 로드 같은 그래프)
  let seed = 20261215;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- 점 셰이더: 둥근 가산 발광 점 ---------- */
  const pointMat = new THREE.ShaderMaterial({
    uniforms: { uPix: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float aSize; attribute float aLit; attribute vec3 aColor;
      varying vec3 vColor; varying float vLit;
      uniform float uPix;
      void main() {
        vColor = aColor; vLit = aLit;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPix * (10.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vColor; varying float vLit;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        a = a * a * vLit;
        gl_FragColor = vec4(vColor * a, a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  /* ---------- 웹 그래프: 납작한 타원체 껍질 위 노드 ---------- */
  const N = isMobile ? 320 : 440;
  const nodes = [];
  for (let i = 0; i < N; i++) {
    const u = rnd() * Math.PI * 2;
    const v = Math.acos(2 * rnd() - 1);
    const r = 0.72 + rnd() * 0.32;
    nodes.push(new THREE.Vector3(
      Math.sin(v) * Math.cos(u) * 5.6 * r,
      Math.cos(v) * 2.7 * r,
      Math.sin(v) * Math.sin(u) * 2.2 * r - 0.6
    ));
  }
  const wPos = new Float32Array(N * 3);
  const wSize = new Float32Array(N);
  const wLit = new Float32Array(N);
  const wCol = new Float32Array(N * 3);
  nodes.forEach((p, i) => {
    p.toArray(wPos, i * 3);
    wSize[i] = 1.6 + rnd() * 2.2;
    wLit[i] = 0.35;
    C.web.toArray(wCol, i * 3);
  });
  const webGeo = new THREE.BufferGeometry();
  webGeo.setAttribute("position", new THREE.BufferAttribute(wPos, 3));
  webGeo.setAttribute("aSize", new THREE.BufferAttribute(wSize, 1));
  webGeo.setAttribute("aLit", new THREE.BufferAttribute(wLit, 1));
  webGeo.setAttribute("aColor", new THREE.BufferAttribute(wCol, 3));
  world.add(new THREE.Points(webGeo, pointMat));

  // 가까운 이웃 링크 (희미한 하이퍼링크 망)
  const linkPts = [];
  for (let i = 0; i < N; i++) {
    let best = -1, bd = Infinity;
    for (let k = 0; k < 24; k++) {
      const j = (rnd() * N) | 0;
      if (j === i) continue;
      const d = nodes[i].distanceToSquared(nodes[j]);
      if (d < bd) { bd = d; best = j; }
    }
    if (best >= 0 && bd < 2.2) linkPts.push(nodes[i], nodes[best]);
  }
  const webLinks = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(linkPts),
    new THREE.LineBasicMaterial({ color: C.web, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  world.add(webLinks);

  /* ---------- 질문 · 엔진 · 브랜드 ---------- */
  const Q = new THREE.Vector3(-4.8, 0, 1.4);
  const E = [0, 1, 2].map((k) => new THREE.Vector3(-0.8, 1.55 - k * 1.55, 1.6));
  const B = [0, 1, 2, 3, 4].map((j) => new THREE.Vector3(4.3, 1.7 - j * 0.85, 1.3));
  const OURS = 1;

  const solid = (geo, col, op = 1) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending
  }));

  const qCore = solid(new THREE.SphereGeometry(0.11, 16, 12), C.fg);
  qCore.position.copy(Q);
  const qRing = solid(new THREE.RingGeometry(0.22, 0.25, 48), C.fg, 0.6);
  qRing.position.copy(Q);
  world.add(qCore, qRing);

  const engines = E.map((p, k) => {
    const g = new THREE.Group();
    g.position.copy(p);
    const ring = solid(new THREE.TorusGeometry(0.42, 0.018, 8, 72), C.eng[k]);
    const inner = solid(new THREE.TorusGeometry(0.27, 0.01, 6, 48, Math.PI * 1.4), C.eng[k], 0.7);
    const core = solid(new THREE.SphereGeometry(0.07, 12, 10), C.eng[k]);
    g.add(ring, inner, core);
    world.add(g);
    return { g, ring, inner, core };
  });

  const brands = B.map((p, j) => {
    const ours = j === OURS;
    const m = solid(new THREE.OctahedronGeometry(ours ? 0.2 : 0.13, 0), ours ? C.acc : C.rival);
    m.position.copy(p);
    world.add(m);
    let halo = null;
    if (ours) {
      halo = solid(new THREE.RingGeometry(0.32, 0.345, 56), C.acc, 0.8);
      halo.position.copy(p);
      world.add(halo);
    }
    return { m, halo, ours };
  });

  /* ---------- 브랜드 라벨: 우리 브랜드 / 경쟁사 A–D ---------- */
  const LBL = lang === "en"
    ? { ours: "Our brand", rival: (c) => `Rival ${c}` }
    : { ours: "우리 브랜드", rival: (c) => `경쟁사 ${c}` };
  const textures = [];
  const mkLabel = (text, hex) => {
    const cv = document.createElement("canvas");
    const fs = 44, pad = 10;
    const font = `650 ${fs}px "Pretendard Variable", Pretendard, system-ui, sans-serif`;
    const cx = cv.getContext("2d");
    const draw = () => {
      cx.font = font;
      cv.width = Math.ceil(cx.measureText(text).width) + pad * 2;
      cv.height = fs + pad * 2;
      cx.font = font;
      cx.fillStyle = hex;
      cx.textBaseline = "middle";
      cx.fillText(text, pad, cv.height / 2);
    };
    draw();
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    textures.push(tex);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.userData.fit = (h) => { sp.userData.h = h; sp.scale.set((h * cv.width) / cv.height, h, 1); };
    sp.userData.fit(0.3);
    document.fonts?.ready.then(() => { draw(); sp.userData.fit(sp.userData.h); tex.needsUpdate = true; });
    return sp;
  };
  const rivalHex = color("--pg-rival-lit");
  let rc = 0;
  brands.forEach((b, j) => {
    const label = b.ours ? mkLabel(LBL.ours, accent) : mkLabel(LBL.rival("ABCD"[rc++]), rivalHex);
    world.add(label);
    b.label = label;
    if (!b.ours) {
      b.rhalo = solid(new THREE.RingGeometry(0.2, 0.215, 40), C.rivalLit, 0);
      b.rhalo.position.copy(B[j]);
      world.add(b.rhalo);
    }
  });

  /* ---------- 경로: 질문 → 엔진 → 브랜드 (각 엔진이 추천하는 브랜드) ---------- */
  const recos = [[0, 1, 3], [1, 2], [0, 4, 1]]; // 엔진 k가 추천하는 브랜드 j (예시)
  const curve = (a, b, lift) => {
    const mid = a.clone().lerp(b, 0.5);
    mid.z += lift; mid.y += lift * 0.3;
    return new THREE.QuadraticBezierCurve3(a.clone(), mid, b.clone());
  };
  const mkLine = (c, col, op) => new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(c.getPoints(40)),
    new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  const askLines = [], recoLines = [], routes = [];
  E.forEach((e, k) => {
    const c1 = curve(Q, e, 0.9);
    const l1 = mkLine(c1, C.eng[k], 0.5);
    askLines.push(l1); world.add(l1);
    recos[k].forEach((j) => {
      const c2 = curve(e, B[j], 0.7);
      const l2 = mkLine(c2, j === OURS ? C.acc : C.eng[k], 0.4);
      recoLines.push({ line: l2, ours: j === OURS }); world.add(l2);
      routes.push({ c1, c2, k, ours: j === OURS, off: rnd() });
    });
  });

  /* ---------- 인용 출처: 엔진과 브랜드 사이 웹 노드 일부가 켜진다 ---------- */
  const candidates = [];
  nodes.forEach((p, i) => { if (p.x > -2.4 && p.x < 3.4 && p.z > -0.4) candidates.push(i); });
  const cited = [];
  for (let n = 0; n < 16 && candidates.length; n++) {
    const idx = candidates.splice((rnd() * candidates.length) | 0, 1)[0];
    cited.push({ idx, k: n % 3, k2: rnd() < 0.35 ? (n + 1) % 3 : -1 });
  }
  const citePts = [], citeCol = [];
  cited.forEach(({ idx, k, k2 }) => {
    [k, k2].forEach((kk) => {
      if (kk < 0) return;
      citePts.push(nodes[idx], E[kk]);
      citeCol.push(C.eng[kk], C.eng[kk]);
    });
  });
  const citeGeo = new THREE.BufferGeometry().setFromPoints(citePts);
  const cc = new Float32Array(citeCol.length * 3);
  citeCol.forEach((c, i) => c.toArray(cc, i * 3));
  citeGeo.setAttribute("color", new THREE.BufferAttribute(cc, 3));
  const citeLines = new THREE.LineSegments(citeGeo, new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  world.add(citeLines);

  /* ---------- 신호 펄스: 경로를 따라 흐르는 빛 ---------- */
  const P = routes.length;
  const pPos = new Float32Array(P * 3);
  const pSize = new Float32Array(P).fill(7);
  const pLit = new Float32Array(P).fill(1);
  const pCol = new Float32Array(P * 3);
  routes.forEach((r, i) => (r.ours ? C.acc : C.eng[r.k]).toArray(pCol, i * 3));
  const pulseGeo = new THREE.BufferGeometry();
  pulseGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pulseGeo.setAttribute("aSize", new THREE.BufferAttribute(pSize, 1));
  pulseGeo.setAttribute("aLit", new THREE.BufferAttribute(pLit, 1));
  pulseGeo.setAttribute("aColor", new THREE.BufferAttribute(pCol, 3));
  world.add(new THREE.Points(pulseGeo, pointMat));
  const tmp = new THREE.Vector3();

  /* ---------- 레이아웃 ---------- */
  let W = width, H = height, progress = 0, lastLc = -1;
  const layout = () => {
    camera.aspect = W / H;
    const narrow = W < 900;
    camera.fov = narrow ? 52 : 40;
    camera.updateProjectionMatrix();
    // 넓은 화면: 그래프를 오른쪽으로 비켜 글 기둥을 비운다. 좁은 화면: 위쪽(제목 뒤)에 작게.
    // 좁은 화면은 오른쪽 브랜드 열과 라벨이 화면 안에 들어오게 더 작게, 왼쪽으로 당긴다
    world.scale.setScalar(narrow ? 0.46 : 0.62);
    world.position.set(narrow ? -0.62 : 3.1, narrow ? 2.6 : 0.1, 0);
    // 라벨: 넓은 화면은 마름모 위(오른쪽은 가장자리에서 잘린다), 좁은 화면은 오른쪽에 크게
    brands.forEach((b, j) => {
      const l = b.label;
      if (narrow) { l.center.set(0, 0.5); l.position.copy(B[j]).add(new THREE.Vector3(b.ours ? 0.4 : 0.26, 0, 0)); l.userData.fit(0.5); }
      else { l.center.set(0.5, 0); l.position.copy(B[j]).add(new THREE.Vector3(0, b.ours ? 0.38 : 0.2, 0)); l.userData.fit(0.3); }
    });
  };
  layout();

  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // 단계별 밝기. 히어로(p≈0)는 전부 켜고, 시네마틱에선 단계가 쌓이며 켜진다.
  const levels = () => {
    if (progress < 0.002) return [1, 1, 0.85, 1];
    return [0, 1, 2, 3].map((i) => Math.max(0.12, smooth(i * 0.25 - 0.08, i * 0.25 + 0.06, progress)));
  };

  const apply = (time) => {
    const [lq, le, lc, lb] = levels();
    qCore.material.opacity = 0.4 + 0.6 * lq;
    qRing.material.opacity = 0.6 * lq;
    qRing.scale.setScalar(1 + 0.25 * Math.sin(time * 2.2) * lq);
    askLines.forEach((l) => { l.material.opacity = 0.08 + 0.45 * lq; });
    engines.forEach((e, k) => {
      e.ring.material.opacity = 0.2 + 0.8 * le;
      e.inner.material.opacity = 0.15 + 0.6 * le;
      e.core.material.opacity = 0.3 + 0.7 * le;
      e.inner.rotation.z = time * (0.6 + k * 0.25);
      e.g.scale.setScalar(0.85 + 0.15 * le);
    });
    citeLines.material.opacity = 0.04 + 0.5 * lc;
    // 인용 단계에서 배경 웹 그래프도 함께 밝아진다
    webLinks.material.opacity = 0.1 + 0.14 * lc;
    if (lc !== lastLc) {
      lastLc = lc;
      cited.forEach(({ idx }) => {
        wLit[idx] = 0.35 + 0.65 * lc;
        wSize[idx] = 3.2 + 3.4 * lc;
      });
      webGeo.attributes.aLit.needsUpdate = true;
      webGeo.attributes.aSize.needsUpdate = true;
    }
    recoLines.forEach(({ line, ours }) => { line.material.opacity = 0.05 + (ours ? 0.6 : 0.3) * lb; });
    brands.forEach(({ m, halo, ours, label, rhalo }) => {
      m.material.opacity = 0.25 + 0.75 * lb;
      label.material.opacity = 0.15 + 0.85 * lb;
      if (rhalo) {
        // 경쟁사는 추천 단계에서 별도 토큰 색으로 켜진다
        m.material.color.copy(C.rival).lerp(C.rivalLit, lb);
        rhalo.material.opacity = 0.7 * lb;
      }
      m.rotation.y = time * (ours ? 0.9 : 0.5);
      if (halo) { halo.material.opacity = 0.8 * lb; halo.scale.setScalar(1 + 0.12 * Math.sin(time * 1.8)); }
    });
    // 펄스: 질문 → 엔진(앞 절반) → 브랜드(뒤 절반)
    const reach = progress < 0.002 ? 1 : Math.max(0.25, smooth(0.0, 0.85, progress));
    routes.forEach((r, i) => {
      const t = (time * 0.22 + r.off) % 1;
      const along = Math.min(t, reach);
      if (along < 0.5) r.c1.getPoint(along * 2, tmp); else r.c2.getPoint((along - 0.5) * 2, tmp);
      tmp.toArray(pPos, i * 3);
      pLit[i] = (t > reach ? 0 : 1) * (along < 0.5 ? 0.6 + 0.4 * lq : 0.4 + 0.6 * lb);
    });
    pulseGeo.attributes.position.needsUpdate = true;
    pulseGeo.attributes.aLit.needsUpdate = true;

    // 카메라: 진행에 따라 질문 쪽에서 브랜드 쪽으로 천천히 흘러간다
    const drift = reducedMotion ? 0 : Math.sin(time * 0.12) * 0.35;
    const hero = progress < 0.002;
    const pan = hero ? 0 : (progress - 0.5) * 0.8;
    camera.position.set(pan * 0.6 + drift, 0.5 + drift * 0.3, hero ? 11.5 : 13 - progress * 0.6);
    camera.lookAt(pan * 0.8, 0, 0);
    world.rotation.y = 0.12 + drift * 0.15;
  };

  return {
    render(time) {
      apply(reducedMotion ? 2.4 : time);
      renderer.render(scene, camera);
    },
    resize(w, h) { W = w; H = h; pointMat.uniforms.uPix.value = renderer.getPixelRatio(); layout(); },
    setProgress(p) { progress = p; },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        if (o.material && o.material !== pointMat) o.material.dispose();
      });
      pointMat.dispose();
      textures.forEach((t) => t.dispose());
    }
  };
}
