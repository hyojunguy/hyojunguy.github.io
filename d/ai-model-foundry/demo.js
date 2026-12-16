/* Quantization bench — real rounding arithmetic on a synthetic weight slice.
   Every number shown is computed here, in the browser: per-tensor / per-channel /
   per-group / per-block scales, minifloat rounding (FP16, FP8 E4M3, FP4 E2M1),
   then SQNR and weight memory. It is not a model and does not predict accuracy. */

export const ROWS = 128, COLS = 128, NW = ROWS * COLS;

/* 3D 체험관이 같은 계산 결과를 받아 그리도록 하는 작은 통로 (WebGL 과 무관하게 계산은 여기서 끝난다) */
const listeners = new Set();
let last = null;
export function onResult(fn) { listeners.add(fn); if (last) fn(last); return () => listeners.delete(fn); }

/* minifloat round-to-nearest with subnormals and saturation */
function miniRound(x, mBits, bias, max) {
  const a = Math.abs(x);
  if (a === 0) return 0;
  if (a >= max) return Math.sign(x) * max;
  const e = Math.max(Math.floor(Math.log2(a)), 1 - bias);
  const step = 2 ** (e - mBits);
  return Math.sign(x) * Math.min(max, Math.round(a / step) * step);
}
const fp16 = (x) => miniRound(x, 10, 15, 65504);
const e4m3 = (x) => miniRound(x, 3, 7, 448);
const e2m1 = (x) => miniRound(x, 1, 1, 6);
const amaxOf = (w, a, b) => { let m = 0; for (let i = a; i < b; i++) m = Math.max(m, Math.abs(w[i])); return m; };

/* format registry: bits = effective bits per weight including scale overhead */
export const FORMATS = {
  fp16:  { label: "FP16", bits: 16, layout: "S5E10M", q: (w, o) => { for (let i = 0; i < NW; i++) o[i] = fp16(w[i]); } },
  fp8:   { label: "FP8 E4M3", bits: 8, layout: "S4E3M", note: "per-tensor",
           q: (w, o) => { const s = amaxOf(w, 0, NW) / 448 || 1; for (let i = 0; i < NW; i++) o[i] = e4m3(w[i] / s) * s; } },
  int8:  { label: "INT8", bits: 8 + 16 / COLS, layout: "8I", note: "per-channel",
           q: (w, o) => { for (let r = 0; r < ROWS; r++) { const a = r * COLS, s = amaxOf(w, a, a + COLS) / 127 || 1; for (let i = a; i < a + COLS; i++) o[i] = Math.max(-127, Math.min(127, Math.round(w[i] / s))) * s; } } },
  int4:  { label: "INT4 g128", bits: 4 + 16 / 128, layout: "4I", note: "per-group 128",
           q: (w, o) => { for (let a = 0; a < NW; a += 128) { const s = amaxOf(w, a, a + 128) / 7 || 1; for (let i = a; i < a + 128; i++) o[i] = Math.max(-8, Math.min(7, Math.round(w[i] / s))) * s; } } },
  mxfp4: { label: "MXFP4", bits: 4 + 8 / 32, layout: "S2E1M", note: "block 32 · E8M0 scale",
           q: (w, o) => { for (let a = 0; a < NW; a += 32) { const m = amaxOf(w, a, a + 32); const s = m ? 2 ** (Math.floor(Math.log2(m)) - 2) : 1; for (let i = a; i < a + 32; i++) o[i] = e2m1(w[i] / s) * s; } } },
  nvfp4: { label: "NVFP4", bits: 4 + 8 / 16, layout: "S2E1M", note: "block 16 · E4M3 scale + FP32 tensor scale",
           q: (w, o) => { const g = amaxOf(w, 0, NW) / (6 * 448) || 1; for (let a = 0; a < NW; a += 16) { const s = (e4m3(amaxOf(w, a, a + 16) / 6 / g) * g) || g; for (let i = a; i < a + 16; i++) o[i] = e2m1(w[i] / s) * s; } } }
};

/* seeded synthetic weights: gaussian rows with log-normal per-row scale, optional outliers */
function makeWeights(outliers) {
  let st = 0x9e3779b9;
  const rnd = () => { st |= 0; st = (st + 0x6d2b79f5) | 0; let t = Math.imul(st ^ (st >>> 15), 1 | st); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const w = new Float32Array(NW);
  for (let r = 0; r < ROWS; r++) {
    const rs = 0.02 * Math.exp(0.35 * gauss());
    for (let c = 0; c < COLS; c++) w[r * COLS + c] = gauss() * rs;
  }
  if (outliers) for (let i = 0; i < NW * 0.002; i++) { const k = Math.floor(rnd() * NW); w[k] = Math.sign(w[k] || 1) * (0.25 + rnd() * 0.35); }
  return w;
}

function measure(w, o) {
  let sig = 0, err = 0, maxe = 0;
  for (let i = 0; i < NW; i++) { const d = w[i] - o[i]; sig += w[i] * w[i]; err += d * d; maxe = Math.max(maxe, Math.abs(d)); }
  return { sqnr: err ? 10 * Math.log10(sig / err) : Infinity, maxe };
}

export function initBench(root, { view, t, isEn, cssColor }) {
  if (!root) return;
  const state = { fmt: "nvfp4", outliers: true, params: 8 };
  const cache = {};
  const out = new Float32Array(NW);
  const cv = view.querySelector(".mf-bench__chart");
  const ctx2 = cv.getContext("2d");
  const $ = (sel) => root.querySelector(sel) || view.querySelector(sel);
  const fmtIn = [...root.querySelectorAll('input[name="mf-fmt"]')];
  const outIn = $(".mf-bench__out-toggle"), parIn = $(".mf-bench__params");
  const read = () => {
    state.fmt = (fmtIn.find((n) => n.checked) || {}).value || "nvfp4";
    state.outliers = outIn.checked;
    state.params = +parIn.value;
  };
  const nf = (v, d = 1) => v.toLocaleString(isEn ? "en-US" : "ko-KR", { maximumFractionDigits: d, minimumFractionDigits: d });

  function draw(w, o) {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = cv.clientWidth, H = cv.clientHeight;
    if (!W || !H) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx2.clearRect(0, 0, W, H);
    const B = W < 420 ? 72 : 120, R = 0.075;
    const hw = new Float32Array(B), hq = new Float32Array(B);
    const bin = (x) => Math.floor(((x + R) / (2 * R)) * B);
    for (let i = 0; i < NW; i++) { const a = bin(w[i]), b = bin(o[i]); if (a >= 0 && a < B) hw[a]++; if (b >= 0 && b < B) hq[b]++; }
    const top = Math.max(...hw) * 1.15;
    const bw = W / B, base = H - 18;
    const cDim = cssColor("--line-bright"), cAcc = cssColor("--d-accent"), cAxis = cssColor("--fg-3");
    ctx2.fillStyle = cDim;
    for (let i = 0; i < B; i++) { const hh = (hw[i] / top) * (base - 8); ctx2.fillRect(i * bw + 0.5, base - hh, Math.max(1, bw - 1), hh); }
    ctx2.strokeStyle = cAcc; ctx2.lineWidth = 1.6; ctx2.beginPath();
    for (let i = 0; i < B; i++) { const hh = Math.min(base - 4, (hq[i] / top) * (base - 8)); const x = i * bw + bw / 2; i ? ctx2.lineTo(x, base - hh) : ctx2.moveTo(x, base - hh); }
    ctx2.stroke();
    ctx2.fillStyle = cAxis; ctx2.font = "11px " + getComputedStyle(root).getPropertyValue("--mono");
    ctx2.textBaseline = "alphabetic";
    ctx2.textAlign = "left"; ctx2.fillText(`-${R}`, 2, H - 4);
    ctx2.textAlign = "center"; ctx2.fillText("0", W / 2, H - 4);
    ctx2.textAlign = "right"; ctx2.fillText(`+${R}`, W - 2, H - 4);
  }

  function layout(fmt) {
    const f = FORMATS[fmt];
    const host = $(".mf-bits");
    const parts = [];
    const m = f.layout.match(/^(?:S(\d)E(\d+)M|(\d+)I)$/);
    if (m && m[3]) for (let i = 0; i < +m[3]; i++) parts.push("i");
    else if (m) { parts.push("s"); for (let i = 0; i < +m[1]; i++) parts.push("e"); for (let i = 0; i < +m[2]; i++) parts.push("m"); }
    const scale = f.bits - parts.length;
    host.innerHTML = parts.map((p) => `<span class="mf-bit mf-bit--${p}"></span>`).join("") +
      (scale > 0.01 ? `<span class="mf-bit mf-bit--scale" style="--w:${Math.max(0.15, scale)}"></span>` : "");
    host.setAttribute("aria-label", `${f.label}: ${parts.length} ${t("bench.bitsPer")}${scale > 0.01 ? ` + ${nf(scale, 3)} ${t("bench.scaleBits")}` : ""}`);
  }

  function run() {
    const w = cache[state.outliers] || (cache[state.outliers] = makeWeights(state.outliers));
    const f = FORMATS[state.fmt];
    f.q(w, out);
    const { sqnr, maxe } = measure(w, out);
    const gb = (state.params * 1e9 * f.bits) / 8 / 1e9;
    $(".mf-r-bits").textContent = nf(f.bits, 3).replace(/\.?0+$/, "");
    $(".mf-r-sqnr").textContent = Number.isFinite(sqnr) ? nf(sqnr, 1) : "∞";
    $(".mf-r-max").textContent = maxe.toExponential(1);
    $(".mf-r-mem").textContent = nf(gb, 1);
    $(".mf-r-x").textContent = nf(16 / f.bits, 2);
    $(".mf-r-note").textContent = f.note ? `${f.label} · ${f.note}` : f.label;
    layout(state.fmt);
    draw(w, out);
    last = { w, o: out, fmt: state.fmt, outliers: state.outliers, sqnr, maxe };
    listeners.forEach((fn) => { try { fn(last); } catch (e) { console.warn("[foundry] result listener", e?.message || e); } });
  }

  const rerun = () => { read(); run(); };
  [...fmtIn, outIn, parIn].forEach((n) => n.addEventListener("change", rerun));
  // 초기화: 폼이 기본값으로 돌아간 뒤에 다시 계산한다
  root.addEventListener("reset", () => setTimeout(rerun, 0));
  let rz = 0;
  new ResizeObserver(() => { if (!rz) rz = requestAnimationFrame(() => { rz = 0; run(); }); }).observe(cv);
  rerun();
}
