# KBeauty Radar 🇰🇷💊

한국을 방문한 외국인 관광객을 위한 **다국어 K-약국 & 화장품 가이드**.
A multilingual pharmacy & skincare guide for foreign visitors in Korea.

> 언어가 통하지 않고 성분표를 읽을 수 없어서 한국 약국에서 헤매는 여행자를 위한 앱입니다.

---

## 왜 필요한가

외국인 관광객이 한국 약국에서 겪는 문제는 두 가지입니다.

1. **말이 통하지 않는다** — 원하는 제품을 설명할 방법이 없다.
2. **성분표를 읽을 수 없다** — 한글 성분표를 못 읽어 스테로이드·히드로퀴논 같은 주의 성분을 모른 채 산다.

KBeauty Radar는 **큰 한글 카드를 약사에게 보여주는 것**만으로 첫 번째 문제를 없애고, 성분 번역·경고로 두 번째 문제를 다룹니다.

---

## 기능

- **7개 국어 온보딩** — English · 日本語 · 简体中文 · 繁體中文 · Tiếng Việt · ภาษาไทย · 한국어
- **약사 소통 카드** — 증상/제품을 고르면 약국 카운터에서 바로 보여줄 수 있는 고대비 큰 한글 카드가 뜹니다. "임신 중", "스테로이드 없는 제품", "택스리펀 가능한가요" 같은 조건문을 카드에 덧붙일 수 있습니다.
- **성분 안전 체크** — 성분표 사진을 찍거나 텍스트를 입력하면 PDRN·판테놀·마데카소사이드 같은 유효 성분과 스테로이드·히드로퀴논 같은 주의 성분을 구분해 안내합니다.
- **약국 쇼핑 리스트** — 살 것을 저장해 두고 약국에서 한 화면에 모아 보여줍니다.
- **다크 모드 / 모바일 우선** — 한 손 조작 기준으로 설계했습니다.

현재 데이터는 리쥬비넥스 크림, 노스카나겔, 애크논 크림, 멜라토닝 크림, 이지덤 패치, 종합감기약 6개 샘플입니다.

---

## 로컬에서 실행

화면만 볼 때는 여전히 `index.html` 하나로 충분합니다. 성분 스캔·지도·재고 제보는 서버리스 함수(`/api/*`)가 필요합니다.

```bash
npm install
npm run dev:mock    # API 키 없이 실행: 비전 API·약국 검색은 고정 목 응답
# 또는
cp .env.example .env   # 키를 채운 뒤
npm run dev            # 실제 API 사용
```

브라우저에서 <http://localhost:8000> 을 엽니다. (`vercel dev`도 동작합니다.)

테스트: `npm test` (서버 로직 단위 테스트, 외부 호출 없음)

---

## 배포 (Vercel)

1. Vercel에 저장소를 연결하거나 `npx vercel login` → `npx vercel` 실행. 빌드 설정 없음(정적 `index.html` + `api/*.js` 서버리스 함수).
2. **Project Settings → Environment Variables**에 `.env.example`의 값을 등록합니다.

| 변수 | 용도 | 공개 여부 |
|---|---|---|
| `ANTHROPIC_API_KEY` | 성분표 OCR (Claude Vision) | 서버 전용 |
| `KAKAO_REST_KEY` | 주변 약국 검색 (카카오 로컬 API) | 서버 전용 |
| `KAKAO_JS_KEY` | 지도 SDK | 브라우저 공개 (카카오 콘솔에서 **배포 도메인 등록** 필수) |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | 재고 제보 | 브라우저 공개 (RLS로 보호) |

3. Supabase SQL Editor에서 [`supabase/schema.sql`](./supabase/schema.sql)을 실행합니다.
4. 키가 없는 기능은 꺼진 채로 나머지는 정상 동작합니다. 예: Supabase 미설정이면 "재고 제보를 사용할 수 없어요"만 표시, 카카오 JS 키가 없으면 지도 대신 약국 리스트만 표시.

---

## 로드맵

### 1차 MVP — 완료
- [x] 7개 국어 온보딩 + UI 전체 번역
- [x] 약사 소통 카드 (조건문 포함)
- [x] 약국 쇼핑 리스트 (localStorage 저장)
- [x] 모바일 우선 UI / 다크 모드

### 2차
- [x] **성분표 OCR 번역 백엔드** — 사진 → Claude Vision → 사용자 언어 번역 + 스테로이드·히드로퀴논·항생제·레티노이드·임신/수유 주의 경고 (`POST /api/scan`)
- [x] **성분 사전 서버 이관** — 직접 입력 분석 `POST /api/analyze`
- [x] **주변 약국 지도** — 카카오 로컬 API + 지도 SDK, 500m/1km 필터, SDK 실패 시 리스트 폴백
- [x] **커뮤니티 재고 제보** — Supabase(익명, RLS INSERT 전용), 신선도 표시, 오류 신고
- [x] **배포 설정** — Vercel (`vercel.json`)
- [ ] **수익화** — 여행자 7일 패스($3.99, 서버 검증) + 올리브영·쿠팡 제휴 링크
- [ ] 최소 분석 이벤트, 법적 고지(면책·제휴 표기·개인정보 처리방침)

다음 작업의 상세 명세는 **[CLAUDE.md](./CLAUDE.md)** 에 정리되어 있습니다.

---

## 저장소 구조

```
.
├── index.html            # 앱 화면 전체 (HTML + CSS + JS, 프론트 의존성 없음)
├── api/                  # Vercel 서버리스 함수
│   ├── scan.js           #   POST 성분표 사진 → OCR·번역·경고
│   ├── analyze.js        #   POST 직접 입력 성분 분석
│   ├── pharmacies.js     #   GET  주변 약국 (카카오 로컬)
│   └── config.js         #   GET  브라우저 공개 키
├── lib/                  # 서버 공통 로직 (성분 사전, 스캔, 약국 검색)
├── supabase/schema.sql   # 재고 제보 테이블 + RLS
├── scripts/dev-server.js # 로컬 개발 서버
├── test/                 # node:test 단위 테스트
├── vercel.json
├── CLAUDE.md             # 개발 명세서
└── README.md
```

## 기술 스택

| 영역 | 사용 |
|---|---|
| 프론트엔드 | Vanilla HTML/CSS/JS (단일 파일, CDN 없음 · 지도 SDK만 동적 로드) |
| 상태 저장 | `localStorage` + Supabase (REST 직접 호출) |
| 백엔드 | Vercel 서버리스 함수 (Node 20+) |
| AI | Claude Vision (`claude-opus-5-5`, JSON 스키마 강제 응답) |
| 지도 | 카카오맵 JS SDK + 카카오 로컬 API |
| 결제 | 예정 (Stripe / LemonSqueezy) |

---

## 주의

이 앱이 제공하는 성분 정보는 **일반 안내**이며 의학적 진단이나 처방이 아닙니다. 복용·도포 전 반드시 약사 또는 의사와 상담하세요. 제품 가격과 재고는 참고용이며 실제와 다를 수 있습니다.

## 라이선스

비공개 프로젝트입니다. 무단 배포·복제를 금합니다.
