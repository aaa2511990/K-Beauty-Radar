-- v25 (2026-12-13): 유입·행동 카운트
-- Vercel Web Analytics의 Custom Events는 Pro 전용이라(Hobby는 페이지뷰·리퍼러만),
-- ?ref=reddit 유입 / 찜 목록 공유 / 쇼핑 리스트 만들기를 이 테이블에 센다.
-- 개인정보 없음: 이벤트 이름 · 유입 출처(ref) · 경로 · 시각만. IP·기기 ID·쿠키 없음.
-- 실행: Supabase Dashboard → SQL Editor에 이 파일을 붙여 한 번 실행한다(여러 번 실행해도 안전).

create table if not exists public.kbr_events (
  id bigint generated always as identity primary key,
  name text not null check (name in ('referral_visit', 'share_saved_list', 'create_shopping_list')),
  ref text check (ref is null or ref ~ '^[a-z0-9_-]{1,24}$'),
  path text check (path is null or char_length(path) <= 80),
  created_at timestamptz not null default now()
);

create index if not exists kbr_events_created_at_idx on public.kbr_events (created_at desc);
create index if not exists kbr_events_name_idx on public.kbr_events (name, created_at desc);

alter table public.kbr_events enable row level security;

-- 앱(anon 키)은 넣기만 한다. 읽기는 아래 집계 뷰로만.
--  (Supabase SQL Editor로 만든 테이블은 anon 권한이 자동으로 붙지 않는다 — 2026-12-13 401 permission denied로 확인)
grant insert on public.kbr_events to anon, authenticated;

drop policy if exists kbr_events_insert_only on public.kbr_events;
create policy kbr_events_insert_only on public.kbr_events
  for insert to anon, authenticated
  with check (true);

-- 집계 뷰: 날짜(한국 시간) · 이벤트 · 유입 출처별 건수 (원본 행은 노출하지 않는다)
create or replace view public.kbr_event_counts as
  select (created_at at time zone 'Asia/Seoul')::date as day,
         name,
         coalesce(ref, '(none)') as ref,
         count(*)::int as n
    from public.kbr_events
   group by 1, 2, 3;

grant select on public.kbr_event_counts to anon, authenticated;

comment on table public.kbr_events is 'v25 KBeauty Radar 유입·행동 카운트 (개인정보 없음)';
comment on view public.kbr_event_counts is 'v25 /api/event?summary=1 이 읽는 날짜별 집계';
