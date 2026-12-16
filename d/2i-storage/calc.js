/* 용량 계산기: 원시 용량과 이론상 사용 가능 용량. 3D 와 무관하게 돈다 (WebGL 이 없어도 계산은 된다).
   식은 정확하다. 단, 메타데이터 · 예약 공간 · 재구성 여유분 · 파일시스템 오버헤드는 넣지 않는다 (화면에 그렇게 적는다).
   TB 는 드라이브 표기와 같은 10^12 바이트. */

export const SCHEMES = {
  "rep2": { kind: "rep", n: 2 },
  "rep3": { kind: "rep", n: 3 },
  "ec4+2": { kind: "ec", k: 4, m: 2 },
  "ec6+3": { kind: "ec", k: 6, m: 3 },
  "ec8+3": { kind: "ec", k: 8, m: 3 }
};

/** 보호 방식 하나가 한 객체를 몇 조각(단위)으로 쓰는지 */
export const unitsOf = (s) => (s.kind === "rep" ? s.n : s.k + s.m);
/** 조각을 몇 개까지 잃어도 읽을 수 있는지 */
export const toleranceOf = (s) => (s.kind === "rep" ? s.n - 1 : s.m);

export function capacity({ nodes, drives, sizeTB, scheme }) {
  const s = SCHEMES[scheme] || SCHEMES.rep3;
  const raw = nodes * drives * sizeTB;
  const num = s.kind === "rep" ? 1 : s.k;
  const den = s.kind === "rep" ? s.n : s.k + s.m;
  const usable = (raw * num) / den;
  const units = unitsOf(s);
  return {
    raw,
    usable,
    efficiency: num / den,
    overhead: den / num,
    tolerance: toleranceOf(s),
    units,
    // 조각마다 다른 노드에 놓아야 노드 장애를 그 수만큼 견딘다
    nodeSafe: nodes >= units,
    formula: s.kind === "rep" ? `raw × 1/${s.n}` : `raw × ${s.k}/(${s.k}+${s.m})`,
    scheme: s
  };
}

const fmtTB = (v, lang) => {
  const n = Math.round(v * 100) / 100;
  const s = n.toLocaleString(lang === "en" ? "en-US" : "ko-KR", { maximumFractionDigits: 2 });
  return `${s} TB`;
};

export function bindCalculator(root, lang = "ko", t = (k) => k) {
  const form = root.querySelector(".co-xp__panel");
  const out = root.querySelector("[data-lab-calc]");
  if (!form || !out) return;
  const q = (name) => out.querySelector(`[data-calc="${name}"]`);
  const read = () => {
    const v = (name) => form.querySelector(`[data-co-control="${name}"]`)?.value;
    return { nodes: Number(v("nodes")), drives: Number(v("drives")), sizeTB: Number(v("size")), scheme: v("scheme") };
  };
  const paint = () => {
    const c = capacity(read());
    q("raw").textContent = fmtTB(c.raw, lang);
    q("usable").textContent = fmtTB(c.usable, lang);
    q("eff").textContent = `${(c.efficiency * 100).toFixed(1)}%`;
    q("over").textContent = `${c.overhead.toFixed(2)}×`;
    q("tol").textContent = t(c.scheme.kind === "rep" ? "calc.tolRep" : "calc.tolEc").replace("{n}", c.tolerance);
    q("formula").textContent = c.formula;
    const warn = q("warn");
    warn.hidden = c.nodeSafe;
    warn.textContent = t("calc.warn").replace("{u}", c.units).replace("{n}", read().nodes);
    out.style.setProperty("--calc-eff", c.efficiency.toFixed(4));
    out.dataset.safe = c.nodeSafe ? "1" : "0";
  };
  form.addEventListener("input", paint);
  form.addEventListener("change", paint);
  // reset 은 폼 값이 바뀐 다음 틱에 다시 칠한다
  form.addEventListener("reset", () => setTimeout(paint, 0));
  paint();
}
