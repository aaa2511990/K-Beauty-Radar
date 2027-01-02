# Cloudflare Pages Free 이전 준비

롤백 기준은 main ebd1f5664228264cc6418806ac58e5f24e4ed940 및 기존 Vercel 프로젝트다. 현재 전환 없음. 향후 장애 시 기존 URL로 유입을 복원하고 전환 시 추가한 리디렉션을 해제한 뒤 해당 커밋의 홈·API·canonical을 대조한다. 기존 배포와 환경 설정을 보존한다.

## 로컬 재현

Node 24, LF 체크아웃에서 npm ci, npm test, npm run build:pages 후 npx wrangler@4.177.0 pages dev dist 실행. 공개 루트는 dist만 사용한다. functions/api는 기존 핸들러를 공유한다. wrangler.toml의 nodejs_compat와 호환 날짜로 node:crypto 및 process.env를 사용한다. JSON import attributes는 Node 20.10 이상 필요. 정적 헤더는 _headers, API 헤더는 lib/pages.js에서 관리한다.

로컬 점검 결과 (실서비스 키 없음, JS 키만 더미 바인딩)
- GET config 200, event 401, public-stats 503, pharmacies 인자 누락 400
- POST analyze 200, request-product 202 (미저장), scan 503 (키 없음)
- 홈, 영문 다이소, robots.txt 200. 위 10개 응답 모두 보안 헤더 3종 확인.
- 실키 연동, Free 환경의 CPU·요청 한도, 분산 인스턴스 간 IP 제한, 목표 주소 가용성은 미검증. 메모리 제한기는 인스턴스별이다.

## 환경변수

코드 참조 7개와 의뢰 기준 Vercel 등록 2개는 5개 차이다. 등록된 두 이름과 환경별 범위는 미확인이다. 전환 전 이름만 대조한다. 정적 빌드 필수 변수는 없다.

| 이름 | 필요 조건 |
|---|---|
| KAKAO_JS_KEY | 카카오 지도 JS 사용 시 필수, 공개 |
| KAKAO_REST_KEY | 카카오 장소 검색 및 지오코딩 필수, 서버 전용 |
| SUPABASE_URL | Supabase 저장·조회 필수, 공개 |
| SUPABASE_ANON_KEY | Supabase 저장·조회 필수, 공개용 키만 사용 |
| EVENT_SUMMARY_KEY | 이벤트 집계 인증과 public-stats 필수, 서버 전용 |
| PRODUCT_REQUEST_IP_SALT | 선택, 미설정 시 기본값 사용. 운영에서는 별도 비밀값 권장 |
| ANTHROPIC_API_KEY | AI scan만 필수, 서버 전용. 미설정 시 브라우저 OCR 사용. 0원 검증 시 비활성 유지 |

## 향후 전환 순서 (별도 승인 후)

1. https://k-beauty-radar.pages.dev 확보 여부와 카카오 허용 출처를 확인한다. GSC URL 접두어 속성을 추가하고 기존 확인 HTML 제공 및 소유권을 검증한다.
2. 홈과 아래 영문 5개 디렉터리의 경로·끝 슬래시를 유지한다. canonical, OG, Twitter, 구조화 데이터 및 llms.txt 링크를 새 호스트로 일괄 변경한다. sitemap.xml 7개 loc와 robots.txt의 Sitemap 및 안내 링크를 맞춘다. 테스트 2개 기준 URL도 갱신하고 CLAUDE.md의 과거 기록은 구분한다.
3. 각 URL의 200, 자체 canonical, 이미지, 크롤링 허용을 검증한다. 기존 Vercel 보존 상태로 대응 경로별 301 적용 가능성을 검토한다. GSC에 새 사이트맵을 제출하고 홈·영문 5개 URL 검사, 색인 요청 및 양쪽 속성의 색인·오류·클릭 추이를 점검한다.

## 기존 호스트 62곳 (ebd1f56 기준, 행 번호 중복은 별도 출현)
- CLAUDE.md (3) 28, 189, 291
- en/daiso-beauty-picks/index.html (5) 8, 9, 10, 15, 16
- en/korea-pharmacy-acne-care/index.html (5) 8, 9, 10, 15, 16
- en/korea-pharmacy-guide/index.html (5) 8, 9, 10, 15, 16
- en/korean-sunscreen-guide/index.html (5) 8, 9, 10, 15, 16
- en/olive-young-best-sellers/index.html (5) 8, 9, 10, 15, 16
- index.html (9) 7, 17, 20, 22, 46, 54, 105, 108, 117
- llms.txt (12) 5, 18, 19, 20, 24, 25, 26, 27, 28, 29, 53, 54
- robots.txt (4) 1, 3, 28, 29
- sitemap.xml (7) 4, 10, 16, 22, 28, 34, 40
- test/aeo.test.js (1) 7
- test/en-static-pages.test.js (1) 12

## #879 보완 검증

- POST event·request-product 4096 B, analyze 65536 B, scan 4198400 B (3 MiB 이미지의 Base64와 JSON 여유분). 나머지 세 경로는 본문을 읽지 않는다. Content-Length 선검사와 스트림 누적 검사, 413 및 no-store를 적용했다.
- [Workers 한도](https://developers.cloudflare.com/workers/platform/limits/) 기준 Free 일 100,000회 및 요청 CPU 10 ms. 계정의 다른 서비스와 사용량을 함께 확인한다. [Pages 라우팅](https://developers.cloudflare.com/pages/functions/routing/)의 한도 초과 시 Fail closed 설정은 전환 전 확인한다. 플랫폼의 실행 차단이나 강제 종료는 함수 안에서 가로챌 수 없다. 브라우저에서 HTML 429/500/503을 오류로 취급하고 자동 재시도 없이 스캔은 무료 OCR로 유도한다. 한도 소진 부하 테스트는 하지 않았다.
- dist/404.html로 SPA 대체 응답 방지. 로컬 Wrangler에서 누락된 상위·중첩·API 경로 모두 404 확인. API·정적 응답 총 17건 상태와 헤더 확인. 백화점 좌표 검색과 직접 입력 분석은 실제 코드로 200, 저장 API는 202 미저장, 키 없는 scan은 503 no_key. SDK 직렬화와 Supabase 쓰기·집계 성공은 네트워크를 대체한 테스트다.
- Playwright Chromium Pixel 7, WebKit iPhone 13 에뮬레이션에서 첫 방문 한국어 선택 → 스캔 탭 → 판테놀 분석 → HTML 500 모의 오류 → 홈 복귀, 가로 넘침과 JS 오류 없음. 실기기 카메라·GPS 미검증.
- Vercel 공개 GET에서 지도 JS와 Supabase 공개 설정 두 항목이 모두 존재하고 AI 플래그는 꺼져 있다. public-stats와 백화점 검색은 200이다. 등록 2개라는 사전 정보와 다르므로 대시보드에서 환경별 이름만 다시 대조한다. 원본 값을 Preview로 복사하지 않는다.
- SQL 검토 결과 schema 및 v3·v4·v6에 신고·리뷰·이벤트·상품 요청 원본 RLS 및 삽입 정책이 있다. v7은 집계 뷰와 비공개 키 접근을 회수하고 키 확인 RPC만 허용한다. 실제 DB 적용 상태는 미확인이다. 별도 테스트 DB에서 anon 원본 조회 거부, 허용 필드 삽입, 잘못된 집계 키 거부를 확인해야 한다. config 공개 필드 고정 테스트와 dist 비밀키 패턴 검사를 수행했다.
- GSC는 새 속성의 공개 meta content로 npm run build:pages -- --gsc=TOKEN 사용. 로컬 테스트 값으로 삽입 확인 후 기본 빌드에서 제거했다. 기존 확인 파일을 유지하되 새 속성 소유권은 추정하지 않는다. 전환 시 공유 URL의 경로·쿼리를 유지하고 fragment와 언어별 링크를 브라우저에서 확인한다. Preview는 기존 canonical 유지, GSC 제출 금지.
- 제휴 데이터는 link.coupang.com 5건, 상품 상세는 www.coupang.com이다. 기존 HTTPS 검사만으로 호스트 승인 여부를 판별할 수 없다. [쿠팡 가이드 6쪽](https://partners.coupangcdn.com/partners-guide/partners-guide-20250714121952.pdf#page=6)에 따라 새 활동 매체를 목록에 추가하고 증빙 및 승인 상태를 확인한다. 이 브랜치에는 Awin 링크가 없다. [Awin Promotional Spaces](https://success.awin.com/s/article/How-do-I-add-or-edit-my-promotional-sites?language=en_US)에서 새 사이트를 등록하고 광고주별 허용 매체 및 발급 링크 호스트를 대조하기 전에는 활성화하지 않는다. 기존 PR과 분리한다. 제휴 클릭·구매 또는 등록 변경은 실행하지 않았다.
- Preview 전용 브랜치는 chore/cf-pages-migration이다. 운영 브랜치 main에 배포하지 않는다. 전환 전 계정별 미확인 항목과 실기기 검증이 남아 있다.
