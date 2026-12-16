/* Experience Center orchestration (simulation). Runs in the DOM whether or not WebGL is available.
   It owns the text: request, agent progress, approval, result. The 3D scene (experience.js) only listens
   to "pa:event" on [data-co-xp] and draws the same steps. Everything here is sample data:
   nothing is booked, sent or paid, and no microphone is used. */

const AGENTS = ["research", "booking", "document", "finance"];

const UI = {
  ko: {
    name: { research: "리서치", booking: "예약 초안", document: "문서", finance: "가계 점검" },
    st: { spawn: "준비", work: "작업 중", wait: "승인 대기", done: "완료", held: "보류" },
    listening: "듣고 있어요… (시뮬레이션 · 마이크 꺼짐)",
    thinking: "알겠어요. 누구에게 맡길지 나눠 볼게요.",
    spawned: (n) => `에이전트 ${n}명을 불렀어요.`,
    approve: "승인 · 시뮬레이션",
    hold: "보류",
    approveAsk: "예약 초안은 승인해 주셔야 진행돼요.",
    approved: "승인했어요. 시뮬레이션이라 실제로 예약되지는 않았습니다.",
    held: "보류했어요. 초안만 남겨 둡니다.",
    empty: "부탁할 내용을 적거나 예시를 골라 주세요.",
    sample: "예시"
  },
  en: {
    name: { research: "Research", booking: "Booking draft", document: "Document", finance: "Finance check" },
    st: { spawn: "ready", work: "working", wait: "needs approval", done: "done", held: "on hold" },
    listening: "Listening… (simulated · microphone off)",
    thinking: "Got it. Let me split this up.",
    spawned: (n) => `I called ${n} agents.`,
    approve: "Approve · simulated",
    hold: "Hold",
    approveAsk: "The booking draft needs your approval to go ahead.",
    approved: "Approved. This is a simulation, so nothing was actually booked.",
    held: "On hold. Only the draft is kept.",
    empty: "Type a request or pick a sample.",
    sample: "sample"
  }
};

/* Scenarios: each agent has a work line and a result line. All values are illustrative. */
const SCENARIOS = {
  outing: {
    ask: { ko: "토요일에 가족이랑 갈 만한 곳 찾아서 예약까지 해 줘", en: "Find somewhere for the family on Saturday and book it" },
    agents: {
      research: { ko: ["아이와 갈 수 있는 근교 후보를 모아 거리와 후기로 3곳을 남겨요", "후보 3곳: 수목원, 과학관, 호숫가 공원"], en: ["Gathering kid-friendly spots nearby and keeping 3 by distance and reviews", "3 options: arboretum, science museum, lakeside park"] },
      booking: { ko: ["1순위 수목원 토요일 11시 4인 예약 초안을 만들어요", "수목원 토요일 11:00 · 4인 예약 초안"], en: ["Drafting a booking for 4 at the arboretum, Saturday 11:00", "Arboretum, Saturday 11:00, party of 4 · draft"] },
      finance: { ko: ["이번 달 여가 예산과 예상 비용을 맞춰 봐요", "예상 비용이 여가 예산 안에 들어와요"], en: ["Checking the expected cost against this month's leisure budget", "Expected cost fits within the leisure budget"] }
    },
    deliver: { ko: "세 곳을 골랐고 1순위 예약 초안까지 만들었어요. 예산 안이에요.", en: "I picked three places and drafted a booking for the first. It fits the budget." }
  },
  meeting: {
    ask: { ko: "월요일 회의 자료 준비해 줘", en: "Get the material ready for Monday's meeting" },
    agents: {
      research: { ko: ["지난 회의 메모와 관련 자료를 찾아 핵심 쟁점을 추려요", "쟁점 3개와 근거 자료 5건"], en: ["Finding last meeting's notes and related material, pulling out the key issues", "3 issues with 5 supporting sources"] },
      document: { ko: ["한 장짜리 브리핑과 질문 목록을 써요", "한 장 브리핑 · 질문 4개"], en: ["Writing a one-page brief and a list of questions", "One-page brief · 4 questions"] }
    },
    deliver: { ko: "한 장 브리핑과 물어볼 질문을 준비했어요. 출처도 붙였어요.", en: "Your one-page brief and questions are ready, with sources attached." }
  },
  money: {
    ask: { ko: "이번 달 지출 정리해 줘", en: "Sort out this month's spending" },
    agents: {
      finance: { ko: ["카드와 계좌 내역을 분류하고 지난달과 비교해요", "식비가 지난달보다 늘었고 구독 2건이 겹쳐요"], en: ["Categorizing card and account entries and comparing with last month", "Food is up on last month, and 2 subscriptions overlap"] },
      document: { ko: ["한눈에 보는 월간 정리 메모를 써요", "월간 정리 메모 · 해지 후보 2건"], en: ["Writing a monthly summary you can read at a glance", "Monthly summary · 2 cancellation candidates"] }
    },
    deliver: { ko: "지출을 정리했어요. 겹치는 구독 두 개는 해지 후보로만 표시했고, 해지는 하지 않았어요.", en: "Spending is sorted. I only flagged the two overlapping subscriptions; I did not cancel anything." }
  },
  trip: {
    ask: { ko: "3월에 제주 여행 계획 짜 줘", en: "Plan a trip to Jeju in March" },
    agents: {
      research: { ko: ["3월 제주 날씨와 동선을 보고 일정 후보를 만들어요", "2박 3일 동쪽 해안 중심 일정"], en: ["Looking at March weather and routes in Jeju to build itinerary options", "2 nights, 3 days around the east coast"] },
      booking: { ko: ["항공과 숙소 예약 초안을 만들어요", "항공 왕복 · 숙소 2박 예약 초안"], en: ["Drafting flight and stay bookings", "Round-trip flight · 2-night stay · draft"] },
      document: { ko: ["날짜별 일정표와 준비물 목록을 써요", "일정표 · 준비물 목록"], en: ["Writing a day-by-day plan and a packing list", "Day-by-day plan · packing list"] },
      finance: { ko: ["여행 예산과 예상 총액을 맞춰 봐요", "예상 총액이 여행 예산의 안쪽이에요"], en: ["Checking the expected total against the trip budget", "Expected total is inside the trip budget"] }
    },
    deliver: { ko: "제주 2박 3일 계획을 짰어요. 항공과 숙소는 초안이고, 예산 안이에요.", en: "Your 2-night Jeju plan is ready. Flights and stay are drafts, and it fits the budget." }
  },
  general: {
    ask: { ko: "", en: "" },
    agents: {
      research: { ko: ["부탁하신 내용과 관련된 자료를 찾아요", "관련 자료 요약 3건"], en: ["Looking for material related to your request", "3 summarized sources"] },
      document: { ko: ["찾은 내용을 짧은 메모로 정리해요", "한 장 메모"], en: ["Turning what was found into a short note", "One-page note"] }
    },
    deliver: { ko: "찾은 내용을 한 장으로 정리했어요. 실제로 할 일이 있으면 먼저 여쭤볼게요.", en: "I put what I found on one page. If anything needs doing, I'll ask you first." }
  }
};

const MATCH = [
  ["trip", /여행|제주|비행|숙소|trip|travel|jeju|flight|hotel/i],
  ["outing", /가족|나들이|주말|토요일|일요일|아이|family|outing|weekend|saturday|sunday|kid/i],
  ["money", /지출|돈|예산|가계|카드|구독|spend|money|budget|card|subscription|expense/i],
  ["meeting", /회의|자료|발표|보고|meeting|brief|slides|report|presentation/i]
];
export const pickScenario = (text) => (MATCH.find(([, re]) => re.test(text)) || ["general"])[0];

export function initFlow({ lang = "ko" } = {}) {
  const root = document.querySelector("[data-co-xp]");
  if (!root) return null;
  const L = UI[lang] || UI.ko;
  const q = (s) => root.querySelector(s);
  const bubble = q("[data-pa-bubble]");
  const input = q("[data-pa-input]");
  const run = q("[data-pa-run]");
  const list = q("[data-pa-list]");
  const result = q("[data-pa-result]");
  const rlist = q("[data-pa-rlist]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pace = reduced ? 0.12 : 1;
  let token = 0;

  const emit = (detail) => root.dispatchEvent(new CustomEvent("pa:event", { detail }));
  const say = (text) => { if (bubble) bubble.textContent = text; };
  const sleep = (ms, my) => new Promise((res) => setTimeout(() => res(my === token), ms * pace));
  const mark = (id, state) => {
    root.querySelectorAll(`svg [data-pa-agent="${id}"]`).forEach((g) => { g.dataset.state = state; });
    const li = list.querySelector(`[data-pa-agent="${id}"]`);
    if (li) { li.dataset.state = state; li.querySelector(".pa-run__st").textContent = L.st[state] || state; }
  };

  function reset(keepInput = false) {
    token++;
    emit({ type: "reset" });
    list.replaceChildren();
    rlist.replaceChildren();
    result.hidden = true;
    run.hidden = true;
    root.querySelectorAll("svg [data-pa-agent]").forEach((g) => { delete g.dataset.state; });
    if (!keepInput) input.value = "";
    say(lang === "en" ? "Hi, I'm mori. What can I do for you?" : "안녕하세요, 저는 mori 예요. 무엇을 도와드릴까요?");
  }

  function addLine(id, text) {
    const li = document.createElement("li");
    li.className = "pa-run__item";
    li.dataset.paAgent = id;
    li.dataset.state = "spawn";
    const head = document.createElement("p");
    head.className = "pa-run__head";
    const nm = document.createElement("span");
    nm.className = "pa-run__name";
    nm.textContent = L.name[id];
    const st = document.createElement("span");
    st.className = "pa-run__st";
    st.textContent = L.st.spawn;
    head.append(nm, st);
    const p = document.createElement("p");
    p.className = "pa-run__text";
    p.textContent = text;
    li.append(head, p);
    list.append(li);
    return li;
  }

  function askApproval(li, my) {
    return new Promise((resolve) => {
      const row = document.createElement("div");
      row.className = "pa-run__approve";
      const yes = document.createElement("button");
      yes.type = "button";
      yes.className = "dv-btn dv-btn--accent";
      yes.textContent = L.approve;
      const no = document.createElement("button");
      no.type = "button";
      no.className = "dv-btn";
      no.textContent = L.hold;
      row.append(yes, no);
      li.append(row);
      const finish = (ok) => {
        row.remove();
        const note = document.createElement("p");
        note.className = "pa-run__note";
        note.textContent = ok ? L.approved : L.held;
        li.append(note);
        resolve(my === token ? ok : null);
      };
      yes.addEventListener("click", () => finish(true), { once: true });
      no.addEventListener("click", () => finish(false), { once: true });
      yes.focus({ preventScroll: true });
    });
  }

  async function runAgent(id, lines, my) {
    const li = addLine(id, lines[0]);
    mark(id, "spawn");
    emit({ type: "spawn", id });
    if (!(await sleep(500, my))) return null;
    mark(id, "work");
    const dur = 1500 + AGENTS.indexOf(id) * 450;
    emit({ type: "work", id, dur: dur * pace });
    if (!(await sleep(dur, my))) return null;
    let held = false;
    if (id === "booking") {
      mark(id, "wait");
      emit({ type: "wait", id });
      say(L.approveAsk);
      const ok = await askApproval(li, my);
      if (ok === null) return null;
      held = !ok;
    }
    mark(id, held ? "held" : "done");
    emit({ type: "done", id, held });
    return { id, text: lines[1], held };
  }

  async function start(text, key) {
    const my = ++token;
    emit({ type: "reset" });
    list.replaceChildren();
    rlist.replaceChildren();
    result.hidden = true;
    root.querySelectorAll("svg [data-pa-agent]").forEach((g) => { delete g.dataset.state; });
    const scen = SCENARIOS[key] || SCENARIOS.general;
    run.hidden = false;
    say(L.thinking);
    emit({ type: "think" });
    if (!(await sleep(900, my))) return;
    const ids = AGENTS.filter((a) => scen.agents[a]);
    say(L.spawned(ids.length));
    const jobs = ids.map(async (id, i) => {
      if (!(await sleep(i * 350, my))) return null;
      return runAgent(id, scen.agents[id][lang] || scen.agents[id].ko, my);
    });
    const done = await Promise.all(jobs);
    if (my !== token || done.some((d) => d === null)) return;
    emit({ type: "deliver" });
    say(scen.deliver[lang] || scen.deliver.ko);
    done.forEach((d) => {
      const li = document.createElement("li");
      const k = document.createElement("span");
      k.className = "pa-result__k";
      k.textContent = `${L.name[d.id]}${d.held ? ` · ${L.st.held}` : ""}`;
      const v = document.createElement("span");
      v.textContent = d.text;
      const tag = document.createElement("span");
      tag.className = "pa-result__tag";
      tag.textContent = L.sample;
      li.append(k, v, tag);
      rlist.append(li);
    });
    result.hidden = false;
  }

  function submit(text) {
    const t = (text ?? input.value).trim();
    if (!t) { say(L.empty); input.focus(); return; }
    start(t, pickScenario(t));
  }

  async function voice() {
    const my = ++token;
    emit({ type: "reset" });
    emit({ type: "listen" });
    say(L.listening);
    const sample = SCENARIOS.trip.ask[lang] || SCENARIOS.trip.ask.ko;
    input.value = "";
    if (reduced) input.value = sample;
    else {
      for (const ch of sample) {
        if (!(await sleep(45, my))) return;
        input.value += ch;
      }
    }
    if (!(await sleep(400, my))) return;
    submit(sample);
  }

  root.querySelector("[data-pa-send]")?.addEventListener("click", () => submit());
  root.querySelector("[data-pa-voice]")?.addEventListener("click", voice);
  root.querySelector("[data-pa-reset]")?.addEventListener("click", () => reset());
  input?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); }
  });
  root.querySelectorAll("[data-pa-preset]").forEach((b) => b.addEventListener("click", () => {
    const s = SCENARIOS[b.dataset.paPreset];
    input.value = s.ask[lang] || s.ask.ko;
    start(input.value, b.dataset.paPreset);
  }));

  window.__pa = { get running() { return token; }, pickScenario };
  return { reset, submit };
}
