# CLAUDE.md — KBeauty Radar

> 이 문서는 Claude Code가 이 저장소를 열자마자 읽고 바로 다음 작업을 시작할 수 있도록 쓴 개발 명세서입니다.
> Read this first. It explains what the app is, what already works, and exactly what to build next.

---

## 1. 프로젝트 정체성 (What this is)

**KBeauty Radar** — 한국을 방문한 외국인 관광객을 위한 **다국어 K-약국 & 화장품 가이드** 앱.

핵심 문제: 외국인 관광객은 한국 약국에서
1. 말이 통하지 않고,
2. 성분표(한국어)를 읽을 수 없어서,
원하는 제품을 사지 못하거나 위험한 성분(스테로이드, 히드로퀴논 등)을 모른 채 산다.

해결 방식:
- **약사 소통 카드**: 증상/제품을 큰 한글 카드로 띄워 약국 카운터에서 그대로 보여주기
- **성분 키워드 안전 체크**: 성분표를 읽고 위험 성분을 경고
- **주변 약국 + 커뮤니티 재고 제보**: 리쥬비넥스·노스카나 같은 품절템을 어느 약국에서 살 수 있는지 공유

타깃 사용자: 영어/일본어/중국어(간체·번체)/베트남어/태국어/한국어 사용 여행자.

---

## 2. 현재 상태 (Current state)

> **한 줄 요약 (2026-12-12)**: 공개 URL https://k-beauty-radar-pied.vercel.app 에서 동작 중. 정적 화면(`index.html` + `css/` + `js/`) + Vercel 서버리스 함수(`/api/*`) + Supabase(재고 제보) 구조다. 빌드 도구 없음.
>
> - **하단 5탭**: 홈(`home`, 가이드: 약국·올영·다이소·백화점·셰이드·남자/선물 — v20 미니멀 홈) · 성분(`scan`) · 최저가(`price`) · 지도(`nearby`) · 찜(`saved`)
> - **데이터**: 약국템 `ITEMS` 10종(`js/02-items.js`), 화장품 **138종**(올리브영 78 · 다이소 29 · 백화점 20 · 약국 11, 클렌징 13)은 `data/weekly-hot.json`, 지도 백화점 60곳(영문명 포함)은 `data/department-stores.json`, 행사·셰이드·픽은 `data/*.json`
> - **외부 연결**: 카카오 로컬(지도·매장 검색, 반경 500m~3km) ✅ · Supabase 재고 제보 ✅(`migration_v2_price.sql`까지 적용됨, 사용자 확인 2026-12-12) · **Anthropic API 키는 아직 없음 → 사진 성분 스캔은 꺼진 상태**(직접 입력 분석은 서버 사전으로 동작)
> - **스캔을 켤 때 할 일**: 사용자 결정(2026-12-12) — `lib/scan.js`의 `MODEL`을 지금의 Opus 대신 **더 저렴한 모델**로 바꾸고 나서 키를 넣는다. 아직 바꾸지 않았다(키를 넣는 PR에서 같이 바꿀 것)
> - 가격 데이터 상태(2026-12-12): `offers` 있는 품목 81종 · 다이소 정가 28종, 확인 날짜는 모두 2026-12-12. 제휴 링크(`affiliateUrl`)는 아직 0개

### 파일 구조 (2026-12-12, v11에서 `index.html` 분리)

```
index.html            # 마크업만 (head 메타·OG, 5개 탭, 모달). CSS/JS는 아래 파일을 불러온다
llms.txt              # 무료 AEO: AI 검색·LLM용 서비스 요약(llmstxt.org 형식). 루트 정적 서빙(2026-12-18)
robots.txt            # 검색·AI 크롤러 허용(/api/만 차단) + llms.txt 안내
css/app.css           # 전체 스타일 (:root 변수, 라이트/다크, 모바일 우선)
css/v14-department.css # v14 백화점 탭: 가이드 탭 5개 가로 스크롤 · 백화점 배지 색. app.css 뒤에 로드
js/                   # 화면 코드. 번들러 없이 일반 <script>로 로드한다
  01-i18n.js            LANGS, UI(기본 7개 국어 문자열)
  02-items.js           ITEMS(약국템 10종: 약사 카드 문장·성분·legalType·affiliateUrl)
  03-i18n-features.js   UI_SCAN·UI_MAP·UI_V2·UI_BEAUTY·UI_V6~UI_V9 + UI[lang]에 병합
  05-pure.js            순수 함수 모음(userCountry ~ sanitizePicks): 필터·정렬·가격비교·검증·ko 모드 판단
  10-core.js            state, 데이터 로드(loadWeekly/loadEvents), t(), applyTranslations, TOP10
  20-guide-beauty.js    홈 가이드 탭(약국·올영·다이소), 화장품 카드·필터, 최저가 탭
  30-shade-picks.js     셰이드 파인더, 남자·선물 픽
  40-sale-compare-share.js  행사 바, 비교함, 공유·딥링크, 약국템 목록·찜·약사 카드 모달
  45-store-tools.js     매장 도구(v13): 바코드 스캔, 직원에게 보여주는 쇼핑 리스트·매장 문장, 택스리펀 계산기, 내 피부 타입
  50-request-box.js     비공개 제품 요청함(v29): 검색 결과 0건일 때만 1줄 요청 — 화면·전송·기기 하루 3건
  60-modal-reviews.js   상세 모달 버튼·판매처 표, 한줄 리뷰, 지표(track)
  70-scan.js            성분 탭(사진 스캔·직접 입력)
  80-map.js             지도 탭(카카오맵, 매장 검색, 재고 제보)
  90-events-init.js     이벤트 연결 + 앱 시작(Init) — 반드시 마지막
api/                  # Vercel 서버리스: scan.js(Claude Vision) · analyze.js(직접 입력) · pharmacies.js(카카오) · config.js(공개 키) · event.js(이벤트 카운트) · request-product.js(제품 요청함)
lib/                  # 서버 로직: scan.js(MODEL·프롬프트·검증) · ingredients.js(ING_DB·경고 문구) · pharmacies.js · product-request.js(제품 이름 검증·IP 해시) · http.js
data/                 # weekly-hot.json · events.json · shades.json · gift-picks.json (+ README: 갱신 루틴·스키마)
supabase/             # schema.sql(reports·report_feed·RLS·레이트 리밋) · migration_v2~v6 (v3 리뷰 · v4 이벤트 · v5 전환 이벤트 · v6 제품 요청함)
assets/               # 로고·파비콘·og-image·webmanifest (scripts/make-brand-assets.py로 생성)
  vendor/               외부 라이브러리 사본: zxing-library-0.21.3.min.js(Apache-2.0). 바코드 스캔에서 BarcodeDetector가 없을 때만 불러온다
scripts/              # dev-server.js(로컬 서버) · make-brand-assets.py · v10 데이터 일회성 스크립트(apply-v10.py, v10_item*.py)
test/                 # node --test. _app.js가 index.html·css·js를 읽어 테스트에 넘긴다
```

**`js/` 파일 규칙 (꼭 지킬 것)**
- 모든 파일은 일반 `<script>`라서 **전역을 공유**하고, `index.html`에 적힌 **순서대로 실행**된다. 파일 사이에서는 함수 호이스팅이 안 된다 — 앞 파일이 로드되는 순간 실행하는 코드는 **뒤 파일의 함수를 부를 수 없다**
  - 그래서 `05-pure.js`가 `10-core.js`보다 먼저다(`state` 초기값이 `defaultGuideTab()`을 바로 부른다). `defaultGuideTab` 안에서 위쪽 `const`를 쓰면 TDZ로 앱 전체가 죽는 것도 그대로다
  - 이벤트 핸들러·렌더 함수 안에서 부르는 건 실행 시점에 모두 로드돼 있으니 상관없다
- 새 코드는 **맞는 파일에** 넣는다: 새 문자열 → `03-i18n-features.js`(새 `UI_*` + 병합), 테스트할 계산·검증 → `05-pure.js`, 화면 → 해당 기능 파일. 새 파일을 만들면 `index.html`에 `<script src="./js/…">`를 순서에 맞게 추가한다
- `index.html`에 인라인 `<script>`/`<style>`을 다시 넣지 않는다. `test/structure.test.js`가 로드 순서·누락·인라인 코드를 검사한다
- 테스트는 `test/_app.js`의 `html`(마크업 + CSS), `script`(js 파일을 로드 순서대로 이어 붙인 코드), `pureBlock`(`05-pure.js`의 `userCountry()`~끝)을 쓴다. 예전 문서의 "`userCountry()`~`renderModalActions` 구간"은 이제 **`js/05-pure.js`**를 뜻한다

### 로컬 실행 · 테스트

```bash
npm install
npm run dev:mock    # 키 없이: 비전 API·약국 검색은 고정 목 응답 → http://localhost:8000
npm run dev         # .env의 실제 키 사용
npm test            # node --test "test/*.test.js" (외부 호출 없음)
```

### 데이터 추가 규칙 (반드시 지킬 것)

- **언어 추가**: `js/01-i18n.js`의 `LANGS`·`UI[code]` → `js/03-i18n-features.js`의 모든 `UI_*` → `js/02-items.js` `ITEMS`의 `title`/`desc`/`note` → `data/*.json`의 7개 국어 필드. 하나라도 빠지면 `undefined`가 화면에 노출된다
- **약국템 추가**: `js/02-items.js`의 `ITEMS`. `krSpeech`는 실제 약사에게 말하듯 자연스러운 존댓말. id를 바꾸거나 추가하면 `supabase/schema.sql`의 `reports_product_id_check`도 같이(테스트가 잡아냄)
- **화장품 추가/가격 갱신**: `data/weekly-hot.json`만. 루틴·스키마는 `data/README.md`. 판매처 페이지에서 직접 본 값만, 추정 금지
- **성분 추가**: `lib/ingredients.js`의 `ING_DB`(서버). `keys`에 한글명·영문명·동의어를 모두(소문자 매칭)
- 새 UI 문자열은 `applyTranslations()`(`js/10-core.js`) 또는 해당 렌더 함수에서 DOM에 연결해야 실제로 바뀐다

### 검증 체크리스트 (변경 후 직접 확인)

- `npm test` 통과
- 7개 언어 각각에서 온보딩 → 홈 → 성분 → 최저가 → 지도 → 찜이 깨지지 않는가 (`undefined` 노출 금지). 한국어는 손님용이 아닌 한국인용 화면(v9)인지
- 다크 모드에서 약사 카드가 여전히 흰 바탕 + 고대비인가
- 360px 폭에서 가로 스크롤이 생기지 않는가
- 새로고침 후 언어·찜·탭 선택이 유지되는가

### 변경 기록 (최신순)

> **🧭 상단 3탭 상태·행사 원문 기준 (2026-12-26, v34 HOLD 수정)** — Dot 검수(seq 756)·Pickle 전달
> - 뷰티→다이소→홈→뷰티가 올영으로 초기화되던 버그: `setGuideTab`이 홈·약국에서도 `kbr_beauty_tab`을 덮어썼다 → `rememberBeautyTab(mode, tab)`(05)일 때만 기억. 새로고침은 뷰티 모드면 `kbr_beauty_tab` 우선(10-core)
> - 상태 전환 경로를 `enterHomeMode(mode, tab)`(20) 하나로: 상단 탭 클릭·시즌 배너·공유 링크(`openFromHash`, `homeTargetFor`) 모두 이 함수
> - 행사: `hasEventSource(ev)`(05) — 올영 일반 행사 목록(`getEventList.do`)·판매처 첫 화면 링크는 SALE 배너·행사 목록에 날짜 행사로 올리지 않는다(상시 안내는 유지). 홈의 일반 쇼핑 가이드는 시즌 배너가 맡는다. `data/events.json`은 그대로
> - 테스트 `test/home-state.test.js`(클릭·새로고침·공유 링크·약국 링크·행사 기준)

> **🌗 모바일 홈 ④ 대비·반응형 (2026-12-26, v34)** — GPT 총괄 지시(Pickle 전달). 새 기능 없음, 배포 보류
> - 360px × 7개 국어 × 라이트/다크 × 홈(3모드)·성분·지도·찜 84개 조합을 헤드리스 크롬으로 점검: 가로 스크롤·`undefined`·JS 오류 0. 대비 미달만 고쳤다
> - **다크**: 밝은 `--brand`/`--accent`/`--warn` 바탕 위 흰 글자(1.5~2.5:1 — 약사 카드 열기 버튼·성분 분석·지도 검색·선택 칩·SALE·TAX FREE 배지 등) → `--on-brand`·`--on-accent`·`--on-warn`(어두운 글자). **라이트**: 연한 빨강 위 빨강 글자 3.95:1(HOT 태그·행사 마감) → `--accent-ink #B91C1C`(5.4:1). 팔레트 변수 값은 그대로, `css/app.css` 끝 `v34 ④` 블록만
> - 행사 줄: 마감 문구("Ends tomorrow!")가 긴 제목 뒤에서 말줄임에 잘리던 것을 제목 **앞**으로(`40-sale-compare-share.js`)
> - 테스트 실패 2건(`free-ocr`·`scan`)은 코드 문제가 아니라 작업 폴더에 `node_modules`가 없어 `@anthropic-ai/sdk`를 못 불러온 것 — `npm ci` 후 통과. 운영(Vercel)은 의존성을 설치하므로 영향 없음. 테스트 `test/contrast.test.js`, 전체 292개 통과

> **🏠 모바일 홈 ① 검색창 · 상단 3탭 · 시즌 배너 (2026-12-25, v34, `draft/mobile-home-1225`)** — 방장 seq 699 명세. 운영 배포 보류
> - 검색창 52px·둥근 모양(16px 글자). 그 아래 상단 3탭 `#home-mode` [홈 · 뷰티 · 약국](`kbr_home_mode`): 홈 = 시즌 배너 + 올영 목록, 뷰티 = 화장품 채널 탭(올영·다이소·백화점·셰이드·선물)만 보이는 `#guide-seg` + 직전 채널(`kbr_beauty_tab`), 약국 = 약국 목록(채널 줄 숨김). 순수 함수 `homeModeOf`·`guideTabForMode`·`segTabsFor`(05-pure.js). 기존 6개 채널 버튼 마크업은 그대로
> - `#season-banner`(홈 탭만): 기기 날짜 월 → `calendarSeason` → 계절 안내(할인·순위 아님) + 실제 필터 1개(`SEASON_FILTER`: 겨울·가을 보습, 봄 진정, 여름 선케어). 문구 `UI_V34` 7개 국어. 테스트 `test/mobile-home.test.js`

> **⭐ 모바일 홈 ③ 2열 카드·별점 (2026-12-26, v34)** — GPT 총괄 지시: 출처·평가 기준이 확인된 별점만. `sanitizeBeauty`가 `rating.src`가 `RATING_SRCS`(올리브영·다이소 공개 리뷰, 글로우픽) 밖이거나 리뷰 수 1건 미만이면 평점을 버린다(예전엔 모르는 src를 올리브영으로 간주). 홈 2열 카드(Codex 초안 그리드)에서 숨기던 `.b-rating`을 다시 보이고 `★4.8 (6.3K) · Olive Young`처럼 출처 이름(`ratingSrcShort`)을 붙인다. 기기에만 저장된 내 한줄 리뷰 평균은 카드에서 뺐다(상세 팝업엔 그대로). 상품명 2줄 말줄임·가격 맨 아래. 최저가 퀵메뉴·최저가 탭은 `beauty[]`(화장품)만 — 일반의약품 가격 비노출 유지

> **🧭 모바일 홈 ② 퀵메뉴 (2026-12-26, v34)** — 홈 탭에서만 `#quick-menu` 5칸(성분·최저가·약국·지도·찜, 72px 터치). 기존 `goTab`/`setHomeMode`로 이동, 최저가는 비교 품목이 있을 때만. 문구 `UI_V34Q` 7개 국어, 테스트 `test/mobile-home.test.js`

> **📱 아이폰 사파리·인앱 P1 2건 (2026-12-21, v33-ios)** — 대표 승인(Pickle 전달 2026-12-21), PR #A·`pilot/usage7`과 분리
> - **입력칸 자동 확대 방지**: iOS는 16px 미만 입력칸을 누르면 화면을 확대한다. `css/app.css` 끝에 `@media (max-width: 719px), (pointer: coarse)`에서 `input`(체크박스·라디오·range·file 제외)·`select`·`textarea`를 `16px !important`로. 데스크톱 넓은 화면은 그대로
> - **쇼핑 리스트 복사 폴백**: `shareStaffList`(45)가 Clipboard API 실패 시 조용히 끝나던 것을 공용 `copyText()`(40, 숨은 textarea + `execCommand`)로 한 번 더 복사, 그래도 안 되면 `listCopyFail`(7개 국어, 화면 캡처 안내). 공유 시트가 AbortError 외 오류로 실패해도 복사로 넘어간다. `shareItem`도 같은 `copyText()`를 쓴다(동작 동일)
> - `100dvh` 대체·상단/좌우 safe-area(P2)는 후순위로 남김. 테스트 `test/ios-safari.test.js`

> **📷 0원 스캔 1단계 (2026-12-20, v33)** — 대표 승인(12/20 20:30 취합): 바코드 → 기기 무료 OCR → 후보 최대 3개 → `/api/analyze` → 대체품. PR까지만(머지·배포 금지)
> - 성분 탭 업로드 칸 아래 `▥ 바코드로 찾기`(`#btn-scan-bc` → 기존 v13 `openBarcode`, 48px 엄지존). 홈 검색창 안 바코드 아이콘은 그대로
> - **사진은 항상 기기 OCR**(Dot 검수 12/20): `SCAN_PHOTO_AI = false` + `photoScanRoute(mode, aiAllowed)`(05-pure.js) — 설정 확인 전·중이거나 서버에 AI 키가 있어도 사진을 `/api/scan`으로 보내지 않는다. 서버에는 읽은 글자만 `/api/analyze`로. AI를 켤 때 이 상수를 모델 교체와 같은 PR에서 바꾼다
> - **대체품은 확정 뒤에만**: 후보 목록(`scanCandidates`, 최대 3개)에는 대체품을 붙이지 않는다. 후보를 눌러 상품을 확정하면 그 행 아래에만 `🔁 비슷한 대체품 · 같은 종류 · 성분 비슷`(`confirmedDupe` → `strictDupeOf`: 같은 카테고리 **그리고** 같은 제형인 화장품만, 다른 후보와 겹치지 않게). 맞는 게 없으면 숨김. 약국템은 대체품 없음
> - **분석 실패 ≠ 주의 없음**: OCR은 됐는데 `/api/analyze`가 실패하면 `✅ 주의 없음` 대신 `⚠️ scanAnalyzeFail`(주의 성분이 없다는 뜻이 아님 · 다시 분석/약사 확인). 글자 자체를 못 읽은 경우는 기존 `ocrFail` + 폴백 상자
> - 이름 입력칸 `#scan-name-q`에 `<label class="sr-only">` + `aria-label`(`scanNameLabel`)
> - 후보 0건·글자 못 읽음·OCR 로드 실패·AI 실패 시 폴백 상자(`scanFallbackHtml`): ① 이름으로 고르기(`searchByName`, 바코드 연결 검색도 같은 함수로 바꿈) ② 성분 직접 입력. 예전처럼 입력칸에 바로 포커스를 옮기지 않는다
> - OCR 분석 결과 위에 `🔤 라벨에서 읽은 성분 · 확인 필요`(`UI_V33.scanReadHead`). 문구 `UI_V33` 7개 국어. 테스트 `test/scan-flow.test.js` — 253개 전부 통과. 360px·다크·Android Chrome·iPhone Safari 실기기 확인은 아직
> - **이번 PR에 넣지 않은 것**: 하단 4탭 개편(`특가·1+1 | 베스트 | 약국 | 성분`)은 4장 디자인 원칙 1(5탭 유지)과 충돌해 대표 확인 후 별도 PR. 보미 SVG·`현장 확인 날짜 · 채널` 배지·`1+1` 원문 확인 배지·민트 포인트 색도 별도 PR

> **🩹 아누아 토너 가격 보류 · 약국 카드 2종 정정 (2026-12-21, v33)** — PR #30(`a818f55`), 파일럿 7종은 포함하지 않음
> - **아누아 어성초 77 토너**(`cos_anua-heartleaf-77-toner`): 같은 버전·용량·구성인 판매처 상세 2곳과 배송비를 확인하기 전까지 `sanitizeBeauty`(05-pure.js)가 `offers`를 빈 배열로 만든다 → 최저가 비교·매장가(`priceOf`·`storePriceOf` = null)에 나오지 않는다. `data/weekly-hot.json`의 원래 값은 지우지 않았다. 확인이 끝나면 이 예외 한 줄을 지운다
> - **노스카나겔·애크논크림**(`js/02-items.js`): `krName`을 제품명만 남기고, `krSpeech`·`note`(7개 국어)를 효능을 단정하지 않는 "이 제품이 있나요? 사용법과 주의사항을 알려 주세요"로 바꿨다. `title`은 공식 영문 표기(Noscarna Gel · Acnon Cream), `desc`는 짧은 용도 설명으로 줄였다
> - **출처 주석**: 노스카나겔의 제조사를 동국제약 → **동아제약**으로 바로잡고, 두 제품 모두 동아제약 공식 페이지(`dapharm.com/ko/brand/product/NOA`·`ACE`)를 출처로 달았다
> - 테스트 `test/weekly-hot.test.js`에 아누아 제외 검사 1개 추가. 전체 254개 통과(피클 확인)

> **🔒 집계 API 인증 · 총액 비교 문구 (2026-12-19, v32)** — Duet 12/20 P0 지시
> - `GET /api/event?summary=1`은 `Authorization: Bearer <EVENT_SUMMARY_KEY>`(Vercel 환경변수)가 맞을 때만 응답. 키 없음·틀림·**서버에 키 미설정**이면 401(fail-closed). 키는 저장소·방에 적지 않는다. 주의: `kbr_event_counts` 뷰는 아직 anon SELECT가 열려 있어 Supabase REST로는 직접 읽힌다 — 완전히 막으려면 뷰 grant 회수 + 서버 전용 키가 필요(미적용)
> - `llms.txt`·FAQ JSON-LD: "모든 품목 최저 총액" → **복수 판매처에서 파는 품목만 배송비 포함 총액 비교, 단일 판매처는 그 가격만**. 가격 기준일(2026-12-17)은 재확인 전이라 그대로 둠
> - 테스트 `test/analytics.test.js`(401·Bearer 검사·문구)

> **🔎 무료 AEO — llms.txt · FAQ/WebApplication 구조화 데이터 (2026-12-18, v31)**
> - **루트 `llms.txt`** (llmstxt.org 형식): H1 `KBeauty Radar` · blockquote 요약 · 핵심 사실(100% 무료·로그인/결제 없음·7개 국어·130+ 품목·가격 기준일 2026-12-17·순위는 실시간 판매순위 아님·의료 조언 아님) · Key URLs · 기능(배송비 포함 최저가 비교·약사 소통 카드·성분 안전 체크·주변 매장 지도·쇼핑 리스트/매장 도구·셰이드/선물 픽) · 판매처 4곳과 대표 카테고리 · 자주 묻는 질문 5개 · Optional(og-image·manifest)
> - **루트 `robots.txt` 신설**: `User-agent: *` 허용, `/api/`만 차단. GPTBot·OAI-SearchBot·ChatGPT-User·ClaudeBot·Claude-SearchBot·Claude-User·PerplexityBot·Perplexity-User·Google-Extended·Applebot-Extended·CCBot·Amazonbot·cohere-ai·DuckAssistBot·MistralAI-User 허용, llms.txt 위치 안내
> - **`index.html` head에 JSON-LD**(`<script type="application/ld+json">`, `@graph`): `WebApplication`(무료 offers 0 KRW·`isAccessibleForFree`·7개 언어 `inLanguage`·featureList·TravelApplication) + `FAQPage`(영어 질문 5개: 올영·다이소 가격 비교 / 한국어 없이 약사에게 묻기 / 무료 여부 / 스테로이드·히드로퀴논 성분 확인 / 약국 인기템과 주변 매장). 기존 `structure.test.js`의 인라인 `<script>` 검사(`<script>` 태그만 검사)는 통과
> - **서빙**: `vercel.json` headers에 `/llms.txt`·`/robots.txt` → `Content-Type: text/plain; charset=utf-8` 명시(기존 `/(.*)` 보안 헤더·함수 설정 유지). 로컬 `scripts/dev-server.js` TYPES에 `.txt` 추가 → 로컬에서도 200 `text/plain; charset=utf-8` 확인. 라이브는 머지·배포 후 확인 필요(현재 `/llms.txt`·`/robots.txt` 404)
> - **테스트**: `test/aeo.test.js` 7개 추가(llms.txt 형식·사실·링크, robots 그룹별 허용/차단, JSON-LD WebApplication·FAQPage 스키마, vercel 헤더, dev 서버 .txt) → 242개 전부 통과. **머지·배포는 대표 승인 후**(PR만 생성)

> **💊 약국 전용 더마 신상 4종 (2026-12-17, v30)** — 사용자 요청: "약국템 중 새로 나온 인기 신상이 있으면 추가"
> - **`data/weekly-hot.json` `beauty[]`의 `channel: "pharmacy"`에 4종 추가**(7종 → 11종, `cos_avene-cicalfate-cream` 앞에 배치). 모두 **화장품(cosmetic)**이라 `beauty[]`에 들어간다 — 일반의약품은 `beauty[]`에서 버려지므로(테스트 `drug must be dropped from beauty`) 여기 넣을 수 없다
>   - `cos_exoproxyl-cica-exosome-20-ampoule` 엑소프록실 시카 엑소좀 20 리얼 크림 앰플 30ml — 네이버 22,900원·무료배송(정가 34,900). 외국인 관광객이 먼저 찾은 약국·면세점 제품(데일리팜 2026-06-16, 대만 ELLE 소개)
>   - `cos_rejuve-s-ampoule` 리쥬비에스 앰플 6ml×2 — 네이버 최저 51,900원 + 배송 3,000원. 파마리서치 약국 전용 c-PDRN 0.5% 앰플(코스모폴리탄 2026-09-05 'K-약국 필수 리스트')
>   - `cos_cycle28-pdrn-egf-night-cream` 사이클28 PDRN EGF 나이트크림 70ml — 네이버 29,800원·무료배송(정가 32,900). 2026-11 출시, 현직 약사 2명 설계 참여(한국경제TV 2026-12-15)
>   - `cos_drrejuall-advanced-311-daily-cream` 닥터 리쥬올 어드밴스드 311 베어리 데일리 크림 70ml — 네이버 39,000원·무료배송. 2026-11-09 출시 장벽 라인, 명동 레디영약국 팝업(이투뉴스 2026-11-16)
> - **가격은 2026-12-17 네이버 가격비교에서 직접 본 값만**(상품가 + 그 판매처 배송비, 쿠폰가 제외) `offers[]`에 넣었다. 판매자가 브랜드스토어인지 확인하지 못해 `seller`는 비워 뒀다 → 화면은 "⚠️ 판매자 확인"
> - `image`는 올리브영·다이소몰 서버만 허용하므로 4종 모두 없다(브랜드 카드로 표시). 평점 `rating`도 넣지 않았다(네이버 평점은 `src` 허용값이 아님)
> - **테스트**: `test/weekly-hot.test.js`의 약국 채널 상한을 8 → 12로 올렸다(데이터가 늘어난 만큼). 233개 전부 통과
> - **넣지 않은 것**: 종근당 "더마그램 PDRN 크림"(2026-10, 외국어 칼럼 소개)은 **일반의약품**이라 `js/02-items.js` ITEMS로만 넣을 수 있고, 그러려면 `supabase/schema.sql`의 `reports_product_id_check`와 `pharm.order`·"TOP 10" 문구를 함께 고쳐야 해서 이번 범위에서 뺐다

> **🏷️ 행사 배너 첫날 우선 · 약국 목록 제목 (2026-12-18, v30)** — 대표 승인(2026-12-18)
> - 배너(`splitEvents`, 05-pure.js): 진행 중 행사 중 **오늘 시작한 행사를 맨 앞**, 나머지는 예전대로 마감 임박 순. 12/18에 "남성 케어 Ends today"가 Awards Week(12/18~24)를 가리던 문제. 다음 날부터는 다시 마감 임박 순
> - 💊 약국 탭 제목이 "K-Pharmacy & Olive Young Top 10"이었으나 목록은 약국템 10종뿐 → 7개 국어에서 올리브영 표기를 뺐다(`top10Title`, `index.html` 기본값). 테스트 `test/v6.test.js`

> **🔒 이벤트 집계 뷰 잠금 (2026-12-20, v33)** — 공개 anon 키로 `/rest/v1/kbr_event_counts`가 200으로 읽히던 구멍(2026-12-20 재현)
> - `supabase/migration_v7_event_counts_lock.sql`: 뷰의 anon·authenticated 권한 회수 + `kbr_event_summary(p_key, p_since)` RPC(security definer). `p_key`의 SHA-256이 `kbr_private.summary_key`(anon 접근 불가)와 같을 때만 행을 준다. service_role 키는 여전히 서버에 넣지 않는다
> - `/api/event?summary=1`은 Bearer 확인(v32) 뒤 같은 `EVENT_SUMMARY_KEY`로 RPC를 부른다. **소유자가 SQL Editor에서 이 파일 실행 + 키 해시 1줄 등록을 해야 완료**(파일 머리 주석). 실행 전·후 어느 순서로 배포돼도 집계는 열리지 않는다(fail-closed)

> **📝 비공개 제품 요청함 (2026-12-17, v29)** — 사용자 승인(2026-12-17): "검색 결과 0건일 때만" 보이는 1줄 요청. 공개 게시판 없음
> - **노출 조건**: 검색어가 있고 **약국·화장품 모두 0건**일 때만 `#request-box`가 열린다(순수 함수 `requestBoxVisible`, `05-pure.js`). `renderItems`·`renderBeauty` 끝에서 `renderRequestBox()`가 다시 계산하므로 검색·필터를 바꾸면 바로 사라진다. 셰이드·픽 화면에서는 숨긴다. 카드 목록이 빈 화면 안내 문구는 그대로 둔다
> - **입력**: 제품 이름 한 줄(1~100자, `maxlength="100"`) + 지금 화면 언어. 링크(`http://`·`www.`·`.com`·`.co.kr`·메일 주소)는 앱(`productRequestCheck`)과 서버(`lib/product-request.js`)가 같은 정규식으로 막는다. **이메일·연락처·피부 고민은 받지 않는다**
> - **API** `POST /api/request-product { text, lang }`: 검증 → IP를 소금(`PRODUCT_REQUEST_IP_SALT`, 기본값 있음)과 섞어 SHA-256 해시 → Supabase `product_requests`에 INSERT → kbr_events에 `product_request_submit`. 분당 5건(서버 메모리) + 24시간 5건(DB 트리거 `PT429`) + 이 기기 하루 3건(`localStorage["kbr_req_day"]`). Supabase 미설정이면 202 `stored:false`(로컬), 연결 실패면 503
> - **DB**: `supabase/migration_v6_product_requests.sql` — `product_requests(id, query_text, lang, ip_hash, created_at)`, RLS 켜고 **익명 INSERT만**(SELECT·UPDATE·DELETE 정책 없음, 컬럼 단위 grant). 요청 내용 확인은 Supabase Dashboard → Table editor(소유자만). kbr_events 이름 제한에 `product_request_submit` 추가
> - **접수 판정(2026-12-18 수정)**: 화면은 `201 · stored:true`일 때만 "감사" 표시·입력 지움·하루 횟수 차감. `202 stored:false`(저장소 미설정)·본문 이상·오류는 입력을 남기고 `reqFail`(Dot 검수 지적)
> - 문구 `UI_V29`(7개 국어: 안내·입력 힌트·보내기·빈 값·100자 초과·링크·하루 제한·감사·실패). 테스트 `test/product-request.test.js`(앱=서버 검증 대조, 가짜 DOM으로 노출·전송·한도, API 응답 429/400/503/202, 마이그레이션 검사). 233개 전부 통과

> **📊 Vercel Analytics · 레딧 유입 추적 (2026-12-13, v25)**
> - **Vercel Web Analytics 켬**(Vercel 대시보드 → k-beauty-radar → Analytics → Enable, Hobby 무료 50,000 events/월, 30일 보관). `index.html` head에 `<script defer src="/_vercel/insights/script.js">`. 페이지뷰·리퍼러(레딧에서 온 사람 수)는 이걸로 본다
> - **Hobby에는 Custom Events가 없다**(Enable 창에 "No Custom Events — Upgrade to a Pro team"). 그래서 `va('event')`는 Pro가 될 때를 대비해 넣어 두기만 하고, 실제 집계는 `/api/event` → Supabase `kbr_events`로 한다(`supabase/migration_v4_events.sql`, 2026-12-13 적용 완료)
> - `js/00-analytics.js`(가장 먼저 로드): `?ref=reddit`(또는 `utm_source=`)을 읽어 `sessionStorage.kbr_ref`·`localStorage.kbr_ref_first`에 남기고 `referral_visit`을 방문당 1회 전송. `window.va` 큐도 여기서 만든다(insights 스크립트보다 먼저)
> - 버튼: `찜 목록 공유`(`shareStaffList`가 실제로 공유·복사됐을 때만, 취소는 안 셈) → `share_saved_list`, `쇼핑 리스트 만들기`(`openStaffList`) → `create_shopping_list`. 기존 기기 로컬 `track()`은 그대로
> - **집계 확인**: `https://k-beauty-radar-pied.vercel.app/api/event?summary=1&days=7` (이벤트·유입 출처·날짜별 건수 JSON). Supabase 미설정·테이블 없음이면 `ok:false`와 안내. 원본은 Vercel 로그에서 `kbr_event`로도 보인다
> - 개인정보 없음: 이벤트 이름·ref·경로·시각만(IP·기기 ID·쿠키 저장 안 함). 테이블은 anon INSERT만 허용, 읽기는 집계 뷰 `kbr_event_counts`만
> - 레딧 링크는 `?ref=reddit`을 붙여 올린다(Vercel Analytics 리퍼러와 이 카운트를 함께 본다). 테스트 `test/analytics.test.js`. 219개 전부 통과

> **👆 카드 전체 누르기 (2026-12-12, v23)**
> - 사용자 제보: 🎁 남자·선물 탭에서 제품 카드를 눌러도 상세가 안 뜬다. 원인은 픽 카드에서 **제품 이름 글자(`data-pb` 버튼)만** 눌리고 추천 이유·가격 쪽은 반응이 없던 것
> - 같은 식으로 일부만 눌리던 카드를 함께 고쳤다: 남자·선물 픽, 약국 카드(💬 버튼만), 찜 카드, 셰이드 호수 카드·테스터 매장(작은 링크만), 행사 목록. `TAP_CARDS`·`TAP_PRIMARY`(05-pure.js) + `90-events-init.js`의 위임 클릭 하나로, 카드 빈 곳을 누르면 그 카드의 대표 동작(상세 팝업, 없으면 판매처·지도 링크)을 누른다. 카드 안의 ☆·🗑 같은 다른 버튼·링크는 각자 동작 그대로
> - **남자·선물 순서**: 예전엔 처음 만들 때 고른 파일 순서 그대로였다(판매·리뷰 근거 없음). 사용자 결정(2026-12-12)으로 **올리브영 공개 리뷰 수가 많은 순**(`sortPicksByReviews`, 05-pure.js). 올리브영 리뷰가 없는 외부 상품(`ext_*`)·글로우픽 평점만 있는 상품은 뒤로. 목록 위에 정렬 기준 한 줄(`UI_V23.pickSortNote`), 행마다 ★평점 · 리뷰 수
> - 테스트 `test/card-tap.test.js`

> **↩️ 휴대폰 뒤로가기 (2026-12-12, v22)**
> - 예전엔 상품 팝업을 연 채 뒤로가기를 누르면 앱(페이지)이 바로 꺼졌다. 이제 팝업·시트(상세·필터·바코드·쇼핑 리스트·비교·행사·언어)가 열릴 때마다 `history.pushState`로 한 칸을 쌓고, 뒤로가기(`popstate`)는 **맨 위 팝업 하나만** 닫는다(`BACK_OVERLAYS` 순서, `90-events-init.js`). ✕·바깥 누르기로 닫으면 쌓은 칸을 조용히 되돌린다(`skipPop`)
> - 팝업이 없으면: 다른 하단 탭 → 홈으로, 홈에서 첫 번째 → 토스트 "한 번 더 누르면 종료돼요"(`UI_V22.backExit`), 2초(`BACK_EXIT_MS`) 안에 한 번 더 → 종료. 판단은 순수 함수 `backAction()`(05-pure.js). 첫 실행 언어 선택 창은 뒤로가기로 닫지 않는다
> - 종료 방식은 사용자가 말한 두 가지(두 번 누르기 / 종료 확인창) 중 안드로이드 앱에서 익숙한 두 번 누르기로 했다. 테스트 `test/back-button.test.js`

> **🔤 무료 OCR 폴백 · 브랜드 플레이스홀더 (2026-12-12, v21)**
> - **무료 OCR**: `ANTHROPIC_API_KEY`가 없으면 `/api/config`가 `scanAi: false`(키 값이 아니라 있다/없다만)를 주고, `/api/scan`은 Anthropic을 부르지 않고 `503 no_key`. 성분 탭은 `scanMode`(`70-scan.js`)가 `free`가 되어 사진을 올리면 **Tesseract.js 7.0.0**(Apache-2.0)을 그때 jsDelivr에서 불러와 기기 안에서 `kor+eng`로 읽는다(사진은 서버로 안 보냄, 글자 데이터 약 4.5MB는 첫 회만). 키가 있으면 예전 Claude Vision 그대로, AI가 `no_key`·503·`upstream`으로 실패해도 무료 OCR로 다시 읽는다
> - 읽은 글자 → ① `matchProductsFromText(text, beauty, ITEMS)`(05-pure.js)로 133종 + 약국템 후보(최대 3, 누르면 상세 팝업) ② `/api/analyze`(서버 성분 사전, AI 호출 없음)로 경고·주요 성분 ③ 읽은 원문은 직접 입력 칸에도 넣어 고쳐서 다시 분석할 수 있게. 무료 OCR은 하루 3회 제한을 차감하지 않는다(`ocrFreeMode` 안내)
> - 매칭 규칙: 한국어 이름 전체가 있으면 +10, 브랜드 +3, 이름 낱말마다 +2. 브랜드 + 낱말 1개 이상(또는 낱말 3개)이어야 후보, 1등의 40% 미만은 뺀다. 성분표만 찍힌 사진은 상품으로 우기지 않는다
> - **사진 없는 상품**: 이모지 대신 `브랜드 이니셜 + 파스텔 그라데이션(브랜드마다 같은 색, `pastelIndex` 6색) + 오른쪽 아래 카테고리 아이콘`(`brandInitial`, `placeholderInner`, CSS `.b-thumb.ph.ph-0~5`). 깨진 사진도 같은 카드로 바뀐다
> - 문구 `UI_V21`(7개 국어). 테스트 `test/free-ocr.test.js`. 204개 전부 통과. 실제 렌더한 한글 라벨 이미지를 Tesseract로 읽어 토리든 세럼 매칭 + 하이드로코티손 스테로이드 경고까지 확인(2026-12-12)

> **🧼 미니멀 홈 (2026-12-12, v20)** — 화해·올리브영식. 기능·데이터·배색(#0F5132 · #F2F4F7)은 그대로, 화면 배치만 바꿨다
> - **상단 2줄**: `.home-top`(스크롤해도 붙어 있음) = [검색창(안에 📷 바코드 아이콘 `#btn-bc-inline`) + 필터 버튼 `#btn-filter`(기본값이 아닌 필터 수 뱃지 `#filter-count`)] + [채널 탭 1줄 가로 스크롤]. 인기 검색어·바코드 칩(`#search-suggests`)은 검색창을 눌렀거나 검색어가 있을 때만(`.home-top.searching`)
> - **채널 탭 6개**: 약국 · 올영 · 다이소 · 백화점 · 셰이드 · **🎁 남자·선물(`picks`, 새 탭)** — 예전엔 필터 칩(`#fdrop-pick`)이었다. 픽 탭 안에서 `#pick-tabs`(남자 | 선물 ₩1~3만 | ₩3만+). 한국어 순서는 올영 · 다이소 · 백화점 · 약국 · 셰이드 · 남자·선물
> - **필터 바텀시트** `#filter-sheet`: 정렬·피부 타입·연령대·카테고리·피부 고민·가격대·최저가 비교(화장품 탭) / 증상 카테고리(약국 탭). 기존 컨테이너 id(`#beauty-sort` 등, `#category-chips`)는 그대로 옮겼고 시트 안 `details.fdrop`은 늘 펼친다(`closeDrops`가 건드리지 않음). 칩을 누르면 바로 걸리고, 아래 버튼에 결과 수(`filterResultCount`). 뱃지 계산은 `activeFilterCount(state, tab)`(05-pure.js). 셰이드·픽 탭에서는 필터 버튼을 숨긴다. [초기화]는 필터만(검색어·내 피부·찜 유지)
> - **목록 카드 3줄**(`beautyRowHtml`): 72px 정사각 썸네일 | 브랜드(작고 연한 회색) · 상품명 2줄 · ★평점(리뷰 수) | 가격 한 줄(`cardPriceHtml`: 배송비 포함 최저가, 외국어는 v12대로 올리브영 매장가, 다이소·백화점은 정가). 카드 전체가 상세 팝업 버튼. 순위·#태그·효과·내 피부 표시·판매처 나열·☆·⚖️·공유는 **상세 팝업으로** 옮겼다(`beautyTagsHtml`, 팝업의 ⚖️ 비교 버튼). 최저가 탭은 비교가 목적이라 카드 아래 판매처별 총액·절약액을 그대로 둔다
> - **여백**: 카드 순백 `--card-bg #FFFFFF` + 옅은 선 `--card-line #E5E7EB`(다크 모드는 기존 변수), 패딩 16px · 카드 간격 12px. 약국 카드도 같은 결
> - 첫 화면에서 큰 안내 배너(`#hero`)·기준일(`#weekly-badge`)·최저가 입구(`#price-intel`)는 CSS로만 숨겼다(마크업·코드는 남김, 최저가는 하단 💰 탭). 외국어 택스프리 안내는 접혀 있을 때 한 줄
> - 문구 `UI_V20`(7개 국어). 테스트: `test/home-minimal.test.js`, 기존 필터 줄 테스트는 바텀시트 기준으로 바꿨다. 197개 전부 통과

> **🖼️ 제품 사진 (2026-12-12, v19)**
> - `data/weekly-hot.json` 품목에 선택 필드 `image` — **올리브영 상품 페이지의 대표 이미지(og:image) 주소**. `sanitizeImageUrl()`이 `https://image.oliveyoung.co.kr/`만 남긴다(`IMAGE_HOSTS`). `imageAt(u, w)`가 `RS=가로x0`으로 작은 사진을 받는다(목록 112px, 모달 240px(2배 해상도))
> - 목록 행 왼쪽 56px 썸네일, 상세 팝업 제목 아래 120px 사진 + "사진: 판매처 상품 페이지". 사진이 없거나(다이소·백화점·약국템 포함) 깨지면 카테고리 아이콘(`categoryIcon`, `CAT_ICONS`) — 깨짐은 `90-events-init.js`의 capture `error` 리스너가 바꾼다
> - **2026-12-12 현재 사진이 들어간 건 5종**(토리든 세럼·아누아 토너·조선미녀 선크림·달바 미스트·메디힐 패드). 나머지 80종은 올리브영 상품 페이지를 하나씩 열어 `og:image`를 복사해 넣는다 — 여러 페이지를 빠르게 연속으로 열면 올리브영이 접속 확인(429)으로 막으니 자동 수집은 하지 않는다
> - 사진 저작권은 판매처·브랜드에 있다(사용자 결정 2026-12-12: 직접 촬영이 어려워 판매처 사진 링크 사용). 테스트: `test/photos.test.js`

> **💬 모두가 보는 리뷰 · ✅ 정품 판매처 표시 (2026-12-12, v18)**
> - **리뷰 공유**: 한줄 리뷰가 이제 기기 저장이 아니라 Supabase `reviews`(익명 INSERT만) → 조회는 `review_feed`(device_id 없음, 서로 다른 기기 3곳 이상 신고하면 숨김)·`review_stats`(제품별 수·평균). **`supabase/migration_v3_reviews.sql`을 SQL Editor에서 한 번 실행해야 켜진다.** 실행 전이나 서버 실패 시에는 예전처럼 이 기기에만 저장(`kbr_reviews`)하고 "이 기기에만"이라고 표시
>   - 쓰기 규칙: 별점 1–5, 2–120자, 링크 금지(앱 `reviewInputCheck` + DB 제약 `reviews_no_link`). 레이트 리밋: 같은 기기·제품 24시간 1건, 기기당 10분 5건 → 429 → `reviewLimited`
>   - 내 리뷰는 앱이 만든 UUID를 `kbr_my_reviews`에 기억해 "나"로 표시, 남의 리뷰엔 ⚑ 신고(`review_flags`). 카드의 ★·리뷰 수는 `loadReviewStats()`(앱 시작 시 한 번)
>   - 순수 함수: `reviewInputCheck`·`sanitizeReviewRows`·`reviewStatsMap`·`mergeReviewLists`(05-pure.js). 문구 `UI_V18`
> - **정품 표시**: 판매처 행마다 `offerTrust(offer)` — 올리브영은 항상 "✅ 정품 매장", 네이버·쿠팡은 데이터에 `seller: "brand"`(브랜드 공식스토어)·`"rocket"`(쿠팡 로켓배송=직매입)이 있을 때만 ✅, 아니면 "⚠️ 판매자 확인" + 가품·병행수입 안내(`trustTip`). **2026-12 현재 `seller`가 채워진 행은 0개**라 네이버·쿠팡은 모두 ⚠️ — 판매자 페이지를 직접 보고 채운다(`data/README.md`). 문구 `UI_V18_TRUST`
> - 테스트: `test/reviews-shared.test.js`. 185개 전부 통과

> **🗺️ 지도 영문 매장명 · 백화점 5km (2026-12-12, v16)**
> - **영문 매장명**: `data/department-stores.json` 60곳에 `nameEn`(백화점이 쓰는 영문 표기, 예: `Lotte Department Store Main Branch (Myeongdong)`)을 넣었다. API 응답에도 `nameEn`이 붙고, 외국어 화면은 `placeTitle()`(`js/80-map.js`)로 영문명을 크게, 한국어 상호는 아래 작게(`.pharm-name-ko`) 보여 준다 — 택시·직원에게 보여줄 수 있게. 주소는 한국어 그대로(택시 기사용). 약국·올영·다이소는 카카오 응답이라 영문명이 없어 한국어 상호만
> - **백화점 5km 칩**: 강남역에서 현대 무역센터점이 약 3.2km라 3km로는 빠졌다. `mapRadiiFor(type)` — 백화점만 `[500, 1000, 2000, 3000, 5000]`, 나머지는 3km까지. 서버도 `DEPARTMENT_RADII`로 백화점만 5000을 받는다(고정목록이라 카카오 호출 없음). 지도 줌은 5km에서 레벨 8
> - **360px 헤더**: "한국어"가 "한국/어"로 줄바꿈되던 것을 `.lang-pill { white-space: nowrap; flex-shrink: 0 }`로, 한국어 부제가 "최저/가"로 끊기던 것을 `.brand-sub { word-break: keep-all }`로 막았다
> - 테스트: `nameEn` 60곳 형식, 5km는 백화점만, 강남역 5km에 무역센터점, 화면 코드(`placeTitle`·5km 칩·nowrap). 162개 전부 통과

> **🗺️ 지도 백화점 고정목록 (2026-12-12, v15)** — 프론트 배색·탭은 v14 그대로
> - **왜 바꿨나**: 카카오에 백화점 카테고리 코드가 없고 키워드 검색은 가까운 45곳 안을 입점 브랜드 매장·주차장이 차지해, "백화점" 검색(3페이지)+브랜드별 검색을 합쳐도 명동역·강남·잠실에서 0~2곳만 나왔다(2026-12-12 확인).
> - **고정목록**: `data/department-stores.json` 60곳(서울 20·경기 14·인천 1·부산 7·대구 6·대전 4·광주 3·울산 2·충남 2·충북 1). 카카오 로컬 키워드 검색 응답의 `place_name`·`road_address_name`·`x/y`·`place_url`만 넣었고 추정 좌표는 없다. 입점 브랜드·주차장·별관·아울렛·면세점은 뺐다. 신세계 본점은 카카오 상호가 "신세계백화점 본점 더 리저브"라 `name`은 "신세계백화점 본점", 원래 상호는 `kakaoName`에 남겼다.
> - **API**: `type=department`면 카카오를 부르지 않고 `findDepartmentStores()`가 하버사인 거리로 `radius`(500~3000m) 안을 가까운 순으로 돌려준다. 응답은 기존과 같은 `{ places: [{ id, name, address, phone, lat, lng, distance, placeUrl, type }] }`(+ 기존 클라이언트용 `url`). REST 키가 없어도 동작한다.
> - **지도 기본 반경**: 백화점으로 바꾸면 3km가 기본(`DEFAULT_RADIUS`). 강남역 1km 안에는 실제로 백화점이 없어 1km로는 또 0곳이 된다. 종류별로 사용자가 고른 반경은 `radiusPref`에 남는다.
> - 테스트: 고정목록 45~60곳·id 중복·국내 좌표·placeUrl 형식, 하버사인, 반경 필터, 명동/강남/잠실/서면 노출, 키 없이 동작. 159개 전부 통과

> **✨ 백화점 채널 · 지도 백화점 (2026-12-12, v14)** — `css/app.css`(고대비 배색)와 `js/45-store-tools.js`(매장 도구)는 건드리지 않았다
> - **가이드 탭 5개**: [약국 | 올영 | 다이소 | ✨ 백화점 | 셰이드] (한국어: 올영 | 다이소 | 백화점 | 약국 | 셰이드). 좁은 화면에서는 줄바꿈 없이 가로 스크롤, 고른 탭이 보이게 스크롤을 옮긴다(`css/v14-department.css`, `renderGuideTab`)
> - **채널 분리**: `OWN_TAB_CHANNELS = ["daiso", "department"]`(05-pure.js) — 이 채널 제품은 자기 탭에만 나오고 올영 탭에 섞이지 않는다. `beautyChannelOf(guideTab)`로 탭 → 채널. 픽(남자·선물)·최저가 비교 칩은 다이소처럼 숨긴다. 상세 팝업 택스리펀 안내는 백화점에도 나온다
> - **백화점 20종**(`channel: "department"`, 배열 맨 끝): 설화수 윤조에센스·자음생크림, 헤라 블랙 쿠션(`-dept`, 올영 품목과 별도 id)·센슈얼 누드 밤, 더후 비첩 자생 에센스, 숨37 시크릿 에센스, 오휘 프라임 어드밴서, 프리메라 오가니언스, 디올 어딕트 립 글로우, 입생로랑 엉크르 드 뽀 쿠션·워터 스테인, 에스티 로더 갈색병·더블웨어, 랑콤 뗑 이돌, 맥 맥시멀 매트, 샤넬 레 베쥬 워터 틴트·코코 마드모아젤 헤어 미스트, 겔랑 아베이 로얄 오일, 바비 브라운 비타민 베이스, 키엘 울트라 훼이셜 크림. 7개 국어 설명·팁·장단점·ages·effects·skinTypes·keyIngredients 채움, 태그 `gift`(선물용) 추가
> - **가격**: 처음엔 비어 있었고 PR #7에서 채웠다 — 20종 중 19종에 네이버 최저가(`offers`) 또는 정가(`fixedPrice`). **`cos_ysl-water-stain` 1종만 미확인**(국내 판매처를 못 찾음, 단종·개명 가능성 — 화면은 "가격 확인 중"). 기준 용량·채우는 법은 `data/README.md` "백화점 채널". 평점은 없음
> - **지도**: 매장 종류 `department` 추가(`lib/pharmacies.js` `PLACE_TYPES`, `js/80-map.js`). v15에서 카카오 키워드 검색 대신 고정목록 `data/department-stores.json` + 하버사인 거리 필터로 바뀌었다(위 v15 기록). 마커·배지 색 `#5b21b6`(✨)
> - 문구: `UI_V14`(탭 이름·목록 제목), `UI_BEAUTY.channel.department`, `UI_MAP_TYPES.types.department` — 7개 국어
> - 테스트: 품목 수 130–140, 백화점 18–22, 가격 없는 품목은 백화점만 허용. 153개 전부 통과

> **매장 도구 (2026-12-12, v13-2)** — 색은 건드리지 않았다(새 CSS는 `css/app.css` 끝의 `v13 매장 도구` 블록, 기존 변수만 사용)
> - **바코드 스캔**: 검색 칩 맨 앞 `📷 바코드` → 카메라. 연결 순서는 ① `data/weekly-hot.json` 상품의 `barcodes: ["880…"]`(EAN-13/8·UPC, 체크숫자가 맞는 것만 `sanitizeBeauty`가 남김, 최대 5개) ② 이 폰에서 사용자가 한 번 연결해 둔 값(`localStorage.kbr_barcodes` {코드: id}). **2026-12 현재 113종 모두 `barcodes`가 비어 있어** 처음 찍는 상품은 ‘아직 목록에 없음’ → 이름으로 골라 연결 → 다음부터 바로 열린다. 숫자 직접 입력은 항상 된다. 카메라는 브라우저 내장 `BarcodeDetector`(안드로이드 크롬)가 우선이고, 없으면(아이폰 사파리 등) `assets/vendor`의 ZXing을 그때 불러온다. 바코드를 데이터에 넣을 때는 상자 실물이나 판매처 페이지에서 본 값만
> - **직원에게 보여주는 리스트**: 찜 탭 `🧾` 버튼 → 큰 한국어 제품명 + 작은 외국어 이름·가격, 담은 건 눌러서 체크(`kbr_found`). 아래에 매장 필수 문장 6개(테스터·즉시 택스리펀·다른 호수·카드·봉투·영수증, 한국어 크게 + 내 언어 뜻)와 리스트 공유(공유 시트, 안 되면 복사)
> - **택스리펀 계산기**: 찜 탭(외국어 화면만). 기본값은 찜한 올리브영 상품 매장가 합계. 한국관광공사 안내 기준 — 한 번 결제 ₩15,000 이상, ₩1,000,000 미만은 계산대 즉시환급, 이상은 공항·시내 환급창구, 돌려받는 돈은 대략 5~8%. 상수는 `05-pure.js`의 `TAX_*`
> - **내 피부 타입**: 화장품 목록 위에서 한 번만 묻는다(`kbr_myskin`, 건너뛰면 `kbr_myskin_skip`). 고르면 인기순에서 맞는 제품이 앞으로(`skinFirst`, 피부 필터를 따로 고르면 그 필터가 우선), 행에 `✓ 내 피부에 맞음`, 상세 팝업에 확인할 성분(`SKIN_WARN_RULES`: 향료·알코올·레티놀·각질 산·무거운 오일). 데이터의 주요 성분(최대 3개)만 보므로 전성분 판정이 아니라고 화면에 적었다
> - 함께 들어간 작은 수정: 약국 탭 빈 검색 안내 + 올영 탭 이동 버튼, 찜 목록 화장품 버튼 문구(‘자세히 보기’)
> - 문구는 `UI_V13`(7개 국어) + `STAFF_PHRASES_KO`, 테스트는 `test/store-tools.test.js`·`test/ui-v13.test.js`

> **고대비 배색 · 티르티르 4종 (2026-12-12, v13)**
> - 색: 사용자가 고른 **후보 1(고대비)**. `css/app.css` `:root` 라이트 변수를 쿨 그레이 바탕(`--bg #F2F4F7`)·잉크 블랙(`--ink #111827`)·딥 그린(`--brand #0F5132` / `--brand-strong #093822`)·시그널 레드(`--accent #DC2626`)로 교체. 대비는 ink 16.1:1 · muted 6.9:1 · brand 9.4:1 · accent 4.8:1 (지난번 아이보리 팔레트의 ink 14.9:1보다 본문이 더 진하다). 다크 모드 변수는 그대로
> - 옛 팔레트 하드코딩 정리: 히어로 그라데이션·헤더 그림자·`.type-badge.pharmacy`·`.kr-card-product`·약사 카드 글자색을 `var(--brand)`·`var(--brand-soft)`·`var(--brand-strong)`·`var(--ink)`로. `index.html` `theme-color`, `assets/site.webmanifest`의 `background_color`/`theme_color`, 지도 약국 마커(`js/80-map.js`)도 `#0F5132`
> - **113종**(올리브영 78 · 다이소 28 · 약국 7). 티르티르 4종 추가 — 마스크 핏 레드 쿠션 파운데이션(`A000000254926`, 21,750원, ★4.8·5,949) · 마스크 핏 레드 미니 쿠션(`A000000214233`, 13,600원, ★4.6·672) · 워터리즘 글로우 틴트(`A000000235512`, 7,430원, ★4.7·79) · 말차 스킨 토너(`A000001006318`, 24,650원, 신상·리뷰 없음)
> - 밀크 스킨 토너와 워터리즘 글로우 멜팅밤은 **올리브영에서 팔지 않아** 넣지 않았다(티르티르 브랜드관 24종에 없음). 올리브영에서 살 수 있는 티르티르 스킨케어는 말차 라인뿐이라 토너 자리를 말차로 채웠다. 성분은 티르티르 공식몰 전성분 기준(쿠션 티타늄디옥사이드·나이아신아마이드 / 틴트 스쿠알란·아보카도열매추출물 / 토너 나이아신아마이드·판테놀)
> - 기존 티르티르 AI 필터 쿠션 바로 뒤에 4종을 넣었다(앞 10개 이슈 표는 그대로). 20개 호수, 유통기한 임박 색, 단품/기획 구성처럼 결제 전 확인할 점은 `note`에 적었다
> - 테스트: 136개 전부 통과(품목 수 상한 105–115 안, 올리브영 70–78 안)
>
> **관광객 편의 5가지 (2026-12-12, v12)**
> - 화장품도 찜(☆): 화장품 행·최저가 탭·모달에 ☆, 찜 목록은 `savedEntries()`로 약국 품목 + 화장품을 함께 보여 준다(키는 그대로 `kbr_saved`)
> - 외국어 화면은 올리브영 판매가(`storePriceOf()`, 배송비 없음)를 크게, 온라인 최저가(배송비 포함)는 작게. 가격 정렬도 같은 값. 한국어는 예전 그대로
> - 첫 상품까지 거리: 'MVP' 배지 숨김, 외국어 배너 높이 축소, 택스프리 안내는 한 줄 요약(`taxModal`) + 펼치면 자세히(`taxNote`)
> - 인기 검색어 칩: `SEARCH_SUGGESTS`(05-pure.js)가 `{ko, en}` 쌍이 됐다. 한국어 외에는 영어 표기
> - 약국 탭: 같은 10개를 목록과 카드로 두 번 보여 주던 `#top10-list`·`renderTop10()`을 지우고 카드의 #순위만 남겼다
> - 지도 지역 칩: 명동→홍대처럼 바꿔도 초록색 표시가 명동에 남던 버그 수정(`moveTo()`가 칩을 다시 그린다)
> - 최저가 탭: 총액이 싼 순서 → 판매처를 잘 고르면 아끼는 돈(`savingOf()`)이 큰 순서. 행에 "가장 비싼 곳보다 ₩X 절약" 표시
> - 태그 줄: #soothing #Soothing, #수분·보습 #수분처럼 효과·태그가 겹치면 한 번만(`uniqueLabels()`)
> - 기기에 저장된 찜·신고 목록이 깨져 있으면 앱 전체가 첫 화면에서 멈추던 위험 제거(`readStoredArray()`)
> - 문구는 `UI_V12`(7개 국어), 테스트는 `test/ui-v12.test.js`

> **`index.html` 분리 · 문서 최신화 (2026-12-12, v11)**
> - 5,238줄이던 `index.html`을 마크업(327줄) + `css/app.css` + `js/` 12개 파일로 나눴다. 코드는 한 줄도 바꾸지 않고 옮기기만 했다(들여쓰기 4칸만 정리). 예외는 실행 순서: 순수 함수 묶음을 `05-pure.js`로 앞당겼다(위 "js/ 파일 규칙")
> - 테스트는 `test/_app.js`로 소스를 읽게 바꿨고, `test/structure.test.js`를 추가했다
>
> **브랜드 로고 · og:image · 108종 확충 (2026-12-12, v10)**
> - **로고**: 사용자가 고른 1번 아이콘(`downloads/kbr-logo-1-radar.png`)을 `scripts/make-brand-assets.py`로 잘라 `assets/`에 생성 (`logo.png` 512, `logo-192.png`, `logo-96.png`, `favicon.png`, `apple-touch-icon.png` 180, `og-image.png` 1200×630, `site.webmanifest`). 상단 헤더의 텍스트 `KR` 박스는 `<img class="brand-mark">`로 교체
>   - 아이콘의 둥근 모서리 밖은 알파 0으로 잘라 아이보리·다크 모드 어디에나 얹힌다. `og-image.png`는 `#FAF9F6` 바탕 + 로고 + `KBeauty Radar` + `약국 · 올영 · 다이소 / 배송비 포함 최저가 / & 솔직 리뷰`
>   - `index.html` head: `og:image`(절대 URL `https://k-beauty-radar-pied.vercel.app/assets/og-image.png`), `og:title`·`og:description`·`og:image:width/height`·`twitter:card=summary_large_image`·`theme-color`·`icon`·`apple-touch-icon`·`manifest`
> - **108종**(올리브영 73 · 다이소 28 · 약국 7, 이후 닥터지 수딩 폼 추가로 지금은 109종 · 클렌징 13) — v10에서 **28종 추가**. 카테고리: 클렌징 **12**, 헤어케어 5, 마스크 9, 선케어 9, 아이 5, 립 11, 파우더 6, 쿠션 14, 스킨케어 37
>   - 클렌징: 닥터지 약산성 젤 폼·센카 퍼펙트 휩·에스네이처 아쿠아 라이스·마녀공장(소이빈 폼·허브 그린 오일)·아누아 피지쏙 오일·바이오더마 센시비오 H2O·코스알엑스 굿모닝 젤
>   - 헤어: 라보에이치 두피강화·닥터포헤어 폴리젠·어노브 딥 데미지 헤어 마스크·박준뷰티랩 LPP 노워시 / 마스크: 메디힐 에센셜 10+2·토리든 다이브인·아누아 데일리·아비브 약산성 pH
>   - 선케어: 달바 핑크 톤업·라운드랩 자작나무 톤업 1+1·메디힐 마데카소사이드 선세럼 / 아이: 클리오 킬래쉬·캔메이크 크리미 터치 라이너 / 립: 롬앤 글래스팅 컬러 글로스·YNM 허니 컬러 립밤
>   - 쿠션: 바닐라코 커버리셔스 모이스처·티르티르 마스크 핏 AI 필터 / 스킨케어: 라네즈 워터뱅크 크림·아누아 어성초 77 B3 크림 / 파우더: 롬앤 베러 댄 치크
>   - 가격은 **올리브영 상품 페이지에서 직접 확인한 판매가**(2026-12-12), 평점·리뷰 수는 올리브영 리뷰 공개값(표본은 올리브영 페이지에서 직접 대조: 닥터지 4.8·13,949). `checkedAt` = `updatedAt`
>   - 배열 순서는 리뷰 수 내림차순으로 **TOP 10 바로 뒤**에 삽입 → 기본 '인기순'에서 신규 인기템이 위쪽에 보인다. 앞 10개(이슈 표)는 그대로
>   - 테스트: `test/weekly-hot.test.js`(105~115종·클렌징 12종 이상·연령대 1–3개), `test/v6.test.js` 길이 범위 갱신
>
> **한국어 모드 · 연령대 필터 · 필터 줄 다이어트 (2026-12-12, v9)**
> - **한국어(`ko`)는 손님용 화면이 아니라 한국인용 화면이다.** 판단은 순수 함수 `isKo()` · `showsStaffCard()` · `modalChrome(lang)` · `defaultGuideTab(lang, saved)` · `guideTabOrder(lang)`(모두 지금의 `js/05-pure.js`)에 모여 있다
>   - 상세 모달: `ko`면 소통 카드(`#modal-card-box`)·조건 칩(`#ui-opt-label`+`#modal-toggles`)·설명 박스(`#modal-usage-note`)를 숨기고, `#modal-ko-head`에 **★평점/리뷰 → 핵심 설명 → 💡팁**(약국템은 **가격·성분·사용 팁**)을 바로 그린다. `modal-actions` 순서도 ko는 **가격 비교 → 좋은 점/주의점 → 한줄 리뷰**, 외국어는 기존(좋은 점 → 평점 → 가격) 그대로
>   - 홈: ko면 부제가 `약국 · 올영 · 다이소 · 백화점 최저가 & 솔직 리뷰`, 큰 초록 배너는 `.hero.slim`(1줄 안내)으로 접힌다. 택스프리는 ko에서 나오지 않는다(`lang !== "ko"`)
>   - 탭: ko는 기본 탭이 **올영**, 탭 순서도 `올영 | 다이소 | 백화점 | 약국 | 셰이드`(`guideTabOrder`). 사용자가 직접 고른 탭(`localStorage["kbr_guide_tab"]`, `state.guideTabUser`)은 언어를 바꿔도 유지된다
>   - `defaultGuideTab`은 `state` 초기화 중에 호출된다 — 이 함수 안에서 위쪽 `const`(AGE_BANDS 등)를 쓰면 TDZ로 앱 전체가 죽는다(함부로 리팩터링 금지)
> - **필터는 3줄**: ① 연령대 1줄 스크롤(`#beauty-ages`) ② 카테고리 1줄 스크롤(`#beauty-cats`) ③ 컴팩트 바(`#beauty-filters`: 추천·정렬·피부타입·효과·가격 드롭다운 + `최저가만`). 각 드롭다운은 `<details class="fdrop">`이고 `#fsum-*`가 지금 고른 값을 보여 준다. 값이 바뀌면 `closeDrops()`로 닫힌다
>   - 컨테이너 id(`#beauty-picks`·`#beauty-skins`·`#beauty-effects`·`#beauty-sort`·`#beauty-prices`·`#beauty-compare`)는 그대로다(테스트·핸들러 호환)
>   - 픽(남자·선물)을 고르면 일반 필터는 숨긴다 — 이때는 안쪽 컨테이너가 아니라 **껍데기**(`#fdrop-skin` 등)를 숨긴다
> - **카드 안 판매처 한 줄**: 2곳 이상이면 `priceSummaryHtml`이 `네이버 ₩13,700 최저 · 쿠팡 ₩14,890 · 올리브영 ₩19,000`처럼 `.b-offers`로 총액을 바로 보여 준다(모달 없이 비교). 1곳이면 기존 `b-sub`(상품가+배송비)
> - **연령대 필터**: `data/weekly-hot.json`의 각 품목에 `ages: ["10s"|"20s"|"30s"|"40s"]` 1–3개. `filterBeauty(list, { age })`, 라벨은 `UI_V9`(7개 국어, `ages` 중첩)
> - 테스트: `test/ko-mode.test.js`(소통 카드 노출 여부·기본 탭·탭 순서·필터 줄 수·카드 한 줄·연령대 데이터/필터)
>
> **올영·다이소 탭 분리 · 80종 확충 · 평점/한줄 리뷰 (2026-12-12, v8)**
> - 가이드 탭 세그먼트가 **4개**: `💊 약국` / `🛍️ 올영` / `🏬 다이소` / `🎨 셰이드`(`GUIDE_TABS`, `state.guideTab`, `localStorage["kbr_guide_tab"]`. 예전 값 `beauty`는 `oliveyoung`으로 읽는다)
>   - `올영` 탭 = `channel === "oliveyoung"` + 약국에서 파는 화장품(`pharmacy`, 더모 코스메틱). `다이소` 탭 = `channel === "daiso"`만. `filterBeauty(list, {channel})`가 이 분리를 한다
>   - 카테고리 칩에서 중복 `다이소` 칩을 뺐다(채널은 탭이 담당). 다이소 탭에서는 선물/남자 픽 칩·즉시 면세 안내를 숨긴다
> - **80종**(올리브영 45 · 다이소 28 · 약국 7). 카테고리 9종(`skincare` `suncare` `cushion` `powder` `lip` `cleansing` `mask` + v8 `eye` `haircare`)
>   - 국내 정착템(일리윤·헤라·에뛰드·구달·코스알엑스·스킨푸드·메디큐브·라네즈·이니스프리·아이오페·모레모·바이오더마·세타필)과 다이소 실사용템(마데카21·VT 리들샷100·프릴루드 딘토·드롭비·리얼베리어·큐어레스트·홀리카홀리카·트윙클팝)을 함께 넣었다
> - **평점**: `rating: { score, reviews, src }` — 올리브영·다이소에 공개된 리뷰 값만(올리브영 값이 확인되지 않은 품목에 한해 글로우픽 `glowpick`). 카드·모달에 `★ 4.8 · 리뷰 4.2만`처럼 표시하고, 없는 품목은 숨긴다(추정 금지)
> - **효과 칩**: `effects`(moisture/soothing/brightening/pore/firming) — 화해식 고민 필터. 카드에는 `#수분·보습` 해시태그로도 보인다
> - **정렬 칩**: 인기순(배열 순서) · 평점순 · 최저가순(`state.sort`, `localStorage["kbr_sort"]`)
> - **한줄 리뷰**: 모달 하단 별점 1–5 + 120자. `localStorage["kbr_reviews"]`(품목당 40개, 최신 우선)에만 저장 — 기기별이며 서버 전송 없음. 판매처 평점과 합산하지 않는다
> - **인기 검색어 칩**(`SEARCH_SUGGESTS`: 마녀공장·일리윤·아토베리어·리들샷·헤라…) + 검색창 placeholder를 브랜드 검색으로 바꿈. 검색은 `krName`·`brand`·`effects`까지 훑는다
> - 새 문자열은 `UI_V8`(7개 국어). 테스트: `test/weekly-hot.test.js`(80종 수·채널 수·평점/효과 검증·정렬·리뷰 저장)
>
> **네이버·쿠팡 최저가 반영 (2026-12-12, v7.1)**
> - `offers[]`가 이제 판매처별로 여러 행을 갖는다: `oliveyoung` / `naver` / `coupang`. `compareOffers()`가 총액(상품가+배송비)으로 정렬하고 최저 행에 표시한다
> - 네이버는 로그인 유저 기준 `search.shopping.naver.com` 가격비교(최저 판매처, 쿠폰 제외), 쿠팡은 로그인 상태의 상품 페이지에서 직접 확인한 값만 넣는다(둘 다 `data/README.md` 2번 참고)
> - 쿠팡은 로그인 없이 접근하면 `요청하신 페이지의 사용권한이 없습니다`로 막히는 경우가 많다 — 확인 못 한 품목은 행을 비워 둔다(추정 금지). 테스트 `test/weekly-hot.test.js`의 올리브영 배송비 규칙 검사는 `store === "oliveyoung"` 행에만 적용한다
> - 조선미녀 맑은쌀선크림은 **유기자차(화학적 필터, 징크옥사이드 없음) · 백탁 거의 없음 · 워터프루프 아님**으로 7개 국어 `pros`/`cons`/`keyIngredients`를 바로잡았다
>
> **셰이드·퍼스널컬러 · 남자/선물 픽 (2026-12-12, v7)**
> - 가이드 탭 세그먼트가 **3개**로 늘었다: `pharm` / `beauty` / `shade`(`state.guideTab`, `localStorage["kbr_guide_tab"]`). 하단 3탭은 그대로
> - **🎨 셰이드 파인더**: `data/shades.json` 하나로만 관리(`sanitizeShades()` 검증). 피부 밝기 4단계 + 언더톤 4종 → 퍼스널컬러(계절) + 쿠션 호수 매칭(티르티르·헤라·라네즈) + 백탁/산화/잿빛 팁 + 25호 이상 테스터 매장
>   - 호수 규칙: **알파벳 = 언더톤(C/N/W), 숫자 = 밝기**(`depthBands`). 코드와 `depth`/`under`가 어긋난 호수는 검증에서 버린다
>   - MAC/Fenty 앵커(`anchors`) → (밝기, 언더톤) → 라인별 최근접 호수. 항상 "근사 매칭" 문구를 붙인다
>   - 매장은 **현재 영업 중인** 플래그십/타운만 넣었다. 아모레성수(2026-11-30~2027-01 이전 휴무)와 티르티르 홍대(2025-05 폐점)는 제외
> - **👨 남자·🎁 선물 픽**: `data/gift-picks.json`(`sanitizePicks()`). 화장품 탭 상단 칩(`state.pick`, `localStorage["kbr_pick"]`)으로 뷰를 바꾼다.
>   - `men`은 `weekly-hot.json`의 beauty id 참조(가격은 카탈로그에서), `gifts`는 카탈로그 참조 또는 `ext_*` 독립 상품(공식몰 가격)
>   - 픽 밴드: **g20 = ₩10,000–29,999 / g30 = ₩30,000 이상**(`pickBandOf`). 가격과 밴드가 어긋나면 버린다
> - **즉시 면세 안내**: 외국어(ko 제외)에서 화장품 탭 `#tax-line`과 올리브영 상품 모달에 표시. 기준은 **1회 ₩15,000 이상 + 실물 여권, 약 5–8%**(올리브영 명동 글로벌 FAQ, 2026-12 확인). 약국은 매장별이라 "먼저 물어보세요"로 둔다
> - **품절 대체템**: 상품 모달 `dupeOf(item, beauty)` — 같은 카테고리 → 같은 제형(세럼·크림·선크림·쿠션 등) → 성분·태그·피부타입 겹침 → 가격 근접 순. `data-dupe` 버튼으로 그 상품 모달을 연다
> - 순수 함수는 `userCountry()`~`renderModalActions` 직전 구간(지금의 `js/05-pure.js`)에 둔다. 테스트: `test/v7.test.js`
> - 새 문자열은 `UI_V7`(7개 국어). `data/README.md`에 `shades.json`·`gift-picks.json` 스키마와 갱신 규칙을 적었다
>
> **할인행사 · 화해 벤치마킹 (2026-12-12, v6)**
> - **할인행사는 `data/events.json` 하나로만 관리**한다(`index.html` 하드코딩 금지). `loadEvents()` → `sanitizeEvents()` 검증 → `splitEvents(events, todayISO())`로 **진행 중/곧 시작만** 노출하고 끝난 행사는 자동으로 사라진다. 오늘 날짜는 기기 로컬 날짜(`todayISO()`), 서버 시각 아님
> - 상단 `#sale-bar`(컴팩트 1줄, 클릭 시 `#sale-modal`) — 마감 임박 행사가 맨 앞, 나머지 건수는 `+N`
> - 행사 스키마: `id`(소문자·숫자·하이픈), `channel`(`oliveyoung`|`pharmacy`|`daiso`), `title`·`note`(7개 국어), `start`/`end`(YYYY-MM-DD, `always: true`면 둘 다 `null`), `url`(https 공식 페이지). 날짜 역전·링크 없음·모르는 채널은 검증에서 버린다
> - **피부타입**: `skinTypes`(`dry`|`oily`|`sensitive`|`trouble`, 1–3개) — 화장품 탭 칩 `#beauty-skins`(전체 피부 + 4종). `filterBeauty(list, {cat, band, q, lang, skin})`
> - **화해식 요약**: 47종 모두 `pros`(좋은 점)·`cons`(주의할 점) 7개 국어 1줄 + `keyIngredients`(한국어 1–3개). 카드 모달 상단 `👍 좋은 점 / ⚠️ 주의할 점 / 핵심 성분` + **`🧪 성분 상세 보기`**(성분 탭에 핵심 성분을 채워 바로 분석)
> - **비교함**: 상품 행 `⚖️` 토글(최대 3개, `localStorage["kbr_cmp"]`), 하단 플로팅 `#cmp-bar` → `#cmp-modal` 표(채널·배송비 포함 총액·추천 피부·핵심 성분·좋은 점·주의할 점). 순수 함수 `cmpToggle`·`cmpItems`(`CMP_MAX = 3`)
> - 새 문자열은 `UI_V6`(7개 국어, 중첩 `skin` 포함). 테스트: `test/v6.test.js`
>
> **주간 핫템 · 화장품 탭 (2026-12-11, 이슈 #2)**
> - **화장품 데이터는 `data/weekly-hot.json`에만** 있다(`index.html` 하드코딩 금지). 갱신 루틴·스키마·legalType 근거는 `data/README.md`
> - `pharm.order`가 약국 핫템 순서(틀리거나 로드 실패 시 `ITEMS` 순서 폴백). `beauty[]` 배열 순서 = 노출 순위, 앞 10개 TOP 10 + "대표템 더보기"
> - 가이드 탭 세그먼트 `state.guideTab` / `localStorage["kbr_guide_tab"]`(`pharm`|`beauty`). 검색창은 공용. 하단 3탭 그대로
> - 순수 함수(`sanitizeWeekly`, `compareOffers`, `priceOf`, `filterBeauty`, `parsePrice`, `affiliateOf(item, offer)`)는 `userCountry()`~`renderModalActions` 사이(지금의 `js/05-pure.js`)에 둔다 — `test/weekly-hot.test.js`가 그 부분을 실행한다
> - 총액 = 상품가 + 배송비, `shipping: null`은 맨 뒤·최저 제외, 동률은 "동일 총액". "최저가 보장/실시간" 표현·환율 환산 금지
> - 화장품 카드: 약국 찾기·재고 제보 진입점 없음, 공유 버튼(`#item=<id>` 딥링크). `beauty`에 `legalType: "drug"`는 앱이 버린다
> - 재고 제보 가격(선택) `price_krw`: 빈칸이면 키 생략, 정수 1–1,000,000. 기존 DB는 `supabase/migration_v2_price.sql`, `report_feed` 새 컬럼은 항상 **맨 끝**
> - 새 문자열은 `UI_BEAUTY`(7개 국어, 중첩 `store`/`channel`/`bcats`/`pbands` 포함)
> - `data/weekly-hot.json`의 `offers`·`fixedPrice`는 **판매처 페이지에서 직접 본 값만** 넣는다(2026-12-12 기준 47종 모두 가격 확인됨). 추정값 금지 — 확인 못 했으면 `offers: []`/`fixedPrice: null`(월요일 루틴으로 채움).
>
> **2차 마무리 (2026-12-11, 이슈 #1)** — 3-1·3-2 완료, 3-3은 **무료 개방 + 제휴 링크(가드)만**. 결제는 보류.
> - 아이템 **TOP 10**: `ITEMS` 배열 순서 = 노출 순위("많이 찾는 순서", 판매 순위 아님). 가이드 탭 상단 `#top10-list`
> - 각 아이템에 `legalType`(`drug`/`quasi-drug`/`cosmetic`/`device`)과 `affiliateUrl`(문자열 또는 국가별 `{default, US, JP…}`).
>   **제휴 링크는 반드시 `affiliateOf(item)`으로만 렌더** — `drug`이면 데이터에 URL이 있어도 무시(약사법: 의약품 통신판매·알선 금지). 현재 10종 모두 `null`
> - 상시 면책 `disclaimerFixed`: 가이드 탭 하단·스캔 패널 상단·지도 패널·아이템 모달 하단(`[data-disclaimer]`)
> - OCR 무료 1일 3회: `localStorage["kbr_scan_quota"]`, 성공만 차감. 소진 시 업로드 대신 "직접 입력" 안내. 서버는 IP당 분당 6회(`makeRateLimiter`)
> - 재고 신선도: `relTime()`/`freshLabel()`(UI_MAP `justNow`/`minAgo`/`hrAgo`/`dayAgo`/`repFmt`), 7일 지나면 흐리게
> - 재고 제보 레이트 리밋: `supabase/schema.sql`의 `reports_rate_limit` 트리거(같은 기기·약국·제품 10분 내 / 기기당 1분 3건) → 429 → `rateLimited` 안내
> - 지표: `track()` → `localStorage["kbr_metrics"]`(lang/card/scan/aff), 외부 전송 없음
> - 새 문자열은 `UI_V2`(7개 국어). `npm test`의 `test/items.test.js`가 7개 국어·의약품 링크 금지·스키마 id 일치를 검사한다
> - **제품 id를 추가/변경하면 `supabase/schema.sql`의 `reports_product_id_check`도 같이 고칠 것** (테스트가 잡아냄)
>
> **2차 진행 현황 (2026-12-10)** — 3-1·3-2 구현 완료, 3-3은 배포 설정까지.
> - `api/scan.js` + `lib/scan.js`: 사진 → Claude Vision(`claude-opus-5-5`, JSON 스키마 강제) → 검증 → 번역 성분 + 경고
> - `lib/ingredients.js`: **ING_DB는 이제 서버에 있다** (클라이언트의 ING_DB는 삭제됨). 성분 추가는 여기서, 경고 문구는 `WARN_CATEGORIES` 7개 국어
> - `api/analyze.js`: 직접 입력 텍스트 → 서버 사전 분석 (AI 호출 없음)
> - `api/pharmacies.js`(카카오 로컬 PM9), `api/config.js`(공개 키만), `supabase/schema.sql`(RLS: 익명 INSERT, 조회는 `report_feed` 뷰)
> - 지도는 처음에 저장 탭 안의 세그먼트로 넣었다(지금은 하단 `지도` 탭으로 분리됨)
> - 새 UI 문자열은 `UI_SCAN`, `UI_MAP` 객체(7개 국어)에 있고 `UI[lang]`에 병합된다
> - 로컬: `npm run dev:mock`(키 없이 목 응답) / `npm run dev`(.env 사용), 테스트: `npm test`
> - 남은 일: 실제 키로 3-1 완료 기준 검증(실사진 3장), Vercel 배포 + 환경변수, 3-3 결제·제휴·분석·법적 고지
>

---

## 3. 다음 우선순위 작업 (Your job — in this order)

> **진행 상황 (2026-12-12)**: 3-1(성분 스캔 백엔드)·3-2(지도·재고 제보)는 구현·배포 완료. 3-1은 Anthropic 키가 없어 꺼져 있고, 켤 때 모델을 저렴한 것으로 바꾼다(2장 참고). 3-3은 무료 개방 + 제휴 링크 가드까지만. 아래 요구사항은 기록용이다.

### 3-1. 실제 성분표 OCR 번역 백엔드  ★최우선

지금 `#label-file`은 사진 미리보기만 하고 끝난다. 여기를 실제 동작으로 바꾼다.

**요구사항**
1. 사진 업로드 → 서버리스 함수로 전송 → 비전 AI API(Claude Vision 또는 OpenAI Vision) 호출
2. 응답: ① 한국어 원문 성분 텍스트 ② 사용자 언어로 번역된 성분 목록 ③ 위험 성분 경고
3. 경고 대상(예시, 확장 가능): **스테로이드(히드로코르티손·베타메타손·프레드니솔론)**, **히드로퀴논**, **임산부/수유부 주의**, **항생제 연고**, **고농도 레티노이드**
4. 경고는 "의학적 진단"이 아니라 "성분 정보 안내"로 표현하고, 항상 *약사에게 확인하세요* 문구를 붙인다.

**구현 힌트**
- `POST /api/scan` 하나로 시작: `{ image: base64, lang: "en" }` → `{ ingredients: [{ko, translated}], warnings: [{level, name, reason}] }`
- 브라우저에서 이미지를 줄여서(긴 변 1280px, JPEG q0.8) 보낼 것 — 원본 그대로 보내면 비용/시간이 크다
- 모델 응답은 **JSON 스키마로 강제**하고, 서버에서 스키마 검증 후 그대로 UI에 넣지 말고 화이트리스트 렌더
- `ING_DB`는 서버로 옮기고(공통 사전) 클라이언트는 결과만 표시 — 이후 사전 확장이 쉬워진다
- API 키는 절대 `index.html`에 넣지 않는다. 서버리스 환경변수만 사용.
- 실패 시: "성분을 읽지 못했습니다 → 성분을 직접 입력해 주세요"로 폴백(이미 있는 텍스트 입력 경로 재사용)

**완료 기준**: 실제 약국 제품 사진 3장(스테로이드 연고 1장 포함)으로 업로드 → 7개 언어 중 3개 이상에서 번역 + 위험 경고가 뜬다.

### 3-2. 주변 약국 지도 & 커뮤니티 재고 제보

**요구사항**
1. 위치 기반 주변 약국 지도 (카카오맵 JS SDK 권장 — 한국 약국 POI 품질이 가장 좋다. 대안: 네이버 지도, Google Maps)
2. Supabase DB로 재고 제보: `product`, `pharmacy`, `reported_by`, `in_stock`, `reported_at`, 익명 가능
3. 제보 신선도 표시(예: "3시간 전 확인", 7일 지나면 흐리게) — 오래된 제보로 헛걸음하지 않게
4. 신고/오류 제보 버튼(잘못된 재고)
5. 지도는 "내 주변 500m / 1km" 필터와 "품절템만 보기" 토글

**구현 힌트**
- 스키마 초안: `reports(id, product_id, pharmacy_name, lat, lng, in_stock bool, note, created_at, device_id)`
- 클라이언트는 익명 키(anon key) + RLS로 INSERT만 허용, 개인정보는 받지 않는다
- 지도 SDK 로딩 실패 시 리스트 뷰로 폴백(관광객이 로밍 상태일 수 있음)
- 현재 `ITEMS[].id`가 제품 키이므로 `product_id`는 이를 그대로 사용

**완료 기준**: 내 위치 기준 약국 3곳 이상이 지도에 뜨고, 한 제품의 재고 제보가 저장·조회되며 신선도가 표시된다.

### 3-3. 배포 및 수익화

> **변경 (2026-12-11, 이슈 #1): 결제 게이팅은 보류.** 트래픽 확보 후 재검토한다. 지금은 모든 기능을 로그인·결제 없이 무료로 연다
> (OCR만 1일 3회 무료 상한, 직접 입력은 무제한). 수익은 ① 귀국 후 재구매 제휴 링크(의약품 제외) ② 트래픽 확보 후 약국 상단 노출(미구현) 순서.
> 아래 2번(7일 패스·게이팅)은 기록용으로만 남긴다. Stripe/LemonSqueezy·페이월·가격표 UI를 만들지 말 것.

**요구사항**
1. 배포: Vercel 또는 Cloudflare Pages. 정적 파일이므로 `index.html` 루트 배치 + `/api/*`는 서버리스 함수
2. 결제: 여행자 **7일 패스 $3.99** (Stripe Checkout 또는 LemonSqueezy). 무료는 "약사 카드 + 아이템 6개", 유료는 "무제한 OCR + 지도/재고"로 게이팅
3. 제휴 링크: 올리브영·쿠팡·쿠팡글로벌 상품 링크를 아이템 카드 하단에 (국가별로 링크 분기)
4. 최소 분석: 언어 선택률, 카드 열람 수, 스캔 성공률 — 개인정보 없는 이벤트만

**구현 힌트**
- 결제 게이팅은 서버 검증 필수(클라이언트 플래그만으로는 우회됨). 패스 만료일을 DB에 저장
- 법적 고지: 의약품 정보 면책, 광고/제휴 표기, GDPR/개인정보 처리방침 링크

**완료 기준**: 공개 URL에서 7개 국어 온보딩이 동작하고, 테스트 결제로 패스가 풀리며, 결제 없이도 무료 기능이 정상 동작한다.

---

## 4. 디자인 원칙 (Do not break these)

1. **모바일 우선, 한 손 조작.** 주요 액션은 엄지 반경 안. 하단 내비 5탭(홈·성분·최저가·지도·찜) 구조 유지 — 새 기능은 탭을 늘리지 말고 기존 탭 안에 넣는다. `@media (min-width: 720px)`에서만 2열.
2. **약사 소통 카드는 1초에 읽혀야 한다.** `.kr-card-box`는 다크 모드에서도 **흰 배경 + 검정 텍스트 + 큰 한글(현재 22px, 줄이지 말 것)**. 색은 브랜드 틸(`--brand`) 테두리만. `word-break: keep-all` 유지.
3. **경고는 색으로 구분하되 색만으로 구분하지 않는다.** 위험 성분은 `--warn` 계열 + ⚠️ 아이콘 + 텍스트 라벨.
4. **상태는 로컬에 남긴다.** 언어/저장 목록은 이미 `localStorage`. 서버 붙인 뒤에도 로그인 없이 쓰는 경험을 유지.
5. **의료 조언이 아니라 안내.** "복용하세요/바르세요" 같은 처방형 문장 금지. "약사에게 확인하세요"를 유지.
6. **외부 의존성 최소화.** 지도·결제 SDK 외에는 CDN 추가 금지(예외: v21 무료 OCR의 Tesseract.js — 사용자 요청, AI 키가 없을 때 사진을 올린 순간에만 jsDelivr에서 불러온다. 첫 화면에는 넣지 않는다). 지금 속도가 이 앱의 무기다(빌드 없는 정적 파일, 즉시 로드). 번들러·프레임워크를 들이지 말 것.

---

## 5. 작업 규칙 (Working agreements)

- 한국어 카드 문구(`krSpeech`, `toggles[].kr`)는 **원어민이 약국에서 실제로 말하는 톤**. 기계 번역체 금지.
- 새 문자열을 넣으면 **7개 국어 전부** 채운다. 비워두지 말 것(미지원 언어는 영어로 폴백).
- 커밋은 기능 단위로, 메시지는 `feat:`, `fix:`, `docs:`, `chore:`, `refactor:` 접두어. `main`에 직접 커밋하지 말고 브랜치 → PR(Vercel 미리보기 확인 후 머지).
- 화면 코드는 `js/`의 맞는 파일에 넣는다(2장 "js/ 파일 규칙"). 기능을 바꾸면 2장 "변경 기록"에 한 블록 추가한다.
- 비밀키·API 키·개인정보를 저장소에 커밋하지 않는다(`.env`는 `.gitignore`).
- 데이터(제품·성분)를 추가할 때는 **출처를 주석으로 남긴다**(식약처 허가사항, 제품 성분표 등).
- 이 앱의 사용자는 한국어를 못 읽는다. **모든 에러 메시지도 사용자 언어로** 나가야 한다.
