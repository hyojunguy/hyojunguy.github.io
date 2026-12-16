/* 경계 안 가리기 벤치 (예시 데모).
   - 가리기: 형식 규칙 + 체크섬(주민번호, Luhn)만 쓰는 축약판. 지금 이 브라우저에서 실제로 돈다.
   - 계기: fetch · XMLHttpRequest · sendBeacon 을 감싸 이 페이지에서 원래 출처 밖으로 나간 호출을 센다.
   - 사용자 글은 textContent 로만 그린다 (innerHTML 금지). */

const SAMPLES = {
  ko: [
    "인사 메모 (예시)\n담당: 인사팀\n연락처 010-0000-1234, hr.team@example.com\n주민등록번호 800101-1234567 은 입사 서류에서 옮겨 적은 값입니다.\n급여 계좌 확인은 다음 주에 합니다.",
    "결제 문의 (예시)\n고객 이메일 buyer.kim@example.com\n결제 카드 4111 1111 1111 1111 로 두 번 청구되었다고 합니다.\n주문번호 1234 5678 9012 3456 도 함께 보내 주셨습니다.\n회신 번호 010-0000-9876",
    "계약 발췌 (예시)\n제5조 (연락) 갑의 담당자 연락처는 02-0000-0000, legal@example.org 로 한다.\n을의 대표자 주민등록번호는 별첨으로 갈음한다.\n이 문서에는 실제 개인정보가 없습니다."
  ],
  en: [
    "HR memo (sample)\nOwner: People team\nPhone +1 555-0142, hr.team@example.com\nNational ID 800101-1234567 was copied from the onboarding form.\nPayroll account check is next week.",
    "Billing inquiry (sample)\nCustomer email buyer.kim@example.com\nSays card 4111 1111 1111 1111 was charged twice.\nAlso sent order number 1234 5678 9012 3456.\nCall back at +1 555-0199",
    "Contract excerpt (sample)\nArticle 5 (Notices) Party A's contact is +1 555-0100, legal@example.org.\nParty B's representative ID is provided as an annex.\nThis document contains no real personal data."
  ]
};

const UI = {
  ko: {
    email: "이메일", phone: "전화번호", rrn: "주민등록번호", card: "카드번호",
    rrnBad: "형식은 맞고 체크섬 불일치 · 오타일 수 있어 낮은 확신으로 가림",
    rrnOk: "체크섬 일치 · 가림",
    cardOk: "Luhn 체크섬 일치 · 가림",
    cardBad: "숫자 16자리지만 Luhn 불일치 · 카드가 아니라고 보고 남김",
    plain: "형식 일치 · 가림",
    none: "찾은 항목이 없습니다.",
    kept: "남김"
  },
  en: {
    email: "Email", phone: "Phone", rrn: "National ID", card: "Card number",
    rrnBad: "format matches, checksum fails · could be a typo, masked with low confidence",
    rrnOk: "checksum matches · masked",
    cardOk: "Luhn checksum matches · masked",
    cardBad: "16 digits but Luhn fails · treated as not a card, kept",
    plain: "format matches · masked",
    none: "Nothing found.",
    kept: "kept"
  }
};

/* ---------- 검증 ---------- */
const digits = (s) => s.replace(/\D/g, "");

export function luhnValid(s) {
  const d = digits(s);
  if (d.length < 13 || d.length > 19) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let v = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) { v *= 2; if (v > 9) v -= 9; }
    sum += v;
  }
  return sum % 10 === 0;
}

const RRN_WEIGHTS = [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5];
export function rrnValid(s) {
  const d = digits(s);
  if (d.length !== 13) return false;
  const sum = RRN_WEIGHTS.reduce((acc, w, i) => acc + w * Number(d[i]), 0);
  return (11 - (sum % 11)) % 10 === Number(d[12]);
}

/* ---------- 탐지 ---------- */
const RULES = [
  { kind: "email", re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g },
  { kind: "rrn", re: /\b\d{6}-[1-4]\d{6}\b/g },
  { kind: "card", re: /\b\d{4}[ -]\d{4}[ -]\d{4}[ -]\d{4}\b/g },
  { kind: "phone", re: /(?:\+\d{1,3}\s?)?\b(?:0\d{1,2}-\d{3,4}-\d{4}|\d{3}-\d{4})\b/g }
];

export function detect(text) {
  const hits = [];
  const taken = (a, b) => hits.some((h) => a < h.end && b > h.start);
  for (const { kind, re } of RULES) {
    re.lastIndex = 0;
    for (let m = re.exec(text); m; m = re.exec(text)) {
      const start = m.index, end = start + m[0].length;
      if (taken(start, end)) continue;
      let verdict = "plain", redact = true;
      if (kind === "rrn") verdict = rrnValid(m[0]) ? "rrnOk" : "rrnBad";
      if (kind === "card") { const ok = luhnValid(m[0]); verdict = ok ? "cardOk" : "cardBad"; redact = ok; }
      hits.push({ kind, start, end, value: m[0], verdict, redact });
    }
  }
  return hits.sort((a, b) => a.start - b.start);
}

/* ---------- 치환 ---------- */
const SYNTH = {
  email: (i) => `person${i + 1}@example.net`,
  phone: (i, v) => (v.startsWith("+") ? `+1 555-01${String(10 + i).slice(-2)}` : `010-0000-${String(1000 + i).slice(-4)}`),
  rrn: () => "000000-0000000",
  card: () => "4000 0000 0000 0002"
};

async function shortHash(v) {
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
    return [...new Uint8Array(buf)].slice(0, 5).map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch (_) {
    let h = 0x811c9dc5; // FNV-1a 폴백
    for (const c of v) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, "0");
  }
}

async function replacement(hit, mode, i) {
  if (mode === "synth") return SYNTH[hit.kind](i, hit.value);
  if (mode === "hash") return `#${await shortHash(hit.value)}`;
  return hit.value.replace(/[A-Za-z0-9가-힣]/g, "•");
}

/* ---------- 네트워크 계기 ---------- */
function installNetMeter(onChange) {
  let count = 0;
  const bump = (url) => {
    try {
      if (new URL(String(url), location.href).origin !== location.origin) { count++; onChange(count); }
    } catch (_) { /* 해석 못 하는 주소는 세지 않는다 */ }
  };
  const origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function (input, init) {
      bump(typeof input === "string" || input instanceof URL ? input : input?.url);
      return origFetch.call(this, input, init);
    };
  }
  const origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    bump(url);
    return origOpen.call(this, method, url, ...rest);
  };
  if (navigator.sendBeacon) {
    const origBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url, data) => { bump(url); return origBeacon(url, data); };
  }
  onChange(count);
}

/* ---------- 진입점 ---------- */
export function initBench(root, lang = "ko") {
  if (!root) return;
  const L = lang === "en" ? "en" : "ko";
  const ui = UI[L];
  const input = root.querySelector(".lfp-in");
  const out = root.querySelector(".lfp-out");
  const list = root.querySelector(".lfp-find");
  const net = root.querySelector("#lfp-net");
  let mode = "mask";
  let pending = 0;
  let seq = 0;

  const press = (attr, value) => {
    root.querySelectorAll(`[data-${attr}]`).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[attr] === value)));
  };

  const render = async () => {
    pending = 0;
    const my = ++seq;
    const text = input.value;
    const hits = detect(text);
    const reps = await Promise.all(hits.map((h, i) => (h.redact ? replacement(h, mode, i) : null)));
    if (my !== seq) return; // 더 새 입력이 왔다

    const frag = document.createDocumentFragment();
    let at = 0;
    hits.forEach((h, i) => {
      if (h.start > at) frag.append(text.slice(at, h.start));
      const m = document.createElement(h.redact ? "mark" : "span");
      m.className = h.redact ? `lfp-hit lfp-hit--${h.kind}` : "lfp-hit lfp-hit--kept";
      m.textContent = h.redact ? reps[i] : h.value;
      m.title = `${ui[h.kind]} · ${ui[h.verdict]}`;
      frag.append(m);
      at = h.end;
    });
    if (at < text.length) frag.append(text.slice(at));
    out.replaceChildren(frag);

    const items = hits.map((h) => {
      const li = document.createElement("li");
      li.className = `lfp-find__i${h.redact ? "" : " is-kept"}${h.verdict === "rrnBad" ? " is-low" : ""}`;
      const k = document.createElement("span");
      k.className = "lfp-find__k";
      k.textContent = ui[h.kind];
      const v = document.createElement("span");
      v.className = "lfp-find__v";
      v.textContent = ui[h.verdict];
      li.append(k, v);
      return li;
    });
    if (!items.length) {
      const li = document.createElement("li");
      li.className = "lfp-find__i is-kept";
      li.textContent = ui.none;
      items.push(li);
    }
    list.replaceChildren(...items);
  };
  const schedule = () => { if (!pending) pending = requestAnimationFrame(render); };

  const loadSample = (i) => {
    input.value = SAMPLES[L][i] ?? SAMPLES[L][0];
    press("sample", String(i));
    schedule();
  };

  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !root.contains(b)) return;
    if (b.dataset.sample != null) loadSample(Number(b.dataset.sample));
    if (b.dataset.mode) { mode = b.dataset.mode; press("mode", mode); schedule(); }
  });
  input.addEventListener("input", schedule);

  installNetMeter((n) => { net.value = String(n); net.textContent = String(n); root.dataset.net = n > 0 ? "leak" : "zero"; });
  loadSample(0);
}
