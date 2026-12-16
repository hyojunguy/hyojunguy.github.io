/* 22개 사업군의 정본 레지스트리.
   허브(우주) 페이지, 디비전 헤더의 이전/다음, 검색이 모두 이 목록 하나를 읽는다.
   순서가 곧 이전/다음 순서다. 색은 여기 두지 않는다 — accent 는 division.css :root 의
   토큰 이름만 가리킨다. */

export const GROUPS = Object.freeze([
  { key: "consumer", title: "CONSUMER AI", kr: "개인용 서비스" },
  { key: "enterprise", title: "ENTERPRISE SOFTWARE", kr: "기업과 매장 운영" },
  { key: "infra", title: "INFRASTRUCTURE & DATA", kr: "인프라와 데이터" },
  { key: "security", title: "SECURITY & PHYSICAL AI", kr: "보안과 산업 현장" },
  { key: "research", title: "AI RESEARCH & PRODUCTS", kr: "모델 · 문서 · 미디어 연구" }
]);

const RAW = [
  ["personal-ai", "Personal AI", "consumer", "가족 나들이를 준비하는 AI 비서", "A day out with Oreum"],
  ["personal-wealth-os", "Personal Wealth OS", "consumer", "은퇴 후 내 자산의 변화", "A retirement timeline"],
  ["local-first-productivity", "Local-First Productivity", "consumer", "내 기기에서 문서 변환과 개인정보 가리기", "Private document conversion"],
  ["agent-companyos", "Agent CompanyOS", "enterprise", "급여 계산부터 지급 승인까지", "Payroll and payment approvals"],
  ["merchant-ai", "Merchant AI", "enterprise", "매장 정보로 답하는 주문 도우미", "A front desk for your shop"],
  ["founder-engineering", "Founder Engineering", "enterprise", "채용 계획에 따른 자금 소진일", "Hiring costs and cash runway"],
  ["optimization-os", "Optimization OS", "enterprise", "휴무를 반영한 교대 근무표", "Shift planning with time off"],
  ["platAid-geo", "PlatAid GEO", "enterprise", "AI 답변 속 브랜드와 인용 출처", "Brand visibility in AI answers"],
  ["privacy-adtech", "Privacy AdTech", "enterprise", "개인정보를 기기에 남기는 맞춤 광고", "On-device ad matching"],
  ["revenue-intelligence", "Revenue Intelligence", "enterprise", "한정된 예산으로 상품과 쿠폰 추천", "Recommendations within budget"],
  ["valuationproof", "ValuationProof", "enterprise", "기업 가치와 계산 근거", "Valuation with source references"],
  ["voice-intelligence", "Voice Intelligence", "enterprise", "전화로 처리하는 예약 변경", "Appointment changes by phone"],
  ["armada-cloud", "Armada Cloud", "infra", "모델별 GPU 견적과 작업 배치", "GPU sizing and workload placement"],
  ["2i-storage", "2i Storage", "infra", "분산 저장소의 가용 용량과 복구", "Storage capacity and redundancy"],
  ["communication-systems", "Communication Systems", "infra", "무선 신호를 읽는 성상도", "Radio signals on a constellation plot"],
  ["resilience-engineering", "Resilience Engineering", "infra", "장애 발생부터 서비스 복구까지", "Service recovery in motion"],
  ["video-vision", "Video Vision", "security", "사람과 차량이 나타난 영상만 모아보기", "People and vehicles across cameras"],
  ["autonomous-soc", "Autonomous SOC", "security", "관련 경보를 묶은 사건 기록", "One case for related alerts"],
  ["industrial-intelligence", "Industrial Intelligence", "security", "서버 랙별 온도와 냉각 전력", "Rack temperatures and cooling power"],
  ["ai-model-foundry", "AI Model Foundry", "research", "GPU에 맞는 모델과 학습 방식", "Model sizing and fine-tuning"],
  ["document-knowledge-ai", "Document & Knowledge AI", "research", "문서 검색과 원문 바로가기", "Answers linked to source passages"],
  ["generative-media-studio", "Generative Media Studio", "research", "한 인물로 이어지는 광고 영상", "A recurring character across eight shots"]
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
