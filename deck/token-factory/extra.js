/* 회사 기술 블로그 · NAS 클러스터링 분산 스토리지 */
(() => {
  const I = (f) => `img/${f}`;
  window.EXTRA_SLIDES = [
    window.ARCH.blog,
    { type: "shot", label: "11 회사 기술 블로그 · 화면", kicker: "Portfolio 11 · 실제 사이트", title: "매일 쓰이는 <span style='color:var(--blue)'>회사 기술 블로그</span>",
      img: I("blog-home.jpg"), img2: I("blog-post.jpg"), frame2: "", url: "thakicloud.com/tech-blog",
      points: ["Jekyll 사이트를 **직접 설계 · 디자인 · 배포**", "연구 · AgentOps · LLMOps · 만화까지 **카테고리별 한·영 동수**", "자체 논문 **77편**과 리뷰 **61편**이 글의 재료"],
      stats: [{ v: "246일", k: "커밋한 날" }, { v: "5종", k: "무인 러너" }],
      note: "오늘 아침에도 새 글이 올라와 있습니다. 사람이 손대는 건 방향뿐입니다." },

    window.ARCH.storage,
    { type: "shot", label: "12 NAS 분산 스토리지 · 화면", kicker: "Portfolio 12 · 실측 시뮬레이터", title: "결함을 넣고 <span style='color:var(--blue)'>세어 본 것만</span>",
      img: I("storage.jpg"), img2: I("storage-3.jpg"), url: "storage durability · cost model",
      points: ["복제본 · 손상률을 움직이면 **손실 · 탐지 · 복구가 그 자리에서**", "K8s 실측 다운로드 **724 MB/s**, vLLM이 가중치 **311조각을 6초**에 직접 로딩", "4.03GB 체크포인트 쓰는 중 노드를 지워도 **실패 0건**"],
      stats: [{ v: "2.00×", k: "EC 가용 용량" }, { v: "100%", k: "체크섬 비트로트 탐지" }],
      note: "왼쪽은 손상·탐지·복구 시뮬레이터, 오른쪽은 클라우드 대비 온프렘 비용 계산기입니다. 학습 체크포인트와 서빙 가중치를 이 스토리지에서 직접 읽고 썼습니다." },
  ];
})();
