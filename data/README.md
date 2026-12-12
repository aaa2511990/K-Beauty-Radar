# data/ — 주간 핫템 · 할인행사 데이터

`weekly-hot.json` 하나가 가이드 탭의 **약국 핫템 순서**와 **화장품·올영 핫템 전체**를 정하고,
`events.json` 하나가 상단 **할인행사 알림 바/팝업**을 정한다.
`index.html`은 두 파일을 각각 `fetch`해서 검증(`sanitizeWeekly`·`sanitizeEvents`) 후 화이트리스트 렌더한다.
`weekly-hot.json`을 불러오지 못하면 약국 탭은 `ITEMS` 순서로 그대로 동작하고 화장품 탭만 안내 문구를 띄우며,
`events.json`을 불러오지 못하면 행사 바만 숨겨진다.

> 제품 데이터는 이 파일에만 둔다. `index.html`에 화장품 데이터를 하드코딩하지 말 것.

---

## 매주 월요일 15분 루틴

1. **순위 확인 (5분)** — 올리브영 랭킹·쿠팡 판매순·다이소 인기 상품을 보고 `beauty[]` 순서를 조정한다.
   배열 순서 = 노출 순위. 앞 10개가 "이번 주 TOP 10", 나머지는 "대표템 더보기" 뒤에 들어간다(길이 제한 없음).
2. **가격 확인 (7분)** — 판매처 페이지를 **직접 열어 본 것만** `offers[]`에 넣는다.
   - `productPrice`: 할인 적용 후 상품가(원, 정수). 쿠폰·카드 할인은 넣지 않는다.
   - `shipping`: 그 상품만 살 때의 배송비. 모르면 `null`(→ "배송비 확인 중", 최저 후보에서 제외).
   - `freeOver`: "N원 이상 무료배송" 조건이 있으면 N, 없으면 `null`.
   - **올리브영 기준(2026-12 확인, 상품 페이지 배송 안내)**: 일반배송 2,500원 · **20,000원 이상 무료**. 그래서 상품가가 2만원 이상이면 `shipping: 0`, 미만이면 `shipping: 2500, freeOver: 20000`으로 적는다. (오늘드림은 2,500/5,000원·3만원 이상 무료로 별도)
   - **네이버**: 가격비교의 `최저` 판매처가 보여 주는 **표시 판매가 + 그 판매처 배송비**를 적는다. 쿠폰·카드할인·멤버십 혜택가는 넣지 않는다. `url`은 가격을 본 가격비교 페이지(`search.shopping.naver.com/search/all?query=…` 또는 `/catalog/{id}`).
   - **쿠팡**: 로그인한 상태의 상품 페이지에서 **판매가 + 배송 표기**(무료배송이면 0)를 적는다. 로그인 없이는 검색·상품 페이지가 `요청하신 페이지의 사용권한이 없습니다`로 막히는 경우가 많다 — 그때는 추정하지 말고 그 채널을 비운다.
   - **어느 채널이든 같은 상품·같은 용량**끼리 비교한다(올리브영이 기획·증정 구성이면 네이버·쿠팡은 단품 기준값이므로 그 사실을 PR에 적는다).
   - **다이소**: 전국 동일 정가이므로 `offers: []` + `fixedPrice`(정수). 온라인 다이소몰 상품 페이지에서 확인한다.
   - `url`: 가격을 확인한 페이지(https). `checkedAt`: 실제로 확인한 날짜 = `updatedAt`.
   - 확인 못 한 판매처는 **빼고**, 추정값을 넣지 않는다. 하나도 확인 못 했으면 `offers: []`(→ "가격 정보 준비 중").
3. **약국 순서 (1분)** — `pharm.order`를 바꿀 때는 `index.html`의 `ITEMS` id 10개를 빠짐·중복 없이 그대로 쓴다.
4. **검증·커밋 (2분)** — `updatedAt`을 오늘 날짜로 바꾸고 `npm test`(→ `test/weekly-hot.test.js`) 통과 후
   ```
   git commit -m "chore(weekly): YYYY-MM-DD 주간 핫템 갱신"
   ```
   `main`에 직접 커밋하지 말고 브랜치 → PR.

---

## 스키마

```jsonc
{
  "updatedAt": "YYYY-MM-DD",              // 배지 "{date} 기준 업데이트". "실시간"이라는 표현은 쓰지 않는다
  "pharm": { "order": ["rejuvenex", ...] },// ITEMS id 10개. 틀리면 앱은 ITEMS 순서로 폴백
  "tagDict": { "hydrating": { "en": "…", "ja": "…", "zh-CN": "…", "zh-TW": "…", "vi": "…", "th": "…", "ko": "…" } },
  "beauty": [{
    "id": "cos_<slug>",                    // 소문자·숫자·하이픈. ITEMS id와 겹치면 안 됨
    "channel": "oliveyoung" | "pharmacy" | "daiso" | "department", // v14: department = ✨ 백화점 탭
    "category": "skincare" | "suncare" | "cushion" | "powder" | "lip" | "cleansing" | "mask" | "eye" | "haircare",
    "brand": "…",
    "legalType": "cosmetic" | "quasi-drug",// drug 금지(약사법). 앱도 drug 항목은 버린다
    "krName": "…", "krSpeech": "…있나요?",// 매장 직원에게 보여줄 자연스러운 존댓말
    "price": null,                         // 오프라인 참고가(문자열). 확인 안 됐으면 null
    "fixedPrice": null,                    // 다이소 정가(정수, 예 3000·5000) · 백화점 브랜드 정가(v14). 확인 안 됐으면 null
    "ing": ["…"],                          // 대표 성분 1–3개(영문)
    "keyIngredients": ["히알루론산"],         // 핵심 성분 1–3개(한국어). 성분 상세 보기 prefill에 쓰인다
    "skinTypes": ["dry", "sensitive"],      // dry|oily|sensitive|trouble 1–3개. 피부타입 필터 칩
    "effects": ["moisture", "soothing"],    // v8: moisture|soothing|brightening|pore|firming 0–3개. 효과 칩·해시태그
    "ages": ["20s", "30s"],                // v9: 10s|20s|30s|40s 1–3개. 연령대 필터 칩(첫 화면 1줄)
    "rating": { "score": 4.8, "reviews": 42075, "src": "oliveyoung" }, // v8: 공개 리뷰값(oliveyoung|daiso|glowpick). 확인 못 했으면 키 생략
    "pros": {7개 국어},                      // 한 줄 장점 (화해 리뷰토픽 스타일)
    "cons": {7개 국어},                      // 한 줄 아쉬운 점/주의점
    "tags": ["hydrating", "light"],        // tagDict 키 2–3개
    "offers": [{
      "store": "oliveyoung" | "coupang" | "naver",
      "productPrice": 18000, "shipping": 2500, "freeOver": 20000,
      "url": "https://…", "affiliateUrl": null, "checkedAt": "YYYY-MM-DD"
    }],
    "title": {7개 국어}, "desc": {7개 국어}, "note": {7개 국어},
    "tip": {7개 국어}                      // 선택: 다이소 품절·매장 팁 등
  }]
}
```

### 가격 비교 규칙 (앱 `compareOffers()`)

- 총액 = `productPrice + shipping`, 오름차순. 가장 낮은 행에 "최저 총액", 동률이면 모두 "동일 총액".
- `shipping: null` 행은 맨 뒤, 최저 후보 제외. 확인된 총액이 없으면 "가격 정보 준비 중"/"가격 확인 중".
- 금액은 ₩ 쉼표 표기만. 환율 환산·"최저가 보장" 표현 없음.

- `offers`는 판매처별로 `oliveyoung` / `naver` / `coupang`을 함께 담을 수 있다. 배송비 규칙은 판매처마다 다르므로(아래 2번) 한 판매처 기준을 다른 판매처에 적용하지 않는다.

### 평점·효과 태그 규칙 (v8)

- `rating`은 **판매처에 공개된 리뷰 평균·건수**만 넣는다. `src`는 `oliveyoung`(올리브영 리뷰 공개값) · `daiso`(다이소몰 리뷰 공개값) · `glowpick`(글로우픽 공개값, 올리브영 평점이 확인되지 않은 품목만).
  확인하지 못한 품목은 키를 넣지 않는다(앱이 카드에서 숨기고 `평점순` 정렬에서 맨 뒤로 보낸다). 추정·반올림한 평점·리뷰 수를 만들지 않는다.
- **v10 수집 방법(2026-12-12)**: 품목별 `goodsNo`는 올리브영 검색·상품 링크에서 찾고, **판매가는 올리브영 상품 페이지(`getGoodsDetail.do?goodsNo=…`)에서 직접 확인**했다.
  평점·리뷰 수는 같은 올리브영 리뷰 공개값을 그대로 보여 주는 외부 추적 페이지(ItemGrow)에서 읽었고, 표본(닥터지 약산성 젤 폼 = 4.8·13,949)은 올리브영 페이지와 직접 대조해 일치를 확인했다.
  리뷰 수는 하루 사이에도 늘어나므로 `checkedAt` 시점 값으로 본다.
- `effects`는 효능 주장이 아니라 **필터 분류**다. `moisture`(수분·보습) `soothing`(진정·트러블) `brightening`(미백·잡티) `pore`(모공·피지) `firming`(탄력·주름) 중에서 고르고,
  성분·카테고리로 설명되는 것만 넣는다. 메이크업 제품처럼 해당이 없으면 빈 배열 `[]`로 둔다.
- 정렬은 `인기순`(배열 순서) · `평점순`(`score` 내림, 동점은 `reviews` 내림) · `최저가순`(`priceOf` 오름, 가격 미확인은 뒤).
- 사용자가 남기는 **한줄 리뷰(별점 1–5 + 120자)**는 `localStorage["kbr_reviews"]`에만 저장된다(기기별, 서버 전송 없음).
  화면에는 그 기기의 리뷰만 보이고, 판매처 평점과 합산하지 않는다. 여러 사람에게 공유하려면 Supabase `reviews` 테이블·정책을 먼저 만들어야 한다.

### 연령대 태그 규칙 (v9)

- `ages`는 **그 제품을 실제로 많이 찾는 연령대**를 1–3개 적는다. `10s`(10대) `20s`(20대) `30s`(30대) `40s`(40대 이상).
- 근거는 판매처·커뮤니티에서 보이는 타깃(예: 노세범 파우더·틴트·다이소 트윙클팝 = 10대, 토리든·아누아·리들샷·클리오 = 20대,
  달바·마데카21·헤라·에스트라 = 30대, 아이오페·바이오더마·라로슈포제·세타필 = 40대+)이다. 추정을 넓게 붙이지 말고 1–2개로 좁게 적는다.
- 앱은 `10s`~`40s` 밖의 값과 3개를 넘는 값(앞 3개만)을 버린다. 키가 없으면 그 품목은 `전체`에서만 보인다.

### 백화점 채널 (v14, 2026-12-12)

- `channel: "department"` 20종은 **✨ 백화점 탭에만** 나온다(올영 탭에 섞이지 않음, 검색하면 채널을 넘어 찾음). 배열 맨 끝에 있고, 그 안의 순서가 백화점 탭 순위다.
- **가격(2026-12-12 확인)**: 20종 중 18종에 네이버 가격비교 **최저가+배송비**를 `offers`에 넣고, 14종에 브랜드 공식스토어·백화점 표시 **정가**를 `fixedPrice`에 넣었다. 어느 용량·구성 기준인지는 아래 표에 적었다.
  - `offers`가 있으면 카드는 배송비 포함 최저 총액을 보여 주고, 없고 `fixedPrice`만 있으면 "정가 ₩X"를 크게 보여 준다.
  - **미확인으로 비운 것**: `cos_ysl-water-stain`(국내 판매처 없이 해외 직구만 검색됨 — 단종·개명 가능성), `cos_chanel-coco-mademoiselle-hair-mist`(국내 최저가 미확인, 정가만). 정가 미확인은 `cos_sulwhasoo-ginseng-cream`·`cos_hera-black-cushion-dept`·`cos_sum37-secret-essence`·`cos_ysl-water-stain`·`cos_esteelauder-double-wear`·`cos_chanel-les-beiges-water-tint`. 추정값은 넣지 않았다.
- 채우는 방법(다음 갱신 때도 같은 방식):
  - **백화점 정가** → `fixedPrice`(정수, 원). 브랜드 공식몰·백화점 온라인몰에서 본 정가. 용량이 여러 개면 어느 용량 기준인지 `note`에 함께 적는다
  - **네이버 최저가** → 네이버 통합검색의 `네이버 가격비교` 카드에 뜨는 **최저가 + 그 판매처 배송비**. `{ "store": "naver", "productPrice", "shipping", "freeOver": null, "url", "affiliateUrl": null, "checkedAt": updatedAt }`. 카탈로그 상세 URL은 직접 열면 418로 막히므로 `search.shopping.naver.com/search/all?query=…` 링크를 쓴다
  - 쿠폰·카드할인가("쿠폰할인가", "배송비포함 혜택가")는 넣지 않는다 — `최저가`와 `배송비`만 본다
- 평점(`rating`)은 넣지 않았다(확인한 공개값이 없음). `keyIngredients`·`ing`는 브랜드가 널리 알린 대표 성분을 적었고, 확신이 없는 제품(헤라·더후·오휘 등)은 "한방 발효 성분"처럼 일반적으로 적었다 — **전성분표로 한 번 더 확인할 것**
- HERA 블랙 쿠션은 올리브영 품목(`cos_hera-black-cushion`)이 이미 있어 백화점 쪽은 `cos_hera-black-cushion-dept`로 따로 둔다.
- 확인한 용량·정가(2026-12-12, 20종):

  | 품목 | 기준 | 정가(fixedPrice) | 네이버 최저(상품+배송) |
  |---|---|---|---|
  | 설화수 윤조에센스 | 60ml | 105,000 (설화수 공식) | 94,500 + 0 |
  | 설화수 자음생크림 | 50ml | 미확인 | 91,990 + 3,000 |
  | 헤라 블랙 쿠션(백화점) | 본품 15g | 미확인 (듀오 74,000·세트 82,000만 확인) | 19,640 + 3,000 |
  | 헤라 센슈얼 누드 밤 | 3.5g | 40,000 (아모레퍼시픽 공식몰) | 23,720 + 3,000 |
  | 더후 비첩 자생 에센스 | 50ml | 165,000 (더후 공식) | 76,900 + 3,000 |
  | 숨37 시크릿 에센스 | 80ml | 미확인 | 66,520 + 3,000 |
  | 오휘 프라임 어드밴서 앰플 세럼 | 50ml | 125,000 (오휘 공식) | 38,700 + 3,000 |
  | 프리메라 오가니언스 워터리 에센스 | 250ml | 34,000 (롯데백화점) | 18,100 + 3,000 |
  | 디올 어딕트 립 글로우 | 3.2g | 50,000 (롯데백화점) | 34,000 + 0 |
  | 입생로랑 엉크르 드 뽀 쿠션 | 본품 14g | 78,000 (롯데백화점) | 75,120 + 3,000 |
  | 입생로랑 베르니 아 레브르 워터 스테인 | 6ml | 미확인 | 미확인 |
  | 에스티로더 어드밴스드 나이트 리페어 | 50ml | 200,000 (롯데백화점) | 81,910 + 3,000 |
  | 에스티로더 더블웨어 | 30ml | 미확인 (세트 92,000만 확인) | 53,750 + 0 |
  | 랑콤 뗑 이돌 울트라 웨어 | 30ml | 94,000 (현대백화점) | 60,320 + 0 |
  | 맥 맥시멀 실키 매트 립스틱 | 3.5g | 39,000 (맥 공식스토어) | 29,830 + 0 |
  | 샤넬 레 베쥬 워터 프레시 틴트 | 30ml | 미확인 | 123,300 + 0 (표시가가 백화점가보다 높음) |
  | 샤넬 코코 마드모아젤 헤어 미스트 | 50ml | 89,000 (샤넬 공식몰) | 미확인 |
  | 겔랑 아베이 로얄 워터리 오일 | 30ml | 154,000 (겔랑 공식) | 108,910 + 3,000 |
  | 바비브라운 비타민 인리치드 페이스 베이스 | 50ml | 109,000 (롯데·신세계백화점) | 58,080 + 3,000 |
  | 키엘 울트라 훼이셜 크림 | 50ml | 49,000 (키엘 공식) | 29,640 + 3,000 |
- 화장품 탭이 따로 있는 채널은 `OWN_TAB_CHANNELS`(05-pure.js)에 있다. 새 채널을 추가하면 여기와 `GUIDE_TABS`·`guideTabOrder`·`UI_BEAUTY.channel`·탭 문구(`UI_V14` 등)를 함께 고친다.

### 지도 ✨백화점 고정목록 (`department-stores.json`, v15, 2026-12-12)

카카오 로컬 API로는 백화점을 안정적으로 찾을 수 없어(카테고리 코드 없음, 키워드 검색은 입점 브랜드·주차장이 먼저 차서 0곳) 좌표를 파일에 고정했다.
API(`/api/pharmacies?type=department&lat=..&lng=..&radius=..`)는 이 파일을 읽어 하버사인 거리로 걸러 가까운 순으로 준다(카카오 호출 없음).

```jsonc
{
  "updatedAt": "YYYY-MM-DD",
  "source": "Kakao Local API keyword search (place_name/road_address_name/x/y/place_url)",
  "count": 60,
  "stores": [
    {
      "id": "7858517",                 // 카카오 place id (중복 금지)
      "name": "롯데백화점 본점",         // 화면에 보이는 상호
      "kakaoName": "…",                // (선택) 카카오 상호가 다를 때만. 예: 신세계 본점의 '더 리저브'
      "brand": "롯데백화점",
      "region": "서울",                 // 서울·경기·인천·부산·대구·대전·광주·울산 등
      "address": "서울 중구 남대문로 81", // road_address_name
      "phone": "1577-0001",
      "lat": 37.564906, "lng": 126.981754,
      "placeUrl": "http://place.map.kakao.com/7858517"
    }
  ]
}
```

규칙
- **카카오 로컬 키워드 검색 응답으로 확인한 본 매장만** 넣는다. 좌표를 추정하거나 손으로 고치지 않는다.
- 입점 브랜드 매장(샤넬 롯데백화점본점 등)·주차장·출입구·별관·신관·아울렛·면세점·문화센터는 뺀다.
- 지점을 추가할 때: `GET https://dapi.kakao.com/v2/local/search/keyword.json?query=지점명&size=5` (헤더 `Authorization: KakaoAK {REST 키}`) → 상호가 정확히 맞는 문서의 `place_name`·`road_address_name`·`x`·`y`·`place_url`을 넣고 `count`를 고친다.
- 테스트(`test/pharmacies.test.js`)가 45~60곳·id 중복·국내 좌표·`placeUrl` 형식을 검사한다.
- 지도에서 백화점을 고르면 기본 반경은 3km다(강남역 1km 안에는 백화점이 실제로 없음). 사용자가 고른 반경은 종류별로 기억한다(`radiusPref`).

### 제휴 링크

- `affiliateUrl`은 **제휴 프로그램이 확정된 판매처만** 채운다. 그 전에는 `null` → 일반 "가격 확인 페이지" 링크로만 보인다.
- 렌더는 반드시 `affiliateOf(item, offer)`를 거친다(의약품이면 무조건 null). 제휴 링크가 하나라도 있으면 제휴(광고) 표기가 붙는다.

### 쓰지 말 것

치료·완치·미백 보장 등 효능 단정, "최저가 보장", "실시간 순위", 확인하지 않은 가격·배송비, 실제 확인일이 아닌 `checkedAt`.
`pros`/`cons`도 효능 단정 없이 한 줄(한국어 90자 이내)로, 확인하지 않은 사용감을 단정하지 않는다.

---

## events.json — 할인행사

상단 세일 알림 바와 팝업은 이 파일 하나로만 관리한다. **오늘 날짜(기기 로컬)** 기준으로
진행 중(`active`)·곧 시작(`upcoming`)만 보이고, 끝난 행사는 앱이 자동으로 숨긴다(삭제하지 않아도 된다).

```jsonc
{
  "updatedAt": "YYYY-MM-DD",
  "events": [{
    "id": "oy-coupon-16000",              // 소문자·숫자·하이픈
    "channel": "oliveyoung",               // oliveyoung | pharmacy | daiso
    "title": {7개 국어}, "note": {7개 국어}, // note는 선택(조건 한 줄)
    "start": "2026-12-09", "end": "2026-12-13",
    "always": false,                        // true면 상시 → start·end는 null
    "url": "https://…"                     // 공식 이벤트 페이지(https 필수)
  }]
}
```

- **공식 페이지에서 확인한 행사만** 넣는다. 날짜·조건을 추정하지 않는다.
- 마감 임박순으로 보이므로 `end`를 정확히 적는 것이 중요하다(오늘`=0`, 내일`=1` → "오늘 마감"/"내일 마감").
- 행사가 끝나면 그냥 두면 자동으로 사라진다. 링크가 바뀌었을 때만 수정한다.
- 확인 주기: **매주 올리브영 이벤트 페이지 · 다이소 공지 확인** → `updatedAt`과 함께 커밋.

---

## legalType 판단 근거

| 제품군 | legalType | 근거 |
|---|---|---|
| 세럼·토너·패드·크림·클렌저·쿠션·파우더·틴트·마스크 | `cosmetic` | 화장품법 제2조 일반 화장품 |
| 선크림(조선미녀·라운드랩) | `cosmetic` | 자외선 차단 제품은 화장품법상 **기능성화장품**(제2조 제2호, 식약처 심사·보고)이며 의약외품이 아님. 이슈 표의 `quasi-drug` 대신 `cosmetic`으로 둠 — 이슈 #2 코멘트로 확인 요청 |
| 에스트라 아토베리어365·피지오겔 DMT | `cosmetic` | 약국 유통이지만 품목은 화장품(보습 크림) |
| 다이소 VT 리들샷·손앤박 컬러밤·마데카21 | `cosmetic` | 다이소 전용 화장품 라인 |
| 백화점 20종(설화수·헤라·더후·숨37·오휘·프리메라·디올·입생로랑·에스티 로더·랑콤·맥·샤넬·겔랑·바비 브라운·키엘) | `cosmetic` | 스킨케어·베이스·립·헤어 미스트 모두 일반/기능성 화장품. 의약품·의약외품 없음 |

의약외품(`quasi-drug`)이 확실한 제품(예: 식약처 의약외품 허가 품목)을 넣을 때는 품목허가 번호나 의약품안전나라 조회 결과를 PR 본문에 적는다.
애매하면 넣지 말고 이슈 코멘트로 먼저 묻는다.

---

## shades.json — 🎨 글로벌 셰이드·퍼스널컬러 파인더

`index.html`의 `🎨 셰이드` 탭 전체가 이 파일로 만들어진다. `sanitizeShades()`가 검증하고,
검증에 실패하면 탭은 "불러오지 못했어요" 안내만 띄운다(나머지 화면은 정상).

```jsonc
{
  "updatedAt": "YYYY-MM-DD",
  "depthBands": [{ "id": "fair|medium|tan|deep", "min": 13, "max": 20 }], // 호수 숫자 → 밝기
  "depths": [{ "id", "kRange", "label": {7개 국어}, "hint": {7개 국어} }],
  "undertones": [{ "id": "cool|neutral|warm|olive", "label": {7개 국어}, "desc": {7개 국어} }],
  "seasons": [{ "id": "summer|winter|spring|autumn|neutral|olive", "label", "desc", "tip": {7개 국어} }],
  "tips": [{ "id", "text": {7개 국어} }],                     // 백탁·산화(다크닝)·잿빛·제형 주의
  "anchors": [{ "system": "mac|fenty", "code": "NC25", "depth": "…", "undertone": "…" }],
  "lines": [{
    "id", "brand", "name", "nameKo",
    "price": 21750, "listPrice": 29000, "url": "https://www.oliveyoung.co.kr/…", "checkedAt": "YYYY-MM-DD",
    "shades": [{ "code": "24W", "name": "Soft Beige", "depth": "tan", "under": "warm" }]
  }],
  "stores": [{ "id", "name": {7개 국어}, "area": {7개 국어}, "hours": "10:00–22:30" | null, "lat", "lng", "url" }],
  "storeNote": {7개 국어}
}
```

규칙
- **호수 알파벳 = 언더톤**이다(`C`=cool, `N`=neutral, `W`=warm). 숫자는 `depthBands`로 밝기를 정한다.
  `sanitizeShades()`는 코드와 `depth`/`under`가 어긋난 호수를 버리므로, 호수를 추가하면 셋을 같이 맞춘다.
- 라인업·가격은 **브랜드/올리브영에서 직접 확인한 값만** 넣는다. 확인 못 한 라인은 넣지 않는다.
  `price`는 확인 시점의 판매가, `listPrice`는 정가. `checkedAt` = 실제 확인일.
- `anchors`는 MAC·Fenty 공식 색상 설명의 **깊이·언더톤**을 그대로 옮긴 근사 앵커다(정확한 등가 아님).
  앱은 "근사 매칭" 문구를 항상 함께 보여 준다.
- `stores`는 **지금 영업 중인** 플래그십/타운 매장만. 임시 휴무·폐점 매장은 넣지 않는다
  (예: 아모레성수는 2026-11-30~2027-01 말 이전 휴무, 티르티르 홍대 매장은 2025-05 운영 종료).
  `hours`는 확인된 매장만 적고, 모르면 `null`(화면에서 시간 줄이 빠진다).
- `url`은 카카오맵 장소 링크(http) 또는 상품 페이지(https). `lat`/`lng`는 지도 핀용.

## gift-picks.json — 👨 남자·🎁 선물 픽

화장품 탭의 `👨 Men's daily` / `🎁 Gifts under ₩30k` / `🎁 Gifts ₩30k+` 칩이 이 파일을 읽는다.
`sanitizePicks()`가 검증하고, 카탈로그에 없는 항목은 건너뛴다.

```jsonc
{
  "updatedAt": "YYYY-MM-DD",
  "men": [{ "id": "cos_…", "why": {7개 국어} }],                 // weekly-hot.json의 beauty id
  "gifts": [
    { "id": "cos_…", "band": "g20|g30", "why": {7개 국어} },      // 카탈로그 상품(가격은 weekly-hot에서)
    { "id": "ext_…", "band": "g20|g30", "brand": "TAMBURINS", "name": {7개 국어}, "krName": "…",
      "price": 32000, "store": "oliveyoung|brand", "storeLabel": "…", "url": "https://…", "why": {7개 국어} }
  ]
}
```

규칙
- `band`는 가격으로 정해진다: **g20 = ₩10,000–29,999 / g30 = ₩30,000 이상**. `sanitizePicks()`가
  가격과 밴드가 어긋난 `ext_` 항목을 버린다.
- 카탈로그에 없는 상품(`ext_`)만 `brand`·`name`·`price`·`url`을 직접 갖는다. 가격은 공식몰/판매처에서 확인한 값.
- `why`는 "선물/남자 데일리로 왜 좋은지" 한 줄. 효능 단정·"최저가 보장"·"실시간" 금지.
