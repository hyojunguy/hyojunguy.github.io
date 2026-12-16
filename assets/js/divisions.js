/* 22개 사업군의 정본 레지스트리.
   허브(우주) 페이지, 디비전 헤더의 이전/다음, 검색이 모두 이 목록 하나를 읽는다.
   순서가 곧 이전/다음 순서다. 색은 여기 두지 않는다 — accent 는 division.css :root 의
   토큰 이름만 가리킨다. */

export const GROUPS = Object.freeze([
  { key: "consumer", title: "CONSUMER AI", kr: "개인의 삶을 돕는 AI" },
  { key: "enterprise", title: "ENTERPRISE SOFTWARE", kr: "기업과 소상공인의 AI 전환" },
  { key: "infra", title: "INFRASTRUCTURE & DATA", kr: "AI 를 받치는 인프라와 데이터" },
  { key: "security", title: "SECURITY & PHYSICAL AI", kr: "보안과 현실 세계의 AI" },
  { key: "research", title: "AI RESEARCH & PRODUCTS", kr: "모델 · 문서 · 미디어 연구" }
]);

const RAW = [
  ["personal-ai", "Personal AI", "consumer", "개인 AI · 컴패니언 · 기억 · 실행", "Your AI. Your World. Your Life."],
  ["personal-wealth-os", "Personal Wealth OS", "consumer", "개인 자산관리 · 의사결정", "Every Financial Decision, Reasoned."],
  ["local-first-productivity", "Local-First Productivity", "consumer", "로컬 AI 생산성 · 문서 변환 · 개인정보 보호", "Your Documents Never Leave Your Machine."],
  ["agent-companyos", "Agent CompanyOS", "enterprise", "세무 · 회계 · 기업 운영", "A Company That Runs Itself."],
  ["merchant-ai", "Merchant AI", "enterprise", "빵집 챗봇 · 매장 AI", "From a Small Bakery to an Autonomous Business."],
  ["founder-engineering", "Founder Engineering", "enterprise", "창업가를 위한 AI 사업 플랫폼", "From Idea to Company, Engineered."],
  ["optimization-os", "Optimization OS", "enterprise", "스케줄러 · 수리 최적화", "Solving the Problems AI Alone Cannot Solve."],
  ["platAid-geo", "PlatAid GEO", "enterprise", "AI 검색 · 브랜드 노출", "Be the Answer, Not Just a Search Result."],
  ["privacy-adtech", "Privacy AdTech", "enterprise", "온디바이스 구매 의도 · 프라이버시 광고", "Predict Purchase Intent. Without Exposing the User."],
  ["revenue-intelligence", "Revenue Intelligence", "enterprise", "추천 · 개인화 · 매출 최적화", "Every Decision Optimized for Business Value."],
  ["valuationproof", "ValuationProof", "enterprise", "기업 가치 평가 · 실사", "Every Valuation Backed by Evidence."],
  ["voice-intelligence", "Voice Intelligence", "enterprise", "AI 전화 · 콜센터", "Every Conversation Becomes an Action."],
  ["armada-cloud", "Armada Cloud", "infra", "멀티클라우드 · AI 플랫폼", "One Fleet. Every Cloud."],
  ["2i-storage", "2i Storage", "infra", "분산 스토리지 · 스케일아웃", "One Storage. Infinite Scale."],
  ["communication-systems", "Communication Systems", "infra", "통신 · RF · 신호 처리", "Signals Into Intelligence."],
  ["resilience-engineering", "Resilience Engineering", "infra", "인프라 안정성 · 장애 검증", "Prove Reliability Before Failure Happens."],
  ["video-vision", "Video Vision", "security", "영상 비전 · 관제 · Physical AI", "Seeing the Physical World in Real Time."],
  ["autonomous-soc", "Autonomous SOC", "security", "보안 관제 · 자율형 보안", "Security That Investigates Itself."],
  ["industrial-intelligence", "Industrial Intelligence", "security", "반도체 · 냉각 · 물리 AI", "Physics-Aware AI for the Factory Floor."],
  ["ai-model-foundry", "AI Model Foundry", "research", "AI 모델 · 양자화 · 증류", "Models Forged for Real Hardware."],
  ["document-knowledge-ai", "Document & Knowledge AI", "research", "OCR · 문서 · 교육 AI", "Every Document Becomes Knowledge."],
  ["generative-media-studio", "Generative Media Studio", "research", "이미지 · 영상 · 음성 생성", "A Studio That Never Sleeps."]
];

export const DIVISIONS = Object.freeze(
  RAW.map(([slug, name, group, kr, tag], i) =>
    Object.freeze({
      slug,
      name,
      group,
      kr,
      tag,
      index: i + 1, // 1-based, "03 / 22" 표기용
      accent: `--acc-${slug}`, // division.css :root 에 정의된 토큰 이름
      url: `/d/${slug}/`
    })
  )
);

export const TOTAL = DIVISIONS.length;

export const bySlug = (slug) => DIVISIONS.find((d) => d.slug === slug) || null;
export const groupOf = (key) => GROUPS.find((g) => g.key === key) || null;
export const inGroup = (key) => DIVISIONS.filter((d) => d.group === key);

/* 이전/다음은 끝에서 처음으로 순환한다. 레지스트리에 없는 slug 면 null. */
export function neighbors(slug) {
  const i = DIVISIONS.findIndex((d) => d.slug === slug);
  if (i < 0) return { prev: null, next: null };
  return {
    prev: DIVISIONS[(i - 1 + TOTAL) % TOTAL],
    next: DIVISIONS[(i + 1) % TOTAL]
  };
}
