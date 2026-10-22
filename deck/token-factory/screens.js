/* 실제 화면 갤러리 — 플랫폼. 캡처는 2026-10-23 로컬 실행·공개 페이지·데모 키트에서. */
(() => {
  const I = (f) => `img/${f}`;
  const S = {};
  S.data = { type: "screens", id: "data2", label: "01 학습 데이터 플랫폼 · 실제 화면", kicker: "Portfolio 01 · 실제 화면 · Agentic Data Factory", title: "게이트가 <span style='color:var(--blue)'>무엇을 거절했는지</span>까지 보이는 콘솔",
    shots: [{ img: I("r-data-project-overview.jpg"), url: "Agentic Data Factory · 프로젝트 개요", cap: "Human-KO 인간화 프로젝트 — **통과 8,318 · 거절 3,050**, 거절 사유별 막대 (중복 · 강한 모델도 실패 · dpo_rejected)" },
            { img: I("r-data-catalog-verdicts.jpg"), url: "작업 카탈로그", cap: "샘플마다 **통과 / 거절 판정과 사유**가 붙는다" },
            { img: I("r-data-runs-eval.jpg"), url: "런과 평가", cap: "게이트 **ON / OFF 대조군** 통과율을 런마다 나란히" }],
    note: "실제 콘솔입니다. 프로젝트 개요에 통과 8,318건, 거절 3,050건과 거절 사유가 보이고, 카탈로그에서는 샘플 하나하나의 판정 사유를, 런 화면에서는 게이트를 켠 팔과 끈 팔의 통과율을 나란히 봅니다." };
  S.maxis = { type: "screens", id: "maxis2", label: "02 학습 플랫폼 Maxis · 실제 화면", kicker: "Portfolio 02 · 실제 화면 · AI Training", title: "대시보드와 <span style='color:var(--blue)'>파이프라인 빌더</span>",
    shots: [{ img: I("maxis.jpg"), url: "Maxis · AI Training · Dashboard", cap: "GPU 용량 · 실행 상태 · 최근 활동 — **학습 · 평가 · 서빙이 한 콘솔**" },
            { img: I("r-maxis-pipeline-builder.jpg"), url: "Pipeline builder", cap: "블록 라이브러리에서 **SFT · DPO · CPT · GRPO · GKD** 를 끌어다 붙이는 파이프라인 빌더" }],
    note: "왼쪽은 AI Training 대시보드, 오른쪽은 파이프라인 빌더입니다. 학습 메서드 다섯 가지가 블록으로 있어서 같은 제출 경로로 들어갑니다." };
  S.metis = { type: "screens", id: "metis2", label: "03 추론 플랫폼 Metis · 실제 화면", kicker: "Portfolio 03 · 실제 화면 · AI Inference", title: "배포 폼 · <span style='color:var(--blue)'>토큰 계량</span> · 벤치마크",
    shots: [{ img: I("r-metis-token-metering.jpg"), url: "Metis · Token metering", cap: "날짜별 · 엔드포인트별 **토큰 계량**과 사용량 표 — 누가 어떤 모델로 얼마나" },
            { img: I("r-metis-vllm-deploy-form.jpg"), url: "AI Inference · vLLM 생성", cap: "카탈로그 **143개 모델**에서 고르고 클러스터 · 레플리카만 정하면 배포" },
            { img: I("r-metis-benchmark-runs.jpg"), url: "Benchmark", cap: "H200 · B200 **클러스터별 벤치마크 실행** 목록" }],
    note: "실제 콘솔 화면입니다. 토큰 계량이 삼성 1번 슬라이드의 원장이고, 배포 폼에서 모델을 고르면 러너가 vLLM 을 설치해 엔드포인트를 엽니다." };
  S.gateway = { type: "screens", id: "gateway2", label: "04 토큰 게이트웨이 · 실제 화면", kicker: "Portfolio 04 · 실제 화면 · Token Gateway 콘솔", title: "요청 로그 · 키 · <span style='color:var(--blue)'>NVFP4 vs bf16</span> 비교",
    shots: [{ img: I("r-gateway-logs.jpg"), url: "Token Gateway · Logs", cap: "요청마다 **모델 · 제공자 · 토큰 · 비용 · 지연** 이 원장에 남는다" },
            { img: I("r-gateway-keys.jpg"), url: "API keys", cap: "키별 **상태 · 예산 · 마지막 사용** (키 열은 가렸다)" },
            { img: I("r-gateway-compare.jpg"), url: "Compare", cap: "같은 프롬프트를 **원본 bf16 과 우리 NVFP4 + DFlash** 에 동시에 보내 녹화" }],
    note: "게이트웨이 콘솔입니다. 모든 요청이 모델, 제공자, 토큰, 비용, 지연까지 로그에 남고, 키마다 예산이 있습니다. 비교 화면은 원본 모델과 양자화 모델에 같은 프롬프트를 보내 나란히 녹화한 것입니다." };
  S.models = { type: "screens", id: "models2", label: "05 기업향 특화 모델 · 실제 화면", kicker: "Portfolio 05 · 실제 화면 · Hugging Face · vLLM", title: "공개하고, <span style='color:var(--blue)'>본체에 제안</span>한다",
    shots: [{ img: I("r-models-hf-modelcard-humanko.jpg"), url: "huggingface.co/ThakiCloud/Qwen3.8-27B-Human-KO-Enterprise-v0.1", cap: "모델 카드에 **측정 조건 · 결과 표 · 모델 트리 · 학습 데이터셋**까지 — 한국어 본문" },
            { img: I("r-models-hf-org.jpg"), url: "huggingface.co/ThakiCloud", cap: "조직 카드 — **릴리스 라인 표**로 123 모델을 묶는다" },
            { img: I("vllm-pr.jpg"), url: "github.com/vllm-project/vllm · PR #62272", cap: "결정 헤드 구조를 **vLLM 본체에 RFC · PR** 로 제안 중 (draft)" }],
    note: "모델 카드, 조직 페이지, vLLM 풀 리퀘스트입니다. PR 은 아직 draft 라서 '기여했다'가 아니라 '제안하고 있다'로 말씀드립니다." };
  window.SCREENS = S;
})();
