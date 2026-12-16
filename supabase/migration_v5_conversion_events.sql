-- v28 (2026-12-16): 전환 이벤트 3종을 kbr_events에 받을 수 있게 이름 제한을 넓힌다.
--   pharmacist_card_open : 약국 상품의 '약사에게 보여주기' 한국어 카드 열기
--   nearby_store         : 상세에서 '근처 매장 찾기'(지도 탭으로 이동)
--   outbound_click       : 판매처 구매 버튼 · 제휴 링크 클릭(외부로 나감)
-- 개인정보 없음(이벤트 이름 · 유입 출처 · 경로 · 시각만). migration_v4_events.sql 다음에 한 번 실행한다(여러 번 실행해도 안전).
alter table public.kbr_events drop constraint if exists kbr_events_name_check;
alter table public.kbr_events add constraint kbr_events_name_check check (name in (
  'referral_visit', 'share_saved_list', 'create_shopping_list',
  'pharmacist_card_open', 'nearby_store', 'outbound_click'
));
