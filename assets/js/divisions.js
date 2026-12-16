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
  ["personal-ai", "Personal AI", "consumer", "개인 비서와 대화 기록", "Memory and permissions for a personal assistant"],
  ["personal-wealth-os", "Personal Wealth OS", "consumer", "상속·증여와 은퇴 설계", "Cash flow after a gift or home purchase"],
  ["local-first-productivity", "Local-First Productivity", "consumer", "로컬 문서 변환과 개인정보 처리", "Offline conversion and redaction"],
  ["agent-companyos", "Agent CompanyOS", "enterprise", "세무·급여 업무 자동화", "Payroll calculations and approval records"],
  ["merchant-ai", "Merchant AI", "enterprise", "매장 문의와 주문 관리", "Shop enquiries, orders and daily sales"],
  ["founder-engineering", "Founder Engineering", "enterprise", "창업 비용과 자금 계획", "Startup costs and cash runway"],
  ["optimization-os", "Optimization OS", "enterprise", "근무 편성·배차 최적화", "Shift scheduling and dispatch under constraints"],
  ["platAid-geo", "PlatAid GEO", "enterprise", "AI 검색 결과와 출처 분석", "Brand mentions and citations in AI answers"],
  ["privacy-adtech", "Privacy AdTech", "enterprise", "온디바이스 구매 의도 분석", "On-device classification for ad requests"],
  ["revenue-intelligence", "Revenue Intelligence", "enterprise", "상품 추천과 프로모션 분석", "Offer allocation and incremental sales"],
  ["valuationproof", "ValuationProof", "enterprise", "기업 가치 평가와 실사", "Tracing a valuation to its source documents"],
  ["voice-intelligence", "Voice Intelligence", "enterprise", "전화 상담과 예약 처리", "A Rust voice agent tested over simulated SIP"],
  ["armada-cloud", "Armada Cloud", "infra", "GPU 용량 산정과 작업 배치", "GPU sizing and multi-cluster scheduling"],
  ["2i-storage", "2i Storage", "infra", "분산 저장소와 장애 복구", "Data recovery after disk and node failures"],
  ["communication-systems", "Communication Systems", "infra", "무선 신호 처리와 수신기 평가", "Receiver benchmarks with synthetic RF signals"],
  ["resilience-engineering", "Resilience Engineering", "infra", "서비스 장애와 복구 시험", "Measuring failover time and data loss"],
  ["video-vision", "Video Vision", "security", "고정 카메라 영상 분석", "Motion filtering before video inference"],
  ["autonomous-soc", "Autonomous SOC", "security", "보안 경보 분석과 대응 승인", "Incident review and two-person approval"],
  ["industrial-intelligence", "Industrial Intelligence", "security", "산업 설비 분석과 냉각 최적화", "Thermal limits and equipment monitoring"],
  ["ai-model-foundry", "AI Model Foundry", "research", "모델 양자화와 지식 증류", "Model size, latency and quality after quantization"],
  ["document-knowledge-ai", "Document & Knowledge AI", "research", "문서 인식과 근거 검색", "Finding the source passage behind an answer"],
  ["generative-media-studio", "Generative Media Studio", "research", "영상·음악·음성 생성과 편집", "Shot planning and automated media checks"]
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
