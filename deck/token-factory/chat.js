/* 챗봇처럼 보이는 것들 — 겉은 대화창, 안은 특화 에이전트 + 특화 모델(또는 결정론 엔진). */
(() => {
  const I = (f) => `img/${f}`;
  window.CHAT_SLIDES = [
    /* Paxis */
    window.ARCH.paxis,
    { type: "screens", id: "paxis2", label: "06 Paxis · 실제 화면", kicker: "Portfolio 06 · 실제 대화 · Paxis", title: "말 한 줄에 <span style='color:var(--blue)'>하위 에이전트 셋</span>이 병렬로",
      shots: [{ img: I("r-paxis-trace.jpg"), url: "Paxis · 대화 · 블루웨이브 신제품 예산 및 캠페인 실행 계획", cap: "재무 · 마케팅 **도메인 에이전트에 위임** → 결과를 하나의 실행 계획 표로 — 오른쪽 문서 패널에 바로 작성, 사용 토큰 · 소요 13초까지 표시" },
              { img: I("r-paxis-dispatch.jpg"), url: "사내 해커톤 준비 문서 통합", cap: "“하위 에이전트 세 개에게 병렬로” — **u1 · u2 · u3** 가 각자 맡고 합친다" },
              { img: I("r-paxis-doc.jpg"), url: "신입 개발자 1주차 온보딩 계획", cap: "체크리스트 · 일정표 · 문서가 **대화 옆 패널**에 생성된다" }],
      note: "실제 Paxis 대화 화면입니다. 가상의 회사로 신제품 예산과 캠페인을 요청하자 재무와 마케팅 에이전트에 위임하고 결과를 표로 합쳤습니다. 단계별 트레이스에 어떤 에이전트가 무엇을 맡았고 몇 초 걸렸는지 그대로 보입니다. 모델은 사내 27B NVFP4 입니다." },

    /* CompanyOS */
    window.ARCH.companyos,
    { type: "screens", id: "companyos2", label: "07 Agent CompanyOS · 실제 화면", kicker: "Portfolio 07 · 실제 대화 · Agent CompanyOS (합성 데이터)", title: "“급여 마감해줘” → 도구 호출 → <span style='color:var(--blue)'>승인 카드</span>에서 멈춘다",
      shots: [{ img: I("r-cos-payroll.jpg"), url: "Agent CompanyOS · 대화 · 이번 달 급여 마감하고 명세서까지 발행해줘", cap: "에이전트가 **employee.list · attendance.month** 를 호출하고 하위 에이전트 “월 급여 마감 절차”에 위임 — 왼쪽은 이번 달 법정 의무 22건 보드" },
              { img: I("r-cos-approval.jpg"), url: "승인 카드", cap: "**payroll.close 는 되돌릴 수 없는 작업** — 무엇을 확인했는지 보여 주고 “승인하고 실행”을 기다린다" },
              { img: I("r-cos-audit.jpg"), url: "감사 기록 · 막힌 것", cap: "승인 없이 시도된 payroll.close 3건이 **approval_required 로 차단**된 원장" }],
      note: "실제 CompanyOS 대화입니다. 급여 마감을 시키면 직원 명단과 근태를 도구로 조회하고 하위 에이전트에 절차를 맡기다가, 되돌릴 수 없는 마감 단계에서 승인 카드로 멈춥니다. 감사 기록에는 승인 없이 시도된 실행이 막힌 것까지 남습니다. 데이터는 전부 가상 회사입니다." },

    /* SOC */
    window.ARCH.soc,
    window.ARCH.soc2,
    { type: "screens", id: "soc3", label: "08 보안 관제 챗봇 · 실제 화면", kicker: "Portfolio 08 · 실제 화면 · Autonomous SOC", title: "사건 범위로 <span style='color:var(--blue)'>묻고, 증거로 답하고</span>, 4-eyes 로 승인",
      shots: [{ img: I("r-soc-incident.jpg"), url: "Autonomous SOC · 사건 · 무차별 대입 외 6개 기법", cap: "공격 그래프 · 권고 대응 · 오른쪽 **사건 범위 질문창** — 근거 없는 문장은 **“믿지 마세요”** 경고가 붙고, ML 모델 점수는 모델 판단이 아니라고 명시" },
              { img: I("r-soc-4eyes.jpg"), url: "승인함 · 호스트 격리 (L3 · 고위험)", cap: "요청자 ≠ 승인자 — 도구 · 대상 · 증거 2건 · 코드 판정을 보고 **승인 또는 반려**" },
              { img: I("r-soc-report.jpg"), url: "사건 보고서", cap: "코드가 사건 데이터 · 원장 · 처리 이력으로 조립한 **보고서** — 모델이 쓴 서술은 0" }],
      note: "실제 SOC 콘솔입니다. 사건 화면 오른쪽 질문창은 이 사건 범위로만 답하고, 근거를 확인하지 못한 문장에는 경고가 붙습니다. 고위험 대응은 승인함에서 다른 사람이 증거와 판정을 보고 승인해야 실행되고, 보고서는 모델이 아니라 코드가 원장에서 조립합니다." },

    /* 빵집 */
    window.ARCH.store,
    { type: "screens", id: "store2", label: "09 빵집 · 매장 에이전트 · 실제 화면", kicker: "Portfolio 09 · 실제 대화 · 빵집 Growth OS · 브랜드 OS", title: "사장님 한 마디 → 세 담당에게 위임 → <span style='color:var(--blue)'>발송은 승인 카드</span>",
      shots: [{ img: I("r-store-delegate.jpg"), url: "Growth OS · 채팅 · 재구매·구독·공구를 한 번에", cap: "그로스 매니저가 재구매 · 구독 · 공구 담당에게 나누고, **고객 4,799명 알림톡 발송**은 승인 카드로 올린다 — 사장님이 승인해야 나간다" },
              { img: I("r-store-agents.jpg"), url: "에이전트", cap: "**에이전트 7종**과 이번 주 위임 토큰 — 데이터 분석가는 읽기 전용, 발송 권한 없음" },
              { img: I("r-store-brandos.jpg"), url: "브랜드 OS · 하루 로스터리", cap: "“조금 더 따뜻하게” 한 마디로 **포스터 · 캐릭터 · 챗봇 · POS 화면**이 같이 v2 로 — 챗봇은 메뉴 사실 검증 통과" }],
      note: "실제 매장 에이전트 화면입니다. 사장님의 한 마디가 세 담당 에이전트에게 나뉘고, 고객에게 나가는 발송은 승인 카드에서 사장님을 기다립니다. 오른쪽 아래는 브랜드 OS 로, 매장 톤을 한 마디 바꾸면 포스터와 캐릭터, 챗봇, POS 화면이 같이 바뀝니다. 매장 이름은 가명입니다." },

    /* GEO */
    window.ARCH.geo,
    { type: "screens", id: "geo2", label: "10 GEO 챗봇 · 실제 화면", kicker: "Portfolio 10 · 실제 대화 · AI Discovery OS", title: "“왜 우리가 AI 답변에 안 나오지?” → <span style='color:var(--blue)'>증거 표</span>로 답한다",
      shots: [{ img: I("r-geo-why.jpg"), url: "AI Discovery OS · 왜 우리 브랜드가 AI 답변에 안 나오지?", cap: "질문 메뉴에서 고르면 에이전트가 **수집 · 실행 · 진단 도구를 차례로 호출** — 왼쪽은 크롤 → 인용 단계별 이탈" },
              { img: I("r-geo-dash.jpg"), url: "대시보드", cap: "언급률 · 추천률 · 점유율 · 인용률을 **신뢰구간과 n 과 함께** — 엔진별 탭" },
              { img: I("r-geo-evidence.jpg"), url: "답변 · 근거 표", cap: "답변 8건 중 우리 언급 **0건**, 경쟁사는 5곳에서 인용 — 수치마다 근거 열" }],
      note: "실제 GEO 콘솔 대화입니다. 왜 안 나오는지 물으면 에이전트가 수집과 진단 도구를 차례로 부르고, 답변에는 수치마다 근거 열이 붙은 표가 나옵니다. 숫자는 합성 코퍼스 기준이라 화면에도 그렇게 표시돼 있습니다." },
  ];
})();
