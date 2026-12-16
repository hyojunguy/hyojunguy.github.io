/* Toy lumped-parameter model of one liquid-cooled rack row.
   Shared by the 3D world (scene.js) and the cooling-loop bench (demo.js).
   It is a teaching model, not a validated plant model: every unit is "simulated".

   Physics (per rack i, coolant flows 0 -> n-1):
     q_i    heat load (kW)
     r_i    heat removed by coolant  = h(F) * (T_i - Tc_i),  h(F) = H0 * F^0.8
     Tc_i+1 coolant warms as it goes = Tc_i + r_i / (CPF * F)
     C dT_i/dt = q_i - r_i + K (T_i-1 + T_i+1 - 2 T_i)
     pump power ~ P0 * F^3  (affinity law)

   Controllers:
     fixed     constant high flow (safe, wasteful)
     reactive  thermostat on a delayed hottest-rack reading
     predict   physics-aware: solve the steady-state model for the lowest flow
               that keeps every predicted rack under the limit, before heat shows up */

export const LIMIT = 45;
export const N_RACKS = 12;

const QMAX = 12;   // kW per rack at full workload
const CPF = 10;    // kW/°C coolant heat capacity at full flow
const H0 = 1.1;    // kW/°C rack-to-coolant transfer at full flow
const CAP = 40;    // kJ/°C rack thermal mass
const K = 0.15;    // kW/°C rack-to-rack conduction
const P0 = 6;      // kW pump power at full flow
const F_MIN = 0.2;
const RAMP = 0.05; // flow change per simulated second
const SENSOR_LAG = 20; // s, reactive controller sees old readings
const SPIKE_KW = 8;
const SPIKE_S = 120;

const h = (f) => H0 * Math.pow(f, 0.8);

/* Fixed per-rack load profile so runs are comparable. */
const PROFILE = Array.from({ length: N_RACKS }, (_, i) => 0.78 + 0.22 * Math.sin(i * 1.9 + 0.6) + (i % 4 === 3 ? 0.12 : 0));

/* Scripted spikes used by the reproducible 10-minute benchmark. */
export const SCRIPT = Object.freeze([
  { at: 100, rack: 9 },
  { at: 330, rack: 4 },
  { at: 470, rack: 11 }
]);

export function loadsAt(t, workload, spikes, out = new Float64Array(N_RACKS)) {
  for (let i = 0; i < N_RACKS; i++) {
    const wave = 0.86 + 0.14 * Math.sin((2 * Math.PI * t) / 240 + i * 0.5);
    out[i] = QMAX * workload * PROFILE[i] * wave + (spikes[i] > 0 ? SPIKE_KW : 0);
  }
  return out;
}

/* Steady-state temperatures for loads q at flow f. Returns the hottest rack. */
export function steady(q, f, tin, T = new Float64Array(N_RACKS), Tc = new Float64Array(N_RACKS + 1)) {
  Tc[0] = tin;
  let max = -Infinity;
  for (let i = 0; i < N_RACKS; i++) {
    T[i] = Tc[i] + q[i] / h(f);
    Tc[i + 1] = Tc[i] + q[i] / (CPF * f);
    if (T[i] > max) max = T[i];
  }
  return max;
}

/* Physics-aware set point: lowest flow whose predicted hottest rack is under limit - margin. */
export function predictFlow(q, tin, margin = 2) {
  const target = LIMIT - margin;
  if (steady(q, 1, tin) > target) return { flow: 1, feasible: false };
  let lo = F_MIN, hi = 1;
  if (steady(q, lo, tin) <= target) return { flow: lo, feasible: true };
  for (let k = 0; k < 24; k++) {
    const mid = (lo + hi) / 2;
    if (steady(q, mid, tin) <= target) hi = mid; else lo = mid;
  }
  return { flow: hi, feasible: true };
}

/* Recompute the controller verdict now (e.g. right after a mode change while paused). */
export function refreshVerdict(s) {
  s.feasible = s.mode === "predict" ? predictFlow(s.q, s.tin).feasible : null;
}

export function createSim({ workload = 0.7, tin = 18, mode = "predict", scripted = false } = {}) {
  const s = {
    t: 0,
    workload, tin, mode, scripted,
    F: 0.7,
    target: 0.7,
    feasible: true,
    T: new Float64Array(N_RACKS),
    Tc: new Float64Array(N_RACKS + 1),
    q: new Float64Array(N_RACKS),
    spikes: new Float64Array(N_RACKS),
    lag: [],
    overSec: 0,
    energy: 0, // kWh (simulated)
    flowSum: 0,
    nextCtl: 0
  };
  // Start from the steady state of the initial load at the initial flow.
  loadsAt(0, workload, s.spikes, s.q);
  steady(s.q, s.F, tin, s.T, s.Tc);
  return s;
}

export function spike(s, rack) {
  s.spikes[rack] = SPIKE_S;
}

export const hottest = (s) => {
  let m = 0;
  for (let i = 1; i < N_RACKS; i++) if (s.T[i] > s.T[m]) m = i;
  return m;
};

export const pumpKw = (f) => P0 * f * f * f;

function control(s) {
  if (s.mode === "fixed") {
    s.target = 0.9;
    s.feasible = null; // no model, no prediction
  } else if (s.mode === "reactive") {
    const seen = s.lag.length ? s.lag[0].tmax : s.T[hottest(s)];
    s.target = Math.min(1, Math.max(F_MIN, s.target + 0.025 * (seen - (LIMIT - 4))));
    s.feasible = null;
  } else {
    const p = predictFlow(s.q, s.tin);
    s.target = p.flow;
    s.feasible = p.feasible;
  }
}

/* Advance the model by dt simulated seconds (internally in 0.5 s steps). */
export function step(s, dt) {
  if (!(dt > 0)) return s;
  const sub = Math.max(1, Math.ceil(dt / 0.5));
  const d = dt / sub;
  for (let k = 0; k < sub; k++) {
    if (s.scripted) for (const ev of SCRIPT) if (s.t < ev.at && s.t + d >= ev.at) spike(s, ev.rack);
    loadsAt(s.t, s.workload, s.spikes, s.q);

    if (s.t >= s.nextCtl) { control(s); s.nextCtl = s.t + 2; }
    const dF = Math.max(-RAMP * d, Math.min(RAMP * d, s.target - s.F));
    s.F = Math.max(F_MIN, Math.min(1, s.F + dF));

    const hf = h(s.F);
    s.Tc[0] = s.tin;
    for (let i = 0; i < N_RACKS; i++) {
      const r = hf * Math.max(0, s.T[i] - s.Tc[i]);
      s.Tc[i + 1] = s.Tc[i] + r / (CPF * s.F);
      const left = i > 0 ? s.T[i - 1] : s.T[i];
      const right = i < N_RACKS - 1 ? s.T[i + 1] : s.T[i];
      s.T[i] += ((s.q[i] - r + K * (left + right - 2 * s.T[i])) / CAP) * d;
    }
    for (let i = 0; i < N_RACKS; i++) if (s.spikes[i] > 0) s.spikes[i] = Math.max(0, s.spikes[i] - d);

    const tmax = s.T[hottest(s)];
    s.lag.push({ t: s.t, tmax });
    while (s.lag.length && s.lag[0].t < s.t - SENSOR_LAG) s.lag.shift();
    if (tmax > LIMIT) s.overSec += d;
    s.energy += (pumpKw(s.F) * d) / 3600;
    s.flowSum += s.F * d;
    s.t += d;
  }
  return s;
}

/* Reproducible 10-minute run with scripted spikes: same scenario for every mode. */
export function benchmark({ workload, tin, mode, seconds = 600 }) {
  const s = createSim({ workload, tin, mode, scripted: true });
  const trace = [];
  for (let t = 0; t < seconds; t += 2) {
    step(s, 2);
    trace.push({ tmax: s.T[hottest(s)], f: s.F });
  }
  return { mode, overSec: s.overSec, energy: s.energy, meanFlow: s.flowSum / s.t, peak: Math.max(...trace.map((x) => x.tmax)), trace };
}
