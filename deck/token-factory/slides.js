/* 슬라이드 순서와 내용. 수치는 2026-10-23 기준 원장·실측(출처는 발표 메모에). */
(() => {
  const I = (f) => `img/${f}`;
  const nlm = (n, label, note) => ({ type: "nlm", img: I(`nlm-s-${String(n).padStart(2, "0")}.jpg`), label, note });
  const S = [];

  /* ── 1부. 비전 (NotebookLM 원본 그대로) ── */
  S.push(nlm(1, "토큰 팩토리에서 에이전트 경제까지", "오늘 드릴 이야기는 한 줄입니다. 토큰 팩토리에서 에이전트 경제까지. 그리고 그걸 제가 이미 만들고 있다는 증거입니다."));
  S.push(nlm(2, "토큰노믹스", "AI를 많이 쓸수록 클라우드 추론 비용이 선형 이상으로 늘어납니다. 모델이 아니라 구조의 문제입니다."));
  S.push(nlm(3, "4계층", "쉬운 요청은 기기에서, 정말 어려운 요청만 클라우드로. 계층을 나누면 비용 곡선이 꺾입니다."));
  S.push(nlm(4, "증류 + 양자화", "클라우드로 간 비싼 요청이 재료가 됩니다. 대형 모델의 판단을 소형 모델로 옮기고, 양자화로 더 작게 만듭니다."));
  S.push(nlm(5, "폐루프", "사용 로그 → 증류·양자화 → 소형 모델 → 기기 재배포. 쓸수록 쌓이는 것은 비용이 아니라 기기의 지능입니다."));
  S.push(nlm(6, "하나의 코어", "같은 에이전트 코어 위에 개인 데이터와 기업 데이터를 격리해서 올립니다. B2C와 B2B를 같이 엽니다."));
  S.push(nlm(7, "에이전트 경제", "에이전트가 위임받고, 신뢰를 증명하고, 결제까지 합니다. 그 신뢰 계층이 다음 플랫폼입니다."));

  /* ── 2부. 삼성에서 하고 싶은 3가지 ── */
  S.push({ type: "divider", label: "삼성에서 하고 싶은 3가지", num: "PART 02",
    big: "삼성에서<br><em>하고 싶은 3가지</em>", sub: "비전을 실제로 돌아가는 구조로 — 한 장씩 상세 아키텍처로 보여 드립니다.",
    list: ["① 4계층 토큰 패브릭", "② 토큰 팩토리", "③ 에이전트 코어 → 에이전트 경제"],
    note: "여기서부터는 비전이 아니라 설계도입니다. 세 가지를 한 장씩 보여 드리겠습니다." });
  S.push(...(window.SAMSUNG_SLIDES || []));

  /* ── 3부. 증명 — 포트폴리오 ── */
  S.push(nlm(8, "증명", "이것은 비전이 아니라 이미 구동 중인 현실입니다. 지금부터는 직접 만든 것들을 구조와 실제 화면으로 보여 드립니다."));
  S.push(window.ARCH.story);
  S.push({ type: "index", label: "포트폴리오 목차", kicker: "PROOF · PORTFOLIO", title: "직접 만든 것 — <span style='color:var(--blue)'>구조 한 장, 화면 한 장</span>씩",
    tiles: [
      { n: "00", t: "멀티클러스터 GPU 인프라", s: "Karmada · MultiKueue", go: "karmada", c: "b" },
      { n: "01", t: "학습 데이터 플랫폼", s: "약점 → 데이터 생성 → 게이트", go: "data", c: "b" },
      { n: "02", t: "학습 플랫폼 Maxis", s: "SFT · DPO · GRPO · GKD", go: "maxis", c: "b" },
      { n: "03", t: "추론 플랫폼 Metis", s: "배포 · 엔드포인트 · 계량", go: "metis", c: "b" },
      { n: "04", t: "토큰 게이트웨이", s: "키 · 한도 · 쿼터 · 원장", go: "gateway", c: "b" },
      { n: "05", t: "기업향 특화 모델", s: "최근 3개월 · HF 공개", go: "models", c: "k" },
      { n: "06", t: "Paxis", s: "에이전트 플랫폼", go: "paxis", c: "k" },
      { n: "07", t: "Agent CompanyOS", s: "업무 판정 에이전트", go: "companyos", c: "k" },
      { n: "08", t: "보안 관제 챗봇", s: "Autonomous SOC", go: "soc", c: "k" },
      { n: "09", t: "빵집 · 매장 에이전트", s: "POS를 보고 운영", go: "store", c: "k" },
      { n: "10", t: "GEO 챗봇", s: "AI 검색 가시성", go: "geo", c: "k" },
      { n: "11", t: "회사 기술 블로그", s: "사이트부터 글 자동화까지", go: "blog" },
      { n: "12", t: "NAS 분산 스토리지", s: "클러스터링 · 내구성 실측", go: "storage" },
      { n: "13", t: "통신 스택", s: "송신기·채널·수신기 분리", go: "comms" },
      { n: "14", t: "스케줄러", s: "2주 → 5분", go: "sched" },
      { n: "15", t: "토스 Tosst", s: "기업향 이미지 생성", go: "tosst" },
      { n: "16", t: "토스 얼굴 결제", s: "단말기 · 위조 방지", go: "facepay" },
    ],
    note: "열여섯 개를 준비했습니다. 타일을 누르면 바로 그 장으로 갑니다. 파란색이 플랫폼, 검은색이 모델과 에이전트, 회색이 그 밖의 시스템입니다." });

  /* 플랫폼 4종 */
  S.push(nlm(9, "Metis · Maxis", "요청을 분배하는 게이트웨이와 모델을 학습시키는 팩토리를 같은 GPU 풀에 통합했습니다. 그 앞뒤로 데이터 플랫폼과 토큰 게이트웨이가 붙습니다."));

  S.push(window.ARCH.karmada);
  S.push({ type: "screens", id: "karmada2", label: "00 멀티클러스터 · 실제 화면", kicker: "Portfolio 00 · 실제 화면 · 멀티클러스터 배치 허브", title: "여러 GPU 클러스터에 걸친 <span style='color:var(--blue)'>서빙 · 배치 허브</span>",
    shots: [{ img: I("armada-endpoints.jpg"), url: "AI Platform · 서버리스 엔드포인트 · 모든 클러스터", cap: "엔드포인트마다 **어느 클러스터에 몇 장**이 배치됐는지, 유지보수 중이라 못 받는 클러스터는 **왜 못 받는지**까지 한 화면에" },
            { img: I("armada-clusters.jpg"), url: "AI Platform · 클러스터", cap: "B200 · H200 · H100 — 종류 · rank · GPU 여유 · **신규 배치 금지 / 비움 완료** 유지보수 상태, cordon · drain 은 승인 뒤에만" }],
    note: "멀티클러스터 배치 허브의 실제 화면입니다. 엔드포인트가 어느 클러스터에 몇 장으로 떠 있는지, 유지보수 중인 클러스터가 왜 새 배치를 못 받는지까지 보입니다. 지금은 가짜 클러스터 3개로 돌리는 데모이고, 회사 GPU 클러스터에 붙이는 것이 다음 단계입니다." });
  S.push(window.ARCH.data);
  S.push(window.SCREENS.data);

  S.push(window.ARCH.maxis);
  S.push(window.SCREENS.maxis);

  S.push(window.ARCH.metis);
  S.push(window.SCREENS.metis);

  S.push(window.ARCH.gateway);
  S.push(window.SCREENS.gateway);

  /* 모델 */
  S.push(nlm(10, "122 모델", "양자화와 추측 디코딩을 적용해 공개한 자체 모델입니다. 오늘 기준으로는 123종입니다."));
  S.push(window.ARCH.models);
  S.push(window.SCREENS.models);

  /* 에이전트·챗봇 — CHAT_SLIDES 자리 */
  S.push(nlm(11, "에이전트 6종", "이제 챗봇처럼 보이는 것들입니다. 겉은 대화창이지만 안에는 특화 에이전트와 특화 모델이 있습니다."));
  S.push(...(window.CHAT_SLIDES || []));

  /* 블로그 · 스토리지 — EXTRA_SLIDES 자리 */
  S.push(...(window.EXTRA_SLIDES || []));

  /* 그 전에 — 통신 · 스케줄러 · 토스 */
  S.push({ type: "divider", label: "그 전에도", num: "BEFORE",
    big: "기업이 실제로 쓴<br><em>AI를 만들어 왔습니다</em>", sub: "삼성전자 · 토스에서, 그리고 그 뒤로도.",
    list: ["통신 스택", "스케줄러", "토스 Tosst", "토스 얼굴 결제"],
    note: "마지막으로, 플랫폼 이전에 기업이 실제로 매일 쓴 것들입니다." });

  S.push(window.ARCH.comms);
  S.push({ type: "shot", label: "13 통신 스택 · 화면", kicker: "Portfolio 13 · 라이브 데모", title: "직접 만든 <span style='color:var(--blue)'>통신 스택</span>",
    img: I("comms.jpg"), url: "hyojunguy.github.io/demos/comms",
    points: ["변조 인식 · LDPC 커널 · 채널 · 송신기 지문 · 재밍을 **다섯 탭**으로", "모든 숫자는 **직접 돌린 측정값** — 합성이면 합성이라고 적는다", "Rust 크레이트 **128+ 테스트**, M1 게이트 통과"],
    stats: [{ v: "991", k: "Mre/s 종단 처리량" }, { v: "0.87", k: "변조 인식 @10dB" }],
    note: "라이브 데모입니다. 삼성 네트워크에서 5G vRAN GPU 통계 시스템을 만들던 경험이 이 스택의 출발점입니다." });

  S.push(window.ARCH.sched);
  S.push({ type: "shot", label: "14 스케줄러 · 화면", kicker: "Portfolio 14 · 라이브 데모", title: "근무표 · <span style='color:var(--blue)'>배차</span> 시뮬레이터",
    img: I("sched-nurse.jpg"), img2: I("sched-dispatch.jpg"), url: "nurse-roster · live-dispatch",
    points: ["조작부를 움직이면 **solver가 그 자리에서** 다시 푼다", "표준 벤치마크 8건 중앙 gap **18.98% → 12.96%**", "실제 지도 위 **라이브 배차**까지 같은 엔진"],
    stats: [{ v: "5분", k: "편성 시간" }, { v: "12.96%", k: "중앙 gap" }],
    note: "간호사 근무표와 라이브 배차 시뮬레이터입니다. 공정성 가중치를 올리면 야간 근무 격차가 11일에서 0으로 줄어듭니다." });

  S.push(window.ARCH.tosst);
  S.push({ type: "shot", label: "15 토스 Tosst · 화면", kicker: "Portfolio 15 · 공개 자료", title: "토스 스타일 <span style='color:var(--blue)'>3D 그래픽</span>을 몇 분 만에",
    img: I("tosst-compare.jpg"), img2: I("tosst-key.jpg"), frame: "photo", url: "",
    points: ["왼쪽 디자이너 작업, 오른쪽 **Tosst 생성** — 같은 톤앤매너", "벡터·사진을 **토스 3D 스타일로 변환**", "토스페이 화면 등 **실서비스 그래픽**에 사용"],
    stats: [{ v: "2,000", k: "학습 그래픽" }, { v: "분", k: "생성 단위" }],
    caption: "이미지 출처: toss.tech · 디자인 매체 공개 기사",
    note: "공개된 토스 기술 블로그와 기사 이미지입니다." });

  S.push(window.ARCH.facepay);
  S.push({ type: "shot", label: "16 토스 얼굴 결제 · 화면", kicker: "Portfolio 16 · 단말기", title: "단말기를 <span style='color:var(--blue)'>바라보면 결제 끝</span>",
    img: I("facepay-use.jpg"), img2: I("facepay-3models.jpg"), frame: "photo", url: "",
    points: ["매장 단말기에서 **얼굴만으로 결제**", "3D 깊이로 **사진·영상 위조** 차단", "같은 엔진을 **스마트 도어락 출입**에도"],
    stats: [{ v: "60%", k: "한 달 내 재사용 · 토스 발표" }, { v: "0", k: "카드·비밀번호" }],
    caption: "이미지 출처: 토스 공식 피드 (toss.im/tossfeed)",
    note: "토스 공식 보도 이미지입니다. 재사용률 60%는 토스 발표 수치입니다." });

  /* ── 하네스 · 자비스 — 이 많은 것을 한 사람이 ── */
  S.push({ type: "divider", id: "harness", label: "하네스 · 자비스", num: "HOW",
    bg: I("harness-bg.jpg"),
    big: "이 모든 걸<br><em>한 사람이, 자동으로</em>", sub: "비결은 모델이 아니라 하네스 — 그리고 그 위의 비서 <b style='color:#fff'>자비스</b>.",
    list: ["룰 87", "훅 39", "스킬 1,586", "에이전트 12", "무인 러너 64"],
    note: "지금까지 보신 열여섯 가지를 여러 팀이 만든 게 아닙니다. 제가 하네스와 자비스로 최근 몇 달 사이에 만들고, 지금도 밤마다 자동으로 돌리고 있습니다. 이게 오늘 가장 말씀드리고 싶은 부분입니다." });
  S.push(window.ARCH.jarvis);
  S.push({ type: "html", id: "night", label: "하네스의 하루",
    html: `<div class="kicker" data-r>Harness · 24 Hours</div><div class="title" data-r>내가 자는 동안에도 <span style="color:var(--blue)">일이 끝나 있다</span></div>
      <div class="lead" data-r>무인 러너 64개가 정해진 시각에 돌고, 결과는 아침에 보드와 슬랙에 올라와 있습니다.</div>
      <div class="clock"><div class="night" style="left:0">NIGHT — 사람은 잔다</div><div class="night" style="left:47%">DAY — 사람은 방향과 결재만</div>
      <div class="axis" data-r style="background:linear-gradient(90deg,var(--ink) 0%,var(--ink) 46%,var(--blue) 46%,var(--blue) 100%)"></div>
      <div class="tick" style="left:0.0%">21:00</div><div class="tick" style="left:12.5%">00:00</div><div class="tick" style="left:25.0%">03:00</div><div class="tick" style="left:37.5%">06:00</div><div class="tick" style="left:50.0%">09:00</div><div class="tick" style="left:62.5%">12:00</div><div class="tick" style="left:75.0%">15:00</div><div class="tick" style="left:87.5%">18:00</div><div class="ev up" data-r style="left:12.5%"><b>23:40 – 00:15</b><span>사전 점검 · 하네스와<br>스킬이 스스로 진화</span></div><div class="dot" data-r style="left:12.5%"></div><div class="ev dn" data-r style="left:18.75%"><b>01:30</b><span>논문을 쓰고<br>블로그 글로 발행</span></div><div class="dot" data-r style="left:18.75%"></div><div class="ev up" data-r style="left:31.96%"><b>04:40</b><span>발행한 글 채점 →<br>가장 약한 글 재작성</span></div><div class="dot" data-r style="left:31.96%"></div><div class="ev dn" data-r style="left:40.29%"><b>06:40</b><span>이북 · 리서치를<br>글로 정리</span></div><div class="dot" data-r style="left:40.29%"></div><div class="ev up" data-r style="left:45.83%"><b>08:00 – 09:00</b><span>스크럼 · HF 뉴스<br>· 만화 발행</span></div><div class="dot" data-r style="left:45.83%"></div><div class="ev up" data-r style="left:68.75%"><b>낮</b><span>말로 지시 → 자비스가<br>스킬 골라 에이전트 병렬</span></div><div class="dot" data-r style="left:68.75%"></div><div class="ev dn" data-r style="left:75.0%"><b>언제든</b><span>되돌릴 수 없는 단계만<br>사람이 결재</span></div><div class="dot" data-r style="left:75.0%"></div></div>
      <div class="chips" data-r><div class="chip"><b>852 + 852</b><span>무인 발행 글 한·영</span></div><div class="chip"><b>77</b><span>자체 논문</span></div><div class="chip"><b>64</b><span>러너</span></div><span class="src">launchd 레지스트리 · 블로그 _posts 집계</span></div>`,
    note: "이게 하네스의 하루입니다. 자정 무렵 하네스와 스킬이 스스로 고쳐지고, 새벽에 논문과 블로그 글이 나오고, 아침에는 스크럼과 뉴스가 올라와 있습니다. 낮에는 제가 말로 지시하고, 되돌릴 수 없는 일만 결재합니다." });

  /* ── 마무리 (NotebookLM) ── */
  S.push(nlm(12, "하네스", "이 모든 것을 혼자 돌리는 비결은 모델이 아니라 하네스입니다. 판단은 코드가 하고, 기억은 세션 밖에 둡니다."));
  S.push(nlm(13, "압도적 실행력", "90일 동안의 실측입니다. 커밋 7,214건, 완료 작업 3,925건, 스킬 1,586개, 룰 87개."));
  S.push(nlm(14, "이미 만들고 있습니다", "한 사람의 재주가 아니라 옮겨 심을 수 있는 시스템입니다. 저는 이미 만들고 있습니다. 감사합니다."));

  window.SLIDES = S;
})();
