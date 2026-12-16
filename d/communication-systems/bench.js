/* Measured curve: 8-way modulation accuracy vs SNR from the Rust bench (synthetic RRC data).
   Values are copied from the public demo data (/demos/comms/data/amc.json). The marker follows the
   SNR chosen in the experience center ("cs:snr" event), or sits at 10 dB if the 3D bench is off. */
import { AMC_BENCH } from "./strings.js";

const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);

export function mountBench(fig, t) {
  if (!fig) return;
  const svg = fig.querySelector(".cs-bench__svg");
  const at = fig.querySelector(".cs-bench__at");
  const PW = 360, PH = 220, L = 34, R = 10, T = 12, B = 28;
  const sx = (v) => L + ((v + 10) / 30) * (PW - L - R);
  const sy = (v) => T + (1 - v) * (PH - T - B);
  const path = (ys) => AMC_BENCH.snr.map((s, i) => `${i ? "L" : "M"}${sx(s).toFixed(1)} ${sy(ys[i]).toFixed(1)}`).join("");
  const ticksY = [0, 0.25, 0.5, 0.75, 1].map((v) =>
    `<line x1="${L}" x2="${PW - R}" y1="${sy(v)}" y2="${sy(v)}" class="cs-plot__grid"/><text x="${L - 6}" y="${sy(v) + 3.5}" class="cs-plot__tick" text-anchor="end">${v.toFixed(2)}</text>`).join("");
  const ticksX = [-10, -5, 0, 5, 10, 15, 20].map((v) =>
    `<text x="${sx(v)}" y="${PH - 10}" class="cs-plot__tick" text-anchor="middle">${v}</text>`).join("");
  svg.innerHTML = `${ticksY}${ticksX}
    <text x="${PW - R}" y="${PH - 22}" class="cs-plot__tick" text-anchor="end">dB</text>
    <line x1="${L}" x2="${PW - R}" y1="${sy(AMC_BENCH.chance)}" y2="${sy(AMC_BENCH.chance)}" class="cs-plot__chance"/>
    <path d="${path(AMC_BENCH.gbm)}" class="cs-plot__g"/>
    <path d="${path(AMC_BENCH.centroid)}" class="cs-plot__c"/>
    <g class="cs-plot__mk"><line y1="${T}" y2="${PH - B}" x1="0" x2="0"/><circle r="3.5" class="cs-plot__dg"/><circle r="3.5" class="cs-plot__dc"/></g>`;
  const mk = svg.querySelector(".cs-plot__mk");
  const place = (snr) => {
    const i = AMC_BENCH.snr.indexOf(snr);
    if (i < 0) return;
    mk.setAttribute("transform", `translate(${sx(snr).toFixed(1)} 0)`);
    mk.querySelector(".cs-plot__dg").setAttribute("cy", sy(AMC_BENCH.gbm[i]).toFixed(1));
    mk.querySelector(".cs-plot__dc").setAttribute("cy", sy(AMC_BENCH.centroid[i]).toFixed(1));
    at.textContent = fmt(t("bm.at"), { snr, g: AMC_BENCH.gbm[i].toFixed(3), c: AMC_BENCH.centroid[i].toFixed(3) });
  };
  place(10);
  document.addEventListener("cs:snr", (e) => place(Number(e.detail)));
}
