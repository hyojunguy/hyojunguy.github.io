# Research Lab

HYOJUNGUY RESEARCH LAB 섹션. 빌드 단계 없음. 메타데이터는 JSON 이 정본이고 HTML 에 다시 쓰지 않는다.

```
research/index.html          허브 (papers.json 목록, 축 필터, 상태 범례)
research/patents/index.html  특허 등록부 (patents.json)
research/_template/          논문 페이지 레퍼런스 (index.html + figure.js)
research/<slug>/             논문 페이지 = _template 복사본
research/research.css        lab 레이어 (style.css, division.css 다음에 로드)
research/research.js         런타임: initHub / initPaper / initPatents
research/papers.json         논문 목록 (공개 스키마)
research/patents.json        특허 목록 (공개 스키마)
tools/qa-research.mjs        브라우저 품질 게이트
```

## papers.json

```json
{ "schema": 1, "updated": "YYYY-MM-DD", "papers": [ {
  "slug": "kebab-case",                 // 필수. 페이지 폴더 이름
  "title": "English title",             // 필수
  "title_ko": "한국어 제목",              // 선택
  "authors": ["Hyojung Han"],           // 필수. 소속은 싣지 않는다
  "arxiv_id": "2501.01234" | null,
  "doi": "10.xxxx/yyy" | null,
  "first_public": "YYYY-MM-DD" | null,
  "latest_version": "v2" | null,
  "status": "published | under_review | submitted | preprint | in_preparation",
  "venue": "string" | null,             // published 이면 필수
  "url": "https://..." | null,          // arXiv/DOI 가 없을 때의 정식 주소
  "pdf": "https://..." | null,
  "topics": ["efficiency | retrieval | reasoning | agents | evaluation"],
  "summary": { "ko": "한 줄", "en": "One line" },   // 필수
  "code":   [{ "label": "...", "url": "https://..." }],
  "models": [{ "label": "...", "url": "https://..." }],
  "page": true,                         // research/<slug>/ 가 있으면 true
  "bibtex": "@inproceedings{...}"       // 선택. 게재지 원문. 없으면 있는 필드로만 생성
} ] }
```

스키마 밖 키(소속, 로컬 경로 등)는 런타임이 버리고 QA 가 실패시킨다. URL 은 https 만.

## patents.json

```json
{ "schema": 1, "updated": "YYYY-MM-DD", "patents": [ {
  "title": { "ko": "...", "en": "..." },
  "jurisdiction": "KR | US | PCT | ...",
  "number": "string", "date": "YYYY-MM-DD", "date_kind": "filed | published | granted",
  "status": "granted | published | pending | unpublished",
  "topics": [], "url": "https://..."
} ] }
```

`unpublished` 는 제목만 렌더한다. 관할·번호·날짜·링크는 데이터에 있어도 화면에 나가지 않는다.

## 논문 페이지 추가

1. `_template/` 을 `research/<slug>/` 로 복사.
2. head 의 `_template` 를 slug 로, `noindex` · `.rl-template-flag` · `TEMPLATE_META` 삭제.
3. 본문 §1~§7 을 쓰고 en 문구를 `STRINGS.en` 에. §8~§10 은 JSON 에서 자동.
4. 수식: `<span class="rl-math">TeX</span>`, 블록은 `data-display`. KaTeX 가 죽으면 원문이 보인다.
5. 그림: `figure.js` 의 `export default mount(host, ctx) -> { dispose }`.
   `ctx = { lang, t, reducedMotion, isMobile, color(var), loadThree() }`. 예외면 정적 폴백 유지.
   예시 그림은 `.dv-note[data-illustrative]` 를 남긴다.
6. 결과 표의 모든 수치에 `.rl-srcref` 각주 → `.rl-src` 출처(arXiv 표 번호, 공개 로그).
7. `papers.json` 에 항목 추가 (`"page": true`), 그다음
   `node tools/qa-research.mjs research/<slug>/ --port N` 과 `research/` 둘 다 green.
