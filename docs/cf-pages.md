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
