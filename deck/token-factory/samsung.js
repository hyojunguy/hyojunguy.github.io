/* 삼성에서 하고 싶은 3가지 — 손으로 배치한 상세 아키텍처 (1920×1080 좌표). */
(() => {
  const M = '<defs><marker id="ah" markerWidth="12" markerHeight="12" refX="9" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="#1d4ff2"/></marker><marker id="ag" markerWidth="12" markerHeight="12" refX="9" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="#8b93a3"/></marker><marker id="aa" markerWidth="12" markerHeight="12" refX="9" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="#f0a020"/></marker></defs>';
  const head = (k, t, l) => `<div class="kicker" data-r>${k}</div><div class="title" data-r>${t}</div>${l ? `<div class="lead" data-r>${l}</div>` : ""}`;
  const box = (x, y, w, h, cls, inner) => `<div class="box ${cls}" data-r style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${inner}</div>`;
  const pills = (a) => a.map((p) => `<span class="pill">${p}</span>`).join("");

  /* ① 4계층 토큰 패브릭 */
  const s1 = head("Samsung · 하고 싶은 일 ①", "갤럭시 4계층 <span style='color:var(--blue)'>토큰 패브릭</span>",
    "요청 하나하나를 난이도·민감도·비용으로 판정해, 가장 싼 계층에서 끝낸다.") +
    `<div class="canvas">
    ${box(96, 330, 330, 560, "soft", `<small>REQUEST</small><h4>요청이 들어오는 곳</h4><p>갤럭시 앱 · 빅스비 · 사내 업무 앱 · 협력사 포털</p>${pills(["텍스트", "음성", "이미지", "문서"])}<p style="margin-top:22px">모든 요청은 같은 문 하나로 들어온다</p>`)}
    ${box(500, 300, 660, 620, "blue", `<small>TOKEN GATEWAY</small><h4 style="font-size:40px">토큰 게이트웨이</h4><p>판정 → 라우팅 → 계량을 한 번에</p>`)}
    ${box(528, 440, 296, 150, "", `<small>① 난이도</small><h4>라우터 SLM</h4><p>쉬움·중간·어려움 판정</p>`)}
    ${box(838, 440, 296, 150, "", `<small>② 민감도</small><h4>개인·기밀 판정</h4><p>사내 밖 반출 차단</p>`)}
    ${box(528, 606, 296, 150, "", `<small>③ 비용</small><h4>예산·한도 정책</h4><p>키 · RPM · 월 토큰 쿼터</p>`)}
    ${box(838, 606, 296, 150, "", `<small>④ 재사용</small><h4>시맨틱 캐시</h4><p>같은 질문은 0 토큰</p>`)}
    ${box(528, 772, 606, 122, "ink", `<small>⑤ LEDGER</small><h4>토큰 원장 — 누가 · 어떤 모델로 · 얼마나</h4>`)}
    ${box(1250, 300, 574, 138, "line", `<small>TIER 1 · ON-DEVICE</small><h4>기기 SLM · 지연 0 · 비용 0</h4><p>엑시노스 NPU 위 1~4B 양자화 모델</p>`)}
    ${box(1250, 462, 574, 138, "", `<small>TIER 2 · EDGE</small><h4>사내 GPU 엣지</h4><p>민감 데이터 · 중간 난이도 (Metis)</p>`)}
    ${box(1250, 624, 574, 138, "", `<small>TIER 3 · PRIVATE CLOUD</small><h4>전용 대형 모델</h4><p>사내 정책으로 튜닝한 27B급</p>`)}
    ${box(1250, 786, 574, 134, "soft", `<small>TIER 4 · PUBLIC CLOUD</small><h4>외부 프런티어 모델</h4><p>정말 어려운 요청만</p>`)}
    <svg class="wires" viewBox="0 0 1920 1080">${M}
      <path class="flow" d="M426 610 H492" marker-end="url(#ah)"/>
      <path class="flow" d="M1160 520 C1200 520 1205 369 1242 369" marker-end="url(#ah)"/>
      <path class="flow" d="M1160 560 C1200 560 1205 531 1242 531" marker-end="url(#ah)"/>
      <path class="flow" d="M1160 640 C1200 640 1205 693 1242 693" marker-end="url(#ah)"/>
      <path class="flow" d="M1160 680 C1200 680 1205 853 1242 853" marker-end="url(#ah)"/>
      <path class="slow amber" d="M1537 924 V968 H830 V928" marker-end="url(#aa)"/>
      <text x="880" y="1000">쓸수록 쌓이는 원장 → ② 토큰 팩토리의 학습 재료</text>
    </svg></div>`;

  /* ② 토큰 팩토리 폐루프 */
  const W6 = 262, G6 = 31.2, X6 = (i) => 96 + i * (W6 + G6);
  const stages = [
    ["01 · COLLECT", "사용 로그", "게이트웨이 원장에서 반복·고비용 요청 추출, 개인정보 마스킹", ""],
    ["02 · CURATE", "약점 데이터", "모델이 틀리는 곳을 측정해 필요한 데이터만 생성·검증", ""],
    ["03 · TEACH", "교사 궤적", "대형 모델의 판단과 근거를 정답 궤적으로", ""],
    ["04 · DISTILL", "증류 학습", "SFT · DPO · GKD — Maxis 한 파이프라인", "line"],
    ["05 · COMPRESS", "양자화 + 가속", "NVFP4 · W4A16 · DFlash 추측 디코딩", "line"],
    ["06 · GATE", "평가 게이트", "회귀 · 안전 · 기기 지연 — 통과분만", "dash"],
  ];
  const s2 = head("Samsung · 하고 싶은 일 ②", "<span style='color:var(--blue)'>토큰 팩토리</span> — 증류·양자화로 SLM을 찍어낸다",
    "클라우드로 간 비싼 요청이 다음 날 기기 안의 작은 모델이 되는 폐루프.") +
    `<div class="canvas">
    ${stages.map(([k, h, p, c], i) => box(X6(i), 320, W6, 270, c, `<small>${k}</small><h4>${h}</h4><p>${p}</p>`)).join("")}
    ${box(1252, 690, 572, 170, "blue", `<small>07 · DEPLOY</small><h4 style="font-size:36px">기기·엣지 재배포</h4><p>OTA 모델 업데이트 · Metis 엔드포인트 교체 · A/B 롤아웃</p>`)}
    ${box(96, 690, 1060, 300, "ink", `<small>이미 해 본 것 — 같은 공정을 사내에서 실측</small>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:14px">
        <div><h4 style="font-size:46px;color:#8eaaff">27B</h4><p>NVFP4 + DFlash 추측 디코딩으로 상주 서빙 중</p></div>
        <div><h4 style="font-size:46px;color:#8eaaff">0.14→0.95</h4><p>증권 준법률 중앙값 — H200 1장 26분 학습</p></div>
        <div><h4 style="font-size:46px;color:#8eaaff">.79→.94</h4><p>RAG-Gate 27B 판정 정확도 (14,818건)</p></div>
      </div>`)}
    <svg class="wires" viewBox="0 0 1920 1080">${M}
      ${[0, 1, 2, 3, 4].map((i) => `<path class="flow" d="M${X6(i) + W6 + 2} 455 H${X6(i + 1) - 6}" marker-end="url(#ah)"/>`).join("")}
      <path class="flow" d="M${X6(5) + W6 / 2} 592 V682" marker-end="url(#ah)"/>
      <path class="slow amber" d="M1538 862 V1010 H1200 C1180 1010 1180 640 1150 640 H${X6(0) + W6 / 2} V598" marker-end="url(#aa)"/>
      <text x="1206" y="1046">다시 사용 로그 — 쌓이는 것은 비용이 아니라 기기의 지능</text>
    </svg></div>`;

  /* ③ 에이전트 플랫폼 → 에이전트 경제 */
  const s3 = head("Samsung · 하고 싶은 일 ③", "하나의 <span style='color:var(--blue)'>에이전트 코어</span>로 B2C·B2B, 그리고 결제까지",
    "같은 코어 위에 개인 에이전트와 업무 에이전트를 올리고, 비가역 단계만 사람이 승인한다.") +
    `<div class="canvas">
    ${box(96, 300, 520, 300, "line", `<small>B2C · GALAXY</small><h4>개인 에이전트</h4><p>일정 · 메시지 · 여행 · 쇼핑을 대신 처리</p>${pills(["일정 비서", "여행 예약", "쇼핑 비교", "가계부"])}`)}
    ${box(656, 300, 560, 300, "line", `<small>B2B · ENTERPRISE</small><h4>업무 에이전트</h4><p>판정 근거를 남기고 사람은 승인만</p>${pills(["구매 품의", "수출통제 판정", "협력사 실사", "안전 의무"])}`)}
    ${box(96, 626, 1120, 70, "dash", `<h4 style="font-size:25px;text-align:center;color:#b06b00">격리 경계 — 개인 데이터와 기업 데이터는 같은 코어를 쓰되 섞이지 않는다</h4>`)}
    ${box(96, 722, 1120, 270, "ink", `<small>AGENT CORE — 공통</small><h4 style="font-size:36px">에이전트 코어</h4>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:16px">
        ${[["오케스트레이터", "계획·분해·재시도"], ["도구 권한", "MCP · 범위·한도"], ["결정 모델", "PolicyGate · RAG-Gate"], ["감사 원장", "근거·승인 기록"], ["토큰 게이트웨이", "① 과 같은 문"]]
          .map(([a, b]) => `<div style="background:#1b2030;border-radius:14px;padding:14px"><h4 style="font-size:23px">${a}</h4><p style="font-size:18px">${b}</p></div>`).join("")}
      </div>`)}
    ${box(1300, 300, 524, 120, "soft", `<small>AGENT ECONOMY · 1</small><h4>“출장 항공·호텔 잡아 줘”</h4>`)}
    ${box(1300, 448, 524, 120, "", `<small>2 · AGENT</small><h4>일정을 보고 후보 선택</h4>`)}
    ${box(1300, 596, 524, 134, "blue", `<small>3 · KNOX VAULT · WALLET</small><h4>위임 범위·한도를 기기 안에서 증명</h4>`)}
    ${box(1300, 758, 524, 110, "", `<small>4 · MERCHANT</small><h4>검증된 위임만 결제 승인</h4>`)}
    ${box(1300, 896, 524, 96, "dash", `<h4 style="font-size:26px;color:#b06b00">비가역 단계만 지문으로 사람 승인</h4>`)}
    <svg class="wires" viewBox="0 0 1920 1080">${M}
      <path class="flow" d="M356 716 V606" marker-end="url(#ah)"/>
      <path class="flow" d="M936 716 V606" marker-end="url(#ah)"/>
      <path class="flow" d="M1562 422 V440" marker-end="url(#ah)"/>
      <path class="flow" d="M1562 570 V588" marker-end="url(#ah)"/>
      <path class="flow" d="M1562 732 V750" marker-end="url(#ah)"/>
      <path class="flow" d="M1562 870 V888" marker-end="url(#ah)"/>
      <path class="slow" d="M1218 450 H1292" marker-end="url(#ag)"/>
    </svg></div>`;

  window.SAMSUNG_SLIDES = [
    { type: "html", id: "sam1", label: "① 4계층 토큰 패브릭", html: s1,
      note: "첫째, 갤럭시 전체에 4계층 토큰 패브릭을 깝니다. 게이트웨이가 요청마다 난이도·민감도·비용을 보고 기기, 사내 엣지, 전용 클라우드, 외부 클라우드 중 가장 싼 곳으로 보냅니다. 키·한도·토큰 원장은 이미 Metis에서 돌려 본 구조입니다." },
    { type: "html", id: "sam2", label: "② 토큰 팩토리 폐루프", html: s2,
      note: "둘째, 그 원장이 토큰 팩토리의 재료가 됩니다. 약점 데이터 → 교사 궤적 → 증류 → NVFP4 양자화·DFlash → 평가 게이트 → 기기 재배포. 아래 세 숫자는 같은 공정을 사내에서 이미 돌려 본 결과입니다." },
    { type: "html", id: "sam3", label: "③ 에이전트 코어 → 에이전트 경제", html: s3,
      note: "셋째, 하나의 에이전트 코어로 개인 에이전트와 업무 에이전트를 함께 엽니다. 결정 모델과 감사 원장이 판단을 맡고, 결제 같은 비가역 단계만 녹스 볼트 위임 증명과 지문 승인으로 닫습니다." },
  ];
})();
