/* 포트폴리오 콘텐츠 원본 (허브 · Portfolio 2.0).
   마크업과 카피를 분리해 둔다. 문구 수정은 이 파일만 고치면 된다.
   디비전 이름 · 태그라인 · 그룹은 여기 두지 않는다 — assets/js/divisions.js 가 정본이다.
   정직성 규칙: 여기 적는 디비전 설명은 "설계 범위"다. 출시 여부는 디비전 페이지의 상태 배지가 말한다. */

export const profile = {
  name: "한효정",
  nameEn: "Hyojung Han",
  role: "AI Systems Architect · Researcher · Engineering Lead",
  eyebrow: "HYOJUNGUY TECHNOLOGY STUDIO / INDEPENDENT ENGINEERING & RESEARCH",
  positioning: "20+ Years of Engineering Experience",
  tagline: "Engineering the Future of Entire Industries.",
  /* tagline 안에서 그라데이션으로 강조할 부분(문자열 지정) */
  grad: "Entire Industries.",
  sub: "From fundamental science to autonomous enterprises.",
  lead:
    "원천 알고리즘과 수학에서 출발해 모델과 런타임, 그리고 스스로 움직이는 기업 운영 체계까지 " +
    "직접 설계하고 만듭니다. 이력서가 아니라 기술 지도입니다. 22개 기술 디비전이 하나의 아키텍처 위에서 맞물립니다.",
  metaTitle: "한효정 · AI Systems Architect — Engineering the Future of Entire Industries",
  metaDesc:
    "2007년부터 인식 엔진, 머신러닝 플랫폼, AI 인프라를 만들어 온 한효정의 기술 스튜디오. " +
    "원천 과학에서 자율형 기업까지, 22개 기술 디비전을 하나의 아키텍처로 설계합니다.",
  photo: { webp: "assets/img/profile-480.webp", jpg: "assets/img/profile-480.jpg", alt: "한효정 프로필 사진" },
  location: "서울",
  education: "연세대학교 컴퓨터과학과 석사 · 2007",
  current: { org: "ThakiCloud", where: "서울", since: "2025.04" }
};

/* 히어로 계기판 세 칸. 국문 · 영문의 value 는 한 글자도 달라선 안 된다(qa number-parity). */
export const stats = [
  { value: "20+", unit: "년", label: "엔지니어링 경력 · 2007년부터" },
  { value: "12", unit: "편", label: "arXiv 논문" },
  { value: "22", unit: "개", label: "기술 디비전" },
  { value: "3", unit: "건", label: "특허" }
];

/* 허브 화면 문구. 디비전별 설명은 slug 로 키를 잡는다. */
export const hub = {
  careerH2: "2007년부터, 인식 엔진에서 AI 플랫폼까지",
  explore: "22개 디비전 둘러보기",
  contactBtn: "연락하기",
  universe: {
    label: "기술 우주 — 22개 디비전, 5개 그룹",
    idleKicker: "TECHNOLOGY UNIVERSE",
    idle: "노드에 마우스를 올리거나 아래 목록에 포커스를 두면 디비전이 표시됩니다. 누르면 이동합니다.",
    indexTitle: "22개 디비전 바로가기",
    fallbackNote: "3D를 쓸 수 없는 환경에서는 정적 지도와 목록으로 보여 드립니다."
  },
  proof: {
    eyebrow: "Proof of Independent Business Capability",
    h2: "사업 하나를 처음부터 끝까지 혼자 세울 수 있다는 증거",
    lede:
      "네 개의 독립 사업입니다. 도메인 규칙을 이해하고, 운영 흐름을 설계하고, 에이전트와 최적화 엔진으로 " +
      "실제로 굴러가게 만드는 일까지 한 사람이 맡습니다.",
    note:
      "아래 설명은 각 사업의 설계 범위입니다. 기능별 상태(출시 · 프로토타입 · 개발 중 · 로드맵)는 " +
      "디비전 페이지에 따로 표기합니다.",
    proves: "증명하는 것",
    open: "디비전 열기"
  },
  systems: {
    eyebrow: "Large-Scale System Design",
    h2: "대규모 시스템 설계",
    lede:
      "실시간 영상, 무선 신호, 보안 관제, 멀티클라우드처럼 규모와 신뢰성이 먼저인 시스템입니다. " +
      "구성 요소를 어떻게 나누고 어디서 실패를 막는지가 설계의 중심입니다.",
    scope: "설계 범위"
  },
  divisions: {
    eyebrow: "Technology Universe",
    h2: "22개 기술 디비전",
    lede:
      "네 그룹으로 묶었습니다. 인프라에서 시작해 기업 운영, 원천 기술, 매출과 기업 가치로 올라갑니다. " +
      "각 디비전은 자기 주소와 자기 3D 세계를 가집니다.",
    flagship: "독립 사업",
    system: "시스템 설계"
  },
  arch: {
    eyebrow: "Independent Technology Architecture",
    h2: "독립 기술 아키텍처",
    lede:
      "제품은 서로 다르지만 아래 층은 같습니다. 실행 엔진이 상태와 승인, 검증, 장기 기억을 책임지고, " +
      "그 아래 지능 엔진과 런타임, 원천 공학이 받칩니다.",
    caption:
      "설계 아키텍처입니다. 구성 요소별 구현 상태는 각 디비전 페이지에 표기합니다.",
    tiers: [
      { key: "products", label: "Products", sub: "제품",
        items: ["CompanyOS", "Merchant AI", "Scheduler", "Security", "Voice AI", "GEO", "Revenue AI", "Valuation"] },
      { key: "engine", label: "Execution Engine", sub: "Independent Business Execution Engine",
        items: ["실행", "상태", "승인", "검증", "장기 기억"] },
      { key: "intel", label: "Intelligence Engines", sub: "지능 엔진",
        items: ["LLM", "음성", "비전", "검색", "추천", "최적화"] },
      { key: "runtime", label: "Independent Runtime", sub: "독립 런타임",
        items: ["로컬 AI", "API", "GPU", "모델 게이트웨이", "데이터"] },
      { key: "core", label: "Core Engineering & Research", sub: "원천 공학 · 연구",
        items: ["알고리즘", "수학", "시스템", "물리"] }
    ]
  },
  /* 히어로 아래 앞세우는 두 줄. 순서가 곧 화면 순서다. */
  flagship: ["personal-ai", "agent-companyos", "platAid-geo", "optimization-os"],
  showcase: ["video-vision", "communication-systems", "autonomous-soc", "armada-cloud"],
  copy: {
    "agent-companyos": {
      d: "세무 · 회계 · 인사 같은 기업 운영 업무를 에이전트가 맡고, 사람은 승인과 판단만 하도록 설계한 기업 운영 체계입니다. 모든 실행은 상태 기록과 승인, 검증 게이트를 거칩니다.",
      proves: "규정이 촘촘한 도메인 규칙을 코드와 승인 흐름으로 옮기는 설계"
    },
    "platAid-geo": {
      d: "생성형 AI 검색이 브랜드를 어떻게 답하는지 측정하고, 답변 안에 들어가도록 콘텐츠와 구조를 고치는 GEO(생성형 검색 최적화) 서비스입니다.",
      proves: "측정에서 출발해 마케팅 성과로 끝나는 제품 루프"
    },
    "personal-ai": {
      d: "일정 · 메일 · 메모 · 파일을 기기 안에서 엮어, 사람이 묻기 전에 다음 할 일을 먼저 챙기는 개인 AI 비서입니다. 내부 엔진은 Jarvis 이고, 데이터는 사용자 기기를 떠나지 않는 것을 원칙으로 합니다.",
      proves: "수백 개의 개인용 스킬을 하나의 비서 흐름으로 엮는 오케스트레이션 설계"
    },
    "optimization-os": {
      d: "근무표, 배차, 생산 일정처럼 제약이 얽힌 배정 문제를 수리 최적화로 풉니다. 언어 모델은 요구를 제약으로 옮기고, 답은 솔버가 냅니다.",
      proves: "토스에서 2주 걸리던 근무 편성을 5분으로 줄였던 풀이를 범용 제품으로 다시 설계"
    },
    "video-vision": {
      d: "여러 카메라 스트림을 받아 영상 언어 모델로 장면을 이해하고, 사건을 검색 가능한 기록으로 남기는 영상 관제 시스템입니다.",
      scope: ["스트림 수집", "엣지 추론", "이벤트 기록", "영상 검색"]
    },
    "communication-systems": {
      d: "송신기 · 채널 · 수신기를 분리해 신호 처리 체인을 일반 서버에서 돌리고, 신호 지문을 학습으로 일반화하는 통신 · RF 시스템입니다.",
      scope: ["RF 지문", "채널 모델", "수신 체인", "GPU 신호 처리"]
    },
    "autonomous-soc": {
      d: "경보가 오면 에이전트가 로그와 자산 정보를 모아 먼저 조사하고, 대응은 사람의 승인을 거쳐 실행하는 자율형 보안 관제입니다.",
      scope: ["경보 분류", "조사 에이전트", "승인 대응", "감사 추적"]
    },
    "armada-cloud": {
      d: "여러 클라우드와 온프레미스 GPU를 하나의 함대처럼 스케줄링하고 배포하는 멀티클라우드 AI 플랫폼입니다.",
      scope: ["멀티클러스터 스케줄링", "GPU 큐", "GitOps 배포", "모델 게이트웨이"]
    }
  }
};

/* 케이스 스터디 — 문제 / 접근 / 결과 3단 고정. 수치는 이력 원본 그대로. */
export const work = [
  {
    id: "thaki-platform",
    era: "2025 — 현재",
    org: "ThakiCloud",
    title: "AI 플랫폼 3종 기획 · 설계 · 구축",
    summary: "추론, 학습, 에이전트를 각각 담당하는 플랫폼 세 축을 세우고 팀을 이끌고 있습니다.",
    problem:
      "기업이 AI를 쓰려면 모델만으로는 안 됩니다. 모델을 서빙할 곳, 자기 데이터로 다시 학습시킬 곳, " +
      "그 결과를 실제 업무 흐름에 붙일 곳이 함께 있어야 합니다.",
    approach:
      "추론 플랫폼, 학습·파인튜닝 플랫폼, 에이전트 자동화 플랫폼으로 역할을 나눴습니다. " +
      "Kubernetes 위에 GPU 스케줄링과 멀티테넌시를 깔고, GitOps로 배포를 고정했습니다.",
    result:
      "세 제품의 로드맵과 아키텍처를 설계하고, 모델 학습과 서빙 설정은 지금도 직접 코드로 구현합니다.",
    metrics: [
      { k: "팀", v: "AI 플랫폼 팀 7명 리드" },
      { k: "공개 모델", v: "Hugging Face 124종 (2026-10-23)" },
      { k: "논문", v: "arXiv 8편 (2026년 9~10월)" },
      { k: "오픈소스", v: "vLLM RFC #62145 · PR #62272" }
    ],
    stack: ["Kubernetes", "vLLM", "Kueue", "ArgoCD", "Go", "React"],
    tags: ["플랫폼", "인프라", "리딩"],
    featured: true
  },
  {
    id: "thaki-blog", late: true,
    era: "2024 — 현재",
    org: "ThakiCloud",
    title: "기술 블로그 운영과 다국어 발행 파이프라인",
    summary: "한국어와 영어 기술 블로그를 세우고 직접 운영합니다. 지금까지 2,636편을 쓰고 1,704편을 공개했습니다.",
    problem:
      "플랫폼 제품은 기술적 신뢰가 쌓여야 팔립니다. 그런데 기술 글을 사람 손으로만 쓰면 주 한두 편이 한계라 " +
      "검색 유입도 브랜드도 좀처럼 쌓이지 않습니다.",
    approach:
      "Jekyll 기반 블로그를 세우고 초안 생성부터 사실 검증, 번역, 도식화, 배포까지 파이프라인으로 묶었습니다. " +
      "LLMOps, 에이전트 운영, 연구 리뷰, 튜토리얼 등 11개 카테고리로 나누고 품질 게이트를 코드로 강제했습니다.",
    result:
      "2024년 5월부터 2,636편을 썼고 현재 1,704편이 공개돼 있습니다. 한국어 852편, 영어 852편입니다. " +
      "한 번 게시한 주소가 죽지 않도록 URL 래칫을 CI에 걸어 두 언어를 같은 품질 기준으로 유지합니다.",
    metrics: [
      { k: "누적 작성", v: "2,636편 · 공개 1,704편" },
      { k: "언어", v: "한국어 · 영어" },
      { k: "카테고리", v: "11개" }
    ],
    stack: ["Jekyll", "GitHub Actions", "LLM 파이프라인", "다국어 i18n", "SEO"],
    tags: ["콘텐츠", "자동화", "운영"],
    link: { label: "블로그 열기", url: "https://thakicloud.com/tech-blog" },
    featured: true
  },
  {
    id: "music-gen-bench", fold: true,
    era: "2026",
    org: "ThakiCloud",
    title: "음악 생성 모델 적재부터 서빙까지, 실행 스택으로 12.7배",
    summary: "공개 이틀 된 57GB 음악 생성 모델을 사내 GPU에 올리고, 같은 카드에서 처리량을 12.7배로 끌어올렸습니다.",
    problem:
      "새 멀티모달 모델이 나오면 보통 '되네'에서 멈춥니다. 그런데 제품이 되려면 한 장의 GPU가 " +
      "시간당 몇 곡을 내는지, 곡 하나에 얼마가 드는지를 알아야 합니다. 그 숫자가 없으면 가격도 용량도 못 정합니다.",
    approach:
      "먼저 적재 경로를 실측했습니다. 공식 다운로드 클라이언트가 2.1MB/s인데 병렬 HTTP로 받으니 48MB/s였습니다. " +
      "받은 가중치를 내부 오브젝트 스토리지에 올려 두니 이후 모든 잡이 75초에 모델을 확보합니다. " +
      "그다음 같은 모델을 두 가지 실행 스택으로 돌려 비교했습니다. 레퍼런스 파이프라인과 서빙 엔진입니다.",
    result:
      "레퍼런스 경로가 시간당 36곡, 서빙 스택이 463곡이었습니다. 하드웨어도 가중치도 같고 실행 방식만 다릅니다. " +
      "곡당 원가는 약 $0.007이고, 5개 언어로 17곡을 실제로 만들었습니다. " +
      "모델 카드가 5분짜리 완곡을 낸다고 했지만 재현되지 않은 점도 같이 기록했습니다.",
    metrics: [
      { k: "실행 스택 차이", v: "36 → 463곡/시간" },
      { k: "곡당 원가", v: "약 $0.007" },
      { k: "적재 시간", v: "162분 → 75초" }
    ],
    stack: ["B200", "Kubernetes", "diffusers", "SGLang", "오브젝트 스토리지"],
    tags: ["멀티모달", "벤치마크", "인프라"],
    featured: true
  },
  {
    id: "hanji", fold: true,
    era: "2026",
    org: "개인 프로젝트 · 오픈소스",
    title: "파일을 서버에 올리지 않는 문서 변환기 hanji",
    summary:
      "한글 문서와 PDF, 이미지, 동영상을 한 자리에서 열고 바꾸는 도구를 만들어 공개했습니다. " +
      "웹과 데스크탑 앱 두 가지로 내놓았습니다.",
    problem:
      "온라인 변환기는 예외 없이 파일을 서버로 보냅니다. 계약서나 인사 서류를 다루는 사람에게 " +
      "'금방 지웁니다'는 답이 되지 않습니다. 게다가 2026년 5월부터 행정기관 전자문서가 개방형 포맷으로 " +
      "의무화되면서 한글 문서를 변환할 일 자체가 늘었습니다.",
    approach:
      "파싱과 렌더링, 인코딩을 전부 브라우저 안에서 끝냈습니다. 그러면 주장이 하나로 좁혀지는데, " +
      "그 하나를 말로 하지 않고 실제 브라우저로 문서를 통과시키며 외부 요청이 0건인지 검사 40개로 " +
      "매번 확인합니다. 데스크탑 앱에는 네트워크 라이브러리를 아예 넣지 않아 의존성 목록 자체가 근거가 됩니다.",
    result:
      "설치 파일 9.3MB로 macOS와 Windows에 배포했고 소스는 MIT로 공개했습니다. " +
      "한글 표가 페이지를 벗어나던 결함은 상위 엔진 358개 커밋을 이분 탐색해 회귀 지점을 찾아 고쳤습니다.",
    metrics: [
      { k: "무업로드 검증", v: "실제 브라우저 검사 40개 · 외부 요청 0" },
      { k: "설치 용량", v: "9.3MB · 네트워크 라이브러리 0개" },
      { k: "상위 엔진 결함", v: "358커밋 이분 탐색 후 패치" }
    ],
    stack: ["TypeScript", "WebAssembly", "Tauri", "Rust", "pdf-lib"],
    tags: ["제품", "오픈소스", "로컬 우선"],
    link: { label: "내려받기 페이지", url: "https://hyojunguy.github.io/hanji-download/" },
    featured: true
  },
  {
    id: "2i-studio",
    era: "2024 — 2025",
    org: "2i Studio (창업)",
    title: "얼굴 기반 생성 AI 콘텐츠 플랫폼",
    summary: "동일인물성을 지키는 생성 파이프라인을 만들어 유료 사용자 5만 명까지 키웠습니다.",
    problem:
      "생성 모델로 사람 얼굴을 바꾸면 대체로 다른 사람이 됩니다. 아바타든 스티커든 " +
      "\"이게 나다\"라는 느낌이 사라지면 아무도 돈을 내지 않습니다.",
    approach:
      "DreamBooth 파인튜닝 파이프라인을 손봐 동일인물성 보존 기술을 구현했습니다. " +
      "FastAPI와 RabbitMQ로 생성 큐를 만들고, Expo와 Next.js로 앱과 웹을 함께 냈습니다.",
    result:
      "누적 매출 4억 원, 유료 결제 사용자 5만 명. 이모티콘과 게임 아바타, 광고 이미지로 쓰임새를 넓히고 " +
      "일본·대만·홍콩에 내보냈습니다.",
    metrics: [
      { k: "누적 매출", v: "4억 원" },
      { k: "유료 사용자", v: "5만 명" },
      { k: "진출 시장", v: "일본 · 대만 · 홍콩" }
    ],
    stack: ["Stable Diffusion", "DreamBooth", "PyTorch", "FastAPI", "RabbitMQ", "Next.js", "AWS"],
    tags: ["생성 AI", "제품", "수익화"],
    featured: true
  },
  {
    id: "toss-cdp",
    era: "2021 — 2023",
    org: "Toss",
    title: "고객 데이터 플랫폼과 개인화 예측",
    summary: "세그먼트를 쿼리로 깎던 일을 유저별 확률값으로 바꿨습니다.",
    problem:
      "푸시와 콘텐츠를 보낼 때마다 마케터가 SQL로 세그먼트를 새로 만들었습니다. " +
      "A/B 테스트는 결과를 기다리느라 늘 늦었습니다.",
    approach:
      "CTR·CVR 예측 모델을 서비스별·유저별로 돌려 확률값을 자동으로 채웠습니다. " +
      "A/B 테스트 판단 모델을 따로 만들어 실험을 조기에 끊을 수 있게 했습니다.",
    result:
      "클릭률과 전환율이 함께 올라 대출·카드·계좌 중계 매출에 기여했습니다. A/B 테스트 기간은 75% 줄었습니다.",
    metrics: [
      { k: "A/B 기간", v: "75% 단축" },
      { k: "적용 범위", v: "푸시 · UI 콘텐츠 전면" }
    ],
    stack: ["LightGBM", "CatBoost", "Airflow", "Python"],
    tags: ["ML", "개인화", "데이터"],
    featured: true
  },
  {
    id: "toss-tosst", fold: true,
    era: "2023",
    org: "Toss",
    title: "디자이너용 그래픽 생성 도구 Tosst",
    summary: "캐릭터 하나에 몇 주 걸리던 작업을 2~3일로 줄였습니다.",
    problem:
      "2D·3D 에셋이 필요할 때마다 외주를 돌렸습니다. 기획에서 디자인, 개발로 넘어가는 사이클이 매번 막혔습니다.",
    approach:
      "Stable Diffusion 기반 프롬프트 엔진에 토스 스타일 템플릿을 얹어 디자이너 의도를 반영할 수 있게 만들었습니다. " +
      "토스증권 커뮤니티의 2D 캐릭터를 3D 스타일로 변환하는 경로도 붙였습니다.",
    result:
      "제작 주기가 몇 주에서 2~3일로 줄고 외주 비용 수천만 원을 아꼈습니다. " +
      "토스 블로그와 웹, 앱의 그래픽 전반에 쓰였습니다.",
    metrics: [
      { k: "제작 주기", v: "수 주 → 2~3일" },
      { k: "외주 비용", v: "수천만 원 절감" }
    ],
    stack: ["Stable Diffusion", "Prompt Engineering", "Python"],
    tags: ["생성 AI", "디자인 도구"],
    featured: true
  },
  {
    id: "toss-uigen", fold: true,
    era: "2023",
    org: "Toss",
    title: "UI 코드 생성기와 RAG 검색 시스템",
    summary: "LLaMA를 사내 UI 코드로 파인튜닝해 프로토타입 시간을 분 단위로 내렸습니다.",
    problem:
      "디자인 시스템 문서는 있는데 찾기가 어려웠습니다. 컴포넌트를 다시 만들거나 스타일에 어긋나게 쓰는 일이 반복됐습니다.",
    approach:
      "YAML을 넣으면 토스 UI 시스템에 맞는 코드가 나오도록 LLaMA를 사내 데이터셋으로 파인튜닝했습니다. " +
      "문서와 코드, 스타일 가이드를 청킹해 임베딩하고 LangChain과 ChromaDB로 자연어 검색을 붙였습니다.",
    result:
      "UI 프로토타입 제작이 몇 시간에서 몇 분으로 줄었습니다. 신규 개발자 온보딩과 컴포넌트 재사용이 함께 좋아졌습니다.",
    metrics: [{ k: "프로토타입", v: "수 시간 → 수 분" }],
    stack: ["LLaMA", "HuggingFace", "LangChain", "ChromaDB", "OpenAI API"],
    tags: ["LLM", "RAG", "개발 도구"],
    featured: true
  },
  {
    id: "toss-face",
    era: "2022 — 2023",
    org: "Toss",
    title: "얼굴 결제와 스마트도어락 인증",
    summary: "3D 깊이 기반 위조 방지를 붙여 카드도 비밀번호도 없이 통과시켰습니다.",
    problem:
      "얼굴 인증은 사진 한 장으로 뚫립니다. 결제와 출입에 쓰려면 스푸핑을 먼저 막아야 했습니다.",
    approach:
      "3D 깊이 정보로 위조를 걸러내고 AdaFace와 ArcFace를 커스터마이징해 정확도를 올렸습니다. " +
      "JNI로 안드로이드와 iOS 네이티브 모듈에 직접 연동했습니다.",
    result:
      "실시간 인증으로 결제 시간이 짧아지고 물리 보안 기기 없이 출입 시스템을 돌렸습니다. " +
      "사내 정책에 맞춘 비식별 처리로 프라이버시 설계도 함께 잡았습니다.",
    stack: ["OpenCV", "C++", "AdaFace", "ArcFace", "JNI", "Android NDK", "iOS"],
    tags: ["컴퓨터 비전", "보안", "네이티브"]
  },
  {
    id: "toss-scheduling",
    era: "2023",
    org: "Toss",
    title: "고객센터 근무 스케줄 자동 편성",
    summary: "두 사람이 2주 붙어 짜던 근무표를 5분 안에 뽑았습니다.",
    problem:
      "수백 명의 근무와 휴가, 교대 규칙을 사람이 손으로 맞췄습니다. 한 명만 바뀌어도 처음부터 다시였습니다.",
    approach:
      "제약 조건을 선형계획으로 모델링하고 Google OR-Tools로 풀었습니다. " +
      "실시간 재조정이 가능하도록 구조를 느슨하게 잡았습니다.",
    result:
      "편성 시간이 2주에서 5분으로 줄었습니다. 같은 엔진을 수천 명 규모 워크숍 숙소 배정에도 그대로 썼습니다.",
    metrics: [{ k: "편성 시간", v: "2주 → 5분" }],
    stack: ["Google OR-Tools", "Python", "선형계획"],
    tags: ["최적화", "운영 자동화"]
  },
  {
    id: "electronics-mlplatform",
    era: "2017 — 2018",
    org: "글로벌 전자 기업",
    title: "사내 클라우드 머신러닝 플랫폼",
    summary: "모델 배포에 며칠 걸리던 조직을 몇 시간짜리로 바꿨습니다.",
    problem:
      "팀마다 각자 서버에서 모델을 돌렸습니다. 실험은 재현되지 않았고 배포는 매번 수작업이었습니다.",
    approach:
      "사내 클라우드 인프라 위에 Kubernetes 기반 ML 플랫폼을 설계했습니다. " +
      "Docker로 모델을 버저닝하고 WaveNet, DeepVoice2, SRGAN, CycleGAN, SSD를 자동 배포해 API로 열었습니다.",
    result:
      "개발에서 배포까지 며칠 걸리던 일이 몇 시간으로 줄었습니다. 여러 팀이 같은 플랫폼에서 실험하면서 " +
      "PoC에 머물던 모델들이 실서비스로 넘어갔습니다.",
    metrics: [{ k: "배포 리드타임", v: "수 일 → 수 시간" }],
    stack: ["Kubernetes", "Docker", "TensorFlow", "Jenkins", "GitLab"],
    tags: ["플랫폼", "MLOps"],
    featured: true
  },
  {
    id: "electronics-vran", fold: true,
    era: "2019 — 2020",
    org: "글로벌 전자 기업 · 네트워크",
    title: "5G vRAN GPU 자동화와 통계 분석",
    summary: "5G 조기 런칭에서 터진 문제를 UDP 로그 분석 설계로 잡았습니다.",
    problem:
      "가상화 무선접속망의 병목이 어디서 생기는지 보이지 않았습니다. 지연과 오류율은 올라가는데 원인을 짚지 못했습니다.",
    approach:
      "트래픽과 지연, 오류율을 실시간으로 보는 통계 시스템을 설계하고 CUDA 기반 병렬 처리를 최적화했습니다. " +
      "NVIDIA 본사와의 워크숍을 직접 주관하며 기술 스펙을 조율했습니다.",
    result:
      "병목 구간 자동 탐지와 자원 재할당으로 운영 효율을 끌어올렸습니다. " +
      "이상 탐지와 장애 예측으로 가용성을 높이고 글로벌 기술 협업의 창구 역할을 했습니다.",
    stack: ["CUDA", "NVIDIA GPU", "Kubernetes", "Prometheus", "Grafana", "InfluxDB"],
    tags: ["GPU", "5G", "글로벌 협업"]
  },
  {
    id: "electronics-music",
    era: "2014 — 2015",
    org: "글로벌 전자 기업 · 리서치",
    title: "300만 곡 실시간 음악 인식 엔진",
    summary: "외부 API 없이 자체 지문 인식 엔진을 만들었습니다.",
    problem:
      "음악 인식을 외부 서비스에 의존하면 비용이 계속 나가고 제품 로드맵도 남의 손에 달립니다.",
    approach:
      "Compact Sub-Fingerprint Hashing으로 오디오 지문을 만들고 고속 해시 인덱싱 구조를 설계했습니다. " +
      "안드로이드 앱과 메타데이터 관리 UI까지 붙였습니다.",
    result:
      "300만 곡 이상을 실시간으로 인식했습니다. 외부 API 의존을 없애 비용과 안정성을 함께 잡았고 " +
      "사내 논문상 최종 후보에 올랐습니다.",
    metrics: [
      { k: "인덱스 규모", v: "300만 곡+" },
      { k: "사내 인정", v: "논문상 최종 후보" }
    ],
    stack: ["C++", "Python", "Flask", "BerkeleyDB", "mmap", "Android"],
    tags: ["오디오", "검색", "자체 엔진"]
  },
  {
    id: "daum-vision",
    era: "2008 — 2011",
    org: "Daum",
    title: "사물 인식과 이미지 검색 시스템",
    summary: "700만 장을 실시간으로 매칭하는 비전 검색을 2010년에 만들었습니다.",
    problem:
      "이미지로 검색하는 기술이 아직 낯설던 시기였습니다. 중복 제거와 품질 필터링도 사람 손을 타고 있었습니다.",
    approach:
      "Histogram 기반 Hamming Embedding과 LIS 인덱싱으로 대규모 실시간 매칭을 구현했습니다. " +
      "이미지 해시 중복 제거, 성인 이미지 필터링, 얼굴 검출, 카테고리 분류기를 함께 만들었습니다.",
    result:
      "700만 장 규모에서 당대 기술 대비 빠른 응답과 높은 정합도를 냈습니다. " +
      "쇼핑 검색의 대표 이미지 추천 로직으로 이어져 전환율 개선에 쓰였습니다.",
    metrics: [{ k: "인덱스 규모", v: "700만 장" }],
    stack: ["OpenCV", "C++", "Python", "MySQL", "BerkeleyDB", "Twisted"],
    tags: ["컴퓨터 비전", "검색"]
  }
];

/* 커리어 타임라인 — 3D 씬의 스크럽과 연동한다. */
export const timeline = [
  {
    period: "2025.04 — 현재",
    org: "ThakiCloud",
    role: "AI 플랫폼 기획 · 설계 · 리딩",
    where: "서울",
    note: "추론·학습·에이전트 플랫폼 세 축을 만들고 팀을 이끌고 있습니다.",
    accent: true
  },
  {
    period: "2024.03 — 2025.04",
    org: "2i Studio",
    role: "창업자",
    where: "경기 용인",
    note: "얼굴 기반 생성 AI 플랫폼을 만들어 유료 사용자 5만 명, 매출 4억 원을 냈습니다."
  },
  {
    period: "2021.01 — 2024.02",
    org: "Toss",
    role: "시니어 머신러닝 엔지니어",
    where: "서울",
    note: "CDP 개인화, 생성 AI 도구, 얼굴 인증, 근무 스케줄링, 신용평가까지 도메인을 넘나들었습니다."
  },
  {
    period: "2011.09 — 2020.12",
    org: "글로벌 전자 기업",
    role: "시니어 소프트웨어 엔지니어 · ML 리서처 · 개발 매니저",
    where: "경기",
    note: "ML 플랫폼, 5G vRAN GPU, 음악 인식, 통합 검색을 만들고 조직의 기술 방향에 관여했습니다."
  },
  {
    period: "2008.09 — 2011.08",
    org: "Daum",
    role: "머신러닝 엔지니어",
    where: "제주",
    note: "사물 인식과 이미지 검색 시스템을 만들었습니다."
  },
  {
    period: "2007.01 — 2008.08",
    org: "비전 스타트업",
    role: "소프트웨어 엔지니어",
    where: "서울",
    note: "영상 처리와 패턴 인식으로 커리어를 시작했습니다. 여기서 다룬 문제가 이후 이미지 검색으로 이어졌습니다."
  }
];

/* 코드 밖에서 만든 결과 */
export const strategy = {
  intro:
    "직무는 개발자였지만 임팩트가 컸던 일 가운데 상당수는 전략과 기획에서 나왔습니다. " +
    "문제를 정확히 정의하고 실행 가능한 답을 만들어 제안하는 쪽이 제 강점입니다.",
  items: [
    {
      org: "Toss",
      title: "토스증권 커뮤니티와 해외 주식 전략",
      note: "리텐션과 신규 유입을 함께 보는 실행 로드맵을 제안하고 피드백을 반영했습니다."
    },
    {
      org: "글로벌 전자 기업",
      title: "n-Screen 클라우드 서비스 전략",
      note: "스마트폰과 TV, 태블릿을 잇는 콘텐츠 연동 구조를 기획해 보고했습니다. (2011)"
    },
    {
      org: "글로벌 전자 기업",
      title: "플랫폼 전환 전략 보고",
      note: "자체 모바일 OS 중심 전략의 한계를 분석하고 안드로이드 중심 전환과 메신저 플랫폼화를 제안했습니다. (2012)"
    },
    {
      org: "글로벌 전자 기업",
      title: "사내 벤처 프로그램 1기 평가위원 · 벤처투자 자문",
      note: "초기 아이디어의 시장성과 실행 가능성을 평가했습니다. 제안상도 여러 번 받았습니다."
    },
    {
      org: "Daum",
      title: "검색 품질 개선 전략",
      note: "수백 건의 롱테일 쿼리를 직접 분석해 개선안을 냈습니다. 로드뷰 광고 아이디어는 실제 구현돼 수상까지 이어졌습니다."
    }
  ]
};

export const research = {
  title: "아는 분야를 훨씬 넓게, 훨씬 빨리 밀어붙입니다",
  body:
    "비전, 신호 처리, 조합 최적화, 추천처럼 오래 다뤄 온 영역을 에이전트로 더 넓게 확장합니다. " +
    "무엇을 재야 답이 나오는지 이미 알기 때문에, 논문을 읽는 자리에서 곧바로 실측 가능한 구현으로 " +
    "넘어갑니다. 도메인을 아는 사람이 에이전트를 쥐면 속도와 깊이가 같이 올라갑니다. " +
    "결과는 미화하지 않고 그대로 적습니다. 벽인 줄 알았던 것이 제 모델이었다고 쓴 적도 있습니다.",
  counts: [
    { k: "직접 만든 저장소", v: "174개" },
    { k: "측정값 붙은 완성 구현", v: "42건" },
    { k: "주요 도메인", v: "최적화 · 인프라 · 추천 · 신호" }
  ],
  link: { label: "기술 카탈로그 보기", url: "tech.html" }
};

/* 지금 실제로 손대고 있는 것 위주로. 오래된 목록을 관성으로 남겨두지 않는다.
   앞의 네 그룹이 현재 주력(에이전트 하네스 · 학습 · 서빙 · 멀티모달)이다. */
export const stack = [
  {
    group: "에이전트 하네스 · 오케스트레이션",
    note: "에이전트",
    items: [
      "하네스 엔지니어링", "루프 엔지니어링", "그래프 엔지니어링", "MCP 툴 연동",
      "스킬 라우팅 · 검색증강", "LangGraph", "Human-in-the-Loop 승인", "정책 · 감사 추적",
      "결정론 검증 게이트", "멀티에이전트 합의"
    ]
  },
  {
    group: "학습 · 파인튜닝 · 증류",
    note: "학습",
    items: [
      "SFT", "CPT", "DPO", "GRPO", "GKD", "LoRA · QLoRA", "지식 증류",
      "FSDP · DDP", "TRL", "Unsloth", "MLflow", "평가셋 · 회귀 테스트"
    ]
  },
  {
    group: "추론 · 서빙 · 압축",
    note: "추론 · 서빙",
    items: [
      "vLLM", "NVIDIA Dynamo", "LMCache", "Prefill-Decode 분리", "NVFP4 · W4A16",
      "LLM Compressor", "MoE 압축 · 프루닝", "Scale-to-Zero", "KServe", "모델 라우팅"
    ]
  },
  {
    group: "음성 · 비전 · 생성 모델",
    items: [
      "VoxCPM2 TTS", "Qwen3-TTS", "Qwen3-ASR", "화자 분리(pyannote)", "VLM 영상 이해",
      "Stable Diffusion", "DreamBooth", "GPT Image", "Text-to-Video", "EmbeddingGemma",
      "AdaFace · ArcFace", "OpenCV · ViT"
    ]
  },
  {
    group: "플랫폼 · GPU 인프라",
    items: [
      "Kubernetes", "Kueue · MultiKueue", "ArgoCD · GitOps", "Helm", "Keycloak",
      "SeaweedFS", "CloudNativePG", "NATS", "Prometheus · Grafana", "CUDA", "Docker"
    ]
  },
  {
    group: "언어 · 프레임워크",
    items: [
      "Python", "Go (Fiber)", "TypeScript", "C++", "React 19", "Next.js",
      "FastAPI", "PyTorch", "PostgreSQL", "Redis"
    ]
  },
  {
    group: "고전 ML · 최적화",
    items: [
      "LightGBM", "CatBoost", "XGBoost", "scikit-learn", "Google OR-Tools",
      "Airflow", "선형계획 · 제약 최적화", "시계열 · 랭킹"
    ]
  }
];

export const contact = {
  title: "다음으로 하고 싶은 일",
  body:
    "앞으로는 지금까지 쌓아온 AI 연구와 개발 경험을 바탕으로, 개별 기술이나 제품을 넘어 기업 전체의 AI 전환에 기여하는 일을 해보고 싶습니다.",
  /* 권한을 요구하는 글이 아니라 함께 풀 문제를 제안하는 글이다. 현 회사 동료가 읽어도 괜찮게 쓴다. 자신감은 사이트의 결과물이 대신 말한다. */
  stance: [
    "AI 모델을 직접 연구하고 개발하는 것부터 인프라 구축, 서비스 운영, 실제 제품에 적용하는 과정까지 경험하면서 한 가지를 배웠습니다. 좋은 기술을 만드는 것만큼 중요한 것은 그 기술이 조직과 사업에 실질적인 가치를 만들어내도록 연결하는 일이라는 점입니다.",
    "기업마다 환경도 다르고, 해결해야 할 문제도 다릅니다. 모든 문제에 정답을 가지고 있다고 생각하지는 않습니다. 다만 제가 경험해 온 시행착오와 기술적 접근 방식이 AI 전환을 고민하는 기업에 조금이나마 도움이 될 수 있다고 생각합니다.",
    "이 사이트에는 그동안 직접 고민하고 실험하고 구현해 온 결과들을 정리해 두었습니다. 잘된 결과뿐 아니라 기대에 미치지 못했던 시도들도 있습니다. 제가 어떤 문제에 관심을 가지고, 어떻게 접근하고 해결해 왔는지 보여드리는 기록이기도 합니다.",
    "앞으로는 이러한 경험을 바탕으로 기술과 사업, 조직의 방향을 함께 고민할 수 있는 역할에 도전하고 싶습니다. AI 전환은 특정 팀이나 개인의 노력만으로 완성되기 어렵고, 경영진과 여러 조직이 같은 목표를 향해 움직일 때 더 큰 성과를 만들 수 있다고 믿기 때문입니다.",
    "AI를 통해 새로운 가능성을 만들어가고 싶은 분들이라면, 직책이나 회사 규모와 관계없이 편하게 이야기 나눌 수 있으면 좋겠습니다.",
    "<strong>결국 제가 가장 좋아하는 일은 새로운 기술을 연구하는 것, 직접 만들어보는 것, 그리고 그것이 실제로 가치를 만들어내는 순간을 확인하는 것입니다.</strong>"
  ],
  links: [
    { label: "연락 · 이력서 요청", url: "resume.html", kind: "primary" },
    { label: "GitHub", url: "https://github.com/hyojunguy", kind: "github" },
    { label: "실험 기록", url: "https://2icorp.github.io/papers.html", kind: "link" }
  ],
  resume: {
    title: "이력서",
    note: "이력서는 공개하지 않습니다. 요청 페이지에서 요청해 주시면 PDF로 보내드립니다.",
    items: [
      { label: "이력서 요청하기", sub: "요청 페이지", url: "resume.html" }
    ]
  }
};

/* 포트폴리오 영상 15편. `ready` 인 것만 실제 파일을 붙이고, 나머지는 자리만 잡아 둔다.
   한 편이 완성될 때마다 여기 한 줄을 ready 로 바꾸면 화면이 따라온다.
   palette 는 편마다 다른 액센트 — 어두운 베이스는 공유하되 카테고리마다 색이 바뀐다. */
export const reels = [
  /* lead: 홈과 카탈로그 맨 위에 크게 거는 대표 한 편. 여기 플래그를 옮기면
     두 화면이 같이 따라온다 — 어느 편을 앞세울지는 콘텐츠가 정하지 화면이 정하지 않는다. */
  { n: "00", slug: "00-ainative", cat: "AI 네이티브 · 자비스", palette: "amber", ready: true, dur: "0:50",
    lead: true,
    hook: "말로 시작해서 말로 끝냅니다.",
    blurb: "말로 시작해서 말로 끝냅니다. 1,500개가 넘는 스킬을 비서 하나가 골라 씁니다. 지금 이 노트북에서 이미 돌고 있는 방식입니다." },
  { n: "01", slug: "01-comms", cat: "통신 · 전 구간", palette: "cyan", ready: true, dur: "0:52",
    blurb: "신호 지문을 전파로 일반화하고, 송신기와 채널과 수신기를 분리해 일반 서버 한 대에서 돌립니다." },
  { n: "02", slug: "02-recsys", cat: "추천 시스템", palette: "amber", ready: true, dur: "1:00",
    blurb: "쿠폰 예산, 배송 물량, 오퍼 랭킹처럼 회사가 실제로 풀고 싶은 문제로 옮겨 놓습니다." },
  { n: "03", slug: "03-agent", cat: "에이전트 플랫폼", palette: "violet", ready: true, dur: "0:53",
    blurb: "1,500개가 넘는 스킬을 비서 하나가 운영합니다. 라우팅과 루프와 검증을 코드가 소유합니다." },
  { n: "04", slug: "04-nphard", fold: true, cat: "NP-하드 최적화", palette: "emerald", ready: true, dur: "0:43",
    blurb: "근무표, 콜센터 인력, 리그 일정처럼 딥러닝으로 풀기 어려운 배정 문제를 다룹니다." },
  { n: "05", slug: "05-quant", cat: "LLM 양자화", palette: "indigo", ready: true, dur: "0:48",
    blurb: "같은 모델을 더 싸게 굴립니다. 서빙까지 검증한 것만 셉니다." },
  { n: "06", slug: "06-distill", cat: "소형 모델 증류·이식", palette: "teal", ready: true, dur: "0:31",
    blurb: "반복 워커만 떼어 소형 모델로 옮기고, 판단이 필요한 곳에만 큰 모델을 씁니다." },
  { n: "07", slug: "07-acoustic", cat: "음향", palette: "lime", ready: true, dur: "0:40",
    blurb: "300만 곡 실시간 인식에서 설비 예지보전까지, 소리로 할 수 있는 일들입니다." },
  { n: "08", slug: "08-vision", cat: "비전", palette: "crimson", ready: true, dur: "0:55",
    blurb: "700만 장 사물 검색과 광학 채널. 통신이 없는 환경에서 데이터를 옮기는 방법입니다." },
  { n: "09", slug: "09-aiplatform", cat: "AI 플랫폼 · 추론 · 학습 · 에이전트", palette: "azure", ready: true, dur: "1:13",
    blurb: "지금 하는 일. 제품 방향과 기본 아키텍처를 정하고, 에이전트 빌더의 사내 연동과 모델 양자화를 직접 맡습니다." },
  { n: "10", slug: "10-mediagen", fold: true, cat: "영상 · 이미지 생성", palette: "violet", ready: true, dur: "0:33",
    blurb: "소재를 사람 손 없이 반복 생산합니다. 이 영상들도 그 파이프라인으로 만들었습니다." },
  { n: "11", slug: "11-marketing", fold: true, cat: "마케팅 자동화", palette: "amber", ready: true, dur: "0:28",
    blurb: "기술 블로그 무인 운영과 경쟁사 인텔. 발행까지 자동으로 갑니다." },
  { n: "12", slug: "12-storage", fold: true, cat: "스토리지 내구성", palette: "teal", ready: true, dur: "0:34",
    blurb: "결함을 실제로 주입해 세어 본 것만 남깁니다. 공급자 주장을 실측으로 검증합니다." },
  { n: "13", slug: "13-product", fold: true, cat: "도메인 제품", palette: "emerald", ready: true, dur: "0:29",
    blurb: "법률, 교육, 의료, 금융. 규제가 있는 곳에서 로컬 우선으로 만듭니다." },
  { n: "14", slug: "14-devtool", fold: true, cat: "개발 도구", palette: "azure", ready: true, dur: "0:27",
    blurb: "나머지 전부를 빠르게 만드는 바닥. 템플릿, 검사기, 문서화, 저작 도구." },
  { n: "15", slug: "15-career", fold: true, cat: "커리어 아카이브", palette: "crimson", ready: true, dur: "0:53",
    blurb: "2i 창업에서 토스, 글로벌 전자 기업, Daum까지. 20년치 화면을 다시 움직이게 했습니다." }
];

/* Now — 최근 2개월 산출물. 수치는 2026-10-23 기준 실측(arXiv API · Hugging Face API).
   여기 숫자를 바꾸면 날짜도 같이 바꾼다. */
export const now = {
  eyebrow: "Now · 2026년 9~10월",
  h2: "지금 만들고 있는 것",
  lede: "플랫폼 위에서 모델을 직접 만들고, 논문으로 공개하고, 에이전트로 일하게 합니다. 최근 두 달의 결과물입니다.",
  papersTitle: "arXiv 논문 12편",
  papersNote: "2026년 9~11월 제출 · 단독 저자 6편, 공저 6편 · 날짜는 arXiv v1 제출일(ID 는 공개 월 기준)",
  papersMore: "나머지 6편 보기",
  papers: [
    { id: "2611.21974", date: "11.16", t: "Beyond Bitwidth: Deployment-Constrained Mixed-Precision Quantization for Multilingual LLM Inference on NVIDIA Blackwell", d: "8B 모델의 저비트 양자화를 정확도, 지원 커널 실행, 메모리와 지연 한도라는 배포 조건 아래에서 평가하고, 사전등록한 게이트를 모두 통과하는 혼합 정밀도 구성을 찾습니다." },
    { id: "2611.14835", date: "11.10", t: "What Does an RF Fingerprint Identify? A Cross-Corpus Evaluation of Hardware-Family-Associated and Unit-Level Signal", d: "RF 지문 벤치마크가 개별 기기를 구분하는지, 하드웨어 계열을 구분하는지를 크기를 맞춘 무작위 그룹과 비교해 여러 코퍼스에서 따져 봅니다." },
    { id: "2611.11892", date: "11.09", t: "When Answer Decodability Is Not a Decision: Separating Final-Answer and Imminent-Emission Signals in Chain-of-Thought", d: "사고 사슬 은닉 상태에서 답이 읽힌다고 모델이 이미 결정했다고 볼 수는 없습니다." },
    { id: "2611.11965", date: "11.09", t: "ChainCheck: Near-Perfect Evidence-Sufficiency Scores Can Conceal Sensitivity to Construction Artifacts -- Paired Conditional Contrasts that Expose an Evaluation Confound", d: "근거 충분성 벤치마크의 높은 점수가 다단계 추론이 아니라 편집 흔적에 대한 민감도일 수 있음을, 인공물만 쓰는 기준선과 짝지은 대조로 드러내는 평가 타당성 감사입니다." },
    { id: "2610.27397", date: "10.19", t: "When PTQ Calibration Helps or Hurts", d: "양자화 보정 데이터가 오히려 임베더를 무너뜨리는 지점을 재고, 검증 게이트로 피합니다." },
    { id: "2610.19343", date: "10.14", t: "Counterfactual Gate-Support Decomposition", d: "학습 데이터 필터의 효과를 '고르는 몫'과 '다시 나누는 몫'으로 분리합니다." },
    { id: "2610.17643", date: "10.13", lead: true, r: "정답을 공개하지 않은 300문항 벤치에서, 추론을 쓰면 행동 정확도가 17.3점 오릅니다", t: "When Should Enterprise Policy Decisions Be Learned, and When Should They Be Reasoned?", d: "기업 정책 판단을 학습으로 풀지 추론으로 풀지 가르는 기준을 실측으로 세웁니다." },
    { id: "2610.09227", date: "10.06", t: "Quantize by Drift", d: "라벨 없이 층별 정밀도를 정하는 임베더 혼합 정밀도 양자화입니다." },
    { id: "2610.00170", date: "09.16", lead: true, r: "3 MiB·p95 20ms 제약 안에서 실제 상품명의 중분류 top-5 정확도가 75.0%입니다(무작위 기준선 18.4%)", t: "On-Device Commercial Intent Retrieval in 3 MiB", d: "크기·지연·프라이버시 제약 아래 3 MiB 온디바이스 의도 검색 시스템입니다." },
    { id: "2610.00164", date: "09.14", t: "Metric-Construction Coupling Inflates Synthetic Dialect Recovery", d: "합성 방언 복원 점수가 지표 설계 때문에 부풀려지는 현상을 측정합니다." },
    { id: "2609.16391", date: "09.14", t: "Where Post-Training Quantization Breaks Text Embedders", d: "임베더 네 계열에서 양자화가 깨지는 지점을 지도로 그립니다." },
    { id: "2609.11291", date: "09.10", t: "Off-Target Effects of Response-Style Alignment in a Korean 27B LM", d: "한국어 27B 모델의 응답 스타일 정렬이 남기는 부작용을 잽니다." }
  ],
  modelsTitle: "Hugging Face 공개 모델 124종",
  modelsNote: "2026-10-23 기준 · 대화형 에이전트에 들어가는 모델을 분야별로 직접 학습했습니다",
  modelsLink: { label: "ThakiCloud 조직 보기", url: "https://huggingface.co/ThakiCloud" },
  models: [
    { name: "Human-KO 챗봇 패밀리", tag: "27B · 한국어 대화", d: "기업 상담(Enterprise), 소상공인 매장 응대(MerchantDesk), 금융, 안전, 5개 지역 방언(Satoori)까지. 답할지·되물을지·도구를 부를지·사람에게 넘길지를 고르는 판단을 학습했습니다.", url: "https://huggingface.co/ThakiCloud/Qwen3.8-27B-Human-KO-MerchantDesk-v0.1" },
    { name: "RAG-Gate", tag: "4B · 8B · 9B · 27B", d: "검색 뒤·생성 앞에서 근거가 충분한지 보고 답할지, 다시 찾을지, 멈출지 한 토큰으로 정합니다.", url: "https://huggingface.co/ThakiCloud/RAG-Gate-9B" },
    { name: "FactGuard · ChainCheck-Judge", tag: "4B ~ 27B", d: "주장과 근거를 대조하는 검증 모델, 그리고 추론 사슬이 끊겼는지를 채점하는 RAG 심판 모델입니다.", url: "https://huggingface.co/ThakiCloud/ChainCheck-Judge-Qwen3.8-27B" },
    { name: "PolicyGate · Decision", tag: "2B · 9B", d: "한국어 규정과 사실을 읽고 에이전트의 다음 행동을 고르는 결정 모델입니다. vLLM 본체에 RFC #62145·PR #62272로 구조를 제안했습니다.", url: "https://huggingface.co/ThakiCloud/Thaki-Decision-2B-v0.2" },
    { name: "SKILLRET", tag: "22M ~ 8B", d: "요청에 맞는 에이전트 스킬을 찾는 임베딩·리랭커와, 기기에 들어가는 Edge 양자화판입니다.", url: "https://huggingface.co/ThakiCloud/SKILLRET-Embedding-0.6B" },
    { name: "서빙용 양자화판", tag: "NVFP4 · W4A16", d: "Qwen3.8-27B·Qwen3-Coder-30B를 NVFP4·GPTQ·AWQ로 줄이고 DFlash 추측 디코딩과 함께 서빙까지 검증했습니다.", url: "https://huggingface.co/ThakiCloud/Qwen3.8-27B-NVFP4-GPTQ-txt" }
  ],
  foldReels: "나머지 영상 7편 더 보기",
  foldWork: "이전 작업 더 보기",
  proof: "arXiv 논문 12편 · Hugging Face 공개 모델 124종 · vLLM RFC·PR",
  play: "영상 재생",
  subs: "한국어 자막"
};
