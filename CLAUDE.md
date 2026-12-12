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

> **브랜드 로고 · og:image · 108종 확충 (2026-12-12, v10)**
> - **로고**: 사용자가 고른 1번 아이콘(`downloads/kbr-logo-1-radar.png`)을 `scripts/make-brand-assets.py`로 잘라 `assets/`에 생성 (`logo.png` 512, `logo-192.png`, `logo-96.png`, `favicon.png`, `apple-touch-icon.png` 180, `og-image.png` 1200×630, `site.webmanifest`). 상단 헤더의 텍스트 `KR` 박스는 `<img class="brand-mark">`로 교체
>   - 아이콘의 둥근 모서리 밖은 알파 0으로 잘라 아이보리·다크 모드 어디에나 얹힌다. `og-image.png`는 `#FAF9F6` 바탕 + 로고 + `KBeauty Radar` + `약국 · 올영 · 다이소 / 배송비 포함 최저가 / & 솔직 리뷰`
>   - `index.html` head: `og:image`(절대 URL `https://k-beauty-radar-pied.vercel.app/assets/og-image.png`), `og:title`·`og:description`·`og:image:width/height`·`twitter:card=summary_large_image`·`theme-color`·`icon`·`apple-touch-icon`·`manifest`
> - **108종**(올리브영 73 · 다이소 28 · 약국 7) — v10에서 **28종 추가**. 카테고리: 클렌징 **12**, 헤어케어 5, 마스크 9, 선케어 9, 아이 5, 립 11, 파우더 6, 쿠션 14, 스킨케어 37
>   - 클렌징: 닥터지 약산성 젤 폼·센카 퍼펙트 휩·에스네이처 아쿠아 라이스·마녀공장(소이빈 폼·허브 그린 오일)·아누아 피지쏙 오일·바이오더마 센시비오 H2O·코스알엑스 굿모닝 젤
>   - 헤어: 라보에이치 두피강화·닥터포헤어 폴리젠·어노브 딥 데미지 헤어 마스크·박준뷰티랩 LPP 노워시 / 마스크: 메디힐 에센셜 10+2·토리든 다이브인·아누아 데일리·아비브 약산성 pH
>   - 선케어: 달바 핑크 톤업·라운드랩 자작나무 톤업 1+1·메디힐 마데카소사이드 선세럼 / 아이: 클리오 킬래쉬·캔메이크 크리미 터치 라이너 / 립: 롬앤 글래스팅 컬러 글로스·YNM 허니 컬러 립밤
>   - 쿠션: 바닐라코 커버리셔스 모이스처·티르티르 마스크 핏 AI 필터 / 스킨케어: 라네즈 워터뱅크 크림·아누아 어성초 77 B3 크림 / 파우더: 롬앤 베러 댄 치크
>   - 가격은 **올리브영 상품 페이지에서 직접 확인한 판매가**(2026-12-12), 평점·리뷰 수는 올리브영 리뷰 공개값(표본은 올리브영 페이지에서 직접 대조: 닥터지 4.8·13,949). `checkedAt` = `updatedAt`
>   - 배열 순서는 리뷰 수 내림차순으로 **TOP 10 바로 뒤**에 삽입 → 기본 '인기순'에서 신규 인기템이 위쪽에 보인다. 앞 10개(이슈 표)는 그대로
>   - 테스트: `test/weekly-hot.test.js`(105~115종·클렌징 12종 이상·연령대 1–3개), `test/v6.test.js` 길이 범위 갱신
>
> **한국어 모드 · 연령대 필터 · 필터 줄 다이어트 (2026-12-12, v9)**
> - **한국어(`ko`)는 손님용 화면이 아니라 한국인용 화면이다.** 판단은 순수 함수 `isKo()` · `showsStaffCard()` · `modalChrome(lang)` · `defaultGuideTab(lang, saved)` · `guideTabOrder(lang)`(모두 `userCountry()`~`renderModalActions` 구간)에 모여 있다
>   - 상세 모달: `ko`면 소통 카드(`#modal-card-box`)·조건 칩(`#ui-opt-label`+`#modal-toggles`)·설명 박스(`#modal-usage-note`)를 숨기고, `#modal-ko-head`에 **★평점/리뷰 → 핵심 설명 → 💡팁**(약국템은 **가격·성분·사용 팁**)을 바로 그린다. `modal-actions` 순서도 ko는 **가격 비교 → 좋은 점/주의점 → 한줄 리뷰**, 외국어는 기존(좋은 점 → 평점 → 가격) 그대로
>   - 홈: ko면 부제가 `약국 · 올영 · 다이소 최저가 & 솔직 리뷰`, 큰 초록 배너는 `.hero.slim`(1줄 안내)으로 접힌다. 택스프리는 ko에서 나오지 않는다(`lang !== "ko"`)
>   - 탭: ko는 기본 탭이 **올영**, 탭 순서도 `올영 | 다이소 | 약국 | 셰이드`(`guideTabOrder`). 사용자가 직접 고른 탭(`localStorage["kbr_guide_tab"]`, `state.guideTabUser`)은 언어를 바꿔도 유지된다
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
> - 순수 함수는 기존과 같은 구간(`userCountry()`~`renderModalActions` 직전)에 둔다. 테스트: `test/v7.test.js`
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
> - 순수 함수(`sanitizeWeekly`, `compareOffers`, `priceOf`, `filterBeauty`, `parsePrice`, `affiliateOf(item, offer)`)는 `userCountry()`~`renderModalActions` 사이에 둔다 — `test/weekly-hot.test.js`가 그 구간을 잘라 실행한다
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
> - 지도는 **저장 탭 안의 세그먼트**([쇼핑 리스트 | 주변 약국])로 넣었다 — 하단 3탭 유지
> - 새 UI 문자열은 `UI_SCAN`, `UI_MAP` 객체(7개 국어)에 있고 `UI[lang]`에 병합된다
> - 로컬: `npm run dev:mock`(키 없이 목 응답) / `npm run dev`(.env 사용), 테스트: `npm test`
> - 남은 일: 실제 키로 3-1 완료 기준 검증(실사진 3장), Vercel 배포 + 환경변수, 3-3 결제·제휴·분석·법적 고지
>
> 아래 표와 구조는 1차 MVP 기준 기록이다.

**단일 파일 프로토타입입니다.** 빌드 도구·패키지·프레임워크 없음.

```
index.html      # 전체 앱: 마크업 + CSS + JS (약 1,176줄, 외부 의존성 0)
CLAUDE.md       # 이 문서
README.md       # 프로젝트 소개 / 실행법 / 로드맵
```

### 동작하는 것 (Working)

| 기능 | 구현 방식 | 위치 |
|---|---|---|
| 7개 국어 온보딩 | 첫 방문 시 언어 선택 모달, 선택값 `localStorage["kbr_lang"]` 저장 | `#lang-modal`, `LANGS`, `UI` |
| UI 전체 번역 | `UI[lang]` 객체 → `applyTranslations()`가 DOM 텍스트 교체 | `UI`, `applyTranslations()` |
| 약사 소통 카드 | 아이템 카드 → 모달. 큰 한글 문장(`krSpeech`) + 제품명 + 조건문(임신/비스테로이드/택스리펀) | `ITEMS[].krSpeech`, `openCardModal()`, `#card-modal` |
| 아이템 탐색 | 검색어 + 카테고리 칩(All / Skin / Acne / Care) 필터 | `renderItems()`, `renderCategories()` |
| 쇼핑 리스트 | ☆ 저장 → `localStorage["kbr_saved"]`, 한 화면에서 한 번에 보여주기 | `toggleSave()`, `renderSaved()` |
| 성분 안전 체크 | 입력 텍스트를 `ING_DB` 키워드와 매칭 → 안전/주의 카드 렌더 | `analyzeIngredients()`, `ING_DB` |
| 사진 업로드 | `capture="environment"` 파일 입력 + 미리보기만 (OCR 없음) | `#label-file`, `#preview-img` |

### 아직 없는 것 (Not implemented — 다음 작업 대상)

- 사진 → 실제 OCR/번역 (지금은 미리보기만 뜨고 아무 분석도 하지 않음)
- 서버·DB·인증 전부 없음 (모든 데이터가 `index.html` 안에 하드코딩)
- 지도, 재고 제보, 결제, 배포 설정 없음
- 아이템 6개, 성분 사전 7개 — 데이터는 샘플 수준

### 코드 구조 (읽는 순서)

```
<style>   :root CSS 변수(라이트/다크 자동), 모바일 우선, .kr-card-box가 약사 카드
<body>    .topbar / #tab-guide / #tab-scan / #tab-saved / .bottom-nav / 모달 2개
<script>
  LANGS   → 언어 7개 정의 (code, flag, name, native)
  UI      → 언어별 UI 문자열 (subtitle, hero*, nav*, cats, toggles ...)
  ITEMS   → 제품/증상 카드 데이터 (id, cat, hot, price, krName, krSpeech, ing,
            title/desc/note: 7개 국어)
  ING_DB  → 성분 사전 (keys[], name, safe, note)
  state   → { lang, cat, query, saved[], activeItem, toggles:Set }
  render* / open* / analyze* → 화면 갱신 함수
  3개 탭 전환은 .nav-btn[data-tab] → #tab-* 토글
```

### 로컬 실행

```bash
python3 -m http.server 8000     # 또는 npx serve .
# 브라우저에서 http://localhost:8000
```
`file://`로 열어도 대부분 동작하지만, 이후 카메라/API 작업을 위해 http로 띄우는 습관을 권장.

### 데이터 추가 규칙 (반드시 지킬 것)

- **언어 추가**: `LANGS`에 항목 추가 → `UI[code]` 추가 → `ITEMS` 각 항목의 `title`/`desc`/`note`에 해당 언어 키 추가. 세 곳 중 하나라도 빠지면 그 언어에서 `undefined`가 화면에 노출된다.
- **아이템 추가**: `ITEMS`에 객체 추가. `krSpeech`는 반드시 **실제 약사에게 말하듯 자연스러운 한국어 존댓말**.
- **성분 추가**: `ING_DB`에 추가. `keys`에는 한글명·영문명·동의어를 모두 넣는다(매칭이 `text.includes(key)`이므로 소문자 기준).
- 새 UI 문자열은 `applyTranslations()`에 DOM 연결을 추가해야 실제로 바뀐다.

### 검증 체크리스트 (변경 후 직접 확인)

- 7개 언어 각각에서 온보딩 → 카드 → 성분 탭 → 저장 탭이 깨지지 않는가 (`undefined` 노출 금지)
- 다크 모드(iOS/Android 시스템 설정)에서 약사 카드가 여전히 흰 바탕 + 고대비인가
- 360px 폭에서 가로 스크롤이 생기지 않는가
- 새로고침 후 언어와 저장 목록이 유지되는가

---

## 3. 다음 우선순위 작업 (Your job — in this order)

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

1. **모바일 우선, 한 손 조작.** 주요 액션은 엄지 반경 안. 하단 내비 3탭 구조 유지. `@media (min-width: 720px)`에서만 2열.
2. **약사 소통 카드는 1초에 읽혀야 한다.** `.kr-card-box`는 다크 모드에서도 **흰 배경 + 검정 텍스트 + 큰 한글(현재 22px, 줄이지 말 것)**. 색은 브랜드 틸(`--brand`) 테두리만. `word-break: keep-all` 유지.
3. **경고는 색으로 구분하되 색만으로 구분하지 않는다.** 위험 성분은 `--warn` 계열 + ⚠️ 아이콘 + 텍스트 라벨.
4. **상태는 로컬에 남긴다.** 언어/저장 목록은 이미 `localStorage`. 서버 붙인 뒤에도 로그인 없이 쓰는 경험을 유지.
5. **의료 조언이 아니라 안내.** "복용하세요/바르세요" 같은 처방형 문장 금지. "약사에게 확인하세요"를 유지.
6. **외부 의존성 최소화.** 지도·결제 SDK 외에는 CDN 추가 금지. 지금 속도가 이 앱의 무기다(단일 파일, 즉시 로드).

---

## 5. 작업 규칙 (Working agreements)

- 한국어 카드 문구(`krSpeech`, `toggles[].kr`)는 **원어민이 약국에서 실제로 말하는 톤**. 기계 번역체 금지.
- 새 문자열을 넣으면 **7개 국어 전부** 채운다. 비워두지 말 것(미지원 언어는 영어로 폴백).
- 커밋은 기능 단위로, 메시지는 `feat:`, `fix:`, `docs:`, `chore:` 접두어.
- 비밀키·API 키·개인정보를 저장소에 커밋하지 않는다(`.env`는 `.gitignore`).
- 데이터(제품·성분)를 추가할 때는 **출처를 주석으로 남긴다**(식약처 허가사항, 제품 성분표 등).
- 이 앱의 사용자는 한국어를 못 읽는다. **모든 에러 메시지도 사용자 언어로** 나가야 한다.
