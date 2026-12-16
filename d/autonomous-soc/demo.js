/* 조사 벤치 — 예시 시뮬레이션. 실제 콘솔 엔진을 돌리지 않는다.
   보여주는 불변식 세 가지: 근거 0건 권고 보류 · 자기 승인 403 · 해시 체인 원장 변조 감지.
   데이터는 전부 합성이다. */

const ALERTS = [
  { id: "A-101", sev: "high", src: "syslog", rule: "auth.bruteforce", ent: "u-1042", inc: "INC-0007" },
  { id: "A-102", sev: "med", src: "CEF", rule: "auth.impossible_travel", ent: "u-1042", inc: "INC-0007" },
  { id: "A-103", sev: "high", src: "webhook", rule: "iam.new_admin_grant", ent: "u-1042", inc: "INC-0007" },
  { id: "A-104", sev: "low", src: "JSONL", rule: "dns.rare_domain", ent: "ws-17", inc: "INC-0008" },
  { id: "A-105", sev: "low", src: "syslog", rule: "av.update_failed", ent: "ws-22", inc: null },
  { id: "A-106", sev: "med", src: "CEF", rule: "proc.encoded_shell", ent: "ws-17", inc: "INC-0008" }
];
const PRIMARY = ALERTS.filter((a) => a.inc === "INC-0007").map((a) => a.id);

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* SHA-256 (보안 컨텍스트) · 아니면 FNV-1a 로 대체 — 데모 표시용 */
async function digest(text) {
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch (_) {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, "0").repeat(8);
  }
}
const GENESIS = "0".repeat(64);

/* 원장 줄은 언어와 무관한 로그 형식으로 적는다 (실제 원장처럼). */
const LOG = {
  correlate: "correlate → INC-0007, INC-0008",
  recommend: (n) => `recommend INC-0007 (evidence=${n})`,
  withhold: "withhold INC-0007 (evidence=0)",
  denied: "approve by A → 403 self_approval",
  approve: "approve by B",
  execute: "execute (simulated) session.revoke u-1042",
  edited: " · edited"
};

/* 버튼이 비활성화되면 가장 가까운 활성 컨트롤(또는 같은 칸의 결과 줄)로 포커스를 옮긴다. */
const FOCUS_FALLBACK = {
  corr: ["reset"],
  appA: ["appB", "msg-inc"],
  appB: ["exec", "msg-inc"],
  exec: ["msg-inc"]
};

export function mountDemo(root, t) {
  if (!root) return;
  const fill = (key, vars = {}) => Object.entries(vars).reduce((s, [k, v]) => s.replace(`{${k}}`, v), t(key));

  const fresh = () => ({
    correlated: false,
    evidence: Object.fromEntries(PRIMARY.map((id) => [id, true])),
    approved: false,
    executed: false,
    ledger: [],
    tampered: -1,
    status: "",
    tone: "",
    where: ""
  });
  let s = fresh();
  let busy = Promise.resolve();

  const evCount = () => PRIMARY.filter((id) => s.evidence[id]).length;

  const append = (event) => {
    busy = busy.then(async () => {
      const prev = s.ledger.length ? s.ledger[s.ledger.length - 1].hash : GENESIS;
      const hash = await digest(prev + "|" + event);
      s.ledger = [...s.ledger, { event, prev, hash }];
      render();
    });
    return busy;
  };
  const say = (msg, tone = "", where = "inc") => { s.status = msg; s.tone = tone; s.where = where; };

  const actions = {
    correlate() {
      if (s.correlated) return;
      s.correlated = true;
      say(t("demo.correlated"), "", "queue");
      append(LOG.correlate);
      const n = evCount();
      append(n ? LOG.recommend(n) : LOG.withhold);
    },
    toggle(id) {
      if (!s.correlated || s.executed) return;
      const before = evCount();
      s.evidence = { ...s.evidence, [id]: !s.evidence[id] };
      const after = evCount();
      s.approved = false; // 근거가 바뀌면 승인은 무효
      if (after === 0 && before > 0) { say(t("demo.withheld"), "bad"); append(LOG.withhold); }
      else if (before === 0 && after > 0) { say(fill("demo.ready", { n: after })); append(LOG.recommend(after)); }
      else say(fill("demo.ready", { n: after }));
    },
    approveA() {
      if (!evCount() || s.approved) return;
      say(t("demo.selfDenied"), "bad");
      append(LOG.denied);
    },
    approveB() {
      if (!evCount() || s.approved) return;
      s.approved = true;
      say(t("demo.approved"), "ok");
      append(LOG.approve);
    },
    execute() {
      if (!s.approved || s.executed) return;
      s.executed = true;
      say(t("demo.executed"), "ok");
      append(LOG.execute);
    },
    async verify() {
      await busy;
      if (!s.ledger.length) { say(t("demo.verifyEmpty"), "", "ledger"); render(); return; }
      let prev = GENESIS;
      for (let i = 0; i < s.ledger.length; i++) {
        const e = s.ledger[i];
        const h = await digest(prev + "|" + e.event);
        if (e.prev !== prev || h !== e.hash) { say(fill("demo.verifyBad", { i: i + 1 }), "bad", "ledger"); render(); return; }
        prev = e.hash;
      }
      say(fill("demo.verifyOk", { n: s.ledger.length }), "ok", "ledger");
      render();
    },
    async tamper() {
      await busy;
      if (s.ledger.length < 2) { say(t("demo.tamperNeed"), "", "ledger"); render(); return; }
      if (s.tampered === 1) return;
      s.ledger = s.ledger.map((e, i) => (i === 1 ? { ...e, event: e.event + LOG.edited } : e));
      s.tampered = 1;
      say(t("demo.tampered"), "bad", "ledger");
      render();
    },
    reset() { s = fresh(); render(); }
  };

  /* 결과는 그 행동을 일으킨 칸 안에 보여준다. 화면 아래 상태 줄은 스크린리더용 미러다. */
  const msg = (where) => s.where === where && s.status
    ? `<p class="soc-msg" data-k="msg-${where}" tabindex="-1" data-tone="${s.tone}">${esc(s.status)}</p>`
    : "";

  const alertRow = (a) => {
    const tag = !s.correlated ? "" : a.inc ? `→ ${a.inc}` : t("demo.noise");
    return `<li class="soc-alert" data-sev="${a.sev}" data-state="${!s.correlated ? "raw" : a.inc === "INC-0007" ? "primary" : a.inc ? "secondary" : "noise"}">
      <span class="soc-alert__sev">${esc(t(`demo.sev.${a.sev}`))}</span>
      <span class="soc-alert__id">${a.id}</span>
      <span class="soc-alert__rule">${esc(a.rule)}</span>
      <span class="soc-alert__meta">${esc(a.src)} · ${esc(a.ent)}</span>
      ${tag ? `<span class="soc-alert__tag">${esc(tag)}</span>` : ""}
    </li>`;
  };

  const incidentPane = () => {
    if (!s.correlated) return `<p class="soc-empty">${esc(t("demo.incidentEmpty"))}</p>`;
    const n = evCount();
    const ev = PRIMARY.map((id) => {
      const a = ALERTS.find((x) => x.id === id);
      const on = !!s.evidence[id];
      return `<li><button type="button" class="soc-ev" data-k="ev-${id}" data-act="toggle" data-id="${id}" aria-pressed="${on}" ${s.executed ? "disabled" : ""}>
        <span class="soc-ev__id">${id}</span><span class="soc-ev__rule">${esc(a.rule)}</span><span class="soc-ev__st">${esc(t(on ? "demo.in" : "demo.out"))}</span></button></li>`;
    }).join("");
    const gate = n
      ? `<p class="soc-rec__state">${esc(fill("demo.ready", { n }))}</p>`
      : `<p class="soc-rec__state soc-rec__state--bad">${esc(t("demo.withheld"))}</p>`;
    const can = n > 0 && !s.approved;
    return `
      <article class="soc-inc soc-inc--primary">
        <p class="soc-inc__id">INC-0007 · u-1042</p>
        <h4 class="soc-inc__t">${esc(t("demo.inc1"))}</h4>
        <p class="soc-inc__label">${esc(t("demo.evidence"))}</p>
        <ul class="soc-ev__list">${ev}</ul>
        <div class="soc-rec" data-gate="${n ? "open" : "withheld"}">
          <p class="soc-inc__label">${esc(t("demo.rec"))}</p>
          <p class="soc-rec__action">${esc(t("demo.recAction"))}</p>
          <p class="soc-rec__pb">${esc(t("demo.recPlaybook"))}</p>
          ${gate}
          <div class="soc-btns">
            <button type="button" class="soc-b" data-k="appA" data-act="approveA" ${can ? "" : "disabled"}>${esc(t("demo.approveA"))}</button>
            <button type="button" class="soc-b" data-k="appB" data-act="approveB" ${can ? "" : "disabled"}>${esc(t("demo.approveB"))}</button>
            <button type="button" class="soc-b soc-b--go" data-k="exec" data-act="execute" ${s.approved && !s.executed ? "" : "disabled"}>${esc(t("demo.execute"))}</button>
          </div>
          ${msg("inc")}
        </div>
      </article>
      <article class="soc-inc">
        <p class="soc-inc__id">INC-0008 · ws-17</p>
        <h4 class="soc-inc__t">${esc(t("demo.inc2"))}</h4>
        <p class="soc-inc__meta">A-104 · A-106</p>
      </article>`;
  };

  const ledgerPane = () => {
    if (!s.ledger.length) return `<p class="soc-empty">${esc(t("demo.verifyEmpty"))}</p>`;
    return `<ol class="soc-ledger">${s.ledger.map((e, i) => `
      <li class="soc-ledger__row${i === s.tampered ? " is-tampered" : ""}">
        <span class="soc-ledger__no">#${i + 1}</span>
        <span class="soc-ledger__ev">${esc(e.event)}</span>
        <span class="soc-ledger__h">${e.prev.slice(0, 8)} → ${e.hash.slice(0, 8)}</span>
      </li>`).join("")}</ol>`;
  };

  /* 상태 줄(aria-live)은 한 번만 만들고 글자만 바꾼다. 보드만 다시 그린다. */
  root.innerHTML = `<div class="soc-bench__board"></div>
    <p class="soc-bench__status soc-sr" role="status" aria-live="polite"></p>`;
  const board = root.querySelector(".soc-bench__board");
  const live = root.querySelector(".soc-bench__status");

  const restoreFocus = (key) => {
    const pick = (k) => {
      const el = board.querySelector(`[data-k="${k}"]`);
      return el && !el.disabled ? el : null;
    };
    const el = pick(key) || (FOCUS_FALLBACK[key] || []).map(pick).find(Boolean);
    el?.focus({ preventScroll: true });
  };

  function render() {
    const active = document.activeElement;
    const focusKey = active && board.contains(active) ? active.dataset.k : null;
    board.innerHTML = `
      <div class="soc-bench__grid">
        <section class="soc-pane soc-pane--queue" aria-labelledby="soc-q-h">
          <h3 class="soc-pane__h" id="soc-q-h">${esc(t("demo.queue"))}</h3>
          <p class="soc-pane__hint">${esc(t("demo.queueHint"))}</p>
          <ul class="soc-alerts">${ALERTS.map(alertRow).join("")}</ul>
          <div class="soc-btns">
            <button type="button" class="soc-b soc-b--go" data-k="corr" data-act="correlate" ${s.correlated ? "disabled" : ""}>${esc(t("demo.correlate"))}</button>
            <button type="button" class="soc-b" data-k="reset" data-act="reset">${esc(t("demo.reset"))}</button>
          </div>
          ${msg("queue")}
        </section>
        <section class="soc-pane soc-pane--inc" aria-labelledby="soc-i-h">
          <h3 class="soc-pane__h" id="soc-i-h">${esc(t("demo.incident"))}</h3>
          ${incidentPane()}
        </section>
        <section class="soc-pane soc-pane--ledger" aria-labelledby="soc-l-h">
          <h3 class="soc-pane__h" id="soc-l-h">${esc(t("demo.ledger"))}</h3>
          <p class="soc-pane__hint">${esc(t("demo.ledgerHint"))}</p>
          ${ledgerPane()}
          <div class="soc-btns">
            <button type="button" class="soc-b" data-k="verify" data-act="verify">${esc(t("demo.verify"))}</button>
            <button type="button" class="soc-b" data-k="tamper" data-act="tamper">${esc(t("demo.tamper"))}</button>
          </div>
          ${msg("ledger")}
        </section>
      </div>`;
    if (live.textContent !== s.status) live.textContent = s.status;
    if (focusKey) restoreFocus(focusKey);
  }

  board.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]");
    if (!b || b.disabled) return;
    const fn = actions[b.dataset.act];
    if (!fn) return;
    s.where = ""; // 이전 결과 줄은 지운다 (다른 칸으로 끌려가지 않게)
    const r = fn(b.dataset.id);
    // 결과 줄이 화면 밖이면 그만큼만 끌어온다 (포커스는 옮기지 않는다)
    const reveal = () => board.querySelector(".soc-msg")?.scrollIntoView({ block: "nearest" });
    render();
    reveal();
    if (r?.then) r.then(() => { render(); reveal(); });
  });

  render();
}
