/* 상세 아키텍처 — 전체 컴포넌트(계층) + 번호 붙은 플로우. 화살표는 deck.js 가 실제 박스 위치를 재서 그린다. */
(() => {
  const I = (f) => `img/${f}`;
  const A = {};

  /* ───────── 멀티클러스터 인프라 (Karmada + MultiKueue) — 손으로 배치한 상세도 ───────── */
  const M = '<defs><marker id="k1" markerWidth="12" markerHeight="12" refX="9" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="#1d4ff2"/></marker><marker id="k2" markerWidth="12" markerHeight="12" refX="9" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="#f0a020"/></marker><marker id="k3" markerWidth="12" markerHeight="12" refX="9" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="#8b93a3"/></marker></defs>';
  const bx = (x, y, w, h, cls, inner) => `<div class="box ${cls}" data-r style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;padding:12px 16px">${inner}</div>`;
  const sm = (t) => `<small style="margin-bottom:2px">${t}</small>`;
  const h4 = (t, sz = 24) => `<h4 style="font-size:${sz}px">${t}</h4>`;
  const pp = (t, sz = 17) => `<p style="font-size:${sz}px;margin-top:2px">${t}</p>`;
  const worker = (x, name, gpu, extra) => `
    ${bx(x, 748, 380, 252, "soft", `${sm("WORKER CLUSTER")}<div style="display:flex;align-items:baseline;gap:12px">${h4(name, 26)}<span style="font-size:14px;color:var(--ink-3);font-weight:600">${gpu}</span></div>`)}
    ${bx(x + 14, 822, 170, 52, "", `${h4("tcf-agent", 16)}${pp("아웃바운드 역터널", 13)}`)}
    ${bx(x + 196, 822, 170, 52, "line", `${h4("Kueue 로컬 큐", 16)}${pp("로컬 cq · 비선점", 13)}`)}
    ${bx(x + 14, 882, 170, 52, "", `${h4("vLLM Deployment", 16)}${pp("retain-replicas · HPA", 13)}`)}
    ${bx(x + 196, 882, 170, 52, "", `${h4("TrainJob · Job", 16)}${pp("suspend → admit", 13)}`)}
    ${bx(x + 14, 942, 352, 46, "ext", `${h4(extra, 15)}`)}`;
  const tag = (x, t) => `<div data-r style="position:absolute;left:${x}px;top:706px;font:700 16px var(--sans);color:var(--ink-2);background:var(--paper);padding:2px 8px;border-radius:8px;border:1.5px solid var(--rule)">${t}</div>`;
  A.karmada = { type: "html", id: "karmada", label: "00 멀티클러스터 GPU 인프라 · 상세 아키텍처",
    html: `<div class="kicker" data-r>Portfolio 00 · Multi-cluster GPU Infrastructure · Karmada + MultiKueue</div>
    <div class="title" data-r style="font-size:62px">여러 GPU 클러스터를 <span style="color:var(--blue)">하나처럼</span> — 배치는 Karmada, 큐는 MultiKueue</div>
    <div class="lead" data-r style="top:190px;font-size:25px">허브 하나가 워커 4개를 역터널로 묶는다. Karmada 는 "어디에 둘지 · 죽으면 어디로"만, 실행 중 replicas 는 Metis 러너가, 배치 잡은 MultiKueue 가 맡는다.</div>
    <div class="canvas">
      ${bx(80, 258, 1760, 440, "soft", `${sm("MANAGEMENT HUB — 컨트롤 평면 (prod-mgmt · dev-mgmt) · 워커에 인바운드 포트 없음")}`)}
      ${bx(100, 302, 300, 130, "", `${sm("ENTRY")}${h4("Envoy 엣지 → serve-gateway", 22)}${pp("Host 만으로 라우팅 · 키 · 한도 · 미터링 (변경 없음)", 14)}`)}
      ${bx(100, 444, 300, 118, "", `${sm("TRAFFIC")}${h4("TKAIRoute · placement-sync", 22)}${pp("clusters[] · weight → HTTPRoute", 14)}`)}
      ${bx(100, 574, 300, 108, "", `${sm("MESH")}${h4("tcf-routing-operator · Istio", 22)}${pp("SNI 홉으로 워커 파드까지", 15)}`)}
      ${bx(420, 302, 380, 130, "ink", `${sm("PLATFORM")}${h4("Metis 러너 · ml-platform", 22)}${pp("생성 · wake / pause · HPA 는 그대로 소유. 배치 결과(RB)를 읽어 대상 클러스터를 정한다", 15)}`)}
      ${bx(420, 444, 380, 118, "ink", `${sm("GITOPS")}${h4("ArgoCD · tcf-manager", 22)}${pp("Cluster 등록 · Kueue · Kyverno · adapter 를 워커에 Push", 15)}`)}
      ${bx(420, 574, 380, 108, "ink", `${sm("ACCESS PATH")}${h4("tcf-mgmt-kube-proxy /k8s/&lt;uid&gt;", 21)}${pp("허브 → 워커 kube API (Push 모드의 길)", 15)}`)}
      ${bx(820, 302, 620, 380, "blue", `${sm("KARMADA — 배치 · 전파 · failover 만")}`)}
      ${bx(836, 344, 190, 96, "", `${h4("karmada-apiserver", 18)}${pp("리소스 템플릿 · etcd", 14)}`)}
      ${bx(1036, 344, 190, 96, "", `${h4("scheduler", 18)}${pp("클러스터 선택 · replicas 분할", 14)}`)}
      ${bx(1236, 344, 190, 96, "", `${h4("scheduler-estimator", 18)}${pp("노드 단위 GPU 가용 계산", 14)}`)}
      ${bx(836, 450, 190, 96, "", `${h4("controller-manager", 18)}${pp("binding · execution · status", 13)}`)}
      ${bx(1036, 450, 190, 96, "", `${h4("descheduler", 18)}${pp("못 뜬 replica 재배치", 14)}`)}
      ${bx(1236, 450, 190, 96, "", `${h4("failover", 18)}${pp("Lease 40s → taint → graceful 10분", 14)}`)}
      ${bx(836, 556, 590, 114, "", `${h4("PropagationPolicy · OverridePolicy · ResourceBinding", 18)}${pp("Divided+Aggregated(한 클러스터 우선) · clusterAffinities B200→H200 failover 순서 · overflowAffinities 피크 넘침 · spreadConstraints 학습은 안 쪼갬 · RB 는 러너·placement-sync 가 읽는 정본", 14)}`)}
      ${bx(1460, 302, 360, 380, "line", `${sm("KUEUE MULTIKUEUE — 배치 잡")}${h4("매니저 큐", 22)}${pp("배치 순서 · 우선순위(소요시간 선언) · 전역 쿼터 · 비선점", 15)}
        <div style="margin-top:8px;border-top:2px dashed var(--rule);padding-top:6px">${h4("AdmissionCheck", 18)}${pp("자리 있는 워커 큐로 Job 복제 → 멤버 Kueue 가 suspend 해제", 14)}</div>
        <div style="margin-top:6px;border-top:2px dashed var(--rule);padding-top:6px">${h4("산출물 S3 sink · 재개", 18)}${pp("축출돼도 만든 만큼 남는다", 14)}</div>`)}
      ${tag(272, "① 가중치 라우팅 → 워커 HTTPRoute")}${tag(632, "② 설정 Push · 역터널 kube API")}${tag(1152, "③ 템플릿 전파 · 상태 수집 · failover")}${tag(1662, "④ Job 복제 · admit")}
      ${worker(80, "B200 × 8", "NVLink · 멀티 GPU · 1순위", "서빙 cq · 배치 cq cohort — pause 된 GPU 를 배치가 빌려 씀")}
      ${worker(540, "H200 × 4", "공유 prod · 1잡 1장 · 2순위", "overflow — 피크 때만 넘치고 축소는 보조부터")}
      ${worker(1000, "H100 × 2", "dev 허브 · 실험 기본", "dev S3 · 스모크 후 본 제출")}
      ${worker(1460, "5070 Ti × 2", "에지 · 스모크", "이미지 호환표로 제출 전 검사")}
      <svg class="wires" viewBox="0 0 1920 1080">${M}
        <path class="flow" d="M250 432 V440" marker-end="url(#k1)"/>
        <path class="flow" d="M405 367 H412" marker-end="url(#k1)"/>
        <path class="flow" d="M805 367 H812" marker-end="url(#k1)"/>
        <path class="flow" d="M1445 420 H1452" marker-end="url(#k1)"/>
        <path class="flow" d="M250 684 V748" marker-end="url(#k1)"/>
        <path class="flow" d="M610 684 V748" marker-end="url(#k1)"/>
        <path class="flow" d="M1130 684 V748" marker-end="url(#k1)"/>
        <path class="flow" d="M1640 684 V748" marker-end="url(#k1)"/>
      </svg></div>
    <div class="chips" data-r style="bottom:10px"><div class="chip"><b>16</b><span>GPU · 클러스터 4 · 허브 2</span></div><div class="chip"><b>13곳</b><span>"엔드포인트 = 클러스터 1개" 가정 제거</span></div><div class="chip"><b>2 클러스터</b><span>MultiKueue + TrainJob kind 실측</span></div><span class="src">armada-core · karmada-v3 설계</span></div>`,
    note: "추론·학습 플랫폼 앞단의 인프라입니다. 허브가 워커 GPU 클러스터 넷을 역터널로 묶고, Karmada 에는 배치와 failover 만 맡깁니다. 실행 중 replicas 는 지금처럼 Metis 러너가, 배치 잡은 MultiKueue 가 워커 큐로 복제합니다. 트래픽 경로는 이미 있는 TKAIRoute 의 가중치를 쓰므로 serve-gateway 는 바꾸지 않습니다. kind 두 클러스터에서 MultiKueue 와 TrainJob 을 실측했고, 실 GPU 클러스터 적용은 다음 단계입니다." };

  /* ───────── 커리어 스토리 — 한 장 ───────── */
  A.story = { type: "html", id: "story", label: "20년 — 인식기에서 에이전트까지",
    html: `<div class="kicker" data-r>Story · 2005 → 2026</div>
    <div class="title" data-r style="font-size:66px">졸음 운전자 인식에서 <span style="color:var(--blue)">에이전트 경제</span>까지</div>
    <div class="lead" data-r style="top:196px">인식기를 만들던 사람이 인식기를 돌리는 플랫폼을 만들고, 이제 그 위에서 일하는 에이전트를 만듭니다. 20년 동안 한 줄로 이어진 이야기입니다.</div>
    <div class="story">
      <div class="acts" data-r><div class="act g">ACT 1 · 인식기를 만들다 (2005–2015)</div><div class="act">ACT 2 · 인식기를 돌리는 플랫폼 (2017–2024)</div><div class="act b">ACT 3 · 그 위에서 일하는 에이전트 (2025–)</div></div>
      <div class="rail" data-r></div>
      <div class="eras">
        <div class="era" data-r><div class="yr">2005–07</div><div class="org">연세대 대학원 · 삼성전자 과제</div><div class="card"><b>졸음 운전자 인식</b><p>운전자 얼굴·눈 상태를 영상으로 읽어 졸음을 판정. 처음 만든 인식기.</p><em>석사<small>컴퓨터과학 · 2007</small></em></div></div>
        <div class="era" data-r><div class="yr">2008–11</div><div class="org">Daum</div><div class="card"><b>사물 인식 · 이미지 검색</b><p>Hamming Embedding 과 LIS 인덱싱으로 700만 장을 실시간 매칭.</p><em>700만 장<small>실시간 이미지 검색 · 2010</small></em></div></div>
        <div class="era" data-r><div class="yr">2011–20</div><div class="org">삼성전자</div><div class="card"><b>음악 인식 → ML 플랫폼 → 5G GPU</b><p>300만 곡 지문 인식 엔진. 그 다음은 모델을 돌리는 사내 K8s ML 플랫폼, 5G vRAN GPU 통계.</p><em>300만 곡<small>실시간 음악 인식 · 외부 API 없이</small></em></div></div>
        <div class="era" data-r><div class="yr">2021–24</div><div class="org">Toss</div><div class="card"><b>얼굴 결제 · CDP · 스케줄러 · Tosst</b><p>3D 위조 방지 얼굴 인증, 개인화 예측, OR-Tools 근무 편성, 브랜드 이미지 생성.</p><em>2주 → 5분<small>근무 편성 · A/B 기간 75% 단축</small></em></div></div>
        <div class="era" data-r><div class="yr">2024–25</div><div class="org">2i Studio · 창업</div><div class="card"><b>얼굴 기반 생성 AI 제품</b><p>동일인물성을 지키는 생성 파이프라인을 만들어 일본·대만·홍콩까지.</p><em>5만 명<small>유료 사용자 · 매출 4억 원</small></em></div></div>
        <div class="era now" data-r><div class="yr">2025–</div><div class="org">ThakiCloud</div><div class="card"><b>추론 · 학습 · 에이전트 플랫폼</b><p>직접 모델을 만들어 공개하고, 그 모델이 일하는 에이전트 제품을 하네스로 혼자 여러 개 돌린다.</p><em>123 모델<small>공개 · arXiv 8편 · vLLM 제안</small></em></div></div>
      </div>
      <div class="thread" data-r><div><b>한 가지 습관</b> — 외부 API 를 빌리지 않고 인식기·모델을 처음부터 직접 만든다</div><div><b>한 가지 전환</b> — 모델 하나에서, 모델을 만들고 돌리고 일하게 하는 시스템으로</div><div><b>한 가지 결과</b> — 그 시스템을 한 사람이 자동으로 돌려 열여섯 가지를 동시에 만들었다</div></div>
    </div>`,
    note: "제 이야기는 대학원 때 삼성전자 과제로 만든 졸음 운전자 인식기에서 시작합니다. 다음에서 사물 인식과 이미지 검색, 삼성에서 음악 인식 엔진을 만들다가, 인식기를 돌리는 플랫폼 쪽으로 옮겨 갔습니다. 토스에서 얼굴 결제와 스케줄러, 창업에서 생성 AI 제품을 냈고, 지금은 모델을 만들고 그 위에서 에이전트가 일하는 플랫폼을 만듭니다. 20년 동안 바뀌지 않은 건 직접 만든다는 것이고, 바뀐 건 하나를 만들던 사람이 시스템을 만든다는 점입니다." };

  /* ───────── 플랫폼 ───────── */
  A.data = { type: "sys", id: "data", label: "01 학습 데이터 플랫폼 · 상세 아키텍처",
    kicker: "Portfolio 01 · Training Data Platform", title: "학습 데이터 플랫폼 — 약점에서 데이터로",
    lead: "모델이 틀리는 곳을 먼저 재고, 그 약점을 메우는 데이터만 만들어 **게이트를 통과한 것만** 봉인합니다.",
    layers: [
      { h: "측정 · 계약", items: [{ id: "eval", t: "Eval 벤치", s: "현재 모델 약점 측정" }, { id: "weak", t: "Weakness 태거", s: "틀린 곳을 gap 태그로" }, { id: "contract", t: "Data Contract (TOML)", s: "유사도 임계 · 예산 · 금지 규칙 — 정책의 유일한 정본", k: "gate", w: 2 }, { id: "logs", t: "대화 전사 · 사용 로그", s: "비밀값 제거 → SFT · 선호쌍", k: "data" }] },
      { h: "에이전트", hot: true, items: [{ id: "plan", t: "Plan", s: "약점별 예산 배분 · 복습 하한(replay floor)", k: "agent" }, { id: "gen", t: "생성 에이전트", s: "문항 · 궤적 · 변형 생성", k: "agent", w: 2 }, { id: "verify", t: "검증 에이전트", s: "근거 대조 · 형식 · 난이도", k: "agent" }] },
      { h: "모델 · 게이트", items: [{ id: "llm", t: "Qwen3.8-27B", s: "NVFP4 + DFlash 상주 엔드포인트 — 새 GPU 안 띄움", k: "model" }, { id: "gate", t: "결정론 게이트", s: "중복 · 누출 · 형식 · 근거 — 코드가 판정", k: "gate" }, { id: "ctrl", t: "대조군 팔", s: "게이트 끈 팔과 같은 시드로 비교", k: "gate" }, { id: "council", t: "Judge Council", s: "설계 불변식: 판정에 넣지 않는다", k: "ext" }] },
      { h: "보존", items: [{ id: "seal", t: "Seal · Ledger", s: "blake3 append-only 체인", k: "data" }, { id: "s3", t: "S3 3곳", s: "원본 104.6GB · 29만 파일", k: "data" }, { id: "cat", t: "카탈로그 레포", s: "≤100MB git · 지문 멱등 build/check", k: "data" }, { id: "drive", t: "Drive 아카이브", s: "초과분 · archives.json 원장", k: "data" }, { id: "maxis", t: "→ Maxis 학습", s: "다음 장", k: "ext" }] },
    ],
    flows: [["eval", "weak", "약점"], ["weak", "plan"], ["contract", "plan", "정책"], ["plan", "gen", "예산"], ["gen", "llm", "생성 요청"], ["gen", "verify"], ["verify", "gate"], ["gate", "ctrl", "비교", "soft"], ["gate", "seal", "통과분만"], ["seal", "cat", "백업"], ["cat", "drive"], ["seal", "maxis", "학습 데이터"], ["maxis", "eval", "다음 라운드", "back"]],
    chips: [{ v: "10/10", k: "게이트 켠 팔이 시드 전부 승" }, { v: "730", k: "Rust 테스트 · 크레이트 8" }, { v: "104.6→32.9GB", k: "학습데이터 252묶음 보존" }],
    src: "agentic-data-factory · training-data-catalog",
    note: "데이터를 많이 만드는 게 아니라 필요한 데이터만 만듭니다. 계약이 정책의 정본이고, 생성 모델은 사내 상주 27B 를 그대로 씁니다. 게이트를 켠 팔과 끈 팔을 같은 시드로 비교해 열 번 모두 이겼습니다. 영속 DB 가 없는 프로토타입 단계라는 점은 그대로 말씀드립니다." };

  A.maxis = { type: "sys", id: "maxis", label: "02 학습 플랫폼 Maxis · 상세 아키텍처",
    kicker: "Portfolio 02 · Training Platform", title: "Maxis — 다섯 가지 학습을 한 파이프라인에",
    lead: "SFT 부터 GRPO 까지 같은 제출 경로, 같은 게이트, 같은 평가로. 실패가 다시 학습 재료로 돌아옵니다.",
    layers: [
      { h: "입력", items: [{ id: "ds", t: "데이터셋 프리스테이지", s: "S3 59+ · messages 포맷", k: "data" }, { id: "syn", t: "합성 · 증류 데이터", s: "← 데이터 플랫폼", k: "data" }, { id: "tpl", t: "학습 템플릿", s: "SFT · CPT · DPO · GRPO · GKD" }, { id: "ui", t: "콘솔 · API", s: "파이프라인 빌더 · Text · Tabular · DevSpace", w: 2 }] },
      { h: "제출 게이트", items: [{ id: "kyv", t: "Kyverno", s: "라벨 · 정책 검사", k: "gate" }, { id: "lim", t: "LimitRange", s: "자원 상한", k: "gate" }, { id: "kq", t: "Kueue", s: "큐 · 소요시간 등급 · 쿼터 · 비선점", k: "gate" }, { id: "mkq", t: "MultiKueue", s: "클러스터 선택 → 인프라 장", k: "gate" }] },
      { h: "학습", hot: true, items: [{ id: "tj", t: "TrainJob 컨트롤러", s: "kubeflow trainer · batch Job 폴백" }, { id: "dist", t: "DDP · FSDP + LoRA", s: "B200 8장까지 · H200 은 1장", k: "model" }, { id: "ckpt", t: "체크포인트 → S3", s: "EXIT trap · 축출돼도 남는다", k: "data" }, { id: "loop", t: "자기증류 루프", s: "실패 샘플 → 다음 라운드", k: "agent" }] },
      { h: "평가 · 등록", items: [{ id: "serve", t: "vLLM LoRA 서빙", s: "학습 직후 바로 띄움", k: "model" }, { id: "ab", t: "전후 A/B", s: "같은 held-out · 같은 게이트 · 3회 반복", k: "gate" }, { id: "reg", t: "Model Registry", s: "Compare · Benchmark", k: "data" }, { id: "mlf", t: "MLflow", s: "실험 추적", k: "data" }, { id: "hf", t: "→ HF 공개 · Metis", s: "카탈로그 등록", k: "ext" }] },
    ],
    flows: [["ds", "tj"], ["syn", "tj"], ["tpl", "kyv", "제출"], ["kyv", "lim"], ["lim", "kq"], ["kq", "mkq"], ["kq", "tj", "admit"], ["tj", "dist"], ["dist", "ckpt", "매 스텝"], ["ckpt", "serve"], ["serve", "ab"], ["ab", "reg", "통과"], ["reg", "hf"], ["ab", "loop", "실패분", "back"], ["loop", "syn", "재학습", "back"]],
    chips: [{ v: "5종", k: "학습 메서드 한 경로" }, { v: "0.14→0.95", k: "증권 준법률 · H200 1장 26분" }, { v: "3", k: "제출 게이트" }],
    src: "metis-finetune-eval · humanko-finance · llm-training",
    note: "학습 메서드 다섯 가지를 한 파이프라인으로 돌립니다. 제출은 Kyverno, LimitRange, Kueue 세 게이트를 거쳐 큐에 들어가고, 체크포인트는 EXIT trap 으로 S3 에 남습니다. 이 경로로 증권 준법 모델을 H200 한 장, 26분 학습해 준법률 중앙값을 0.14에서 0.95로 올렸습니다." };

  A.metis = { type: "sys", id: "metis", label: "03 추론 플랫폼 Metis · 상세 아키텍처",
    kicker: "Portfolio 03 · Inference Platform", title: "Metis — 고르고, 배포하고, 토큰으로 잰다",
    lead: "관리 평면 하나가 여러 GPU 클러스터를 아웃바운드 터널로 묶습니다. 워커에 인바운드 포트를 열지 않습니다.",
    layers: [
      { h: "입구", items: [{ id: "cli", t: "클라이언트", s: "OpenAI 호환 SDK · 기존 코드 그대로", k: "ext" }, { id: "edge", t: "Envoy 엣지", s: "TLS · 서브도메인" }, { id: "gw", t: "serve-gateway", s: "Host 라우팅 · API 키 · RPM · 미터링", w: 2 }, { id: "mesh", t: "Istio 메시", s: "SNI 홉 → 워커 파드" }] },
      { h: "관리 평면", hot: true, items: [{ id: "hub", t: "Model Hub", s: "모델 · 데이터셋 카탈로그", k: "data" }, { id: "form", t: "배포 폼 · API", s: "클러스터 · 레플리카 · GPU 종류" }, { id: "runner", t: "Runner", s: "vLLM Helm 설치 · wake / pause · 상태 조정", k: "agent" }, { id: "iam", t: "IAM · 서비스 계정", s: "키 · 쿼터 · 비용 알림", k: "gate" }] },
      { h: "연결", items: [{ id: "proxy", t: "tcf-mgmt-kube-proxy", s: "허브 → 워커 kube API (역터널)" }, { id: "route", t: "TKAIRoute", s: "클러스터별 HTTPRoute · weight" }, { id: "clusters", t: "워커 클러스터 4", s: "B200 · H200 · H100 · 5070 — 인프라 장", k: "data", w: 2 }] },
      { h: "실행 · 관측", items: [{ id: "vllm", t: "vLLM 파드", s: "NVFP4 · DFlash 튜닝 기본값", k: "model" }, { id: "hpa", t: "HPA · 0↔N", s: "pause barrier · 콜드 스타트 503" }, { id: "meter", t: "Token metering", s: "사용자 · 프로젝트 · 모델 · 엔드포인트", k: "data" }, { id: "obs", t: "VictoriaMetrics · Logs", s: "fluent-bit · GPU 카드별 추이", k: "data" }] },
    ],
    flows: [["cli", "edge"], ["edge", "gw"], ["gw", "mesh", "Host"], ["mesh", "vllm", "요청"], ["hub", "form", "선택"], ["form", "runner", "배포"], ["runner", "proxy", "설치 · scale"], ["proxy", "clusters"], ["runner", "route", "ready → 라우트"], ["route", "mesh"], ["iam", "gw", "키 · 한도", "soft"], ["vllm", "meter", "사용량"], ["vllm", "obs", "로그 · 지표", "soft"], ["hpa", "runner", "wake", "back"]],
    chips: [{ v: "165 / 0", k: "레플리카 강제 종료 중 호출 / 실패" }, { v: "19.5억", k: "최근 7일 계량 토큰" }, { v: "98초", k: "배포 → 기동" }],
    src: "customer-demo serve-gateway 실측 2026-10-22",
    note: "요청은 엣지, 게이트웨이, 메시 세 홉을 지나 워커의 vLLM 파드까지 갑니다. 관리 평면은 역터널로 워커를 다루고, 라우트는 러너가 준비 상태를 확인한 뒤 엽니다. 운영 환경에서 레플리카 두 개 중 하나를 죽여도 165건 호출 중 실패가 없었습니다." };

  A.gateway = { type: "sys", id: "gateway", label: "04 토큰 게이트웨이 · 상세 아키텍처",
    kicker: "Portfolio 04 · Token Gateway", title: "토큰 게이트웨이 — 모든 모달리티를 한 문으로",
    lead: "텍스트·이미지·음성·영상·임베딩을 같은 키, 같은 한도, 같은 원장으로. 장·초·분까지 단위를 바꿔 계량합니다.",
    layers: [
      { h: "입구", items: [{ id: "v1", t: "/v1 · 5 모달리티", s: "chat · images · audio · video · embeddings", w: 2 }, { id: "key", t: "API 키 · 서비스 계정", s: "키 ID 접두부만 노출", k: "gate" }, { id: "acl", t: "조직 · 팀 · ACL", s: "누가 어떤 모델을", k: "gate" }] },
      { h: "정책 파이프라인", hot: true, items: [{ id: "rpm", t: "RPM · 월 쿼터", s: "키 × 모델 · 429", k: "gate" }, { id: "budget", t: "예산 캡 · 알림", s: "비용 상한 · 임계 알림", k: "gate" }, { id: "lic", t: "라이선스 게이트", s: "카탈로그 59행 · KR 제외 1건 자동 차단", k: "gate" }, { id: "cache", t: "시맨틱 캐시", s: "같은 질문 0 토큰 (계획)", k: "ext" }] },
      { h: "중계", items: [{ id: "proxy", t: "proxyStream", s: "업스트림 스트리밍 중계 · 비밀값 스크럽" }, { id: "up", t: "업스트림 모델", s: "Metis 엔드포인트 · 외부 모델 카탈로그", k: "model", w: 2 }, { id: "cold", t: "콜드 스타트", s: "503 + Retry-After · dev 72~136초" }] },
      { h: "원장", items: [{ id: "meter", t: "다형 계량", s: "토큰 · 장 · 초 · 분", k: "data" }, { id: "ledger", t: "사용량 원장", s: "누가 · 어떤 모델로 · 얼마나", k: "data" }, { id: "screen", t: "Token metering 화면", s: "Metis 콘솔", k: "data" }, { id: "factory", t: "→ 토큰 팩토리", s: "반복 · 고비용 요청이 학습 재료", k: "ext" }] },
    ],
    flows: [["v1", "key", "인증"], ["key", "rpm"], ["acl", "lic"], ["rpm", "budget"], ["budget", "proxy", "허용"], ["lic", "up", "허용 모델만"], ["proxy", "up"], ["up", "cold", "0 → N", "soft"], ["up", "meter", "응답 단위"], ["meter", "ledger"], ["ledger", "screen"], ["ledger", "factory", "증류 재료", "back"], ["ledger", "budget", "누적", "back"]],
    chips: [{ v: "27/27", k: "정책 e2e" }, { v: "18/18", k: "계량 정확도" }, { v: "22/22", k: "테넌시 격리" }, { v: "200 / 401", k: "운영 환경 키 실측" }],
    src: "token-factory-gateway 프로토타입 · Metis IAM",
    note: "입구에서 키와 ACL, 정책 파이프라인에서 한도와 예산과 라이선스, 그 뒤에 스트리밍 중계와 계량 원장이 있습니다. 원장은 삼성 1번 슬라이드의 토큰 원장이고, 반복되는 고비용 요청이 토큰 팩토리의 재료가 됩니다." };

  A.models = { type: "sys", id: "models", label: "05 기업향 특화 모델 · 구조",
    kicker: "Portfolio 05 · Enterprise Models · 최근 3개월", title: "범용 챗봇이 아니라 <span style='color:var(--blue)'>판단하는 모델</span>",
    lead: "에이전트가 일하는 길목마다 작은 특화 모델을 둡니다. 답할지, 다시 찾을지, 도구를 부를지, 멈출지.",
    layers: [
      { h: "입력", items: [{ id: "q", t: "사용자 요청", s: "질문 · 업무 지시", k: "ext" }, { id: "ret", t: "검색 결과 · 문서", s: "RAG 근거 · 규정 · 사실", k: "data" }, { id: "tools", t: "도구 · 시스템", s: "ERP · 결제 · 티켓", k: "ext" }] },
      { h: "판단 모델", hot: true, items: [{ id: "rag", t: "RAG-Gate 4B~27B", s: "답 · 재검색 · 멈춤 한 토큰 · .79→.94", k: "model" }, { id: "fact", t: "FactGuard 4B~27B", s: "주장 ↔ 근거 SUPPORTED · CONTRADICTED · STALE", k: "model" }, { id: "chain", t: "ChainCheck-Judge 27B", s: "추론 사슬 채점 심판", k: "model" }] },
      { h: "행동 모델", items: [{ id: "policy", t: "PolicyGate 9B", s: "한국어 규정 → 다음 행동 (vLLM RFC 제안)", k: "model" }, { id: "dec", t: "Decision 2B", s: "7개 행동 중 선택 · 기기급", k: "model" }, { id: "act", t: "KoToolAct 4B", s: "기업 도구 호출 91%", k: "model" }, { id: "skill", t: "SKILLRET 22M~8B", s: "스킬 검색 · Edge 양자화", k: "model" }] },
      { h: "대화 · 도메인", items: [{ id: "hk", t: "Human-KO 27B", s: "금융 · 기업 · 안전 · 방언 5종", k: "model" }, { id: "md", t: "MerchantDesk 27B", s: "매장 응대 0.61→0.71", k: "model" }, { id: "rr", t: "Commerce Rerank 8B", s: "상품 검색 +8.8pp", k: "model" }, { id: "ops", t: "Thaki-Ops 27B", s: "K8s 장애 원인", k: "model" }, { id: "q4", t: "NVFP4 · W4A16 서빙판", s: "DFlash 추측 디코딩", k: "model" }] },
    ],
    flows: [["q", "rag", "답할까 찾을까"], ["ret", "fact", "근거 대조"], ["fact", "chain"], ["rag", "policy", "다음 행동"], ["ret", "policy", "규정"], ["policy", "act", "도구 호출"], ["act", "tools", "실행", "back"], ["policy", "dec", "기기용 축소", "soft"], ["chain", "hk", "검증된 답"], ["act", "md"], ["skill", "act", "맞는 스킬", "soft"]],
    chips: [{ v: ".79→.94", k: "RAG-Gate 27B 정확도 (14,818건)" }, { v: "91%", k: "KoToolAct 과제 성공" }, { v: "+8.8pp", k: "Rerank nDCG@10" }, { v: "123", k: "공개 모델" }],
    src: "Hugging Face ThakiCloud 모델 카드",
    note: "요청이 들어오면 RAG-Gate 가 답할지 찾을지를 정하고, FactGuard 가 근거를 대조하고, PolicyGate 가 규정을 읽어 다음 행동을 고르고, KoToolAct 가 도구를 부릅니다. 대화는 Human-KO 계열이 맡습니다. 성과가 없었던 모델은 일부러 뺐고, KoToolAct 는 사후 감사 반영 시 87.75% 입니다." };

  /* ───────── 에이전트 제품 ───────── */
  A.paxis = { type: "sys", id: "paxis", label: "06 Paxis · 상세 아키텍처",
    kicker: "Portfolio 06 · Agent Platform", title: "Paxis — 목표 한 줄, 에이전트 팀이 끝까지",
    lead: "오케스트레이터가 일을 쪼개고, 작은 모델이 맞는 스킬을 고르고, 독립 검토자가 재작업을 시킵니다.",
    layers: [
      { h: "접점", items: [{ id: "ch", t: "채널", s: "웹 · Slack · Telegram · 음성", k: "ext" }, { id: "goal", t: "미션 한 줄", s: "“경쟁사 가격 정책 조사해 표로”" }, { id: "proj", t: "Org → Project → Team", s: "테넌시 · 권한 범위", k: "gate" }] },
      { h: "조율", hot: true, items: [{ id: "orch", t: "오케스트레이터", s: "태스크 DAG 분해 · 재시도", k: "agent" }, { id: "skr", t: "SKILLRET-Edge 22M", s: "936 스킬 · 툴 선택 · CPU · 569→42ms", k: "model" }, { id: "deleg", t: "위임 · 샌드박스", s: "하위 에이전트 병렬 · 툴 화이트리스트", k: "agent" }, { id: "sched", t: "Proactive Scheduler", s: "반복 미션 · 자동 트리거", k: "agent" }] },
      { h: "실행", items: [{ id: "res", t: "조사 에이전트", s: "웹 · 문서 수집", k: "agent" }, { id: "wr", t: "작성 에이전트", s: "비교표 · 보고서", k: "agent" }, { id: "llm", t: "Qwen3.8-27B NVFP4", s: "1M 컨텍스트 · 외부 모델 카탈로그", k: "model" }, { id: "mcp", t: "MCP 커넥터 · 도구", s: "검색 · 파일 · 사내 API", k: "ext" }] },
      { h: "검증 · 기록", items: [{ id: "rev", t: "독립 검토자", s: "review → rework 요청", k: "agent" }, { id: "pol", t: "정책 · 승인 브로커", s: "위험 행동은 사람 승인", k: "gate" }, { id: "audit", t: "감사 이벤트 · trace", s: "span 단위 기록", k: "data" }, { id: "out", t: "산출물 · 보고", s: "Executive Report", k: "data" }] },
    ],
    flows: [["goal", "orch", "미션"], ["proj", "deleg", "권한", "soft"], ["orch", "skr", "스킬 선택"], ["skr", "deleg"], ["deleg", "res"], ["deleg", "wr"], ["res", "llm"], ["wr", "llm"], ["res", "mcp", "도구"], ["wr", "rev", "초안"], ["rev", "wr", "재작업", "back"], ["rev", "pol"], ["pol", "out", "승인"], ["deleg", "audit", "trace", "soft"], ["sched", "orch", "반복", "soft"]],
    chips: [{ v: "13/13", k: "태스크 · 에이전트 3 · 48분" }, { v: "569→42ms", k: "툴 인덱스 첫 턴" }, { v: "17→38/43", k: "스킬 선택 정답 (tf-idf→0.6B)" }],
    src: "praxis config · skillret-edge 원장",
    note: "Paxis 는 회사의 중심 제품입니다. 미션 한 줄이 오케스트레이터로 가고, 22M 짜리 전용 모델이 936개 스킬 중 맞는 것을 고르고, 하위 에이전트가 샌드박스에서 병렬로 돕니다. 독립 검토자가 재작업을 시키고 위험한 행동은 승인 브로커가 막습니다." };

  A.companyos = { type: "sys", id: "companyos", label: "07 Agent CompanyOS · 상세 아키텍처",
    kicker: "Portfolio 07 · Agent CompanyOS", title: "CompanyOS — 말은 LLM 이, <span style='color:var(--blue)'>판정은 코드</span>가",
    lead: "“8월 급여 마감해줘” 한 문장을 끝까지 집행합니다. 금액·기한·의무 판정은 LLM 이 아니라 시행일이 박힌 룰팩이 합니다.",
    layers: [
      { h: "요청", items: [{ id: "msg", t: "한 문장", s: "급여 · 세무 · 수출통제 · 하도급 · 안전 의무", w: 2 }, { id: "ui", t: "웹 · API · 에이전트 도구", s: "125 operation 을 셋이 공유" }, { id: "bp", t: "Blueprint", s: "업무 문서 → AgentSpec · 스모크 통과만 게시", k: "gate" }] },
      { h: "에이전트", hot: true, items: [{ id: "chat", t: "대화 에이전트", s: "의도 → operation 선택", k: "agent" }, { id: "mission", t: "Mission 오케스트레이터", s: "saga 워크플로 · 보상 트랜잭션", k: "agent" }, { id: "llm", t: "Qwen3.8-27B", s: "사내 상주 · 1M 컨텍스트", k: "model" }, { id: "mcp", t: "MCP 커넥터", s: "정부 · 공공 API · 사내 시스템", k: "ext" }] },
      { h: "판정 (결정론)", items: [{ id: "rules", t: "룰팩 kr-2026.x", s: "시행일 · 출처 필수 · TOML", k: "gate" }, { id: "calc", t: "companyos-calc", s: "순수 함수 — LLM 은 계산 안 함", k: "gate" }, { id: "expert", t: "ExpertRequired", s: "전문자격사 판단은 타입으로 차단", k: "gate" }, { id: "domain", t: "도메인 op", s: "payroll 7 · tax 7 · employee 6 · leave 5 …", k: "data" }] },
      { h: "승인 · 증거", items: [{ id: "tok", t: "ApprovalToken", s: "되돌릴 수 없는 단계만 사람", k: "gate" }, { id: "ledger", t: "해시 체인 원장", s: "근거 · 결정 · 승인", k: "data" }, { id: "ci", t: "불변식 10 · CI", s: "코드로 강제", k: "gate" }] },
    ],
    flows: [["msg", "chat", "의도"], ["chat", "llm"], ["chat", "mission", "operation"], ["mission", "rules", "판정 요청"], ["rules", "calc"], ["calc", "domain"], ["expert", "chat", "노출 금지", "soft"], ["mission", "mcp", "조회 · 신고"], ["domain", "tok", "비가역 단계"], ["tok", "ledger", "승인 기록"], ["calc", "ledger", "근거"], ["bp", "mission", "에이전트 정의", "soft"], ["ci", "rules", "검사", "soft"]],
    chips: [{ v: "125", k: "operation (UI · API · 도구 공용)" }, { v: "10", k: "불변식을 CI 로 강제" }, { v: "0", k: "LLM 이 한 계산" }],
    src: "agent-companyos 레포",
    note: "여기에는 일부러 전용 모델을 넣지 않았습니다. 법정 의무 판정은 틀리면 안 되기 때문에 LLM 은 말을 받고 operation 을 고르기만 하고, 판정은 시행일이 박힌 룰팩과 순수 함수가 합니다. 되돌릴 수 없는 단계만 승인 토큰으로 사람이 막고, 모든 판정은 해시 체인에 남습니다." };

  A.soc = { type: "sys", id: "soc", label: "08 보안 관제 챗봇 · 상세 아키텍처",
    kicker: "Portfolio 08 · Autonomous SOC · 제품화 단계", title: "보안 관제 — <span style='color:var(--blue)'>증거 없으면 행동 없다</span>",
    lead: "센서부터 탐지 · 상관 · 모델 · 보안 챗봇 · 승인형 대응까지 직접 만든 온프레미스 SOC. 멀티테넌트 제품 경로로 배선했습니다.",
    layers: [
      { h: "수집 · 탐지", items: [{ id: "sensor", t: "eBPF · ETW 센서", s: "프로세스 · 네트워크 · 인증 · 6노드 14일", k: "data" }, { id: "schema", t: "schema · ledger", s: "봉인 · 해시 · S3 반출" , k: "data" }, { id: "detect", t: "Rust 탐지 · 상관", s: "룰 + 감쇠(attenuation) → 사건" }, { id: "ml", t: "ML 탐지기 10종", s: "flow · 시퀀스 · 이상 · UEBA · URL · 피싱", k: "model" }, { id: "reg", t: "모델 신뢰 레지스트리", s: "미검증 → shadow 레인만 · fail-closed", k: "gate" }] },
      { h: "에이전트", hot: true, items: [{ id: "cmd", t: "Commander", s: "조사 태스크 그래프", k: "agent" }, { id: "inv", t: "Investigation", s: "프로세스 트리 · 흐름 · 세션 · ATT&CK · CVE", k: "agent" }, { id: "triage", t: "Triage", s: "일괄 분류 · 우선순위", k: "agent" }, { id: "llm", t: "Security LLM", s: "Qwen3.8-27B · 도구 화이트리스트 · 주입 방어", k: "model" }, { id: "cyber", t: "Cyber-27B CPT · SFT", s: "보안 코퍼스 3.5억 토큰 · MCQ .74→.87", k: "model" }] },
      { h: "대응", items: [{ id: "resp", t: "대응 제안", s: "IP 차단 · 호스트 격리 · 토큰 회수", k: "agent" }, { id: "gate", t: "서버 측 L2/L3 게이트", s: "fail-closed · 자동 집행 금지", k: "gate" }, { id: "eyes", t: "4-eyes 승인", s: "요청자 ≠ 승인자 · 원자적 소비", k: "gate" }, { id: "soar", t: "SOAR 실행", s: "승인된 것만" }] },
      { h: "제품", items: [{ id: "oidc", t: "OIDC · 멀티테넌트", s: "테넌트 간 누출 0 검사", k: "gate" }, { id: "console", t: "콘솔 · 챗 · 음성", s: "사건 범위로 좁혀진 질문" }, { id: "slack", t: "Slack 질의 봇", s: "팀 허용목록 · 커넥터 비밀 바인딩" }, { id: "ledger", t: "해시 체인 원장", s: "증거 · 결정 · 승인 · 삭제", k: "data" }] },
    ],
    flows: [["sensor", "schema"], ["schema", "detect", "이벤트"], ["ml", "reg", "상태"], ["reg", "detect", "shadow 결과", "soft"], ["detect", "cmd", "사건"], ["cmd", "inv"], ["cmd", "triage"], ["inv", "llm", "증거 · 모델 판단"], ["cyber", "llm", "도메인 가중치", "soft"], ["llm", "resp", "제안"], ["resp", "gate"], ["gate", "eyes"], ["eyes", "soar", "승인"], ["console", "cmd", "질문", "back"], ["soar", "ledger", "기록"], ["oidc", "console", "", "soft"]],
    chips: [{ v: "1,311", k: "커밋 · 9/30 이후" }, { v: "18/18", k: "E2E 챗 시나리오 턴 (r17·r18)" }, { v: "0", k: "안전하지 않은 자율 행동 (KPI)" }],
    src: "autonomous-soc · evals/e2e_ml_chat · ADR-0010/0012",
    note: "보안 관제는 지금 제품화 단계입니다. 센서, 탐지, 모델, 챗봇, 승인형 대응을 실제 앱 경로로 배선했고, 검증되지 않은 탐지 모델은 레지스트리가 막아 shadow 로만 돕니다. 대응은 서버 측 게이트와 4-eyes 승인을 거쳐야만 실행되고, 모든 결정은 해시 체인에 남습니다." };

  A.soc2 = { type: "sys", id: "soc2", label: "08 보안 관제 · 제품 E2E 흐름",
    kicker: "Portfolio 08 · Autonomous SOC · 제품 E2E", title: "로그인부터 승인까지 <span style='color:var(--blue)'>한 흐름으로 검증</span>",
    lead: "실제 앱을 멀티테넌트로 띄워 HTTP 로 끝까지 잇습니다. 단계마다 이웃 테넌트의 흔적이 하나도 없는지 같이 봅니다.",
    layers: [
      { h: "진입", items: [{ id: "login", t: "OIDC 로그인", s: "issuer + subject 로 구분 — 표시 이름은 셋 다 “Kim”", k: "gate" }, { id: "list", t: "테넌트 사건 목록", s: "acme 만 · beta 흔적 0", k: "gate" }, { id: "nb", t: "이웃 테넌트 beta", s: "같은 콘솔 · 격리 대조군", k: "ext" }] },
      { h: "조사", hot: true, items: [{ id: "mlraw", t: "ML 탐지 · 원본 증거", s: "모델 결과 + raw 이벤트", k: "model" }, { id: "kb", t: "지식 검색", s: "근거 인용 · ATT&CK", k: "agent" }, { id: "chat", t: "챗봇 사건 조사", s: "음성 입력 · 읽어주기 · 사건 범위", k: "agent" }, { id: "report", t: "조사 보고서", s: "모델 판단 · 불확실성 · 출처 분리", k: "agent" }] },
      { h: "승인", items: [{ id: "propose", t: "승인형 대응 제안", s: "증거 링크 없으면 버튼 꺼짐", k: "gate" }, { id: "eyes", t: "4-eyes 승인", s: "원자적 소비 · 재사용 불가", k: "gate" }, { id: "exec", t: "실행 · 원장", s: "해시 체인", k: "data" }] },
      { h: "운영 · 수명", items: [{ id: "mem", t: "기억 저장", s: "조사 메모", k: "data" }, { id: "del", t: "삭제 → 재조회 차단", s: "잔존 스캔", k: "gate" }, { id: "slack", t: "Slack 질의 봇", s: "팀 허용목록 · OIDC 연동" }, { id: "conn", t: "커넥터 · 비밀", s: "테넌트 · 호스트 바인딩 · 토큰 스크럽", k: "gate" }] },
    ],
    flows: [["login", "list"], ["list", "mlraw", "사건"], ["mlraw", "chat"], ["kb", "chat", "근거"], ["chat", "report"], ["report", "propose"], ["propose", "eyes"], ["eyes", "exec", "승인"], ["exec", "mem"], ["mem", "del"], ["nb", "list", "누출 검사", "soft"], ["slack", "chat", "", "soft"], ["conn", "slack", "", "soft"]],
    chips: [{ v: "0.74→0.87", k: "Cyber-27B CPT 보안 MCQ" }, { v: "5.9초", k: "챗봇 응답 p50" }, { v: "6", k: "E2E 시나리오 × 3턴" }],
    src: "console/api/tests/test_o7_product_e2e.py",
    note: "제품 E2E 하나가 로그인, 사건 목록, ML 탐지와 원본 증거, 지식 검색, 챗봇 조사, 보고서, 승인형 대응, 4-eyes 승인, 원장, 삭제와 재조회 차단까지 잇습니다. 이웃 테넌트를 같은 콘솔에 두고 단계마다 누출이 없는지 같이 봅니다." };

  A.store = { type: "sys", id: "store", label: "09 빵집 · 매장 에이전트 · 상세 아키텍처",
    kicker: "Portfolio 09 · Store Agents", title: "빵집 — 사장님 한 마디, <span style='color:var(--blue)'>일곱 에이전트</span>",
    lead: "기존 POS 쓰는 모습을 관찰해 매장에 맞게 다시 짜고, 성장은 에이전트 팀이 맡습니다. 외부 발신·계약은 사장님 결재.",
    layers: [
      { h: "매장 접점", items: [{ id: "owner", t: "사장님 채팅 · 음성", s: "“이번 주 단골 다시 부르자”" }, { id: "obs", t: "POS 관찰 (Observer API)", s: "기존 단말 사용 패턴", k: "data" }, { id: "pos", t: "Adaptive POS", s: "스키마 생성 → 매장 맞춤 화면 · 태블릿 2대" }, { id: "voice", t: "음성 STT · TTS", s: "주문 · 응대" }] },
      { h: "에이전트 팀", hot: true, items: [{ id: "gm", t: "growth-manager", s: "위임 · 툴 격리", k: "agent" }, { id: "crm", t: "crm-retention", s: "재구매 · 휴면 고객", k: "agent" }, { id: "sub", t: "subscription-keeper", s: "정기구독", k: "agent" }, { id: "gb", t: "groupbuy-producer", s: "인플루언서 공구", k: "agent" }, { id: "b2b", t: "b2b-sales", s: "도매 거래처", k: "agent" }, { id: "cd", t: "content-director", s: "포토 브리프", k: "agent" }, { id: "da", t: "data-analyst", s: "매출 진단", k: "agent" }] },
      { h: "모델 · 엔진", items: [{ id: "md", t: "Human-KO MerchantDesk 27B", s: "매장 응대 전용 · 0.61→0.71", k: "model" }, { id: "llm", t: "Qwen3.8-27B DFlash", s: "에이전트 공용", k: "model" }, { id: "sm", t: "상태기계 · 결정론 분석", s: "캠페인 · 구독 상태", k: "gate" }, { id: "img", t: "이미지 · 음성 생성", s: "브랜드 제약 판정 후 재생성 50→92%", k: "model" }] },
      { h: "결재 · 데이터", items: [{ id: "card", t: "승인 카드", s: "외부 발신 · 계약 · 결제만", k: "gate" }, { id: "crmdb", t: "고객 · 매출 데이터", s: "POS · 주문 · 구독", k: "data" }, { id: "ext", t: "채널", s: "카카오 · 인스타 · 도매 메일", k: "ext" }] },
    ],
    flows: [["owner", "gm", "지시"], ["obs", "pos", "스키마"], ["gm", "crm"], ["gm", "sub"], ["gm", "gb"], ["gm", "b2b"], ["gm", "cd"], ["gm", "da"], ["da", "crmdb", "진단"], ["crm", "md", "응대 문안"], ["gb", "llm"], ["cd", "img"], ["sub", "sm"], ["crm", "card", "발신 전"], ["card", "ext", "결재 후"], ["voice", "md", "", "soft"]],
    chips: [{ v: "0.61→0.71", k: "응대 해결률 (n=6,000 · 300 매장)" }, { v: "0.10→0.04", k: "불필요한 상위 이관" }, { v: "44/45", k: "에이전트 골든셋" }],
    src: "humanko-enterprise 원장 · growth-commerce-os QA · adaptive-pos",
    note: "사장님 한 마디가 growth-manager 로 가고, 단골·구독·공구·도매·콘텐츠·분석 여섯 전문 에이전트에게 툴 화이트리스트로 격리해 위임합니다. 매장 응대 전용 모델은 300 매장, 6,000건으로 평가해 해결률을 0.61에서 0.71로 올렸습니다. 외부로 나가는 발신과 계약은 승인 카드로 사장님이 결재합니다." };

  A.geo = { type: "sys", id: "geo", label: "10 GEO 챗봇 · 상세 아키텍처",
    kicker: "Portfolio 10 · GEO · AI Search Visibility", title: "GEO — AI 답변에 우리가 <span style='color:var(--blue)'>나오는가</span>",
    lead: "AI 검색 엔진의 답을 실제로 수집해 증거로 보존하고, 무엇을 고치면 바뀌는지 인과 실험으로 증명합니다.",
    layers: [
      { h: "질문 · 관측 대상", items: [{ id: "q", t: "대화 루프", s: "“왜 우리가 안 나와?”", k: "agent" }, { id: "engines", t: "AI 답변 엔진", s: "OpenAI 웹검색 · Gemini grounding — 우리 모델이 아니라 관측 대상", k: "ext", w: 2 }, { id: "truth", t: "브랜드 정본", s: "제품 · 가격 · 사실", k: "data" }] },
      { h: "수집 · 판정 (Rust)", hot: true, items: [{ id: "col", t: "Collector", s: "응답 원본 · 해시 보존 · 비용", k: "data" }, { id: "ent", t: "Entity", s: "브랜드 · 경쟁사 별칭 (자동 등록 안 함)" }, { id: "abs", t: "Absorption", s: "인용문이 답에 쓰였나 · 정밀도 1.000", k: "gate" }, { id: "cg", t: "Citation graph", s: "엔진별 출처 영향력 · 격차" }, { id: "bt", t: "Brand Truth", s: "낡은 · 틀린 정보 판정", k: "gate" }] },
      { h: "진단 · 실험", items: [{ id: "diag", t: "Diagnose", s: "관측 못 한 단계는 판정 안 함", k: "gate" }, { id: "prove", t: "Prove · 실험실", s: "인과 추정 · 부트스트랩 CI · 40/40", k: "gate" }, { id: "llm", t: "Qwen3.8-27B", s: "대화 · 초안 (함의 판정은 기본 off)", k: "model" }] },
      { h: "저장 · 게시", items: [{ id: "pg", t: "Postgres 증거 저장소", s: "스냅숏 · 지표", k: "data" }, { id: "draft", t: "콘텐츠 초안", s: "content.publish", k: "agent" }, { id: "approve", t: "사람 승인 → 게시", s: "", k: "gate" }] },
    ],
    flows: [["q", "col", "시나리오 op"], ["engines", "col", "응답"], ["col", "ent"], ["col", "abs"], ["ent", "cg"], ["truth", "bt", "대조"], ["abs", "diag"], ["cg", "diag"], ["bt", "diag"], ["diag", "prove", "가설"], ["col", "pg", "원본 해시"], ["prove", "draft", "무엇을 고칠지"], ["llm", "draft", "", "soft"], ["draft", "approve"], ["approve", "engines", "재측정", "back"]],
    chips: [{ v: "40/40", k: "심어 둔 효과 검출" }, { v: "40/40", k: "가짜 추세 차단" }, { v: "1.000", k: "Absorption 정밀도" }],
    src: "ai-discovery-os 원장",
    note: "여기도 전용 모델보다 판정 엔진이 핵심입니다. 답변 엔진의 원본을 해시로 보존하고, 인용이 실제로 답에 쓰였는지, 브랜드 정보가 낡았는지를 코드가 판정합니다. 일부러 심어 둔 효과를 40번 모두 잡았고 가짜 추세는 40번 모두 걸러냈습니다." };

  /* ───────── 블로그 · 스토리지 ───────── */
  A.blog = { type: "sys", id: "blog", label: "11 회사 기술 블로그 · 상세 아키텍처",
    kicker: "Portfolio 11 · Tech Blog", title: "기술 블로그 — 사이트부터 글 쓰기까지 무인",
    lead: "사이트를 직접 세우고, 소재 수집 → 논문 → 글 → 게이트 → 한·영 동시 발행 → 매일 재평가까지 혼자 자동화했습니다.",
    layers: [
      { h: "소재", items: [{ id: "src", t: "논문 · HF 트렌딩 · 뉴스 · 이북", s: "트윗 속 링크까지", k: "data" }, { id: "sel", t: "주제 선정", s: "회피 목록 · 카테고리 균형", k: "agent" }, { id: "nov", t: "중복 게이트", s: "자사 글 0.30↑ 차단 · 0.15~0.30 업그레이드", k: "gate" }] },
      { h: "근거 · 글", hot: true, items: [{ id: "paper", t: "논문 에이전트", s: "출처 70%↑ 최근 6개월 · HF 저장소", k: "agent" }, { id: "fig", t: "그림 렌더러", s: "코드로 2장 이상", k: "agent" }, { id: "rev", t: "반박 리뷰어", s: "잘못된 인용 제거 · 수리 2회", k: "agent" }, { id: "post", t: "글 에이전트", s: "독자 우선 · 쉽게 말하면 · 합니다체", k: "agent" }, { id: "llm", t: "LLM", s: "사내 27B · 러너 엔진", k: "model" }] },
      { h: "게이트", items: [{ id: "hum", t: "humanize 게이트", s: "AI 문체 결정론 판정", k: "gate" }, { id: "lint", t: "린트 15종", s: "구조 · mermaid · 언어 순도 · 태그 · 링크 · 이미지", k: "gate" }, { id: "pair", t: "한·영 쌍", s: "짝 안 맞으면 push 차단", k: "gate" }, { id: "ratchet", t: "URL 래칫", s: "공개 주소 404 금지 · CI", k: "gate" }] },
      { h: "발행 · 진화", items: [{ id: "site", t: "Jekyll 사이트", s: "직접 설계 · 디자인 · Actions 배포", k: "data" }, { id: "media", t: "히어로 · NLM 슬라이드", s: "비주얼 보충", k: "agent" }, { id: "evolve", t: "매일 04:40 채점", s: "가장 약한 글 재작성", k: "agent" }, { id: "runners", t: "무인 러너 5", s: "01:30 · 04:40 · 06:40 · 08:00 · 09:00" }] },
    ],
    flows: [["src", "sel"], ["sel", "nov"], ["nov", "paper", "통과"], ["paper", "fig"], ["fig", "rev"], ["rev", "post"], ["post", "llm", "", "soft"], ["post", "hum"], ["hum", "lint"], ["lint", "pair"], ["pair", "ratchet"], ["ratchet", "site", "발행"], ["media", "site"], ["site", "evolve", "채점"], ["evolve", "post", "재작성", "back"], ["runners", "sel", "", "soft"]],
    chips: [{ v: "852 + 852", k: "발행 글 한국어 · 영어 짝" }, { v: "1,649", k: "본인 커밋 / 1,760" }, { v: "77", k: "자체 논문" }],
    src: "thakicloud.github.io _posts 직접 집계 · 2026-10-23",
    note: "회사 기술 블로그는 사이트 구축부터 제가 했습니다. 밤마다 소재에서 논문을 쓰고, 반박 리뷰어가 인용을 검사하고, 글 에이전트가 쓰고, 열다섯 가지 게이트를 통과한 것만 한국어와 영어로 같이 발행합니다. 새벽에는 가장 약한 글을 다시 씁니다." };

  A.storage = { type: "sys", id: "storage", label: "12 NAS 분산 스토리지 · 상세 아키텍처",
    kicker: "Portfolio 12 · NAS Clustering Storage", title: "NAS 클러스터 — 복제는 내구성이 아니다",
    lead: "기존 코드 1.9만 줄의 복제·장애복구가 성공만 보고하는 스텁이었습니다. 다시 만들고, 결함을 넣어 셌습니다.",
    layers: [
      { h: "입구", items: [{ id: "s3", t: "S3 게이트웨이", s: "SigV4 · TLS · 버전 · 오브젝트 락 · CAS", w: 2 }, { id: "clients", t: "클라이언트", s: "vLLM 가중치 · 학습 체크포인트 · 백업", k: "ext" }] },
      { h: "배치 · 데이터 경로", hot: true, items: [{ id: "hrw", t: "HRW 해싱", s: "장애 도메인 인식 · 몰림 50.2%→0%" }, { id: "rep", t: "쿼럼 복제 N=3", s: "W / R 선택" }, { id: "ec", t: "소거부호 RS(4,2)", s: "같은 내성에 용량 2배" }, { id: "chunk", t: "내용 주소 청크", s: "sha256 · 체크섬", k: "data" }, { id: "meta", t: "메타 평면 복제", s: "메타 디스크 전소도 복구 · PUT 2.49×", k: "data" }] },
      { h: "수리", items: [{ id: "scrub", t: "스크럽", s: "비트로트 탐지 100%" }, { id: "merkle", t: "머클 anti-entropy", s: "누락 · 잉여 복구" }, { id: "nodes", t: "다중 호스트 노드", s: "K8s 파드 · 실제 분산", k: "data", w: 2 }] },
      { h: "검증 · 비용", items: [{ id: "fault", t: "결함 주입", s: "kill -9 · 전원 차단 · 파드 삭제", k: "gate" }, { id: "tests", t: "s3-tests 838 · proofkit 40", s: "MinIO 와 같은 하네스 83.3 동점", k: "gate" }, { id: "ledger", t: "measured ledger", s: "수치는 전부 여기서", k: "data" }, { id: "tco", t: "TCO · 계층 정책", s: "온프렘 vs 클라우드 판정" }] },
    ],
    flows: [["clients", "s3"], ["s3", "hrw", "배치"], ["hrw", "rep"], ["hrw", "ec"], ["rep", "chunk"], ["ec", "chunk"], ["chunk", "nodes"], ["meta", "nodes", "", "soft"], ["scrub", "nodes", "주기"], ["merkle", "nodes", "발산"], ["fault", "nodes", "주입", "back"], ["nodes", "tests", "측정"], ["tests", "ledger"], ["ledger", "tco", "", "soft"]],
    chips: [{ v: "13.3%→0%", k: "스크럽 없을 때 / 있을 때 손실" }, { v: "724 MB/s", k: "K8s 실측 다운로드 (복제)" }, { v: "0건", k: "4GB 쓰기 중 노드 삭제 실패" }],
    src: "measured ledger · 결함 주입 실측",
    note: "원래 코드는 복제와 장애복구가 아무 일도 안 하면서 성공을 보고하고 있었습니다. S3 게이트웨이, 장애 도메인을 아는 배치, 복제와 소거부호, 스크럽과 머클 수리를 다시 만들고 숫자는 전부 결함을 주입해 셌습니다. 같은 하네스에서 MinIO 와 동점이었다는 것도 그대로 말씀드립니다." };

  /* ───────── 그 전에 ───────── */
  A.comms = { type: "sys", id: "comms", label: "13 통신 스택 · 상세 아키텍처",
    kicker: "Portfolio 13 · Comms Stack", title: "통신 스택 — 송신기·채널·수신기를 분리",
    lead: "기기 고유의 흔적(지문)만 남기고 채널과 수신기의 영향을 걷어 냅니다. 분류가 아니라 검증으로 판정합니다.",
    layers: [
      { h: "송신", items: [{ id: "impair", t: "impair", s: "IQ 불균형 · PA 비선형 · CFO · 위상잡음" }, { id: "fleet", t: "가상 기기 함대", s: "수천 대 시뮬레이션", k: "data" }, { id: "probe0", t: "probe P0 · P1", s: "동기 전 기록 — 지문이 가장 강한 곳", k: "data" }] },
      { h: "채널 · 수신", items: [{ id: "chan", t: "channel", s: "3GPP TDL · Jakes 페이딩 · AWGN · 섀도잉" }, { id: "rx", t: "rxchain", s: "AGC · CFO · RRC · 심볼 동기 · Costas" }, { id: "ldpc", t: "LDPC GPU 커널", s: "배치 4096 · 68×" }, { id: "repr", t: "repr 공유 표현", s: "FFT 3× 절감", k: "data" }] },
      { h: "판정 모델", hot: true, items: [{ id: "rffi", t: "RF 지문 (RFFI)", s: "z_tx 만 남기기 · EER 0.36→0.20", k: "model" }, { id: "amc", t: "변조 인식 (AMC)", s: "0.87 @10dB", k: "model" }, { id: "jam", t: "재밍 분류", s: "F1 0.99 (합성)", k: "model" }, { id: "verify", t: "검증 지표", s: "EER · TAR@FAR · open-set", k: "gate" }] },
      { h: "배포", items: [{ id: "dapp", t: "O-RAN dApp", s: "실시간 수신기 옆" }, { id: "demo", t: "라이브 데모", s: "5 탭 · 모든 수치 실측", k: "data" }, { id: "tests", t: "Rust 128+ 테스트", s: "M1 게이트", k: "gate" }] },
    ],
    flows: [["fleet", "impair"], ["impair", "chan", "신호"], ["probe0", "rffi", "동기 전 지문"], ["chan", "rx"], ["rx", "ldpc"], ["rx", "repr"], ["repr", "amc"], ["repr", "jam"], ["rffi", "verify"], ["verify", "dapp", "통과분"], ["amc", "demo"], ["tests", "demo", "", "soft"]],
    chips: [{ v: "68×", k: "LDPC GPU 커널" }, { v: "0.36→0.20", k: "지문 EER (목표 TAR 90%)" }, { v: "991", k: "Mre/s 종단 처리량" }],
    src: "commstack · demos/comms",
    note: "통신 전 구간을 직접 만든 스택입니다. 지문은 동기 전 단계에서 가장 강하다는 것을 실측으로 찾았고, 검증 EER 을 0.36에서 0.20으로 낮췄지만 상용 기준까지는 거리가 있습니다. 재밍 분류는 합성 신호 기준입니다." };

  A.sched = { type: "sys", id: "sched", label: "14 스케줄러 · 상세 아키텍처",
    kicker: "Portfolio 14 · Scheduler", title: "스케줄러 — 2주 걸리던 근무표를 5분에",
    lead: "딥러닝으로 풀기 어려운 배정 문제를 제약 최적화로 풉니다. 해가 없으면 무엇을 포기했는지까지 보고합니다.",
    layers: [
      { h: "입력", items: [{ id: "staff", t: "인원 · 휴가 · 자격", s: "수백 명", k: "data" }, { id: "rules", t: "교대 규칙 · 필요 인원", s: "법정 · 사내 규칙", k: "gate" }, { id: "pref", t: "선호 · 공정성", s: "가중치", k: "data" }, { id: "change", t: "변경 이벤트", s: "한 명 바뀜 · 결원", k: "ext" }] },
      { h: "모델 · 풀이", hot: true, items: [{ id: "cm", t: "제약 모델", s: "선형계획 · CP-SAT" }, { id: "or", t: "Google OR-Tools", s: "솔버" }, { id: "slack", t: "slack 변수", s: "부족분을 비용으로 — 항상 해가 나온다", k: "gate" }, { id: "ls", t: "지역 탐색", s: "개선 · 재조정" }] },
      { h: "출력", items: [{ id: "roster", t: "근무표", s: "실시간 재조정", k: "data" }, { id: "giveup", t: "포기 보고서", s: "무엇을 양보했나", k: "data" }, { id: "fair", t: "공정성 지표", s: "야간 격차 11일 → 0", k: "data" }] },
      { h: "재사용", items: [{ id: "cs", t: "고객센터 근무", s: "토스 · 2주 → 5분" }, { id: "room", t: "워크숍 숙소 배정", s: "수천 명" }, { id: "nurse", t: "간호사 · 리그 · 승무원 · 시간표", s: "데모 8종", w: 2 }, { id: "dispatch", t: "라이브 배차", s: "실제 지도" }] },
    ],
    flows: [["staff", "cm"], ["rules", "cm", "하드 제약"], ["pref", "cm", "가중치"], ["cm", "or"], ["or", "slack"], ["slack", "ls"], ["ls", "roster"], ["slack", "giveup", "포기분"], ["roster", "fair"], ["change", "ls", "재조정", "back"], ["roster", "cs"], ["roster", "room"], ["roster", "nurse"], ["roster", "dispatch"]],
    chips: [{ v: "2주→5분", k: "토스 고객센터 편성" }, { v: "18.98→12.96%", k: "NRP 벤치 8건 중앙 gap" }, { v: "8종", k: "같은 엔진 재사용" }],
    src: "toss-scheduling · demos 19~27",
    note: "제약과 선호를 하나의 모델로 넣고 OR-Tools 로 풉니다. 핵심은 slack 변수입니다. 해가 없을 때 멈추는 게 아니라 무엇을 포기했는지 비용으로 내보내서 항상 근무표가 나옵니다. 같은 엔진을 숙소 배정, 간호사 근무표, 리그 일정, 승무원 배정, 라이브 배차에 그대로 썼습니다." };

  A.tosst = { type: "sys", id: "tosst", label: "15 토스 Tosst · 상세 아키텍처",
    kicker: "Portfolio 15 · Toss · Tosst", title: "Tosst — 기업 톤앤매너를 학습한 이미지 생성",
    lead: "디자이너 5명이 100명 넘는 팀을 받치던 구조를, 브랜드를 학습한 생성 모델로 바꿨습니다.",
    layers: [
      { h: "데이터", items: [{ id: "assets", t: "사내 그래픽 2,000장", s: "토스 3D 스타일 · 캐릭터", k: "data" }, { id: "guide", t: "브랜드 가이드", s: "색 · 형태 · 금지", k: "gate" }, { id: "req", t: "요청", s: "“토스페이 할인 배너”", k: "ext" }] },
      { h: "모델", hot: true, items: [{ id: "sd", t: "Stable Diffusion", s: "브랜드 스타일 파인튜닝", k: "model" }, { id: "to3d", t: "2D → 3D 변환 경로", s: "벡터 · 사진을 토스 3D 로", k: "model" }, { id: "tpl", t: "프롬프트 엔진 · 템플릿", s: "디자이너 의도를 프롬프트로" }] },
      { h: "도구", items: [{ id: "ui", t: "단순한 입력창", s: "SD 옵션은 숨긴다" }, { id: "pick", t: "후보 N장 → 선택", s: "몇 분 단위" }, { id: "review", t: "디자이너 검수", s: "톤앤매너 최종 판단", k: "gate" }] },
      { h: "사용", items: [{ id: "blog", t: "블로그 · 웹 · 앱", s: "실서비스 그래픽" }, { id: "comm", t: "토스증권 커뮤니티", s: "2D 캐릭터 → 3D" }, { id: "cost", t: "외주 대체", s: "수 주 → 2~3일 · 수천만 원 절감", k: "data" }] },
    ],
    flows: [["assets", "sd", "학습"], ["guide", "tpl"], ["req", "ui"], ["ui", "tpl"], ["tpl", "sd", "프롬프트"], ["sd", "pick"], ["to3d", "pick"], ["pick", "review"], ["review", "blog"], ["review", "comm"], ["review", "cost"], ["review", "assets", "다음 학습", "back"]],
    chips: [{ v: "수 주→2~3일", k: "캐릭터 제작 주기" }, { v: "2,000", k: "학습 그래픽" }, { v: "수천만 원", k: "외주 비용 절감" }],
    src: "toss.tech ai-graphic-generator · 포트폴리오",
    note: "토스의 기업 브랜드를 학습한 이미지 생성 도구입니다. 디자이너가 아닌 사람도 단순한 입력창에서 몇 분 만에 토스 스타일 3D 그래픽을 만들고, 디자이너는 검수만 합니다." };

  A.facepay = { type: "sys", id: "facepay", label: "16 토스 얼굴 결제 · 상세 아키텍처",
    kicker: "Portfolio 16 · Toss · Face Pay", title: "얼굴 결제 — 사진 한 장으로는 못 뚫게",
    lead: "얼굴 인증은 사진 한 장으로 뚫립니다. 결제에 쓰려면 위조 방지가 먼저입니다.",
    layers: [
      { h: "등록", items: [{ id: "app", t: "토스 앱", s: "얼굴 + 결제수단 등록" }, { id: "feat", t: "특징 추출 · 암호화", s: "복호화 불가 · 분리망 저장", k: "gate" }, { id: "door", t: "스마트 도어락", s: "같은 엔진 · 출입", k: "ext" }] },
      { h: "단말", items: [{ id: "cam", t: "단말기 카메라", s: "Front · FrontView · FrontCam" }, { id: "depth", t: "3D 깊이 센서", s: "사진 · 화면 공격 차단", k: "gate" }, { id: "native", t: "네이티브 모듈", s: "C++ · JNI · Android NDK · iOS" }] },
      { h: "판정", hot: true, items: [{ id: "anti", t: "위조 방지 (anti-spoof)", s: "깊이 + 텍스처", k: "gate" }, { id: "rec", t: "AdaFace · ArcFace", s: "커스터마이징 · 실시간", k: "model" }, { id: "match", t: "암호화 특징 대조", s: "분리망 매칭", k: "gate" }] },
      { h: "결제", items: [{ id: "pay", t: "결제 승인", s: "카드도 비밀번호도 없이" }, { id: "priv", t: "비식별 · 프라이버시 설계", s: "사내 정책 · 규제 사전검토", k: "gate" }, { id: "ops", t: "매장 운영", s: "가입 40만+ · 재사용 60% (토스 발표)", k: "data" }] },
    ],
    flows: [["app", "feat", "등록"], ["feat", "match", "", "soft"], ["cam", "depth"], ["depth", "anti", "깊이"], ["cam", "rec", "얼굴"], ["native", "rec", "", "soft"], ["anti", "match", "실제 사람"], ["rec", "match", "특징"], ["match", "pay", "일치"], ["priv", "feat", "", "soft"], ["pay", "ops"], ["door", "anti", "", "soft"]],
    chips: [{ v: "3D", k: "깊이 기반 위조 방지" }, { v: "3종", k: "단말기" }, { v: "JNI", k: "Android · iOS 네이티브" }],
    src: "토스 공식 피드 2025-09-02 · 포트폴리오",
    note: "제가 맡은 것은 위조 방지와 얼굴 인식 엔진, 그리고 네이티브 연동입니다. 깊이 센서로 실제 사람인지 먼저 거르고, 커스터마이징한 AdaFace 와 ArcFace 가 특징을 뽑아 분리망의 암호화 특징과 대조합니다. 가입자 수와 재사용률은 토스가 발표한 숫자입니다." };

  /* ───────── 하네스 · 자비스 ───────── */
  A.jarvis = { type: "sys", id: "jarvis", label: "자비스 · 하네스 상세 아키텍처",
    kicker: "Harness · Jarvis", title: "말 한 줄 → <span style='color:var(--blue)'>자비스</span> → 에이전트 팀 → 게이트",
    lead: "판단은 코드가, 기억은 세션 밖에. 모델이 바뀌어도 같은 품질이 나오게 하는 운영체계입니다.",
    layers: [
      { h: "지시 · 기억", items: [{ id: "say", t: "말 한 줄", s: "음성 · 채팅 · Slack" }, { id: "board", t: "작업 보드", s: "집 ↔ 회사 git 동기 · 4,030 완료", k: "data" }, { id: "caps", t: "프로젝트 캡슐 88", s: "세션이 끊겨도 이어감", k: "data" }, { id: "ledger", t: "원장", s: "숫자는 원장에서만 인용", k: "data" }] },
      { h: "조율", hot: true, items: [{ id: "jv", t: "자비스", s: "분해 · 계획 · 위임 · 파이프라인", k: "agent" }, { id: "router", t: "스킬 라우터", s: "1,586개 중 검색 · 선택 · 게이트", k: "agent" }, { id: "rules", t: "룰 87", s: "불변식 · 사고에서 나온 것만", k: "gate" }] },
      { h: "실행", items: [{ id: "agents", t: "전문 에이전트 12", s: "병렬 팬아웃 · 렌즈", k: "agent" }, { id: "gpu", t: "사내 GPU 큐", s: "학습 · 평가 · 서빙 (Kueue)", k: "model" }, { id: "marm", t: "사내 27B 모델", s: "데이터 생성 · 채점 · 상주", k: "model" }, { id: "runners", t: "무인 러너 64", s: "launchd · 밤에도", k: "agent" }] },
      { h: "검증", items: [{ id: "hooks", t: "훅 39", s: "도구 호출 전후 차단", k: "gate" }, { id: "verify", t: "verify 단계", s: "팬아웃은 코드가 판정", k: "gate" }, { id: "release", t: "공개 게이트", s: "비밀 · 고객명 · 이력", k: "gate" }, { id: "retro", t: "회고 · 진화", s: "스킬 · 하네스 자가 수정", k: "agent" }] },
    ],
    flows: [["say", "jv", "지시"], ["board", "jv", "다음 일"], ["caps", "jv", "맥락"], ["jv", "router"], ["router", "agents", "스킬"], ["jv", "gpu", "잡"], ["agents", "marm"], ["rules", "hooks", "강제", "soft"], ["agents", "verify", "결과"], ["hooks", "agents", "차단", "back"], ["verify", "release"], ["release", "ledger", "기록"], ["runners", "jv", "밤", "soft"], ["retro", "router", "진화", "back"]],
    chips: [{ v: "7,214", k: "커밋 · 최근 90일" }, { v: "4,030", k: "완료 작업 (10-23)" }, { v: "64", k: "무인 러너" }, { v: "123", k: "공개 모델" }],
    src: "하네스 문서 · 작업 보드 · launchd 레지스트리",
    note: "제가 하는 일은 방향을 말하는 것입니다. 자비스가 보드와 캡슐에서 맥락을 읽고, 라우터가 1,500개가 넘는 스킬 중 맞는 것을 고르고, 전문 에이전트를 병렬로 돌립니다. 결과는 모델이 스스로 괜찮다고 하는 게 아니라 훅과 verify 단계, 공개 게이트, 즉 코드가 판정합니다. 이 덱도 같은 방식으로 만들었습니다." };

  window.ARCH = A;
})();
