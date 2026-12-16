/* 작업 데스크 데모 (브라우저 안에서만 돈다).
   진짜인 것: 증거 원장의 SHA-256 해시 체인과 검증, 승인 토큰 검사(작업 결속·일회성·만료).
     발급된 토큰은 지갑(wallet)에 모두 남고, 게이트는 사용자가 고른 토큰을 실제 조건으로 판정한다.
   예시인 것: 요청 → 작업 매칭(키워드), 작업별 단계 목록. 실제 엔진·실제 금액은 쓰지 않는다. */

const OPS = [
  {
    id: "payroll.run",
    kw: ["급여", "월급", "payroll", "salary", "pay "],
    steps: [["calc", "payroll.gross"], ["calc", "insurance.withhold"], ["calc", "tax.withhold"], ["approve", "payroll.transfer"]]
  },
  {
    id: "employee.hire",
    kw: ["채용", "입사", "신규", "hire", "onboard", "new employee"],
    steps: [["check", "bizreg.status"], ["calc", "insurance.enroll"], ["calc", "leave.accrual"], ["approve", "contract.issue"]]
  },
  {
    id: "severance.settle",
    kw: ["퇴직", "퇴사", "severance", "resign", "leav"],
    steps: [["calc", "severance.average_wage"], ["calc", "retirement.tax"], ["approve", "severance.pay"]]
  },
  {
    id: "vat.prepare",
    kw: ["부가세", "부가가치세", "vat", "신고", "filing"],
    steps: [["sample", "hometax.export"], ["calc", "vat.base"], ["expert", "filing.review"], ["dev", "filing.submit"]]
  }
];

const TOKEN_TTL = 45;
const STEP_MS = 520;

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

export function initDemo(root, t, { reducedMotion = false } = {}) {
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const form = $("#cos-form");
  const input = $("#cos-q");
  const opLine = $(".cos-plan__op");
  const stepsEl = $(".cos-plan__steps");
  const gateEl = $(".cos-gate");
  const gateTok = $(".cos-gate__tok");
  const gateMsg = $(".cos-gate__msg");
  const btnApprove = $("#cos-approve");
  const pick = $("#cos-tok");
  const btnRenew = $("#cos-renew");
  const chainEl = $(".cos-chain");
  const verifyEl = $(".cos-verify");
  const subtle = globalThis.crypto?.subtle;

  /* ---------------- 증거 원장: 진짜 SHA-256 체인 ---------------- */
  const entries = [];
  let queue = Promise.resolve();
  const sha = async (s) => hex(await subtle.digest("SHA-256", new TextEncoder().encode(s)));

  const renderChain = (broken = -1) => {
    chainEl.replaceChildren(
      ...entries.map((e, i) => {
        const li = el("li", "cos-chain__row");
        if (i === broken) li.dataset.broken = "1";
        if (e.tampered) li.dataset.tampered = "1";
        li.append(
          el("span", "cos-chain__seq", String(e.seq).padStart(3, "0")),
          el("span", "cos-chain__ev", e.event),
          el("span", "cos-chain__h", `${e.prev.slice(0, 6)} → ${e.hash.slice(0, 10)}`)
        );
        return li;
      })
    );
    chainEl.scrollTop = chainEl.scrollHeight;
  };

  const append = (event, data = {}) => {
    queue = queue.then(async () => {
      const prev = entries.length ? entries[entries.length - 1].hash : "0".repeat(64);
      const seq = entries.length;
      const payload = JSON.stringify({ seq, event, ...data });
      const hash = subtle ? await sha(prev + payload) : "—".repeat(10);
      entries.push({ seq, event, payload, prev, hash });
      renderChain();
    });
    return queue;
  };

  const verify = async () => {
    await queue;
    if (!subtle) return (verifyEl.textContent = t("demo.noCrypto"));
    let prev = "0".repeat(64);
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const h = await sha(prev + e.payload);
      if (e.prev !== prev || h !== e.hash) {
        renderChain(i);
        verifyEl.dataset.state = "bad";
        verifyEl.textContent = t("demo.verifyBad").replace("{n}", String(e.seq).padStart(3, "0"));
        return;
      }
      prev = e.hash;
    }
    renderChain();
    verifyEl.dataset.state = "ok";
    verifyEl.textContent = t("demo.verifyOk").replace("{n}", String(entries.length));
  };

  $("#cos-verify").addEventListener("click", verify);
  $("#cos-tamper").addEventListener("click", async () => {
    await queue;
    if (entries.length < 2) return;
    const i = 1 + Math.floor(Math.random() * (entries.length - 1));
    const e = entries[i];
    e.payload = e.payload.replace(/"event":"/, '"event":"edited:');
    e.event = `${e.event} *`;
    e.tampered = true;
    renderChain();
    verifyEl.dataset.state = "";
    verifyEl.textContent = t("demo.tampered").replace("{n}", String(e.seq).padStart(3, "0"));
  });

  /* ---------------- 작업 실행 ---------------- */
  let opSeq = 0;
  let run = null; // { op, n, idx, token }
  let tokenTimer = 0;
  const wallet = new Map(); // id → { id, op, left, spent }

  const tokState = (k) => (k.spent ? "spent" : k.left <= 0 ? "expired" : "live");
  const renderWallet = (selectId) => {
    const keep = selectId || pick.value;
    pick.replaceChildren(
      ...[...wallet.values()].reverse().map((k) => {
        const o = el("option", null, `${k.id} · op #${k.op} · ${t(`demo.ts.${tokState(k)}`)}`);
        o.value = k.id;
        return o;
      })
    );
    if (keep && wallet.has(keep)) pick.value = keep;
  };
  /* 게이트 판정: 실패한 첫 조건이 거부 사유가 된다 */
  const check = (k) => {
    if (k.spent) return "already_spent";
    if (!run || k.op !== run.n) return "other_operation";
    if (k.left <= 0) return "expired";
    if (!run.gateOpen) return "no_open_gate";
    return null;
  };

  const kindLabel = (k) => t(`demo.k.${k}`);
  const renderSteps = (op, idx, state) => {
    stepsEl.replaceChildren(
      ...op.steps.map(([kind, name], i) => {
        const li = el("li", "cos-step");
        li.dataset.kind = kind;
        li.dataset.state = i < idx ? "done" : i === idx ? state : "todo";
        li.append(el("code", "cos-step__name", name), el("span", "cos-step__kind", kindLabel(kind)));
        return li;
      })
    );
  };

  const stopToken = () => {
    clearInterval(tokenTimer);
    tokenTimer = 0;
  };

  const showGate = (on) => {
    gateEl.hidden = !on;
  };

  const issueToken = () => {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    run.token = { id: `apv_${hex(bytes.buffer)}`, op: run.n, left: TOKEN_TTL, spent: false };
    run.gateOpen = true;
    wallet.set(run.token.id, run.token);
    renderWallet(run.token.id);
    btnRenew.hidden = true;
    gateMsg.dataset.state = "";
    gateMsg.textContent = t("demo.gateWait");
    const paint = () => {
      const k = run.token;
      gateTok.textContent = `${k.id} · op #${k.op} · ${t("demo.expires")} ${k.left}s`;
    };
    paint();
    append("approval.requested", { op: run.op.id, token: run.token.id });
    stopToken();
    tokenTimer = setInterval(() => {
      const k = run?.token;
      if (!k || k.spent) return stopToken();
      k.left -= 1;
      paint();
      if (k.left <= 0) {
        stopToken();
        renderWallet();
        btnRenew.hidden = false;
        gateMsg.dataset.state = "bad";
        gateMsg.textContent = t("demo.expired");
        append("approval.expired", { token: k.id });
      }
    }, 1000);
  };

  const wait = (ms) => new Promise((r) => setTimeout(r, reducedMotion ? 0 : ms));

  const advance = async () => {
    const r = run;
    while (r === run && r.idx < r.op.steps.length) {
      const [kind, name] = r.op.steps[r.idx];
      renderSteps(r.op, r.idx, "run");
      await wait(STEP_MS);
      if (r !== run) return;
      if (kind === "approve") {
        renderSteps(r.op, r.idx, "hold");
        showGate(true);
        issueToken();
        return; // 사람이 승인할 때까지 멈춘다 (사가 일시정지)
      }
      if (kind === "expert") {
        renderSteps(r.op, r.idx, "hold");
        opLine.textContent = `${r.op.id} · #${r.n} — ${t("demo.handedExpert")}`;
        append("handoff.licensed_professional", { op: r.op.id, step: name });
        return;
      }
      if (kind === "dev") {
        renderSteps(r.op, r.idx, "hold");
        append("step.not_automated", { op: r.op.id, step: name });
        return;
      }
      // 예시 자료 단계는 실제 커넥터가 아니므로 '수집 완료'가 아니라 예시 파일 사용으로 남긴다
      if (kind === "sample") append("collect.sample_file", { op: r.op.id, shape: name, live_connector: false });
      else append(`${kind}.${name}`, { op: r.op.id });
      r.idx++;
    }
    if (r === run) {
      renderSteps(r.op, r.idx, "done");
      opLine.textContent = `${r.op.id} · #${r.n} — ${t("demo.complete")}`;
      append("operation.completed", { op: r.op.id });
    }
  };

  btnApprove.addEventListener("click", () => {
    const k = wallet.get(pick.value);
    if (!k || !run) return;
    const reason = check(k);
    if (reason) {
      gateMsg.dataset.state = "bad";
      gateMsg.textContent = t(`demo.refused.${reason}`)
        .replace("{tok}", k.id)
        .replace("{n}", `#${k.op}`)
        .replace("{cur}", `#${run.n}`);
      append("approval.refused", { token: k.id, presented_for: run.n, reason });
      return;
    }
    k.spent = true;
    run.gateOpen = false;
    stopToken();
    renderWallet(k.id);
    gateMsg.dataset.state = "ok";
    gateMsg.textContent = t("demo.approved");
    append("approval.granted", { op: run.op.id, token: k.id });
    run.idx++;
    advance();
  });

  btnRenew.addEventListener("click", () => {
    if (run) issueToken();
  });

  const start = (q) => {
    const text = ` ${q.trim().toLowerCase()} `;
    if (!text.trim()) return;
    stopToken();
    showGate(false);
    const op = OPS.find((o) => o.kw.some((k) => text.includes(k)));
    opSeq++;
    append("intent.received", { text: q.trim().slice(0, 60) });
    if (!op) {
      run = null;
      stepsEl.replaceChildren();
      opLine.textContent = t("demo.unmatched");
      append("intent.unmatched", { routed_to: "human" });
      return;
    }
    run = { op, n: opSeq, idx: 0, token: null, gateOpen: false };
    opLine.textContent = `${op.id} · #${opSeq}`;
    advance();
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    start(input.value);
  });
  root.querySelectorAll("[data-q]").forEach((b) =>
    b.addEventListener("click", () => {
      input.value = t(b.dataset.q);
      start(input.value);
    })
  );
  $("#cos-reset").addEventListener("click", async () => {
    stopToken();
    run = null;
    await queue;
    entries.length = 0;
    wallet.clear();
    pick.replaceChildren();
    showGate(false);
    stepsEl.replaceChildren();
    opLine.textContent = t("demo.idle");
    verifyEl.textContent = "";
    verifyEl.dataset.state = "";
    append("ledger.genesis");
  });

  if (!subtle) verifyEl.textContent = t("demo.noCrypto");
  append("ledger.genesis");
}
