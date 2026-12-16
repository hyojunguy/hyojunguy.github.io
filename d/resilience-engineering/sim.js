/* Resilience Engineering — fault-injection simulator (browser only, illustrative).
   A tiny discrete-event model: 3 sites x 3 nodes, 24 objects, replication factor 3.
   Real timers, real state transitions, no real storage engine behind it.
   The 3D scene and the 2D fallback map both render from view() / storyView(p). */

export const SITES = ["A", "B", "C"];
export const NODES = SITES.flatMap((s) => [1, 2, 3].map((i) => ({ id: `${s}${i}`, site: s })));
export const LINKS = [["A", "B"], ["B", "C"], ["C", "A"]].map(([a, b]) => ({ id: `${a}-${b}`, a, b }));
export const N_OBJECTS = 24;

export const TIMING = {
  heartbeat: 500,   // ms between heartbeats
  misses: 3,        // missed beats before a node or link is declared failed
  fence: 300,       // detect -> fence + read failover
  scrub: 2000,      // inject bit-rot -> scrubber finds the checksum mismatch
  transfer: 700,    // one replica copy
  parallel: 4,      // concurrent copies (repair throttle)
  verify: 450       // last copy -> checksum verification
};
const DETECT = TIMING.heartbeat * TIMING.misses;

/* deterministic RNG so naive placement is the same on every visit */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function place(mode) {
  const r = rng(7);
  const objs = [];
  for (let i = 0; i < N_OBJECTS; i++) {
    let nodes;
    if (mode === "domain") {
      // one replica per site, node chosen round-robin inside the site
      nodes = SITES.map((s, k) => `${s}${((i + k) % 3) + 1}`);
    } else if (i % 4 === 0) {
      // random placement sometimes packs all replicas into one site
      const s = SITES[(i / 4) % 3];
      nodes = [`${s}1`, `${s}2`, `${s}3`];
    } else {
      const pool = NODES.map((n) => n.id);
      nodes = [];
      while (nodes.length < 3) {
        const id = pool.splice(Math.floor(r() * pool.length), 1)[0];
        nodes.push(id);
      }
    }
    objs.push({ id: i, replicas: nodes.map((node) => ({ node, corrupt: false, known: false })), busy: 0 });
  }
  return objs;
}

const now = () => performance.now();
const siteOf = (id) => id[0];

export function createSim() {
  const subs = new Set();
  let timers = [];
  let pumpTimer = 0;
  let incSeq = 0;
  let s;

  const later = (ms, fn) => { const id = setTimeout(() => { timers = timers.filter((t) => t !== id); fn(); emit(); }, ms); timers.push(id); };
  const emit = () => subs.forEach((fn) => fn(s));
  const log = (key, args = {}) => {
    const t = now();
    // the log clock starts at the first injection after a reset, not at page load
    if (s.t0 === null && key.startsWith("inject")) s.t0 = t;
    s.events.push({ t, key, args });
    if (s.events.length > 40) s.events.shift();
  };

  function init(placement = "domain") {
    timers.forEach(clearTimeout);
    timers = [];
    clearTimeout(pumpTimer);
    pumpTimer = 0;
    s = {
      placement,
      nodes: Object.fromEntries(NODES.map((n) => [n.id, { id: n.id, site: n.site, actual: "up", known: "up" }])),
      links: Object.fromEntries(LINKS.map((l) => [l.id, { ...l, actual: "up", known: "up" }])),
      objects: place(placement),
      flows: [],
      incidents: [],
      events: [],
      t0: null,  // log clock origin: first injection after a reset
      last: null // { mttd, mttr } of the last closed incident (mttr null = not recovered)
    };
  }

  /* ---------- reachability (by what the cluster *knows*) ---------- */
  const linkUp = (a, b, which = "known") => {
    const l = LINKS.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
    return s.links[l.id][which] === "up";
  };
  const siteIsolated = (site, which = "known") =>
    SITES.filter((x) => x !== site).every((o) => !linkUp(site, o, which));
  const nodeUsable = (id) => s.nodes[id].known === "up" && !siteIsolated(siteOf(id));
  const nodeAlive = (id) => s.nodes[id].actual === "up" && !siteIsolated(siteOf(id), "actual");

  /* ---------- object health (truth, for the counters) ---------- */
  function health(o) {
    const exists = o.replicas.filter((r) => s.nodes[r.node].actual !== "gone" && !r.corrupt);
    if (!exists.length) return "lost";
    const avail = exists.filter((r) => nodeAlive(r.node)).length;
    if (avail === 0) return "unavailable";
    return avail >= 3 ? "healthy" : "degraded";
  }
  function counts() {
    const c = { healthy: 0, degraded: 0, unavailable: 0, lost: 0 };
    s.objects.forEach((o) => c[health(o)]++);
    return c;
  }

  /* ---------- repair loop: re-replicate what the cluster knows is missing ---------- */
  function pickTarget(o) {
    const holders = new Set(o.replicas.map((r) => r.node));
    const usedSites = new Set(o.replicas.filter((r) => nodeUsable(r.node)).map((r) => siteOf(r.node)));
    const cands = NODES.map((n) => n.id).filter((id) => nodeUsable(id) && !holders.has(id));
    if (!cands.length) return null;
    if (s.placement === "domain") {
      const fresh = cands.filter((id) => !usedSites.has(siteOf(id)));
      if (fresh.length) return { id: fresh[o.id % fresh.length], relaxed: false };
      return { id: cands[o.id % cands.length], relaxed: true };
    }
    return { id: cands[(o.id * 7) % cands.length], relaxed: false };
  }

  /* what a repair of o would do right now, or null if it cannot start
     (nothing to fix, no surviving source, held by a partition, or nowhere to put a copy) */
  function plan(o) {
    const good = o.replicas.filter((r) => nodeUsable(r.node) && !r.known && !r.corrupt);
    if (!good.length) return null;
    const bad = o.replicas.find((r) => s.nodes[r.node].known !== "up" || r.known);
    if (!bad) return null;
    if (siteIsolated(siteOf(bad.node)) && s.nodes[bad.node].known === "up") return null; // hold during partition
    const src = good[o.id % good.length].node;
    if (bad.known && s.nodes[bad.node].known === "up") return { bad, src, dst: bad.node, relaxed: false }; // rewrite in place
    const pick = pickTarget(o);
    return pick ? { bad, src, dst: pick.id, relaxed: pick.relaxed } : null;
  }
  const liveSites = () => SITES.filter((site) => NODES.some((n) => n.site === site && nodeUsable(n.id))).length;

  function pump() {
    pumpTimer = 0;
    let active = s.flows.length;
    let relaxed = false;
    let started = 0;
    for (const o of s.objects) {
      if (active >= TIMING.parallel) break;
      if (o.busy) continue;
      const pl = plan(o);
      if (!pl) continue;
      const { bad, src, dst } = pl;
      relaxed ||= pl.relaxed;
      o.busy = 1;
      active++;
      started++;
      const flow = { obj: o.id, from: src, to: dst, t0: now(), dur: TIMING.transfer };
      s.flows.push(flow);
      later(TIMING.transfer, () => {
        s.flows = s.flows.filter((f) => f !== flow);
        o.busy = 0;
        if (bad.known && bad.node === dst) { bad.corrupt = false; bad.known = false; }
        else { bad.node = dst; bad.corrupt = false; bad.known = false; }
        schedulePump();
      });
    }
    if (relaxed && s._relaxedLogged !== liveSites()) {
      s._relaxedLogged = liveSites(); // re-announce when another failure domain disappears
      log(s._relaxedLogged <= 1 ? "relax1" : "relax");
    }
    if (started && !s._repairLogged) { s._repairLogged = true; log("repair", { n: needRepair() }); }
    closeIncidents();
    if (s.flows.length || needRepair()) schedulePump(120);
  }
  // objects a repair could start on right now (in-flight ones are covered by s.flows)
  const needRepair = () => s.objects.filter((o) => !o.busy && plan(o)).length;
  function schedulePump(ms = 0) {
    if (!pumpTimer) pumpTimer = setTimeout(() => { pump(); emit(); }, ms);
  }

  /* An incident is only "verified" when every object is back to 3 healthy copies.
     If repair has stopped and objects are still unavailable, lost or short of copies,
     the incident closes as an outage / data loss and no recovery time is reported. */
  function closeIncidents() {
    // a fault that is injected but not yet detected/fenced makes every count provisional
    if (s.incidents.some((i) => !i.done && !i.settled)) return;
    const ready = s.incidents.filter((i) => !i.done && i.detected && !i.verifying);
    const linkReady = ready.filter((i) => i.kind === "link" && i.mitigated);
    if (linkReady.length) {
      const iso = SITES.filter((x) => siteIsolated(x));
      if (iso.length) {
        // a partition is held, not recovered: no mitigation time is reported while a site is cut off
        const firstL = linkReady.reduce((a, b) => (a.t0 <= b.t0 ? a : b));
        linkReady.forEach((i) => { i.done = true; });
        s.last = { mttd: (firstL.detected - firstL.t0) / 1000, mttr: null };
        log("stuck.partition", { target: iso.join(","), n: counts().degraded });
      } else verifyLater(linkReady, "verify.link");
    }
    const group = ready.filter((i) => i.kind !== "link" &&
      !(i.kind === "rot" && s.objects.some((o) => o.replicas.some((r) => r.corrupt && !r.known))));
    if (!group.length || s.flows.length || needRepair()) return;
    // concurrent incidents close together, with one log line, timed from the earliest fault
    const first = group.reduce((a, b) => (a.t0 <= b.t0 ? a : b));
    const c = counts();
    if (c.lost || c.unavailable || c.degraded) {
      group.forEach((i) => { i.done = true; });
      s.last = { mttd: (first.detected - first.t0) / 1000, mttr: null };
      if (c.lost) log("stuck.loss", { n: c.lost });
      if (c.unavailable) log("stuck.outage", { n: c.unavailable });
      if (c.degraded) log("stuck.degraded", { n: c.degraded });
      s._repairLogged = false;
      s._relaxedLogged = false;
      return;
    }
    verifyLater(group, liveSites() <= 1 ? "verify.exposed" : "verify");
  }
  function verifyLater(group, key) {
    group.forEach((i) => { i.verifying = true; });
    const first = group.reduce((a, b) => (a.t0 <= b.t0 ? a : b));
    later(TIMING.verify, () => {
      group.forEach((i) => { i.done = true; });
      s.last = { mttd: (first.detected - first.t0) / 1000, mttr: (now() - first.t0) / 1000 };
      log(key, { mttr: s.last.mttr.toFixed(1), mttd: s.last.mttd.toFixed(1) });
      s._repairLogged = false;
      s._relaxedLogged = false;
    });
  }

  /* ---------- faults ---------- */
  function open(kind, target) {
    const inc = { id: ++incSeq, kind, target, t0: now(), detected: 0, done: false };
    s.incidents.push(inc);
    return inc;
  }

  function crash(id) {
    const n = s.nodes[id];
    if (n.actual !== "up") return log("noop", { target: id });
    n.actual = "down";
    const inc = open("node", id);
    log("inject.node", { target: id });
    later(DETECT, () => {
      inc.detected = now();
      log("detect.node", { target: id, ms: DETECT });
      later(TIMING.fence, () => {
        n.known = "fenced";
        inc.settled = true;
        log("fence", { target: id });
        schedulePump();
      });
    });
  }

  function siteLoss(site) {
    const ids = NODES.filter((n) => n.site === site).map((n) => n.id);
    if (ids.every((id) => s.nodes[id].actual === "gone")) return log("noop", { target: site });
    ids.forEach((id) => { s.nodes[id].actual = "gone"; });
    const inc = open("site", site);
    log("inject.site", { target: site });
    later(DETECT, () => {
      inc.detected = now();
      log("detect.site", { target: site, ms: DETECT });
      later(TIMING.fence, () => {
        ids.forEach((id) => { s.nodes[id].known = "gone"; });
        inc.settled = true;
        const lost = s.objects.filter((o) => health(o) === "lost").length;
        log("failover", { target: site });
        if (lost) log("lost", { n: lost });
        schedulePump();
      });
    });
  }

  function bitrot(id) {
    const n = s.nodes[id];
    if (n.actual !== "up") return log("noop", { target: id });
    const hit = s.objects.filter((o) => o.replicas.some((r) => r.node === id && !r.corrupt)).slice(0, 3);
    if (!hit.length) return log("noop", { target: id });
    hit.forEach((o) => { o.replicas.find((r) => r.node === id).corrupt = true; });
    const inc = open("rot", id);
    log("inject.rot", { target: id, n: hit.length });
    later(TIMING.scrub, () => {
      inc.detected = now();
      inc.settled = true;
      let found = 0;
      s.objects.forEach((o) => o.replicas.forEach((r) => { if (r.corrupt && !r.known) { r.known = true; found++; } }));
      log("detect.rot", { target: id, n: found });
      schedulePump();
    });
  }

  function toggleLink(lid) {
    const l = s.links[lid];
    if (l.actual === "up") {
      l.actual = "cut";
      const inc = open("link", lid);
      log("inject.link", { target: lid });
      later(DETECT, () => {
        if (l.actual === "up") return; // healed before anyone noticed
        inc.detected = now();
        l.known = "down";
        const other = SITES.find((x) => x !== l.a && x !== l.b);
        log("detect.link", { target: lid, ms: DETECT });
        later(TIMING.fence, () => {
          const iso = SITES.filter((x) => siteIsolated(x));
          if (iso.length) log("isolate", { target: iso.join(",") });
          else log("reroute", { target: lid, via: other });
          inc.mitigated = true;
          inc.settled = true;
          schedulePump();
        });
      });
    } else {
      l.actual = "up";
      l.known = "up";
      log("heal.link", { target: lid });
      s.incidents.filter((i) => i.kind === "link" && i.target === lid && !i.done).forEach((i) => {
        i.mitigated = true;
        i.settled = true;
        if (!i.detected) i.done = true;
      });
      schedulePump();
    }
  }

  /* ---------- public ---------- */
  init();
  return {
    get state() { return s; },
    counts,
    inject(kind, target) {
      if (kind === "node") crash(target);
      else if (kind === "rot") bitrot(target);
      else if (kind === "site") siteLoss(target);
      else if (kind === "link") toggleLink(target);
      emit();
    },
    reset() { const p = s.placement; init(p); log("reset"); emit(); },
    setPlacement(mode) { init(mode); log("placement", { mode }); emit(); },
    subscribe(fn) { subs.add(fn); fn(s); return () => subs.delete(fn); },
    view() { return view(s, counts(), liveSites()); }
  };
}

/* ---------- view model shared by the 3D world and the 2D map ---------- */
function view(s, c, sitesLeft) {
  const nodes = {};
  const corruptOn = new Set();
  const repairTo = new Set(s.flows.map((f) => f.to));
  s.objects.forEach((o) => o.replicas.forEach((r) => { if (r.corrupt) corruptOn.add(r.node + (r.known ? "!" : "")); }));
  for (const n of Object.values(s.nodes)) {
    let st = "ok";
    if (n.actual === "gone") st = "gone";
    else if (n.actual === "down") st = n.known === "fenced" ? "fenced" : "down";
    else if (corruptOn.has(n.id + "!")) st = "rotfound";
    else if (corruptOn.has(n.id)) st = "rot";
    else if (repairTo.has(n.id)) st = "repair";
    nodes[n.id] = st;
  }
  const links = {};
  const knownDown = Object.values(s.links).filter((l) => l.known !== "up");
  for (const l of Object.values(s.links)) {
    if (l.actual !== "up") links[l.id] = l.known === "up" ? "cut" : "down";
    else links[l.id] = knownDown.length === 1 ? "reroute" : "up";
  }
  const sites = {};
  for (const site of SITES) {
    const ids = NODES.filter((n) => n.site === site).map((n) => n.id);
    sites[site] = ids.every((id) => s.nodes[id].actual === "gone") ? "gone" : "ok";
  }
  const open = s.incidents.filter((i) => !i.done);
  const nodesUp = Object.values(s.nodes).filter((n) => n.actual === "up").length;
  const linksUp = Object.values(s.links).filter((l) => l.actual === "up").length;
  let phase = "steady";
  if (open.length) {
    if (s.flows.length || open.some((i) => i.verifying)) phase = "recover";
    else if (open.some((i) => i.detected)) phase = "detect";
    else phase = "fault";
  } else if (c.lost) phase = "loss";            // never call it steady while data is gone
  else if (c.unavailable) phase = "outage";
  else if (c.degraded) phase = "degraded";
  else if (sitesLeft <= 1) phase = "exposed";   // 3 copies, but all in one failure domain
  else if (nodesUp < NODES.length || linksUp < LINKS.length) phase = "recovered"; // data whole, capacity still short
  // "steady" only when every node and link is up and every object has 3 healthy copies
  return { nodes, links, sites, flows: s.flows, phase, nodesUp, linksUp, nodesTotal: NODES.length, linksTotal: LINKS.length };
}

/* Scroll story: steady -> fault -> detect -> recover.
   step = active story step (0..3) from the kit's cinematic(); p = section progress 0..1. */
export function storyView(p, step = -1) {
  const nodes = Object.fromEntries(NODES.map((n) => [n.id, "ok"]));
  const links = Object.fromEntries(LINKS.map((l) => [l.id, "up"]));
  const sites = { A: "ok", B: "ok", C: "ok" };
  const st = step >= 0 ? step : p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.72 ? 2 : 3;
  let phase = "steady";
  let flows = [];
  if (st >= 1) { nodes.B2 = "down"; phase = "fault"; }
  if (st >= 2) { nodes.B2 = "fenced"; phase = "detect"; }
  if (st >= 3) {
    phase = "recover";
    const k = Math.min(1, Math.max(0, (p - 0.66) / 0.26));
    if (k < 1) {
      flows = [
        { from: "A1", to: "B1", prog: k },
        { from: "C3", to: "B3", prog: Math.max(0, k * 1.25 - 0.25) },
        { from: "A3", to: "B1", prog: Math.max(0, k * 1.5 - 0.5) }
      ];
      nodes.B1 = "repair";
      nodes.B3 = "repair";
    } else phase = "verified";
  }
  return { nodes, links, sites, flows, phase, nodesUp: st >= 1 ? 8 : 9, linksUp: 3, nodesTotal: 9, linksTotal: 3 };
}
