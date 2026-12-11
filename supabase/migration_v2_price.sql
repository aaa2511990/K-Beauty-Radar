-- 재고 제보에 구매 가격(선택) 추가 — 기존 데이터 무손실, 재실행 안전.
-- Supabase SQL Editor에 그대로 실행한다. schema.sql(전체 생성)과 별개로 한 번만 돌리면 된다.

alter table public.reports
  add column if not exists price_krw integer;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.reports'::regclass and conname = 'reports_price_krw_check'
  ) then
    alter table public.reports add constraint reports_price_krw_check
      check (price_krw is null or (price_krw > 0 and price_krw <= 1000000));
  end if;
end $$;

-- anon INSERT는 컬럼 단위 권한이라 새 컬럼도 따로 부여해야 한다(빠지면 42501).
grant insert (price_krw) on public.reports to anon;

-- 뷰는 컬럼을 맨 끝에만 추가할 수 있다(중간 삽입 금지). 기존 컬럼 순서 유지.
create or replace view public.report_feed as
  select r.id, r.product_id, r.pharmacy_id, r.pharmacy_name, r.lat, r.lng,
         r.in_stock, r.note, r.created_at,
         (select count(*) from public.report_flags f where f.report_id = r.id)::int as flag_count,
         r.price_krw
  from public.reports r
  where r.created_at > now() - interval '30 days';

grant select on public.report_feed to anon;
