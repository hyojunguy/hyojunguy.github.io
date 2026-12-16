/* 수신기 벤치의 계산부. 브라우저 안에서 실제로 계산하는 축소 모형이다.
   심볼 생성 -> (반송파 오프셋) -> AWGN -> 정규화 누적률 |C40|, C42 -> 이론 중심 최근접 판정.
   Rust 엔진 자체가 아니다. 체험관(experience.js)이 이 함수를 그대로 부른다. */
export const N = 1024;              // 창 하나의 심볼 수
const CFO = 0.0035;          // 심볼당 위상 회전(rad), 켰을 때
const TAU = Math.PI * 2;

/* 단위 전력 이론 누적률 (|C40|/C21², C42/C21²) */
export const THEORY = {
  BPSK: [2, -2],
  QPSK: [1, -1],
  "8PSK": [0, -1],
  "16QAM": [0.68, -0.68],
  "64QAM": [0.619, -0.619]
};
export const MODS = Object.keys(THEORY);

export function alphabet(mod) {
  if (mod === "BPSK") return [[1, 0], [-1, 0]];
  if (mod === "QPSK" || mod === "8PSK") {
    const m = mod === "QPSK" ? 4 : 8, off = mod === "QPSK" ? Math.PI / 4 : 0;
    return Array.from({ length: m }, (_, k) => [Math.cos(off + (TAU * k) / m), Math.sin(off + (TAU * k) / m)]);
  }
  const L = mod === "16QAM" ? 4 : 8;
  const lv = Array.from({ length: L }, (_, i) => 2 * i - (L - 1));
  const pts = [];
  lv.forEach((i) => lv.forEach((q) => pts.push([i, q])));
  const p = pts.reduce((s, [i, q]) => s + i * i + q * q, 0) / pts.length;
  return pts.map(([i, q]) => [i / Math.sqrt(p), q / Math.sqrt(p)]);
}

const gauss = () => {
  const u = Math.max(1e-12, Math.random());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * Math.random());
};

/* 창 하나 만들기 + 특징 계산 */
export function makeWindow(mod, snrDb, cfoOn) {
  const A = alphabet(mod);
  const sigma = Math.sqrt(1 / Math.pow(10, snrDb / 10) / 2);
  const ti = new Float32Array(N), tq = new Float32Array(N);
  const yi = new Float32Array(N), yq = new Float32Array(N);
  const ph0 = Math.random() * TAU;
  for (let k = 0; k < N; k++) {
    const [a, b] = A[(Math.random() * A.length) | 0];
    ti[k] = a; tq[k] = b;
    const ph = cfoOn ? ph0 + CFO * k : 0;
    const c = Math.cos(ph), s = Math.sin(ph);
    yi[k] = a * c - b * s + gauss() * sigma;
    yq[k] = a * s + b * c + gauss() * sigma;
  }
  // 누적률
  let c20r = 0, c20i = 0, c21 = 0, m40r = 0, m40i = 0, m42 = 0, err = 0;
  for (let k = 0; k < N; k++) {
    const x = yi[k], y = yq[k];
    const p2r = x * x - y * y, p2i = 2 * x * y, mag2 = x * x + y * y;
    c20r += p2r; c20i += p2i; c21 += mag2;
    m40r += p2r * p2r - p2i * p2i; m40i += 2 * p2r * p2i;
    m42 += mag2 * mag2;
    if (!cfoOn) err += (x - ti[k]) ** 2 + (y - tq[k]) ** 2;
  }
  c20r /= N; c20i /= N; c21 /= N; m40r /= N; m40i /= N; m42 /= N;
  const c40r = m40r - 3 * (c20r * c20r - c20i * c20i);
  const c40i = m40i - 3 * (2 * c20r * c20i);
  const c42 = m42 - (c20r * c20r + c20i * c20i) - 2 * c21 * c21;
  // 가우스 잡음의 4차 누적률은 0이라 분자는 그대로 두고, 분모만 알려진 잡음 전력을 뺀 신호 전력으로 정규화한다
  const n0 = Math.pow(10, -snrDb / 10);
  const ps = Math.max(c21 - n0, 0.05 * c21);
  const f40 = Math.hypot(c40r, c40i) / (ps * ps);
  const f42 = c42 / (ps * ps);
  let guess = MODS[0], best = Infinity;
  for (const m of MODS) {
    const [a, b] = THEORY[m];
    const d = (f40 - a) ** 2 + (f42 - b) ** 2;
    if (d < best) { best = d; guess = m; }
  }
  const evm = cfoOn ? null : Math.sqrt(err / N); // 데이터 기반 EVM (오프셋을 켜면 보정 전이라 의미가 없다)
  return { yi, yq, f40, f42, guess, ok: guess === mod, evm };
}
