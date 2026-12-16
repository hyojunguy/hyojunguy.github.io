/* Merchant AI — isometric storefront.
   One small shop seen from above at 45°. Customers walk in through the side door, queue at the
   counter, the AI front desk (mint kiosk + halo) answers, order tickets fly to the rail, the shelf
   drains and restocks, and a coin stack tallies the day. An industry switch morphs the back-of-house
   equipment, seating, shelf goods and wall tint (bakery · cafe · dental · restaurant · tax office).

   Everything here is a simulation for illustration. No real store data drives it.

   Contract (division-kit hero and company-kit experience): export default mount(ctx) -> { render, resize, setProgress, dispose,
   setIndustry, pulse, order }. Colors come from CSS tokens via ctx.color(). */

const INDUSTRIES = ["bakery", "cafe", "dental", "restaurant", "tax"];

export default function mount({ THREE, renderer, width, height, reducedMotion, isMobile, color, framing = "hero" }) {
  const C = {
    floor: color("--ma-floor"),
    wall: color("--ma-wall"),
    wood: color("--ma-wood"),
    crust: color("--ma-crust"),
    ai: color("--ma-ai"),
    ink: color("--ma-ink"),
    paper: color("--ma-paper"),
    coin: color("--ma-coin"),
    glow: color("--ma-glow"),
    cool: color("--ma-cool"),
    line: color("--line-bright"),
    bg: color("--bg")
  };
  const TINT = {
    bakery: { floor: C.floor, wall: C.wall },
    cafe: { floor: color("--ma-floor-cafe"), wall: color("--ma-wall-cafe") },
    dental: { floor: color("--ma-floor-dental"), wall: color("--ma-wall-dental") },
    restaurant: { floor: color("--ma-floor-rest"), wall: color("--ma-wall-rest") },
    tax: { floor: color("--ma-floor-tax"), wall: color("--ma-wall-tax") }
  };

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const disposables = [];
  const keep = (o) => (disposables.push(o), o);

  /* ---------- materials ---------- */
  /* Unlit materials with baked per-vertex light: software GL (and low-end phones) stay fast,
     and the iso faces still read as top / left / right. Glow parts skip the baked light. */
  const mat = (hex) => keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(hex), vertexColors: true }));
  const glowMat = (hex, intensity = 0.9) => {
    const c = new THREE.Color(hex).multiplyScalar(0.7 + intensity * 0.3);
    return keep(new THREE.MeshBasicMaterial({ color: c }));
  };
  const LIGHT = new THREE.Vector3(0.45, 1, 0.75).normalize();
  const baked = new WeakSet();
  const bake = (geo) => {
    if (!geo || baked.has(geo) || !geo.attributes.normal) return;
    baked.add(geo);
    const n = geo.attributes.normal;
    const col = new Float32Array(n.count * 3);
    for (let i = 0; i < n.count; i++) {
      const d = Math.max(0, n.getX(i) * LIGHT.x + n.getY(i) * LIGHT.y + n.getZ(i) * LIGHT.z);
      const v = 0.42 + 0.62 * d;
      col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  };
  const bakeAll = (root) => root.traverse((o) => o.isMesh && bake(o.geometry));
  const M = {
    floor: mat(C.floor), wall: mat(C.wall), wood: mat(C.wood), crust: mat(C.crust),
    ink: mat(C.ink), paper: mat(C.paper), coin: glowMat(C.coin, 0.35), ai: glowMat(C.ai, 0.85),
    glow: glowMat(C.glow, 1.1), cool: mat(C.cool), window: glowMat(C.cool, 0.25)
  };

  /* ---------- geometry helpers ---------- */
  const geoBox = (w, h, d) => keep(new THREE.BoxGeometry(w, h, d));
  const box = (w, h, d, m, x = 0, y = 0, z = 0, parent = scene) => {
    const mesh = new THREE.Mesh(geoBox(w, h, d), m);
    mesh.position.set(x, y + h / 2, z);
    parent.add(mesh);
    return mesh;
  };
  const cyl = (rt, rb, h, m, x = 0, y = 0, z = 0, parent = scene, seg = 14) => {
    const mesh = new THREE.Mesh(keep(new THREE.CylinderGeometry(rt, rb, h, seg)), m);
    mesh.position.set(x, y + h / 2, z);
    parent.add(mesh);
    return mesh;
  };

  /* ---------- shell: floor, two walls, side door, sidewalk ---------- */
  const shell = new THREE.Group();
  scene.add(shell);
  box(10, 0.3, 8, M.floor, 0, -0.3, 0, shell);
  box(2.2, 0.12, 8, M.cool, -6.2, -0.12, 0, shell); // sidewalk
  box(10, 3.2, 0.2, M.wall, 0, 0, -4.1, shell); // back wall
  box(0.2, 3.2, 4.2, M.wall, -5.1, 0, -1.9, shell); // left wall, behind the door
  box(0.2, 3.2, 1.6, M.wall, -5.1, 0, 3.2, shell); // left wall, in front of the door
  box(0.2, 0.8, 2.2, M.wall, -5.1, 2.4, 1.3, shell); // lintel
  box(2.4, 1.1, 0.06, M.window, -2.2, 1.2, -3.98, shell); // back window
  box(0.06, 1.1, 2.0, M.window, -4.98, 1.2, -2.2, shell); // side window
  const awning = box(10.2, 0.14, 0.9, M.crust, 0, 3.2, -3.7, shell);
  awning.rotation.x = 0.25;

  /* counter + register + coin stack */
  box(3.6, 1.0, 0.9, M.wood, 0.6, 0, 0.3);
  box(3.7, 0.08, 1.0, M.paper, 0.6, 1.0, 0.3);
  const register = box(0.6, 0.35, 0.5, M.ink, 1.7, 1.08, 0.3);
  register.rotation.y = -0.3;

  const coins = new THREE.Group();
  coins.position.set(2.5, 1.08, 0.35);
  scene.add(coins);
  const coinGeo = keep(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 16));
  const COIN_MAX = 14;
  for (let i = 0; i < COIN_MAX; i++) {
    const c = new THREE.Mesh(coinGeo, M.coin);
    c.position.set((i % 2) * 0.03, 0.04 + i * 0.075, 0);
    c.visible = false;
    coins.add(c);
  }

  /* AI front desk: tablet kiosk + halo + speech bubbles */
  const desk = new THREE.Group();
  desk.position.set(-0.8, 1.08, 0.45);
  scene.add(desk);
  box(0.08, 0.5, 0.08, M.ink, 0, 0, 0, desk);
  const screen = box(0.62, 0.42, 0.06, M.ai, 0, 0.45, 0, desk);
  screen.rotation.x = -0.35;
  const halo = new THREE.Mesh(keep(new THREE.TorusGeometry(0.42, 0.035, 8, 40)), M.ai);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 1.35;
  desk.add(halo);
  const bubbles = [];
  const bubbleGeo = keep(new THREE.BoxGeometry(0.7, 0.34, 0.06));
  const bubbleMats = { ask: M.paper, answer: M.ai, handoff: M.crust };
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(bubbleGeo, M.paper);
    b.visible = false;
    b.userData = { t: 0, life: 0 };
    desk.add(b);
    bubbles.push(b);
  }

  /* ticket rail on the back wall */
  const rail = new THREE.Group();
  rail.position.set(3.3, 1.2, -3.95);
  scene.add(rail);
  box(2.6, 0.06, 0.08, M.ink, 0, 0.9, 0, rail);
  const tickets = [];
  const ticketGeo = keep(new THREE.BoxGeometry(0.34, 0.5, 0.03));
  const TICKET_SLOTS = 6;
  for (let i = 0; i < TICKET_SLOTS; i++) {
    const tk = new THREE.Mesh(ticketGeo, M.paper);
    tk.visible = false;
    tk.userData = { t: 1, slot: i };
    scene.add(tk);
    tickets.push(tk);
  }
  const railSlot = (i) => new THREE.Vector3(rail.position.x - 1.05 + i * 0.42, rail.position.y + 0.62, rail.position.z + 0.06);

  /* shelf (inventory) on the left wall */
  const shelf = new THREE.Group();
  shelf.position.set(-4.55, 0, -1.6);
  scene.add(shelf);
  for (let lv = 0; lv < 3; lv++) box(0.8, 0.06, 2.6, M.wood, 0, 0.45 + lv * 0.62, 0, shelf);
  box(0.06, 2.0, 2.6, M.wood, -0.35, 0, 0, shelf);
  const SLOT_N = 15;
  const goods = []; // one mesh per slot, geometry swapped per industry

  /* ---------- industry kits ---------- */
  const kits = {};
  function buildKit(key) {
    const g = new THREE.Group();
    g.position.set(0, 0, 0);
    const equipment = new THREE.Group();
    equipment.position.set(-1.2, 0, -3.3);
    g.add(equipment);
    const seating = new THREE.Group();
    seating.position.set(3.0, 0, 2.3);
    g.add(seating);
    const flicker = []; // emissive bits that breathe

    const table = (x, z, round = true) => {
      if (round) {
        cyl(0.45, 0.45, 0.06, M.wood, x, 0.72, z, seating, 18);
        cyl(0.05, 0.08, 0.72, M.ink, x, 0, z, seating);
      } else {
        box(1.3, 0.06, 0.8, M.wood, x, 0.72, z, seating);
        box(0.08, 0.72, 0.08, M.ink, x, 0, z, seating);
      }
    };
    const stool = (x, z, m = M.crust) => cyl(0.18, 0.18, 0.45, m, x, 0, z, seating, 12);

    if (key === "bakery") {
      for (let i = 0; i < 2; i++) {
        box(1.3, 1.5, 0.9, M.ink, i * 1.5, 0, 0, equipment);
        const w = box(0.9, 0.45, 0.04, M.glow, i * 1.5, 0.55, 0.46, equipment);
        flicker.push(w);
      }
      box(1.2, 0.9, 0.8, M.paper, 3.1, 0, 0.1, equipment); // proofing table
      table(-0.3, 0); stool(-0.9, 0.2); stool(0.3, 0.3);
      table(1.1, -0.6); stool(1.1, 0.1);
    } else if (key === "cafe") {
      box(1.6, 1.0, 0.8, M.ink, 0.6, 0, 0.1, equipment);
      const m = box(0.9, 0.55, 0.55, M.cool, 0.6, 1.0, 0.0, equipment);
      cyl(0.08, 0.08, 0.35, M.ink, 0.35, 1.55, 0.0, equipment);
      cyl(0.08, 0.08, 0.35, M.ink, 0.85, 1.55, 0.0, equipment);
      const steam = box(0.1, 0.1, 0.1, M.ai, 0.6, 1.65, 0.3, equipment);
      flicker.push(steam);
      void m;
      box(1.0, 1.9, 0.6, M.wood, 2.4, 0, 0, equipment); // bean shelf
      table(-0.6, -0.2); stool(-1.2, 0.0); stool(0.0, 0.1);
      table(0.9, 0.2); stool(0.9, 0.85);
    } else if (key === "dental") {
      const base = box(0.5, 0.5, 0.5, M.ink, 1.2, 0, 0.3, equipment);
      void base;
      const seat = box(1.8, 0.18, 0.6, M.cool, 1.2, 0.5, 0.3, equipment);
      seat.rotation.z = 0.18;
      box(0.06, 1.8, 0.06, M.ink, 2.4, 0, 0.0, equipment);
      const lamp = box(0.45, 0.14, 0.3, M.glow, 2.0, 1.8, 0.2, equipment);
      flicker.push(lamp);
      box(1.0, 1.2, 0.6, M.paper, -0.6, 0, 0, equipment); // cabinet
      for (let i = 0; i < 4; i++) box(0.5, 0.45, 0.5, M.cool, -0.9 + i * 0.65, 0, 0.2, seating); // waiting chairs
    } else if (key === "restaurant") {
      box(2.2, 0.95, 0.85, M.ink, 0.8, 0, 0.05, equipment);
      for (let i = 0; i < 3; i++) {
        const f = new THREE.Mesh(keep(new THREE.ConeGeometry(0.12, 0.3, 8)), M.glow);
        f.position.set(0.1 + i * 0.7, 1.12, 0.1);
        equipment.add(f);
        flicker.push(f);
      }
      box(0.9, 1.9, 0.6, M.cool, 2.6, 0, 0, equipment); // fridge
      table(-0.4, -0.2, false); stool(-0.9, 0.45, M.wood); stool(0.1, 0.45, M.wood);
      table(1.1, 0.5, false); stool(1.1, 1.15, M.wood);
    } else {
      // tax office
      for (let i = 0; i < 3; i++) box(0.6, 1.5, 0.6, M.cool, -0.3 + i * 0.7, 0, 0, equipment); // filing
      box(1.6, 0.75, 0.8, M.wood, 2.6, 0, 0.2, equipment); // desk
      const mon = box(0.7, 0.45, 0.05, M.ai, 2.6, 0.95, 0.0, equipment);
      flicker.push(mon);
      table(0.2, 0, false); stool(-0.5, 0.2, M.ink); stool(0.9, 0.2, M.ink); stool(0.2, 0.75, M.ink);
    }
    bakeAll(g);
    g.scale.setScalar(0.001);
    g.visible = false;
    scene.add(g);
    return { g, flicker, s: 0 };
  }

  /* goods geometry per industry */
  const GOODS = {
    bakery: { geo: () => keep(new THREE.SphereGeometry(0.17, 12, 8)), mat: M.crust, sy: 0.6 },
    cafe: { geo: () => keep(new THREE.CylinderGeometry(0.1, 0.08, 0.24, 10)), mat: M.paper, sy: 1 },
    dental: { geo: () => keep(new THREE.BoxGeometry(0.22, 0.2, 0.22)), mat: M.paper, sy: 1 },
    restaurant: { geo: () => keep(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 12)), mat: M.wood, sy: 1 },
    tax: { geo: () => keep(new THREE.BoxGeometry(0.28, 0.4, 0.07)), mat: M.cool, sy: 1 }
  };
  const goodsGeo = {};
  for (let i = 0; i < SLOT_N; i++) {
    const lv = Math.floor(i / 5);
    const m = new THREE.Mesh(undefined, M.crust);
    m.position.set(0.05, 0.62 + lv * 0.62, -1.0 + (i % 5) * 0.5);
    m.userData = { s: 1, target: 1 };
    shelf.add(m);
    goods.push(m);
  }

  /* ---------- customers ---------- */
  const PATH = [
    new THREE.Vector3(-7.0, 0, 4.2),
    new THREE.Vector3(-6.2, 0, 1.3),
    new THREE.Vector3(-4.2, 0, 1.3),
    new THREE.Vector3(-1.6, 0, 1.6),
    new THREE.Vector3(-0.2, 0, 1.25) // at the counter
  ];
  const segLen = PATH.slice(1).map((p, i) => p.distanceTo(PATH[i]));
  const pathLen = segLen.reduce((a, b) => a + b, 0);
  const pointAt = (d, out) => {
    let rest = Math.min(Math.max(d, 0), pathLen);
    for (let i = 0; i < segLen.length; i++) {
      if (rest <= segLen[i]) return out.lerpVectors(PATH[i], PATH[i + 1], rest / segLen[i]);
      rest -= segLen[i];
    }
    return out.copy(PATH[PATH.length - 1]);
  };
  const bodyGeo = keep(new THREE.CapsuleGeometry(0.2, 0.5, 4, 10));
  const headGeo = keep(new THREE.SphereGeometry(0.17, 12, 10));
  const shirt = [C.cool, C.crust, C.paper, C.wood].map((h) => mat(h));
  const customers = [];
  const N_CUST = isMobile ? 3 : 4;
  const WALK = 1.7; // units / s
  const AT_COUNTER = 2.2; // s
  const CYCLE = (pathLen * 2) / WALK + AT_COUNTER;
  for (let i = 0; i < N_CUST; i++) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(bodyGeo, shirt[i % shirt.length]);
    b.position.y = 0.45;
    const h = new THREE.Mesh(headGeo, M.paper);
    h.position.y = 1.02;
    g.add(b, h);
    scene.add(g);
    customers.push({ g, offset: (i / N_CUST) * CYCLE, served: -1 });
  }

  /* ---------- state ---------- */
  let industry = "bakery";
  let progress = 0;
  let coinCount = 3;
  let stock = SLOT_N - 4;
  let ticketCursor = 0;
  let pulseT = 0;
  const tmp = new THREE.Vector3();
  let clock = 0;

  function applyGoods(key) {
    const spec = GOODS[key];
    goodsGeo[key] ||= spec.geo();
    bake(goodsGeo[key]);
    goods.forEach((m) => {
      m.geometry = goodsGeo[key];
      m.material = spec.mat;
      m.userData.sy = spec.sy;
    });
    syncStock(true);
  }
  function syncStock(snap) {
    goods.forEach((m, i) => {
      m.userData.target = i < stock ? 1 : 0;
      if (snap || reducedMotion) m.userData.s = m.userData.target;
    });
  }
  function syncCoins() {
    coins.children.forEach((c, i) => { c.visible = i < coinCount; });
  }
  function setTint(key) {
    M.floor.color.set(TINT[key].floor);
    M.wall.color.set(TINT[key].wall);
  }

  function setIndustry(key) {
    if (!INDUSTRIES.includes(key)) return;
    industry = key;
    kits[key] ||= buildKit(key);
    setTint(key);
    applyGoods(key);
    if (reducedMotion) {
      Object.entries(kits).forEach(([k, kit]) => {
        kit.s = k === key ? 1 : 0;
        kit.g.visible = kit.s > 0.01;
        kit.g.scale.setScalar(Math.max(0.001, kit.s));
      });
    }
  }

  function pulse(kind = "ask") {
    const b = bubbles.find((x) => !x.visible) || bubbles[0];
    b.material = bubbleMats[kind] || M.paper;
    b.visible = true;
    b.userData.t = 0;
    b.userData.life = reducedMotion ? 99 : 2.4;
    b.userData.side = kind === "ask" ? -1 : 1;
    const idx = bubbles.filter((x) => x.visible).length - 1;
    b.position.set(kind === "ask" ? -0.55 : 0.55, 1.05 + idx * 0.12, 0);
    b.rotation.y = 0.78;
    pulseT = 1;
    if (reducedMotion) {
      b.position.y = 1.1 + (kind === "ask" ? 0 : 0.42);
      b.scale.setScalar(1);
    }
  }

  function order() {
    const tk = tickets[ticketCursor % TICKET_SLOTS];
    ticketCursor++;
    tk.visible = true;
    tk.userData.t = reducedMotion ? 1 : 0;
    tk.userData.from = desk.position.clone().add(new THREE.Vector3(0, 0.9, 0));
    tk.userData.to = railSlot(tk.userData.slot);
    if (reducedMotion) tk.position.copy(tk.userData.to);
    stock = stock > 0 ? stock - 1 : SLOT_N; // empty shelf restocks
    if (stock === 0) stock = SLOT_N;
    syncStock(false);
    coinCount = coinCount >= COIN_MAX ? 2 : coinCount + 1;
    syncCoins();
  }

  /* ---------- camera framing ---------- */
  // Anchors: overview, front desk, ticket rail, shelf, coins. Scroll progress walks through them.
  const ANCHORS = [
    { t: new THREE.Vector3(0, 0.6, 0), zoom: 1 },
    { t: new THREE.Vector3(-1.0, 1.2, 0.8), zoom: 1.55 },
    { t: new THREE.Vector3(2.2, 1.4, -2.6), zoom: 1.45 },
    { t: new THREE.Vector3(-3.6, 1.0, -1.4), zoom: 1.5 },
    { t: new THREE.Vector3(2.0, 1.0, 0.6), zoom: 1.6 }
  ];
  let W = width, H = height;
  const EYE = new THREE.Vector3(14, 13, 14);
  const look = new THREE.Vector3();
  let zoomNow = 1;

  function frustum() {
    const aspect = W / H;
    const wide = W >= 900;
    const centered = framing === "center"; // experience center: the shop fills its own stage
    // World height that fits the shop. Narrow screens need more room horizontally.
    const half = centered ? Math.max(5.4, 8.8 / aspect) : wide ? 6.9 : Math.max(7.2, 10.8 / aspect);
    const sx = !centered && wide ? half * aspect * 0.5 : 0; // push the shop right of the hero copy
    const sy = !centered && !wide ? -half * 0.5 : 0; // on phones, lift the shop above the copy
    camera.left = -half * aspect - sx;
    camera.right = half * aspect - sx;
    camera.top = half + sy;
    camera.bottom = -half + sy;
    camera.updateProjectionMatrix();
  }

  function aim(p) {
    const seg = p * (ANCHORS.length - 1);
    const i = Math.min(ANCHORS.length - 2, Math.floor(seg));
    const f = seg - i;
    const e = f * f * (3 - 2 * f);
    const a = ANCHORS[i], b = ANCHORS[i + 1];
    look.lerpVectors(a.t, b.t, e);
    const z = a.zoom + (b.zoom - a.zoom) * e;
    return W < 900 ? 1 + (z - 1) * 0.55 : z; // phones: keep more of the shop in frame
  }

  /* ---------- init ---------- */
  bakeAll(scene);
  setIndustry("bakery");
  kits.bakery.s = 1;
  kits.bakery.g.visible = true;
  kits.bakery.g.scale.setScalar(1);
  syncCoins();
  frustum();

  // Reduced motion: freeze a representative moment.
  if (reducedMotion) {
    customers.forEach((c, i) => {
      pointAt(pathLen - i * 1.5, tmp);
      c.g.position.copy(tmp);
      c.g.rotation.y = -0.6;
    });
    pulse("ask");
    pulse("answer");
    for (let i = 0; i < 3; i++) order();
  }

  /* ---------- per-frame ---------- */
  function stepCustomers(dt) {
    customers.forEach((c) => {
      const t = (clock + c.offset) % CYCLE;
      const inT = pathLen / WALK;
      let d;
      if (t < inT) d = t * WALK;
      else if (t < inT + AT_COUNTER) d = pathLen;
      else d = pathLen - (t - inT - AT_COUNTER) * WALK;
      pointAt(d, tmp);
      const prev = c.g.position.clone();
      c.g.position.set(tmp.x, Math.abs(Math.sin(clock * 9 + c.offset)) * (d < pathLen ? 0.05 : 0), tmp.z);
      const dx = c.g.position.x - prev.x, dz = c.g.position.z - prev.z;
      if (dx * dx + dz * dz > 1e-6) c.g.rotation.y = Math.atan2(dx, dz);
      // arrival at the counter: ask -> answer -> order
      const cycleNo = Math.floor((clock + c.offset) / CYCLE);
      if (t >= inT && t < inT + AT_COUNTER && c.served !== cycleNo) {
        c.served = cycleNo;
        pulse("ask");
        setTimeout(() => !dead && pulse("answer"), 600);
        setTimeout(() => !dead && order(), 1200);
      }
    });
    void dt;
  }

  function stepBubbles(dt) {
    bubbles.forEach((b) => {
      if (!b.visible) return;
      b.userData.t += dt;
      const k = b.userData.t / b.userData.life;
      if (k >= 1) { b.visible = false; return; }
      const pop = Math.min(1, b.userData.t * 6);
      b.scale.setScalar(pop * (k > 0.85 ? (1 - k) / 0.15 : 1) + 0.001);
      b.position.y += dt * 0.25;
    });
  }

  function stepTickets(dt) {
    tickets.forEach((tk) => {
      if (!tk.visible || tk.userData.t >= 1) return;
      tk.userData.t = Math.min(1, tk.userData.t + dt * 0.9);
      const e = 1 - Math.pow(1 - tk.userData.t, 3);
      tk.position.lerpVectors(tk.userData.from, tk.userData.to, e);
      tk.position.y += Math.sin(e * Math.PI) * 1.4;
      tk.rotation.z = (1 - e) * 0.6;
    });
  }

  function stepKits(dt) {
    Object.entries(kits).forEach(([k, kit]) => {
      const target = k === industry ? 1 : 0;
      kit.s += (target - kit.s) * Math.min(1, dt * 5);
      const s = target === 1 ? kit.s : kit.s;
      kit.g.visible = s > 0.01;
      if (kit.g.visible) {
        kit.g.scale.set(Math.max(0.001, s), Math.max(0.001, s * s), Math.max(0.001, s));
        kit.flicker.forEach((f, i) => {
          f.scale.setScalar(1 + Math.sin(clock * 4 + i) * 0.06);
        });
      }
    });
    goods.forEach((m) => {
      m.userData.s += (m.userData.target - m.userData.s) * Math.min(1, dt * 6);
      const s = Math.max(0.001, m.userData.s);
      m.scale.set(s, s * (m.userData.sy || 1), s);
      m.visible = s > 0.02;
    });
  }

  let dead = false;
  return {
    render(time, dt) {
      if (!reducedMotion) {
        clock += dt;
        stepCustomers(dt);
        stepBubbles(dt);
        stepTickets(dt);
        stepKits(dt);
        halo.rotation.z += dt * 0.8;
        pulseT = Math.max(0, pulseT - dt * 1.5);
        halo.scale.setScalar(1 + pulseT * 0.35);
        halo.position.y = 1.35 + Math.sin(time * 2) * 0.05;
      } else {
        stepKits(1);
      }
      const z = aim(progress);
      zoomNow += (z - zoomNow) * (reducedMotion ? 1 : Math.min(1, dt * 4));
      camera.zoom = zoomNow;
      camera.updateProjectionMatrix();
      camera.position.copy(look).add(EYE);
      camera.lookAt(look);
      renderer.render(scene, camera);
    },
    resize(w, h) { W = w; H = h; frustum(); },
    setProgress(p) { progress = Math.min(1, Math.max(0, p)); },
    setIndustry,
    pulse,
    order,
    dispose() {
      dead = true;
      disposables.forEach((d) => d.dispose?.());
    }
  };
}
