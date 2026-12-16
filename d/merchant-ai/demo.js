/* Merchant AI — "front desk" playable demo (illustrative).
   A fictional store per industry. Every answer is picked from the visible store fact card, the
   facts it used light up, and anything not on the card is handed to staff instead of guessed.
   Orders move through a fixed state machine; a copilot suggestion only runs after approval.
   Nothing here calls a model or a real POS. */

const FACTS = {
  ko: {
    bakery: {
      name: "동네 빵집 (가상 매장)",
      facts: { hours: "07:30 – 21:00", closed: "월요일 휴무", seats: "12석", pay: "카드 · 현금 · 계좌이체 · 제로페이", menu: "소금빵 3,200원" },
      orderLabel: "소금빵 4개 포장 주문",
      ticket: "소금빵 ×4 · 포장",
      seatOk: "{seats}이라 6명도 앉으실 수 있어요. 자리는 직원이 확인해 드려요.",
      seatNo: "{seats}이라 6명이 함께 앉기는 어려울 수 있어요. 직원에게 확인해 드릴게요."
    },
    cafe: {
      name: "골목 카페 (가상 매장)",
      facts: { hours: "08:00 – 22:00", closed: "연중무휴", seats: "24석", pay: "카드 · 현금", menu: "아메리카노 4,500원" },
      orderLabel: "아메리카노 2잔 주문",
      ticket: "아메리카노 ×2 · 매장",
      seatOk: "{seats}이라 6명도 함께 앉으실 수 있어요. 자리 붙이기는 직원이 확인해 드려요.",
      seatNo: "{seats}이라 6명이 함께 앉기는 어려울 수 있어요. 직원에게 확인해 드릴게요."
    },
    dental: {
      name: "치과 의원 (가상)",
      facts: { hours: "09:30 – 18:30 (점심 13:00 – 14:00)", closed: "일요일 · 공휴일 휴진", seats: "대기석 8석", pay: "카드 · 현금", parking: "건물 지하 1시간 무료" },
      orderLabel: "상담 요청 남기기",
      ticket: "상담 요청 · 회신 대기",
      seatOk: "{seats}이 있어 여섯 분이 함께 기다리실 수 있어요. 진료 순서는 접수 직원이 안내해 드려요.",
      seatNo: "{seats}이라 여섯 분이 함께 기다리기는 어려울 수 있어요. 접수 직원에게 확인해 드릴게요."
    },
    restaurant: {
      name: "한식 식당 (가상 매장)",
      facts: { hours: "11:00 – 22:00 (브레이크 15:00 – 17:00)", closed: "화요일 휴무", seats: "32석", pay: "카드 · 현금 · 제로페이", menu: "김치찌개 9,000원" },
      orderLabel: "김치찌개 2인분 포장",
      ticket: "김치찌개 ×2 · 포장",
      seatOk: "{seats}이라 6명도 앉으실 수 있어요. 테이블 배정은 직원이 확정해 드려요.",
      seatNo: "{seats}이라 6명이 함께 앉기는 어려울 수 있어요. 직원에게 확인해 드릴게요."
    },
    tax: {
      name: "세무 사무소 (가상)",
      facts: { hours: "09:00 – 18:00", closed: "주말 휴무", seats: "상담실 2곳", pay: "계좌이체 · 카드" },
      orderLabel: "상담 요청 남기기",
      ticket: "기장 상담 요청 · 회신 대기",
      seatOk: "{seats}이 있어 6명도 함께 상담받으실 수 있어요. 일정은 직원이 확인해 드려요.",
      seatNo: "{seats}이라 6명이 한 번에 상담받기는 어려울 수 있어요. 일정은 직원에게 확인해 드릴게요."
    }
  },
  en: {
    bakery: {
      name: "Neighborhood bakery (fictional)",
      facts: { hours: "07:30 – 21:00", closed: "Closed Mondays", seats: "12 seats", pay: "Card · cash · bank transfer · ZeroPay", menu: "Salt bread ₩3,200" },
      orderLabel: "Order 4 salt breads to go",
      ticket: "Salt bread ×4 · to go",
      seatOk: "With {seats}, six of you will fit. A staff member will check the seats for you.",
      seatNo: "There are {seats}, so six at once may not fit. I'll check with staff."
    },
    cafe: {
      name: "Corner cafe (fictional)",
      facts: { hours: "08:00 – 22:00", closed: "Open every day", seats: "24 seats", pay: "Card · cash", menu: "Americano ₩4,500" },
      orderLabel: "Order 2 americanos",
      ticket: "Americano ×2 · for here",
      seatOk: "With {seats}, six of you can sit together. A staff member will check about joining tables.",
      seatNo: "There are {seats}, so six at once may not fit. I'll check with staff."
    },
    dental: {
      name: "Dental clinic (fictional)",
      facts: { hours: "09:30 – 18:30 (lunch 13:00 – 14:00)", closed: "Closed Sundays and holidays", seats: "8 waiting seats", pay: "Card · cash", parking: "1 hour free, basement" },
      orderLabel: "Leave a consultation request",
      ticket: "Consultation request · awaiting callback",
      seatOk: "There are {seats}, so six of you can wait together. The front desk will tell you the order of appointments.",
      seatNo: "There are {seats}, so six may not be able to wait together. I'll check with the front desk."
    },
    restaurant: {
      name: "Korean restaurant (fictional)",
      facts: { hours: "11:00 – 22:00 (break 15:00 – 17:00)", closed: "Closed Tuesdays", seats: "32 seats", pay: "Card · cash · ZeroPay", menu: "Kimchi stew ₩9,000" },
      orderLabel: "Order kimchi stew for 2, to go",
      ticket: "Kimchi stew ×2 · to go",
      seatOk: "With {seats}, six of you will fit. A staff member confirms the table.",
      seatNo: "There are {seats}, so six at once may not fit. I'll check with staff."
    },
    tax: {
      name: "Tax office (fictional)",
      facts: { hours: "09:00 – 18:00", closed: "Closed weekends", seats: "2 meeting rooms", pay: "Bank transfer · card" },
      orderLabel: "Leave a consultation request",
      ticket: "Bookkeeping consultation · awaiting callback",
      seatOk: "There are {seats}, so six of you can meet together. A staff member will confirm the time.",
      seatNo: "There are only {seats}, so meeting with six at once may not work. I'll check the schedule with staff."
    }
  }
};

const FACT_LABEL = {
  ko: { hours: "영업시간", closed: "휴무", seats: "좌석", pay: "결제수단", menu: "대표 메뉴", parking: "주차" },
  en: { hours: "Hours", closed: "Closed", seats: "Seating", pay: "Payment", menu: "Signature item", parking: "Parking" }
};

/* Questions are the same everywhere; answers are chosen from the card. */
const Q = {
  ko: { hours: "오늘 몇 시까지 해요?", party: "6명이 같이 가도 돼요?", pay: "제로페이 돼요?", parking: "주차 돼요?" },
  en: { hours: "How late are you open today?", party: "Can 6 of us come together?", pay: "Do you take ZeroPay?", parking: "Is there parking?" }
};

function answer(lang, key, store) {
  const f = store.facts;
  const ko = lang !== "en";
  if (key === "hours") {
    return { text: ko ? `${f.hours} 영업해요. ${f.closed}예요.` : `We are open ${f.hours}. ${f.closed}.`, used: ["hours", "closed"] };
  }
  if (key === "party") {
    const n = parseInt(f.seats.replace(/[^0-9]/g, ""), 10);
    const ok = n >= 6;
    const line = (ok ? store.seatOk : store.seatNo).replace("{seats}", f.seats);
    return ok ? { text: line, used: ["seats"] } : { text: line, used: ["seats"], handoff: true };
  }
  if (key === "pay") {
    const yes = /제로페이|ZeroPay/.test(f.pay);
    return { text: yes ? (ko ? "네, 제로페이 돼요." : "Yes, we take ZeroPay.") : (ko ? `제로페이는 안 돼요. ${f.pay} 가능해요.` : `No ZeroPay, sorry. We take ${f.pay.toLowerCase()}.`), used: ["pay"] };
  }
  // parking: only answered when the card has it
  if (f.parking) return { text: ko ? `네, ${f.parking}이에요.` : `Yes, ${f.parking}.`, used: ["parking"] };
  return { text: ko ? "가게 정보에 없는 내용이라 직원에게 확인해 드릴게요." : "That isn't on the store card, so I'll check with staff.", used: [], handoff: true };
}

const FLOW = {
  shop: ["received", "accepted", "preparing", "ready"],
  service: ["received", "handoff"]
};

/* The 3D shop (experience.js) listens for these; the demo never depends on it. */
const emit = (detail) => document.dispatchEvent(new CustomEvent("ma:demo", { detail }));

export function createDemo(root, { t, lang, onIndustry, reducedMotion }) {
  if (!root) return null;
  const L = lang === "en" ? "en" : "ko";
  const els = {
    switcher: root.querySelector(".ma-switch"),
    store: root.querySelector("[data-ma='store']"),
    facts: root.querySelector(".ma-facts"),
    log: root.querySelector(".ma-log"),
    chips: root.querySelector(".ma-chips"),
    track: root.querySelector(".ma-track"),
    ticket: root.querySelector("[data-ma='ticket']"),
    copilot: root.querySelector(".ma-copilot"),
    copMsg: root.querySelector("[data-ma='cop-msg']"),
    copOut: root.querySelector("[data-ma='cop-out']"),
    approve: root.querySelector("[data-ma='approve']"),
    hold: root.querySelector("[data-ma='hold']")
  };
  let industry = "bakery";
  let timers = [];
  let busy = false; // one question at a time: chips wait until the pending answer is on screen
  const setBusy = (on) => {
    busy = on;
    els.chips.setAttribute("aria-busy", String(on));
    els.chips.querySelectorAll("button").forEach((b) => { b.disabled = on; });
  };
  const clear = () => { timers.forEach(clearTimeout); timers = []; setBusy(false); };
  const later = (fn, ms) => { if (reducedMotion) fn(); else timers.push(setTimeout(fn, ms)); };

  const store = () => FACTS[L][industry];
  const isService = () => industry === "dental" || industry === "tax";

  function renderFacts(used = []) {
    const s = store();
    els.store.textContent = s.name;
    els.facts.innerHTML = "";
    Object.entries(s.facts).forEach(([k, v]) => {
      const row = document.createElement("div");
      row.className = "ma-fact";
      row.dataset.fact = k;
      if (used.includes(k)) row.classList.add("is-used");
      const dt = document.createElement("dt");
      dt.textContent = FACT_LABEL[L][k];
      const dd = document.createElement("dd");
      dd.textContent = v;
      row.append(dt, dd);
      els.facts.append(row);
    });
  }

  function say(who, text, tag) {
    const li = document.createElement("li");
    li.className = `ma-msg ma-msg--${who}`;
    const p = document.createElement("p");
    p.textContent = text;
    li.append(p);
    if (tag) {
      const b = document.createElement("span");
      b.className = "ma-msg__tag";
      b.dataset.tag = tag;
      b.textContent = t(`demo.tag.${tag}`);
      li.append(b);
    }
    els.log.append(li);
    while (els.log.children.length > 6) els.log.firstElementChild.remove();
    els.log.scrollTop = els.log.scrollHeight;
  }

  function renderChips() {
    els.chips.innerHTML = "";
    const mk = (label, fn, cls = "") => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `ma-chip ${cls}`.trim();
      b.textContent = label;
      b.addEventListener("click", fn);
      els.chips.append(b);
    };
    Object.keys(Q[L]).forEach((k) => mk(Q[L][k], () => ask(k)));
    mk(store().orderLabel, placeOrder, "ma-chip--order");
  }

  function ask(key) {
    if (busy) return;
    setBusy(true);
    say("guest", Q[L][key]);
    emit({ type: "ask" });
    const a = answer(L, key, store());
    later(() => {
      say("desk", a.text, a.handoff ? "handoff" : "grounded");
      renderFacts(a.used);
      emit({ type: "answer", kind: a.handoff ? "handoff" : "answer" });
      setBusy(false);
    }, 450);
  }

  function renderTrack(states, at) {
    els.track.innerHTML = "";
    states.forEach((s, i) => {
      const li = document.createElement("li");
      li.className = "ma-track__s";
      if (i < at) li.dataset.state = "done";
      if (i === at) { li.dataset.state = "now"; li.setAttribute("aria-current", "step"); }
      li.textContent = t(`demo.st.${s}`);
      els.track.append(li);
    });
  }

  function placeOrder() {
    if (busy) return;
    clear();
    setBusy(true);
    const s = store();
    say("guest", s.orderLabel);
    emit({ type: "order" });
    els.ticket.textContent = s.ticket;
    const states = isService() ? FLOW.service : FLOW.shop;
    renderTrack(states, 0);
    states.forEach((_, i) => { if (i > 0) later(() => renderTrack(states, i), 900 * i); });
    later(() => {
      say("desk", t(isService() ? "demo.ackService" : "demo.ackOrder"), isService() ? "handoff" : "grounded");
      setBusy(false);
    }, 450);
  }

  function renderCopilot() {
    els.copMsg.textContent = t(`demo.cop.${isService() ? "send" : "price"}`).replace("{item}", (store().facts.menu || "").split(/ ₩| [0-9]/)[0]);
    els.copOut.textContent = t("demo.cop.waiting");
    els.copOut.dataset.state = "waiting";
    els.approve.disabled = false;
    els.hold.disabled = false;
  }
  els.approve?.addEventListener("click", () => {
    els.copOut.textContent = t("demo.cop.approved");
    els.copOut.dataset.state = "approved";
    els.approve.disabled = true;
    els.hold.disabled = true;
  });
  els.hold?.addEventListener("click", () => {
    els.copOut.textContent = t("demo.cop.held");
    els.copOut.dataset.state = "held";
    els.approve.disabled = true;
    els.hold.disabled = true;
  });

  function setIndustry(key) {
    industry = key;
    clear();
    els.switcher.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.industry === key)));
    renderFacts();
    renderChips();
    els.log.innerHTML = "";
    say("desk", t("demo.hello").replace("{store}", store().name), "grounded");
    els.ticket.textContent = t("demo.noTicket");
    renderTrack(isService() ? FLOW.service : FLOW.shop, -1);
    renderCopilot();
    onIndustry?.(key);
    emit({ type: "industry", key });
  }

  els.switcher.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-industry]");
    if (b) setIndustry(b.dataset.industry);
  });

  setIndustry("bakery");
  return { get industry() { return industry; } };
}
