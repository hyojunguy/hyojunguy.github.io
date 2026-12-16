# 한효정 포트폴리오

https://hyojunguy.github.io

AI 시스템 엔지니어 한효정의 개인 포트폴리오. 빌드 단계 없이 GitHub Pages에서 정적으로 서빙된다.

| 페이지 | 내용 |
|---|---|
| `/` | 허브. 16개 디비전을 4개 그룹으로 배치한 3D 기술 우주, 케이스 스터디, 이력 |
| `/d/<slug>/` | 디비전 페이지 16개. 페이지마다 고유한 3D 월드와 상태 라벨(출시/프로토타입/개발 중/로드맵) |
| `/tech.html` | 보유 기술 카탈로그 126개, 11개 계열, 검색 필터 |
| `/resume.html` | 이력서 요청 페이지. 이력서 원본은 공개하지 않는다 |

## 컨셉

**The Stack.** 연구, 모델, 인프라, 플랫폼, 제품의 다섯 층을 한 사람이 관통한다는 서사를
3D 씬 하나로 표현했다. 스크롤이 카메라를 레이어 아래로 내려보낸다. 효과를 여러 개 쌓지
않고 이 아이디어 하나에만 집중한다.

## 구조

```
index.html            포트폴리오 골격 + 메타 + importmap
tech.html             기술 카탈로그 (본문은 빌드 산출물을 fetch)
resume.html           이력서 요청 페이지 (원본은 비공개 저장소)
assets/css/style.css  포트폴리오 디자인 토큰과 컴포넌트
assets/css/tech.css   카탈로그 이식 레이어 (자동 생성)
assets/js/data.js     포트폴리오 카피와 데이터
assets/js/main.js     DOM 조립과 인터랙션. three.js 를 동적 import
assets/js/scene.js    three.js 씬. 실패하면 CSS 그라디언트로 폴백
assets/tech-body.html 카탈로그 본문 (자동 생성)
tools/                생성기와 품질 게이트
```

## 문구 고치기

포트폴리오는 `assets/js/data.js` 만 고치면 된다.
마크업은 건드릴 필요가 없다.

## 생성기

```bash
python3 tools/port_tech.py        # 2i tech.html -> 카탈로그 본문 + 토큰 브리지 CSS
python3 tools/make_og.py          # OG 이미지
```

`port_tech.py` 는 원본 148KB를 다시 쓰지 않는다. 본문에서 카탈로그만 뽑고, 그 본문이 쓰는
CSS 규칙만 추출해 `.tech2i` 아래로 스코프한 뒤 토큰만 포트폴리오 팔레트로 갈아끼운다.

## 품질 게이트

브라우저로 실제 띄워서 확인한다. 코드 읽기로 대체하지 않는다.

```bash
python3 -m http.server 4173 &
node tools/qa.mjs                 # 7개 뷰포트 x 포트폴리오 + 카탈로그 3종
node tools/audit.mjs              # 접근성 · UX (4개 페이지 x 7개 폭)
```

`qa.mjs` 검사 항목: 섹션별 렌더 개수, 콘솔 에러 0, 가로 오버플로 0, 본문 대비 4.5:1,
터치 타깃 44px, **이미지 비율 왜곡**, **히어로 제목의 첫 화면 노출**, 카드 펼치기 동작,
카탈로그 카드 126개와 검색 필터. 하나라도 실패하면 exit 1.

`audit.mjs` 검사 항목: h1 유일성, heading 단계 건너뜀, main 랜드마크, 이미지 alt, 폼 라벨,
스킵 링크가 첫 Tab 정지점인지, 포커스 표시 유무, **알파 합성 기반 대비**(반투명 배경을 흰색
위에 칠하면 다크 테마 값이 통째로 틀린다), aria-expanded 실제 토글, 폭별 오버플로,
**좁은 화면에서 내비 도달 가능 여부**.

**스킬 추출 순서**(2열 레이아웃이면 제목과 항목이 뒤섞여 ATS가 깨진다).

## 2.0 구조 (Portfolio 2.0)

이력서가 아니라 기술 사업 전체를 설계하고 만드는 엔지니어의 기술 쇼케이스다.
허브(`/`)가 16개 디비전을 4개 그룹(INTELLIGENT INFRASTRUCTURE · AUTONOMOUS ENTERPRISE ·
AI SCIENCE & ENGINEERING · BUSINESS INTELLIGENCE)으로 보여 주고, 각 디비전은 자기 URL 과
자기 3D 월드를 가진다.

```
assets/js/divisions.js      16개 디비전 정본 레지스트리 (순서 = 이전/다음 순서, 끝에서 처음으로 순환)
assets/js/division-kit.js   디비전 공통 셸: 헤더·이전/다음·i18n·씬 마운트·WebGL 실패 폴백
assets/css/division.css     디비전 공통 토큰. 디비전 색은 :root 의 --acc-<slug> 한 곳에만
assets/js/hub/              허브 우주 배치(universe-layout.js)와 렌더(render.js)
d/<slug>/index.html         디비전 페이지 (정적 마크업 + 메타)
d/<slug>/content.js         ko/en 문구 STRINGS + 데모
d/<slug>/scene.js           그 디비전만의 three.js 월드 (division-kit 이 동적 import)
d/<slug>/og.png             디비전 OG 이미지 (tools/make_og.py --divisions 산출물)
```

디비전을 더하거나 이름을 바꿀 때는 `divisions.js` 하나만 고친다. 허브·이전/다음·검색 색인·OG
가 모두 그 목록을 읽는다. 추가한 뒤 아래 생성기를 다시 돌린다.

```bash
python3 tools/build_search_index.py     # 디비전 16 + 카탈로그 + 데모 + 포트폴리오 → assets/search-index.json
python3 tools/make_og.py --divisions    # 허브 OG + d/<slug>/og.png, 각 페이지 og:image 갱신
```

### 공개면 규칙 (게이트가 검사한다)

- 회사 제품명과 고객사 이름은 어디에도 쓰지 않는다. 고객 작업은 일반 역량으로만 설명한다.
- 계획만 있는 기능은 "로드맵" / "개발 중" 으로 표시한다. 출시된 것처럼 보이게 하지 않는다.
- 꾸며낸 수치·고객·경쟁 우위 주장 금지. 경쟁 제품은 제품/UX 기준의 "벤치마크 레퍼런스" 로만 이름을 댄다.
- 실제 엔진이 돌지 않는 예시 데모는 화면에 그 사실을 적는다.
- 비밀값, 내부 호스트·클러스터 이름, 로컬 경로, 이메일, 개인정보를 공개 파일에 넣지 않는다.

### 2.0 품질 게이트

```bash
python3 -m http.server 4173 --bind 127.0.0.1 &
node tools/qa.mjs                        # 허브·카탈로그·데모 + 허브→디비전 16/16 + 이전/다음 순환 + 디비전 16개 전부
node tools/audit.mjs                     # 접근성 · UX
node tools/qa-divisions.mjs <slug>       # 디비전 한 장만 (9회 실행: 1440/768/360/320, en, WebGL 차단 2, 모션 줄이기 2)
QA_SKIP_DIVISIONS=1 node tools/qa.mjs    # 디비전 페이지 검사만 건너뛰기
```

`qa.mjs` 는 디비전 페이지마다 `qa-divisions.mjs` 를 별도 프로세스로 4개씩 돌리고, 하나라도
실패하면 exit 1 이다. `qa-divisions.mjs` 검사 항목: 콘솔 에러 0, 실패 요청 0, 가로 오버플로 0
(320px 포함), h1 첫 화면 노출, WebGL 캔버스가 비어 있지 않음, WebGL 강제 차단 시 정적 폴백,
모션 줄이기에서 렌더 루프 정지, 화면 밖에서 렌더 정지, 대비 4.5:1(큰 글자 3:1), 터치 타깃
44px, 영문 모드에 번역 안 된 한국어 없음, 페이지 내 링크 200, 금지 문자열(회사 제품명·고객사·
로컬 경로 등) 없음.

## 배운 것 (다시 밟지 말 것)
- 프레임 수를 고정 시간 창으로 세면 CPU 부하에 따라 흔들린다. "N프레임 진행"을 조건으로 기다린다.
- 데이터 모듈에서 키를 지우면 그 키를 읽는 생성기가 조용히 0건을 낸다(검색 색인 portfolio 0건). 게이트가 건수를 센다.

- `<img>` 의 `height` 속성은 프레젠테이션 힌트로 남아 `aspect-ratio` 를 무력화한다.
  CSS 에서 `height: auto` 로 눌러야 한다. 개수만 세는 게이트로는 절대 안 잡힌다.
- CSS 필터를 부모와 자식에 동시에 걸면 두 번 뒤집혀 원래대로 돌아온다.
- `:root` 와 같은 이름의 커스텀 속성을 `var()` 로 재선언하면 순환이라 값이 통째로 죽는다.
- 좁은 화면에서 내비 링크를 `display:none` 으로 숨기면 다른 페이지로 갈 방법이 사라진다.
- 부모에 `backdrop-filter` 가 걸려 있으면 자식의 반투명 배경으로는 본문이 비친다.
- 대비를 잴 때 반투명 배경을 흰색 위에 합성하면 다크 테마에서 전부 오탐이 난다.

## 견고성

- three.js CDN 이 죽어도 페이지는 그대로 뜬다 (동적 import + CSS 폴백)
- `prefers-reduced-motion` 이면 3D 를 아예 초기화하지 않는다
- 모바일은 포인트 필드를 끄고 DPR 과 씬 불투명도를 낮춘다
- 탭이 숨겨지면 렌더 루프가 멈춘다
