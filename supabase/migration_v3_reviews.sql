-- v18: 모두가 보는 한줄 리뷰 — Supabase 대시보드 → SQL Editor에 그대로 실행한다(재실행 안전, 기존 재고 제보 데이터는 건드리지 않음).
-- 원칙은 재고 제보와 같다: 익명(anon) 사용자는 INSERT만, 조회는 device_id를 뺀 뷰(review_feed·review_stats)로만.
-- 개인정보는 받지 않는다. device_id는 브라우저가 만든 랜덤 UUID(도배 방지용)일 뿐이다.

create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),   -- 앱이 만든 UUID를 보낸다(내 리뷰 표시용)
  product_id  text not null check (product_id ~ '^[a-z0-9_-]{2,60}$'),   -- ITEMS[].id · weekly-hot.json beauty[].id
  stars       smallint not null check (stars between 1 and 5),
  body        text not null check (char_length(btrim(body)) between 2 and 120),
  lang        text not null default 'en' check (lang in ('en','ja','zh-CN','zh-TW','vi','th','ko')),
  device_id   uuid not null,
  created_at  timestamptz not null default now(),
  -- 광고·도배 방지: 링크가 들어간 리뷰는 받지 않는다(앱도 같은 규칙으로 먼저 막는다)
  constraint reviews_no_link check (body !~* '(https?://|www\.)')
);
create index if not exists reviews_product_idx on public.reviews (product_id, created_at desc);
create index if not exists reviews_device_idx on public.reviews (device_id, created_at desc);

create table if not exists public.review_flags (
  id         uuid primary key default gen_random_uuid(),
  review_id  uuid not null references public.reviews(id) on delete cascade,
  device_id  uuid not null,
  created_at timestamptz not null default now(),
  unique (review_id, device_id)
);

alter table public.reviews enable row level security;
alter table public.review_flags enable row level security;

drop policy if exists "anon insert reviews" on public.reviews;
create policy "anon insert reviews" on public.reviews
  for insert to anon with check (created_at <= now() + interval '1 minute');
drop policy if exists "anon insert review flags" on public.review_flags;
create policy "anon insert review flags" on public.review_flags
  for insert to anon with check (true);

revoke all on public.reviews from anon, authenticated;
revoke all on public.review_flags from anon, authenticated;
grant insert (id, product_id, stars, body, lang, device_id) on public.reviews to anon;
grant insert (review_id, device_id) on public.review_flags to anon;

-- 공개 조회: device_id 제외. 서로 다른 기기 3곳 이상이 신고한 리뷰는 숨긴다.
-- 새 컬럼은 항상 맨 끝에 추가할 것(create or replace view 제약).
create or replace view public.review_feed as
  select r.id, r.product_id, r.stars, r.body, r.lang, r.created_at,
         (select count(*) from public.review_flags f where f.review_id = r.id)::int as flag_count
  from public.reviews r
  where (select count(*) from public.review_flags f where f.review_id = r.id) < 3;

create or replace view public.review_stats as
  select product_id, count(*)::int as review_count, round(avg(stars)::numeric, 2) as avg_stars
  from public.review_feed
  group by product_id;

grant select on public.review_feed to anon;
grant select on public.review_stats to anon;

-- 레이트 리밋(서버 측):
--  1) 같은 기기가 같은 제품에 24시간 안에 다시 쓰면 거부(duplicate_review)
--  2) 기기당 10분에 5건 초과 거부(rate_limited)
-- PostgREST는 SQLSTATE 'PT429'를 HTTP 429로 돌려준다.
create or replace function public.reviews_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.reviews
    where device_id = new.device_id and product_id = new.product_id
      and created_at > now() - interval '24 hours'
  ) then
    raise exception using errcode = 'PT429', message = 'duplicate_review';
  end if;
  if (
    select count(*) from public.reviews
    where device_id = new.device_id and created_at > now() - interval '10 minutes'
  ) >= 5 then
    raise exception using errcode = 'PT429', message = 'rate_limited';
  end if;
  return new;
end;
$$;
revoke all on function public.reviews_rate_limit() from public, anon, authenticated;

drop trigger if exists reviews_rate_limit on public.reviews;
create trigger reviews_rate_limit
  before insert on public.reviews
  for each row execute function public.reviews_rate_limit();
