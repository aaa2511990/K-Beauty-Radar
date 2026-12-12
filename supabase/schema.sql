-- KBeauty Radar — 커뮤니티 재고 제보 스키마
-- Supabase 대시보드 → SQL Editor에 그대로 붙여 넣어 실행한다.
-- 원칙: 익명(anon 키) 사용자는 INSERT만 가능. 조회는 device_id를 뺀 뷰(report_feed)로만.
-- 개인정보는 받지 않는다. device_id는 브라우저가 만든 랜덤 UUID(중복 신고 방지용)일 뿐이다.

create extension if not exists pgcrypto;

create table if not exists public.reports (
  id            uuid primary key default gen_random_uuid(),
  product_id    text not null,  -- 허용 id는 아래 reports_product_id_check 제약 (index.html ITEMS[].id와 같아야 함)
  pharmacy_id   text not null check (char_length(pharmacy_id) between 1 and 40),
  pharmacy_name text not null check (char_length(pharmacy_name) between 1 and 80),
  lat           double precision not null check (lat between 33 and 39),
  lng           double precision not null check (lng between 124 and 132),
  in_stock      boolean not null,
  note          text check (note is null or char_length(note) <= 140),
  device_id     uuid not null,
  created_at    timestamptz not null default now(),
  price_krw     integer  -- 선택: 약국에서 실제로 산 가격(원). 제약은 아래 reports_price_krw_check (이슈 #2)
);
create index if not exists reports_pharmacy_idx on public.reports (pharmacy_id, created_at desc);
create index if not exists reports_geo_idx on public.reports (lat, lng);
create index if not exists reports_device_idx on public.reports (device_id, created_at desc);

-- 구매 가격(선택) — migration_v2_price.sql과 같은 최종 상태. 이미 있는 DB에서 다시 실행해도 안전.
alter table public.reports add column if not exists price_krw integer;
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

-- 제품 id 제약: TOP 10 확정 목록 (이슈 #1). 이미 적용한 DB에서도 이 블록만 다시 실행하면 제약이 교체된다(데이터 보존).
-- id를 바꾸지 말 것. 새 제품을 추가할 때만 목록에 덧붙인다.
alter table public.reports drop constraint if exists reports_product_id_check;
alter table public.reports add constraint reports_product_id_check check (product_id in (
  'rejuvenex','noscarna','acnon','melatoning','easyderm','cold',
  'eyedrop','coolpatch','madecassol','oypatch'
));

create table if not exists public.report_flags (
  id         uuid primary key default gen_random_uuid(),
  report_id  uuid not null references public.reports(id) on delete cascade,
  device_id  uuid not null,
  created_at timestamptz not null default now(),
  unique (report_id, device_id)
);

alter table public.reports enable row level security;
alter table public.report_flags enable row level security;

-- 익명 INSERT만 허용 (created_at은 서버 기본값만 쓰도록 미래 시각 차단)
drop policy if exists "anon insert reports" on public.reports;
create policy "anon insert reports" on public.reports
  for insert to anon with check (created_at <= now() + interval '1 minute');

drop policy if exists "anon insert flags" on public.report_flags;
create policy "anon insert flags" on public.report_flags
  for insert to anon with check (true);

-- 테이블 직접 조회/수정/삭제 권한은 주지 않는다.
revoke all on public.reports from anon, authenticated;
revoke all on public.report_flags from anon, authenticated;
grant insert (product_id, pharmacy_id, pharmacy_name, lat, lng, in_stock, note, device_id, price_krw) on public.reports to anon;
grant insert (report_id, device_id) on public.report_flags to anon;

-- 공개 조회용 뷰: device_id 제외, 최근 30일, 오류 신고 수 포함.
-- 뷰는 소유자(postgres) 권한으로 실행되므로 anon은 이 뷰만 읽을 수 있다.
-- create or replace view는 컬럼을 맨 끝에만 추가할 수 있다: 새 컬럼은 항상 마지막에 둘 것(price_krw).
create or replace view public.report_feed as
  select r.id, r.product_id, r.pharmacy_id, r.pharmacy_name, r.lat, r.lng,
         r.in_stock, r.note, r.created_at,
         (select count(*) from public.report_flags f where f.report_id = r.id)::int as flag_count,
         r.price_krw
  from public.reports r
  where r.created_at > now() - interval '30 days';

grant select on public.report_feed to anon;

-- 레이트 리밋 (익명 유지, 서버 측):
--  1) 같은 device_id가 같은 product_id + pharmacy_id 조합을 10분 내 다시 제보하면 거부
--  2) device_id당 1분에 3건 초과 제보 거부
-- anon은 reports를 SELECT할 수 없으므로 security definer 함수로 확인한다.
-- PostgREST는 SQLSTATE 'PT429'를 HTTP 429로 돌려준다. 메시지(duplicate_report / rate_limited)로도 구분 가능.
create or replace function public.reports_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.reports
    where device_id = new.device_id
      and product_id = new.product_id
      and pharmacy_id = new.pharmacy_id
      and created_at > now() - interval '10 minutes'
  ) then
    raise exception using errcode = 'PT429', message = 'duplicate_report';
  end if;
  if (
    select count(*) from public.reports
    where device_id = new.device_id
      and created_at > now() - interval '1 minute'
  ) >= 3 then
    raise exception using errcode = 'PT429', message = 'rate_limited';
  end if;
  return new;
end;
$$;
revoke all on function public.reports_rate_limit() from public, anon, authenticated;

drop trigger if exists reports_rate_limit on public.reports;
create trigger reports_rate_limit
  before insert on public.reports
  for each row execute function public.reports_rate_limit();

-- v18 한줄 리뷰 테이블은 migration_v3_reviews.sql에 있다(새 DB도 그 파일을 이어서 실행).
