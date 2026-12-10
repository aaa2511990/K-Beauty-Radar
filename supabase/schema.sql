-- KBeauty Radar — 커뮤니티 재고 제보 스키마
-- Supabase 대시보드 → SQL Editor에 그대로 붙여 넣어 실행한다.
-- 원칙: 익명(anon 키) 사용자는 INSERT만 가능. 조회는 device_id를 뺀 뷰(report_feed)로만.
-- 개인정보는 받지 않는다. device_id는 브라우저가 만든 랜덤 UUID(중복 신고 방지용)일 뿐이다.

create extension if not exists pgcrypto;

create table if not exists public.reports (
  id            uuid primary key default gen_random_uuid(),
  product_id    text not null check (product_id in ('rejuvenex','noscarna','acnon','melatoning','easyderm','cold')),
  pharmacy_id   text not null check (char_length(pharmacy_id) between 1 and 40),
  pharmacy_name text not null check (char_length(pharmacy_name) between 1 and 80),
  lat           double precision not null check (lat between 33 and 39),
  lng           double precision not null check (lng between 124 and 132),
  in_stock      boolean not null,
  note          text check (note is null or char_length(note) <= 140),
  device_id     uuid not null,
  created_at    timestamptz not null default now()
);
create index if not exists reports_pharmacy_idx on public.reports (pharmacy_id, created_at desc);
create index if not exists reports_geo_idx on public.reports (lat, lng);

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
grant insert (product_id, pharmacy_id, pharmacy_name, lat, lng, in_stock, note, device_id) on public.reports to anon;
grant insert (report_id, device_id) on public.report_flags to anon;

-- 공개 조회용 뷰: device_id 제외, 최근 30일, 오류 신고 수 포함.
-- 뷰는 소유자(postgres) 권한으로 실행되므로 anon은 이 뷰만 읽을 수 있다.
create or replace view public.report_feed as
  select r.id, r.product_id, r.pharmacy_id, r.pharmacy_name, r.lat, r.lng,
         r.in_stock, r.note, r.created_at,
         (select count(*) from public.report_flags f where f.report_id = r.id)::int as flag_count
  from public.reports r
  where r.created_at > now() - interval '30 days';

grant select on public.report_feed to anon;
