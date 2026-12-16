/* Scale-out Storage Lab (시뮬레이션).
   계약: company-kit 의 mount(ctx) -> { render, resize, setControl, action, dispose }
   무엇을 흉내 내는가: 노드 클러스터 위에 객체 40개를 복제(N) 또는 소거 부호(k+m) 조각으로 놓는다.
   배치는 랑데부 해싱(HRW)이고 실패 도메인은 노드다. 디스크·노드를 죽이면 잃은 조각을 남은 조각에서
   다시 만들고, 노드를 더하면 HRW 가 옮기라고 말하는 조각만 옮긴다.
   화면의 개수는 이 시뮬레이션이 스스로 센 것이다. 실제 측정은 벤치마크 표에 따로 있다. */
import { SCHEMES, unitsOf, toleranceOf } from "./calc.js";

const MAX_NODES = 16;
const MAX_DRIVES = 24;
const OBJECTS = 40;
const MAX_UNITS = 11;
const CH = { w: 1.7, h: 0.42, d: 1.25 };
const GAP = { x: 2.15, z: 2.35 };
const LOST_HOLD = 0.8;
const FLIGHT = 0.9;

/* 32비트 섞기 (murmur3 마무리 함수). 위치를 정하는 해시는 고르게 퍼져야 한다 */
function mix(a, b, c) {
  let h = Math.imul(a + 0x9e3779b1, 0x85ebca77) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae3d) ^ Math.imul(c + 0x165667b1, 0x27d4eb2f);
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

const TXT = {
  ko: {
    ok: (o, u) => `정상 · 객체 ${o}개 · 조각 ${u}개`,
    colo: (u, n) => `주의 · 조각 ${u}개를 노드 ${n}대에 나눠 놓을 수 없어 한 노드에 겹친 조각이 있습니다`,
    diskLost: (c) => `디스크 1개 고장 · 조각 ${c}개 유실 · 남은 조각에서 다시 쓰는 중`,
    nodeLost: (c) => `노드 1대 고장 · 조각 ${c}개 유실 · 다른 노드로 재구성 중`,
    rebuilt: (c, ec) => `재구성 완료 · 조각 ${c}개를 ${ec ? "남은 k개 조각으로 계산해" : "남은 복제본에서 복사해"} 다시 썼습니다`,
    dead: (o) => `데이터 손실 · 객체 ${o}개는 남은 조각이 허용치보다 적어 복구할 수 없습니다`,
    moved: (m, t) => `재배치 완료 · 조각 ${m}/${t}개(${t ? ((m / t) * 100).toFixed(1) : 0}%)만 옮겼습니다`,
    moving: (m) => `재배치 중 · 조각 ${m}개 이동`,
    nothing: "더 고장 낼 수 있는 대상이 없습니다",
    max: "노드는 최대 16대까지입니다"
  },
  en: {
    ok: (o, u) => `Healthy · ${o} objects · ${u} units`,
    colo: (u, n) => `Warning · ${u} units cannot be spread over ${n} nodes, so some units share a node`,
    diskLost: (c) => `1 drive failed · ${c} units lost · rewriting from surviving units`,
    nodeLost: (c) => `1 node failed · ${c} units lost · rebuilding onto other nodes`,
    rebuilt: (c, ec) => `Rebuild done · ${c} units ${ec ? "recomputed from k surviving shards" : "copied from surviving replicas"}`,
    dead: (o) => `Data loss · ${o} objects have fewer surviving units than the scheme tolerates`,
    moved: (m, t) => `Rebalance done · only ${m}/${t} units (${t ? ((m / t) * 100).toFixed(1) : 0}%) moved`,
    moving: (m) => `Rebalancing · moving ${m} units`,
    nothing: "Nothing left that can fail",
    max: "The lab stops at 16 nodes"
  }
};

export default function mount({ THREE, renderer, canvas, width, height, accent, accent2, color, controls, reducedMotion, lang, readout }) {
  const L = TXT[lang] || TXT.ko;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 200);
  const C = {
    acc: new THREE.Color(accent),
    acc2: new THREE.Color(accent2),
    bad: new THREE.Color(color("--co-danger")),
    line: new THREE.Color(color("--line-bright")),
    soft: new THREE.Color(color("--line")),
    fill: new THREE.Color(color("--bg-3")),
    sled: new THREE.Color(color("--fg-4"))
  };
  const disposables = [];
  const keep = (x) => { disposables.push(x); return x; };

  /* ---------- 고정 메시 ---------- */
  const grid = new THREE.GridHelper(40, 40, C.soft, C.soft);
  grid.material.transparent = true;
  grid.material.opacity = 0.35;
  grid.position.y = -CH.h / 2 - 0.02;
  scene.add(grid);
  keep(grid.geometry); keep(grid.material);

  const boxGeo = keep(new THREE.BoxGeometry(CH.w, CH.h, CH.d));
  const edgeGeo = keep(new THREE.EdgesGeometry(boxGeo));
  const lidGeo = keep(new THREE.BoxGeometry(CH.w, 0.03, CH.d));
  const chassis = Array.from({ length: MAX_NODES }, () => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(boxGeo, keep(new THREE.MeshBasicMaterial({ color: C.fill, transparent: true, opacity: 0.92 })));
    const edges = new THREE.LineSegments(edgeGeo, keep(new THREE.LineBasicMaterial({ color: C.line })));
    const lid = new THREE.Mesh(lidGeo, keep(new THREE.MeshBasicMaterial({ color: C.line, transparent: true, opacity: 0.5 })));
    lid.position.y = CH.h / 2 + 0.015;
    g.add(body, edges, lid);
    scene.add(g);
    return { g, edges, lid };
  });

  const sledGeo = keep(new THREE.BoxGeometry(1, 1, 1));
  const sledMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const sleds = new THREE.InstancedMesh(sledGeo, sledMat, MAX_NODES * MAX_DRIVES);
  sleds.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(sleds);

  const chipGeo = keep(new THREE.BoxGeometry(0.14, 0.075, 0.15));
  const chipMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const chips = new THREE.InstancedMesh(chipGeo, chipMat, OBJECTS * MAX_UNITS);
  chips.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(chips);

  /* ---------- 상태 ---------- */
  let n = controls.nodes ?? 6;
  let drives = controls.drives ?? 12;
  let schemeKey = controls.scheme ?? "rep3";
  let scheme = SCHEMES[schemeKey] || SCHEMES.rep3;
  let explode = controls.view === "exploded" ? 1 : 0;
  let explodeTarget = explode;
  let nodes = [];      // { alive, failed:Set<drive> }
  let units = [];      // { o, u, node, drive, state: ok|lost|dead, cur:Vector3, anim }
  let clock = 0;
  let rng = 1;
  let pendingMsg = null;
  const camPos = new THREE.Vector3();
  const camGoal = new THREE.Vector3();
  const tmpM = new THREE.Matrix4();
  const tmpV = new THREE.Vector3();
  const tmpQ = new THREE.Quaternion();
  const tmpS = new THREE.Vector3();
  const tmpP = new THREE.Vector3();

  const say = (s) => readout("health", s);
  const U = () => unitsOf(scheme);
  const alive = () => nodes.map((x, i) => (i < n && x.alive ? i : -1)).filter((i) => i >= 0);
  const rank = (o) => alive().sort((a, b) => mix(o, b, 7) - mix(o, a, 7));
  const healthyDrives = (node) => Array.from({ length: drives }, (_, d) => d).filter((d) => !nodes[node].failed.has(d));
  const pickDrive = (o, u, node) => {
    const hd = healthyDrives(node);
    return hd.length ? hd[mix(o, u, node + 101) % hd.length] : -1;
  };

  function layout() {
    const cols = Math.min(n, 4);
    const rows = Math.ceil(n / cols);
    return { cols, rows };
  }
  function nodeOrigin(id, out = new THREE.Vector3()) {
    const { cols, rows } = layout();
    const col = id % cols, row = Math.floor(id / cols);
    return out.set((col - (cols - 1) / 2) * GAP.x, 0, (row - (rows - 1) / 2) * GAP.z);
  }

  /* 노드마다 위에 쌓이는 칸 (8 x 5 한 층) */
  function slotPos(node, j, out) {
    nodeOrigin(node, out);
    const layer = Math.floor(j / 40), r = j % 40;
    return out.add(tmpV.set(((r % 8) - 3.5) * 0.19, CH.h / 2 + 0.08 + layer * 0.095, (Math.floor(r / 8) - 2) * 0.21));
  }
  function targets() {
    const per = new Map();
    units.forEach((c, i) => {
      if (c.node < 0) return;
      if (!per.has(c.node)) per.set(c.node, []);
      per.get(c.node).push(i);
    });
    const out = new Array(units.length);
    per.forEach((list, node) => list.forEach((i, j) => { out[i] = slotPos(node, j, new THREE.Vector3()); }));
    return out;
  }

  function freshPlacement() {
    nodes = Array.from({ length: MAX_NODES }, () => ({ alive: true, failed: new Set() }));
    units = [];
    for (let o = 0; o < OBJECTS; o++) {
      const r = rank(o);
      for (let u = 0; u < U(); u++) {
        const node = r[u % r.length];
        units.push({ o, u, node, drive: pickDrive(o, u, node), state: "ok", cur: new THREE.Vector3(), anim: null });
      }
    }
    const tg = targets();
    units.forEach((c, i) => c.cur.copy(tg[i]));
    pendingMsg = null;
    say(n >= U() ? L.ok(OBJECTS, units.length) : L.colo(U(), n));
  }

  /* ---------- 사건 ---------- */
  function lose(list, msg) {
    list.forEach((c) => { c.state = "lost"; c.lostAt = clock; });
    // 허용치보다 많이 잃은 객체는 복구 불가
    let deadObjects = 0;
    for (let o = 0; o < OBJECTS; o++) {
      const mine = units.filter((c) => c.o === o);
      const gone = mine.filter((c) => c.state !== "ok").length;
      if (gone > toleranceOf(scheme) && mine.some((c) => c.state === "lost")) {
        mine.forEach((c) => { if (c.state === "lost") c.state = "dead"; });
        deadObjects++;
      }
    }
    const rebuildable = units.filter((c) => c.state === "lost");
    const step = rebuildable.length ? Math.min(0.06, 2.2 / rebuildable.length) : 0;
    rebuildable.forEach((c, i) => { c.rebuildAt = clock + LOST_HOLD + i * step; });
    say(deadObjects ? L.dead(deadObjects) : msg);
    pendingMsg = deadObjects ? { dead: deadObjects } : { rebuilt: rebuildable.length };
  }

  function failDisk() {
    const cands = [];
    alive().forEach((node) => healthyDrives(node).forEach((d) => {
      const c = units.filter((x) => x.node === node && x.drive === d && x.state === "ok").length;
      if (c) cands.push({ node, d, c });
    }));
    if (!cands.length) return say(L.nothing);
    rng = (rng * 48271) % 2147483647;
    const pick = cands[rng % cands.length];
    nodes[pick.node].failed.add(pick.d);
    const hit = units.filter((x) => x.node === pick.node && x.drive === pick.d && x.state === "ok");
    hit.forEach((c) => { c.diskOnly = true; });
    lose(hit, L.diskLost(hit.length));
  }

  function failNode() {
    const cands = alive().filter((node) => units.some((x) => x.node === node && x.state === "ok"));
    if (cands.length <= 1) return say(L.nothing);
    rng = (rng * 48271) % 2147483647;
    const node = cands[rng % cands.length];
    nodes[node].alive = false;
    const hit = units.filter((x) => x.node === node && x.state === "ok");
    hit.forEach((c) => { c.diskOnly = false; });
    lose(hit, L.nodeLost(hit.length));
  }

  function rebuild(c) {
    const src = units.find((x) => x.o === c.o && x.state === "ok" && x !== c);
    let node = c.node;
    const nodeOk = c.diskOnly && node < n && nodes[node].alive && healthyDrives(node).length;
    if (!nodeOk) {
      const holding = new Set(units.filter((x) => x.o === c.o && x !== c && x.state === "ok").map((x) => x.node));
      const r = rank(c.o);
      node = r.find((id) => !holding.has(id)) ?? r[0];
    }
    if (node === undefined) { c.state = "dead"; return; }
    c.node = node;
    c.drive = pickDrive(c.o, c.u, node);
    c.state = "ok";
    if (src) c.cur.copy(src.cur);
    c.anim = { kind: "rebuild", t: 0 };
  }

  /* 노드 수가 바뀌면: HRW 가 정한 이상적 집합과 지금 집합의 차이만 옮긴다 */
  function rebalance() {
    let moved = 0;
    const live = units.filter((c) => c.state === "ok");
    for (let o = 0; o < OBJECTS; o++) {
      const mine = live.filter((c) => c.o === o);
      const ideal = rank(o).slice(0, U());
      const free = new Set(ideal);
      const stay = [];
      const go = [];
      mine.forEach((c) => {
        if (free.has(c.node) && c.node < n) { free.delete(c.node); stay.push(c); } else go.push(c);
      });
      const spots = [...free];
      go.forEach((c, i) => {
        const node = spots[i] ?? ideal[i % Math.max(1, ideal.length)];
        if (node === undefined || node === c.node) return;
        c.node = node;
        c.drive = pickDrive(c.o, c.u, node);
        c.anim = { kind: "move", t: 0, delay: moved * Math.min(0.05, 1.8 / OBJECTS) };
        moved++;
      });
    }
    const total = units.length;
    if (moved) { say(L.moving(moved)); pendingMsg = { moved, total }; }
    else say(n >= U() ? L.ok(OBJECTS, total) : L.colo(U(), n));
  }

  /* ---------- 카메라 ---------- */
  let aspect = width / height;
  function aim(snap) {
    const { cols, rows } = layout();
    const span = Math.max(cols * GAP.x, rows * GAP.z * 1.2);
    let dist = 3.4 + span * 1.25;
    if (aspect < 1.25) dist *= 1.32;
    if (explode > 0.5 || explodeTarget > 0.5) camGoal.set(span * 0.12, dist * 0.42, dist * 0.92);
    else camGoal.set(-span * 0.08, dist * 0.82, dist * 0.78);
    if (snap) camPos.copy(camGoal);
  }

  /* ---------- 그리기 ---------- */
  function paintStatic() {
    for (let i = 0; i < MAX_NODES; i++) {
      const ch = chassis[i];
      ch.g.visible = i < n;
      if (i >= n) continue;
      nodeOrigin(i, ch.g.position);
      ch.edges.material.color.copy(nodes[i].alive ? C.line : C.bad);
      ch.lid.position.y = CH.h / 2 + 0.015 + explode * 0.32;
      ch.lid.material.color.copy(nodes[i].alive ? C.line : C.bad);
    }
    let k = 0;
    const sw = Math.min(0.11, (CH.w * 0.86) / drives - 0.012);
    for (let i = 0; i < n; i++) {
      nodeOrigin(i, tmpV);
      const ox = tmpV.x, oz = tmpV.z;
      for (let d = 0; d < drives; d++, k++) {
        const x = ox + (d - (drives - 1) / 2) * ((CH.w * 0.86) / drives);
        const out = explode * (0.55 + (d % 2) * 0.35);
        tmpM.compose(tmpP.set(x, 0, oz + CH.d * 0.04 + out), tmpQ.identity(), tmpS.set(sw, CH.h * 0.76, CH.d * 0.9));
        sleds.setMatrixAt(k, tmpM);
        const failed = !nodes[i].alive || nodes[i].failed.has(d);
        sleds.setColorAt(k, failed ? C.bad : explode > 0.05 ? C.acc2 : C.sled);
      }
    }
    sleds.count = k;
    sleds.instanceMatrix.needsUpdate = true;
    if (sleds.instanceColor) sleds.instanceColor.needsUpdate = true;
  }

  function step(dt) {
    clock += dt;
    // 재구성 예약 실행
    let any = false;
    units.forEach((c) => {
      if (c.state === "lost" && clock >= c.rebuildAt) rebuild(c);
      if (c.state === "lost" || c.anim) any = true;
    });
    const tg = targets();
    units.forEach((c, i) => {
      if (!tg[i]) return;
      if (c.anim) {
        if (c.anim.delay > 0) { c.anim.delay -= dt; return; }
        if (!c.anim.from) c.anim.from = c.cur.clone();
        c.anim.t = Math.min(1, c.anim.t + dt / FLIGHT);
        const e = 1 - Math.pow(1 - c.anim.t, 3);
        c.cur.lerpVectors(c.anim.from, tg[i], e);
        c.cur.y += Math.sin(Math.PI * c.anim.t) * 1.1;
        if (c.anim.t >= 1) { c.cur.copy(tg[i]); c.anim = null; }
      } else {
        c.cur.lerp(tg[i], Math.min(1, dt * 8));
      }
    });
    if (!any && pendingMsg) {
      if (pendingMsg.moved) say(L.moved(pendingMsg.moved, pendingMsg.total));
      else if (pendingMsg.rebuilt) say(L.rebuilt(pendingMsg.rebuilt, scheme.kind === "ec"));
      pendingMsg = null;
    }
  }

  function paintChips(time) {
    units.forEach((c, i) => {
      const s = c.node < 0 ? 0 : 1;
      tmpM.compose(c.cur, tmpQ.identity(), tmpS.set(s, s, s));
      chips.setMatrixAt(i, tmpM);
      let col = C.acc;
      if (c.state === "dead") col = C.bad;
      else if (c.state === "lost") col = (Math.floor(time * 6) % 2 && !reducedMotion) ? C.bad : C.soft;
      else if (c.anim) col = C.acc2;
      chips.setColorAt(i, col);
    });
    chips.count = units.length;
    chips.instanceMatrix.needsUpdate = true;
    if (chips.instanceColor) chips.instanceColor.needsUpdate = true;
  }

  freshPlacement();
  aim(true);

  return {
    render(time, dt = 0.016) {
      // 모션 줄이기: 사건을 한 번에 끝까지 진행하고 최종 상태만 그린다
      const d = reducedMotion ? 60 : dt;
      if (reducedMotion) { step(LOST_HOLD + 3); step(FLIGHT + 2); step(2); }
      else step(d);
      explode += (explodeTarget - explode) * (reducedMotion ? 1 : Math.min(1, dt * 4));
      aim(false);
      camPos.lerp(camGoal, reducedMotion ? 1 : Math.min(1, dt * 3));
      const sway = reducedMotion ? 0 : Math.sin(time * 0.12) * 0.6;
      camera.position.set(camPos.x + sway, camPos.y, camPos.z);
      camera.lookAt(0, explode * -0.2, 0);
      paintStatic();
      paintChips(time);
      renderer.render(scene, camera);
    },
    resize(w, h) { aspect = w / h; camera.aspect = aspect; camera.updateProjectionMatrix(); aim(true); },
    setControl(name, value, all) {
      if (name === "nodes") {
        const next = Math.max(3, Math.min(MAX_NODES, Number(value)));
        if (next === n) return;
        n = next;
        for (let i = 0; i < MAX_NODES; i++) if (i >= n) { nodes[i].alive = true; nodes[i].failed.clear(); }
        units.forEach((c) => { if (c.state === "dead" && c.node >= n) c.node = -1; });
        rebalance();
        aim(false);
      }
      if (name === "drives") { drives = Number(value); freshPlacement(); }
      if (name === "scheme") { schemeKey = value; scheme = SCHEMES[value] || SCHEMES.rep3; freshPlacement(); }
      if (name === "view") explodeTarget = value === "exploded" ? 1 : 0;
      void all;
    },
    action(name, all) {
      if (name === "fail-disk") failDisk();
      if (name === "fail-node") failNode();
      if (name === "add-node") {
        const input = canvas.closest("[data-co-xp]")?.querySelector('[data-co-control="nodes"]');
        if (!input) return;
        if (Number(input.value) >= MAX_NODES) return say(L.max);
        input.value = String(Number(input.value) + 1);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
      if (name === "reset") {
        n = all.nodes ?? 6; drives = all.drives ?? 12;
        scheme = SCHEMES[all.scheme] || SCHEMES.rep3;
        explodeTarget = all.view === "exploded" ? 1 : 0;
        freshPlacement();
        aim(true);
      }
    },
    dispose() {
      disposables.forEach((x) => x.dispose());
      sleds.dispose(); chips.dispose();
    }
  };
}
