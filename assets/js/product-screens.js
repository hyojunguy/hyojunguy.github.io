// Public screens and film stills. The last field marks sample-data demos.
const screens = {
  "2i-storage": ["/d/2i-storage/media/nas-dashboard-ko.webp","NAS 대시보드","NAS dashboard",false],
  "agent-companyos": ["/d/agent-companyos/media/preview.jpg","급여 지급 승인과 업무 기록","Payroll approval and activity log",true],
  "ai-model-foundry": ["/d/ai-model-foundry/media/model-arch-lens.jpg","Model Arch Lens · 모델 구조 비교","Model Arch Lens · Architecture comparison",false],
  "armada-cloud": ["/assets/img/demos/llm-selfhost-calculator.jpg","LLM 운영 비용 계산기","LLM hosting cost calculator",false],
  "autonomous-soc": ["/d/autonomous-soc/media/preview.jpg","사건별 경보와 승인 내역","Incident timeline and approvals",true],
  "communication-systems": ["/d/communication-systems/media/demo-amc.jpg","변조 방식 분류","Modulation classification",true],
  "document-knowledge-ai": ["/d/document-knowledge-ai/media/preview.jpg","문서 답변과 원문 근거","Answer with source passages",true],
  "founder-engineering": ["/d/founder-engineering/media/preview.jpg","채용 계획에 따른 월별 잔액","Cash balance after hiring",true],
  "generative-media-studio": ["/demos/ref2va/media/character-ad-film-a-shots.jpg","NUBO COFFEE · 광고 주요 장면","NUBO COFFEE · Film stills",false],
  "industrial-intelligence": ["/d/industrial-intelligence/media/bench.webp","랙별 냉각 상태","Rack cooling",true],
  "local-first-productivity": ["/d/local-first-productivity/media/frame-done.jpg","hanji · 문서 변환 결과","hanji · Converted document",false],
  "merchant-ai": ["/d/merchant-ai/media/preview.jpg","빵집 영업시간 문의","Bakery chat",true],
  "optimization-os": ["/d/optimization-os/media/preview.jpg","결근을 반영한 2주 근무표","Revised two-week roster",true],
  "personal-ai": ["/d/personal-ai/media/outing-batch-approval.webp","Oreum · 외출 일정 승인","Oreum · Outing approvals",false],
  "personal-wealth-os": ["/d/personal-wealth-os/media/preview.jpg","은퇴 전후의 자산 변화","Retirement projection",true],
  "platAid-geo": ["/d/platAid-geo/media/preview.jpg","질문별 브랜드 언급 비율","Brand mentions by query",true],
  "privacy-adtech": ["/d/privacy-adtech/media/ondevice-ad-flow-poster.webp","기기 내 광고 추천","On-device ad selection",false],
  "resilience-engineering": ["/d/resilience-engineering/media/lab-repair.webp","장애 복구 지도","Recovery map",true],
  "revenue-intelligence": ["/d/revenue-intelligence/media/preview.jpg","조건별 선물 세트 추천","Gift recommendations",true],
  "valuationproof": ["/d/valuationproof/media/preview.jpg","기업 가치와 할인율별 민감도","Valuation and sensitivity analysis",true],
  "video-vision": ["/d/video-vision/media/preview.jpg","카메라 6대의 활동 구간","Activity across six cameras",true],
  "voice-intelligence": ["/assets/img/demos/voice-latency-budget.jpg","음성 응답 시간 계산기","Voice latency calculator",false]
};

export function screenFor(slug, en) {
  const entry = screens[slug];
  if (!entry) return null;
  const [src, ko, english, demo] = entry;
  return { src, caption: (demo ? (en ? "Demo · " : "데모 · ") : "") + (en ? english : ko) };
}

export function mountScreen(slug, en) {
  const screen = screenFor(slug, en);
  const host = document.querySelector(".dv-hero__copy");
  if (!screen || !host || host.querySelector(".product-screen")) return;
  const link = document.createElement("a");
  link.className = "product-screen";
  link.href = screen.src;
  link.innerHTML = '<img alt=""><span></span>';
  const img = link.querySelector("img");
  img.src = screen.src;
  link.querySelector("span").textContent = screen.caption;
  link.setAttribute("aria-label", (en ? "Enlarge · " : "크게 보기 · ") + screen.caption);
  host.querySelector("h1").after(link);
  if (!window.HTMLDialogElement) return;
  link.setAttribute("aria-haspopup", "dialog");
  link.addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const modal = document.createElement("dialog");
    modal.className = "screen-viewer";
    modal.setAttribute("aria-label", screen.caption);
    modal.innerHTML = '<div><span></span><a target="_blank" rel="noopener"></a><button type="button" autofocus>×</button></div>';
    modal.querySelector("span").textContent = screen.caption;
    const original = modal.querySelector("a");
    original.href = screen.src;
    original.textContent = en ? "Full size ↗" : "원본 보기 ↗";
    const close = modal.querySelector("button");
    close.setAttribute("aria-label", en ? "Close" : "닫기");
    const full = img.cloneNode();
    full.alt = screen.caption;
    modal.append(full);
    document.body.append(modal);
    close.onclick = () => modal.close();
    modal.onclick = ev => { if (ev.target === modal) modal.close(); };
    modal.onclose = () => modal.remove();
    modal.showModal();
  });
}
