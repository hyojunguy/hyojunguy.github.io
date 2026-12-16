/* Experience center 3D (SIMULATION): inside a smartphone boundary.
   Browsing content -> on-device intent + purchase propensity (rose, stays inside) ->
   one identifier-free signal (lime) crosses the dashed boundary -> OpenRTB-style exchange ->
   ranking of candidate ads -> the winning ad flies back into the phone.
   Contract: company-kit mount(ctx) -> { render, resize, setControl, action, dispose }.
   Controls: scene (kitchen|skin|run|article) · lam (0|1) · bound (checkbox) · actions run / reset.
   Every category, score and ad here is illustrative. Only the kitchen top-5 mirror a captured demo request. */

const PARTICLES = 150;
const SPREAD = 0.08; // stands in for the top-32 score width that scales λ_p in the real ranker
const T_COMPUTE = 1.0;
const T_EGRESS = 2.2;
const T_RANK = 3.2;
const T_WIN = 2.95;
const T_DONE = 4.3;
const PHONE = { hw: 0.95, hh: 1.85, r: 0.26 };
const BOUND = { hw: 1.38, hh: 2.32, r: 0.55 };

const SCENES = {
  kitchen: {
    cats: [["가전/냉장세탁", "Appliances/Fridge-Laundry", 0.84], ["가구인테리어/주방가구", "Furniture/Kitchen", 0.78], ["뷰티/뷰티디바이스", "Beauty/Devices", 0.6], ["뷰티/바디케어", "Beauty/Body care", 0.58], ["뷰티/스킨케어", "Beauty/Skin care", 0.54]],
    ads: [["김치냉장고 A", "Kimchi fridge A", 0.84, -0.2], ["주방 수납장 B", "Kitchen cabinet B", 0.8, 0.9], ["로봇청소기 C", "Robot vacuum C", 0.61, 0.3]]
  },
  skin: {
    cats: [["뷰티/스킨케어", "Beauty/Skin care", 0.81], ["뷰티/바디케어", "Beauty/Body care", 0.66], ["뷰티/메이크업", "Beauty/Makeup", 0.52], ["생활/욕실용품", "Living/Bath", 0.41], ["식품/건강식품", "Food/Health", 0.33]],
    ads: [["수분크림 A", "Moisturizer A", 0.81, 0.1], ["바디로션 B", "Body lotion B", 0.74, 0.6], ["클렌징 기기 C", "Cleansing device C", 0.58, -0.4]]
  },
  run: {
    cats: [["스포츠/러닝", "Sports/Running", 0.86], ["패션/운동화", "Fashion/Sneakers", 0.74], ["스포츠/스포츠의류", "Sports/Apparel", 0.63], ["디지털/웨어러블", "Digital/Wearables", 0.45], ["스포츠/캠핑", "Sports/Camping", 0.31]],
    ads: [["러닝화 A", "Running shoe A", 0.86, -0.8], ["러닝 양말 B", "Running socks B", 0.79, 0.5], ["스마트워치 C", "Smartwatch C", 0.52, 0.2]]
  },
  article: {
    context: true,
    cats: [["스포츠/캠핑", "Sports/Camping", 0.72], ["식품/간편식", "Food/Ready meals", 0.48], ["자동차/차량용품", "Auto/Accessories", 0.44], ["스포츠/등산", "Sports/Hiking", 0.41], ["가전/계절가전", "Appliances/Seasonal", 0.3]],
    ads: [["캠핑 의자 A", "Camping chair A", 0.72, 0], ["간편식 세트 B", "Meal kit B", 0.48, 0.9], ["차량용 냉장고 C", "Car fridge C", 0.44, 0.2]]
  }
};

const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

function roundedRect(THREE, hw, hh, r, z = 0, seg = 6) {
  const pts = [];
  const corners = [[hw - r, hh - r, 0], [-hw + r, hh - r, Math.PI / 2], [-hw + r, -hh + r, Math.PI], [hw - r, -hh + r, Math.PI * 1.5]];
  corners.forEach(([cx, cy, a0]) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      pts.push(new THREE.Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z));
    }
  });
  pts.push(pts[0].clone());
  return pts;
}

function roundedShape(THREE, hw, hh, r) {
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

export default function mount({ THREE, renderer, width, height, accent, accent2, color, controls, reducedMotion, lang, t, readout }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  const rose = new THREE.Color(accent);
  const lime = new THREE.Color(accent2);
  const dim = new THREE.Color(color("--line-bright"));
  const ink = new THREE.Color(color("--bg"));
  const slab = new THREE.Color(color("--bg-3"));
  const muted = new THREE.Color(color("--fg-3"));
  const disposables = [];
  const keep = (o) => { disposables.push(o); return o; };
  const en = lang === "en";

  /* ---------- phone ---------- */
  const phone = new THREE.Group();
  phone.rotation.y = 0.22;
  scene.add(phone);
  const body = keep(new THREE.Mesh(new THREE.ShapeGeometry(roundedShape(THREE, PHONE.hw, PHONE.hh, PHONE.r)), new THREE.MeshBasicMaterial({ color: slab, transparent: true, opacity: 0.92 })));
  phone.add(body);
  const screen = keep(new THREE.Mesh(new THREE.PlaneGeometry(PHONE.hw * 2 - 0.22, PHONE.hh * 2 - 0.36), new THREE.MeshBasicMaterial({ color: ink })));
  screen.position.z = 0.01;
  phone.add(screen);
  const rim = keep(new THREE.Line(new THREE.BufferGeometry().setFromPoints(roundedRect(THREE, PHONE.hw, PHONE.hh, PHONE.r, 0.02)), new THREE.LineBasicMaterial({ color: rose })));
  const back = keep(new THREE.Line(new THREE.BufferGeometry().setFromPoints(roundedRect(THREE, PHONE.hw, PHONE.hh, PHONE.r, -0.16)), new THREE.LineBasicMaterial({ color: rose, transparent: true, opacity: 0.35 })));
  phone.add(rim, back);

  // browsing feed: cards scrolling in the top half of the screen
  const cardGeo = keep(new THREE.PlaneGeometry(1.42, 0.26));
  const cards = Array.from({ length: 5 }, () => {
    const m = keep(new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ color: dim, transparent: true, opacity: 0.55 })));
    m.position.z = 0.02;
    phone.add(m);
    return m;
  });
  const core = keep(new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 1), new THREE.MeshBasicMaterial({ color: rose, wireframe: true })));
  core.position.set(0, -0.62, 0.2);
  phone.add(core);
  const barGeo = keep(new THREE.BoxGeometry(0.2, 1, 0.06));
  const bars = Array.from({ length: 5 }, (_, i) => {
    const m = keep(new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: rose, transparent: true, opacity: i === 0 ? 1 : 0.55 })));
    m.position.set(-0.56 + i * 0.28, -1.55, 0.04);
    phone.add(m);
    return m;
  });

  // raw data particles: they live inside the boundary and bounce off it
  const pPos = new Float32Array(PARTICLES * 3);
  const pVel = new Float32Array(PARTICLES * 3);
  for (let i = 0; i < PARTICLES; i++) {
    pPos[i * 3] = (Math.random() * 2 - 1) * (BOUND.hw - 0.12);
    pPos[i * 3 + 1] = (Math.random() * 2 - 1) * (BOUND.hh - 0.12);
    pPos[i * 3 + 2] = (Math.random() - 0.3) * 0.5;
    pVel[i * 3] = (Math.random() * 2 - 1) * 0.35;
    pVel[i * 3 + 1] = (Math.random() * 2 - 1) * 0.35;
    pVel[i * 3 + 2] = (Math.random() * 2 - 1) * 0.08;
  }
  const pGeo = keep(new THREE.BufferGeometry());
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const particles = keep(new THREE.Points(pGeo, new THREE.PointsMaterial({ color: rose, size: 0.05, transparent: true, opacity: 0.8 })));
  phone.add(particles);

  // the boundary
  const boundGeo = keep(new THREE.BufferGeometry().setFromPoints(roundedRect(THREE, BOUND.hw, BOUND.hh, BOUND.r, 0.05, 10)));
  const bound = keep(new THREE.Line(boundGeo, new THREE.LineDashedMaterial({ color: lime, dashSize: 0.11, gapSize: 0.09 })));
  bound.computeLineDistances();
  phone.add(bound);
  const gate = keep(new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 40), new THREE.MeshBasicMaterial({ color: lime, transparent: true, opacity: 0, side: THREE.DoubleSide })));
  gate.position.set(BOUND.hw, -0.2, 0.05);
  gate.rotation.y = Math.PI / 2;
  phone.add(gate);

  /* ---------- outside: exchange + candidates ---------- */
  const outside = new THREE.Group();
  scene.add(outside);
  const exchange = keep(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 48), new THREE.MeshBasicMaterial({ color: dim })));
  outside.add(exchange);
  const bidGeo = keep(new THREE.BoxGeometry(0.42, 1, 0.42));
  const bidders = [0, 1, 2].map((i) => {
    const m = keep(new THREE.Mesh(bidGeo, new THREE.MeshBasicMaterial({ color: muted, wireframe: true })));
    m.position.set(-0.85 + i * 0.85, -1.9, 0);
    outside.add(m);
    return m;
  });
  const wireGeo = keep(new THREE.BufferGeometry());
  wireGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(18), 3));
  const wires = keep(new THREE.LineSegments(wireGeo, new THREE.LineBasicMaterial({ color: dim, transparent: true, opacity: 0.6 })));
  outside.add(wires);

  const packet = keep(new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), new THREE.MeshBasicMaterial({ color: lime })));
  scene.add(packet);
  const ad = keep(new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.62), new THREE.MeshBasicMaterial({ color: lime, transparent: true, opacity: 0.92, side: THREE.DoubleSide })));
  scene.add(ad);

  /* ---------- state ---------- */
  let sceneKey = SCENES[controls.scene] ? controls.scene : "kitchen";
  let lam = Number(controls.lam) || 0;
  let clock = 0;
  let runAt = 0;
  let last = "";
  const anchors = { phone: new THREE.Vector3(), ex: new THREE.Vector3() };

  const layout = (w, h) => {
    const aspect = w / h;
    const narrow = aspect < 1.05;
    anchors.phone.set(narrow ? -1.55 : -2.35, narrow ? 0.15 : 0, 0);
    anchors.ex.set(narrow ? 1.7 : 2.45, narrow ? 1.35 : 1.0, 0);
    phone.position.copy(anchors.phone);
    outside.position.copy(anchors.ex);
    const spanW = narrow ? 6.6 : 8.3;
    const d = Math.max(7.6, spanW / (2 * Math.tan((20 * Math.PI) / 180) * aspect));
    camera.position.set(0, 0.5, d);
    camera.lookAt(0, -0.1, 0);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const ep = wireGeo.attributes.position.array;
    bidders.forEach((b, i) => ep.set([0, -0.5, 0, b.position.x, b.position.y + 0.6, 0], i * 6));
    wireGeo.attributes.position.needsUpdate = true;
  };
  layout(width, height);

  const ranked = () => {
    const s = SCENES[sceneKey];
    const scored = s.ads.map(([ko, enName, sim, dev], i) => ({ i, name: en ? enName : ko, score: sim + lam * SPREAD * dev }));
    const winner = scored.reduce((a, b) => (b.score > a.score ? b : a));
    return { scored, winner };
  };

  const coreWorld = new THREE.Vector3();
  const slotWorld = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const bezier = (a, c, b, u, out) => {
    const v = 1 - u;
    return out.set(v * v * a.x + 2 * v * u * c.x + u * u * b.x, v * v * a.y + 2 * v * u * c.y + u * u * b.y, v * v * a.z + 2 * v * u * c.z + u * u * b.z);
  };

  const say = (key, text) => { if (key !== last) { last = key; readout("phase", text); } };
  const fillReadouts = (tt) => {
    const s = SCENES[sceneKey];
    const [ko, enCat, conf] = s.cats[0];
    const ctx = s.context ? ` · ${t("xp.ctx")}` : "";
    readout("intent", tt >= 0.5 ? `${en ? enCat : ko} ${conf.toFixed(2)}${ctx}` : "…");
    readout("egress", tt >= T_COMPUTE ? t("xp.egress") : "…");
    readout("held", t("xp.held"));
    const { winner } = ranked();
    readout("winner", tt >= T_WIN ? `${winner.name} · ${winner.score.toFixed(3)}` : "…");
    if (tt < T_COMPUTE) say("c", t("xp.ph.compute"));
    else if (tt < T_EGRESS) say("e", t("xp.ph.egress"));
    else if (tt < T_DONE) say("r", t("xp.ph.rank"));
    else say("d", t("xp.ph.done"));
  };

  const restart = () => { runAt = clock; last = ""; };
  restart();

  return {
    render(time, dt = 0.016) {
      if (!reducedMotion) clock += dt;
      const tt = reducedMotion ? Infinity : clock - runAt;
      const s = reducedMotion ? 0 : clock;
      const data = SCENES[sceneKey];

      // feed scroll + slow camera drift
      cards.forEach((m, i) => {
        const y = 1.55 - ((i * 0.34 + s * 0.16) % 1.7);
        m.position.y = y;
        m.visible = y > 0.0 && y < 1.6 && !(tt >= T_DONE && y > 0.85);
      });
      camera.position.x = Math.sin(s * 0.12) * 0.35;
      camera.lookAt(0, -0.1, 0);

      // particles stay inside the boundary
      if (!reducedMotion) {
        for (let i = 0; i < PARTICLES; i++) {
          for (let k = 0; k < 3; k++) {
            const lim = k === 0 ? BOUND.hw - 0.08 : k === 1 ? BOUND.hh - 0.08 : 0.35;
            let p = pPos[i * 3 + k] + pVel[i * 3 + k] * dt;
            if (p > lim || p < -lim) { pVel[i * 3 + k] *= -1; p = Math.max(-lim, Math.min(lim, p)); }
            pPos[i * 3 + k] = p;
          }
        }
        pGeo.attributes.position.needsUpdate = true;
      }

      // 1. compute on device
      const c = ease(tt / T_COMPUTE);
      data.cats.forEach(([, , conf], i) => {
        const h = Math.max(0.001, conf * 0.62 * c);
        bars[i].scale.y = h;
        bars[i].position.y = -1.62 + h / 2;
      });
      const spin = tt < T_COMPUTE ? 2.4 : 0.5;
      core.rotation.set(s * 0.3, s * spin, 0);
      core.scale.setScalar(tt < T_COMPUTE ? 1 + 0.12 * Math.sin(s * 14) : 1);

      // 2. one signal crosses the boundary
      core.getWorldPosition(coreWorld);
      const exW = tmp.copy(anchors.ex);
      const ctrl = new THREE.Vector3((coreWorld.x + exW.x) / 2, Math.min(coreWorld.y, exW.y) - 0.6, 0.4);
      if (tt >= T_COMPUTE && tt < T_EGRESS) {
        const u = ease((tt - T_COMPUTE) / (T_EGRESS - T_COMPUTE));
        bezier(coreWorld, ctrl, exW, u, packet.position);
        packet.visible = true;
        packet.rotation.y = s * 3;
      } else packet.visible = false;
      const crossing = tt >= T_COMPUTE + 0.15 && tt < T_EGRESS;
      gate.material.opacity = crossing ? 0.9 * Math.max(0, 1 - Math.abs(tt - (T_COMPUTE + 0.45)) * 2.2) : 0;

      // 3. exchange ranks candidates
      const r = ease((tt - T_EGRESS) / (T_RANK - T_EGRESS));
      exchange.material.color.copy(tt >= T_EGRESS - 0.1 && tt < T_RANK + 0.3 ? lime : dim);
      exchange.rotation.set(Math.PI / 2.6, 0, s * 0.4);
      const { scored, winner } = ranked();
      scored.forEach((b) => {
        const m = bidders[b.i];
        const h = Math.max(0.001, b.score * 1.6 * r);
        m.scale.y = h;
        m.position.y = -2.3 + h / 2;
        const won = tt >= T_WIN && b.i === winner.i;
        m.material.color.copy(won ? lime : muted);
        m.material.wireframe = !won;
      });

      // 4. the ad flies back into the phone
      slotWorld.set(0, 1.18, 0.12);
      phone.localToWorld(slotWorld);
      const wb = bidders[winner.i];
      const from = new THREE.Vector3(wb.position.x, wb.position.y + 0.4, 0).add(anchors.ex);
      if (tt >= T_RANK) {
        const u = ease((tt - T_RANK) / (T_DONE - T_RANK));
        bezier(from, new THREE.Vector3((from.x + slotWorld.x) / 2, from.y + 2.2, 1.2), slotWorld, u, ad.position);
        ad.visible = true;
        const k = 0.3 + 0.7 * u;
        ad.scale.set(k, k, k);
        ad.rotation.y = phone.rotation.y * u;
      } else ad.visible = false;

      fillReadouts(tt);
      renderer.render(scene, camera);
    },
    resize(w, h) { layout(w, h); },
    setControl(name, value) {
      if (name === "scene" && SCENES[value]) { sceneKey = value; restart(); }
      if (name === "lam") { lam = Number(value) || 0; restart(); }
      if (name === "bound") { bound.visible = !!value; }
    },
    action(name, all) {
      if (name === "run") restart();
      if (name === "reset") {
        sceneKey = SCENES[all.scene] ? all.scene : "kitchen";
        lam = Number(all.lam) || 0;
        bound.visible = all.bound !== false;
        restart();
      }
    },
    dispose() {
      disposables.forEach((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); o.dispose?.(); });
    }
  };
}
