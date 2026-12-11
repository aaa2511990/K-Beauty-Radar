# data/ — 주간 핫템 데이터

`weekly-hot.json` 하나가 가이드 탭의 **약국 핫템 순서**와 **화장품·올영 핫템 전체**를 정한다.
`index.html`은 이 파일을 한 번 `fetch`해서 검증(`sanitizeWeekly`) 후 화이트리스트 렌더한다.
불러오지 못하면 약국 탭은 `ITEMS` 순서로 그대로 동작하고, 화장품 탭만 "주간 데이터를 불러오지 못했어요 · 다시 시도"를 띄운다.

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
    "channel": "oliveyoung" | "pharmacy" | "daiso",
    "category": "skincare" | "suncare" | "cushion" | "powder" | "lip" | "cleansing" | "mask",
    "brand": "…",
    "legalType": "cosmetic" | "quasi-drug",// drug 금지(약사법). 앱도 drug 항목은 버린다
    "krName": "…", "krSpeech": "…있나요?",// 매장 직원에게 보여줄 자연스러운 존댓말
    "price": null,                         // 오프라인 참고가(문자열). 확인 안 됐으면 null
    "fixedPrice": null,                    // 다이소 정가(정수, 예 3000·5000). 확인 안 됐으면 null
    "ing": ["…"],                          // 대표 성분 1–3개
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

### 제휴 링크

- `affiliateUrl`은 **제휴 프로그램이 확정된 판매처만** 채운다. 그 전에는 `null` → 일반 "가격 확인 페이지" 링크로만 보인다.
- 렌더는 반드시 `affiliateOf(item, offer)`를 거친다(의약품이면 무조건 null). 제휴 링크가 하나라도 있으면 제휴(광고) 표기가 붙는다.

### 쓰지 말 것

치료·완치·미백 보장 등 효능 단정, "최저가 보장", "실시간 순위", 확인하지 않은 가격·배송비, 실제 확인일이 아닌 `checkedAt`.

---

## legalType 판단 근거

| 제품군 | legalType | 근거 |
|---|---|---|
| 세럼·토너·패드·크림·클렌저·쿠션·파우더·틴트·마스크 | `cosmetic` | 화장품법 제2조 일반 화장품 |
| 선크림(조선미녀·라운드랩) | `cosmetic` | 자외선 차단 제품은 화장품법상 **기능성화장품**(제2조 제2호, 식약처 심사·보고)이며 의약외품이 아님. 이슈 표의 `quasi-drug` 대신 `cosmetic`으로 둠 — 이슈 #2 코멘트로 확인 요청 |
| 에스트라 아토베리어365·피지오겔 DMT | `cosmetic` | 약국 유통이지만 품목은 화장품(보습 크림) |
| 다이소 VT 리들샷·손앤박 컬러밤·마데카21 | `cosmetic` | 다이소 전용 화장품 라인 |

의약외품(`quasi-drug`)이 확실한 제품(예: 식약처 의약외품 허가 품목)을 넣을 때는 품목허가 번호나 의약품안전나라 조회 결과를 PR 본문에 적는다.
애매하면 넣지 말고 이슈 코멘트로 먼저 묻는다.
