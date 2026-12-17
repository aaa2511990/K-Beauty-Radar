-- v29 (2026-12-17): 비공개 제품 요청함 — "찾는 제품이 없어요" 1줄 요청
-- 앱은 검색 결과가 0건일 때만 이 칸을 보여 주고, api/request-product.js가 한 줄을 넣는다.
-- 개인정보 없음: 제품 이름(query_text) · 화면 언어(lang) · IP 해시(ip_hash) · 시각만.
--   IP는 서버가 소금을 섞어 SHA-256으로 바꾼 값이라 원문 IP는 어디에도 남지 않는다(하루 횟수 세는 용도).
-- 익명(anon) 키는 INSERT만. SELECT·UPDATE·DELETE 정책을 만들지 않으므로 앱에서는 읽을 수 없다.
--   요청 내용 확인은 Supabase Dashboard → Table editor → product_requests (소유자만).
-- Supabase Dashboard → SQL Editor에 이 파일을 붙여 한 번 실행한다(여러 번 실행해도 안전).
-- migration_v4_events.sql 다음에 실행한다(맨 아래 kbr_events 이름 목록을 넓히는 부분).

create extension if not exists pgcrypto;

create table if not exists public.product_requests (
  id         bigint generated always as identity primary key,
  query_text text not null check (char_length(btrim(query_text)) between 1 and 100),
  lang       text not null default 'en' check (lang in ('en','ja','zh-CN','zh-TW','vi','th','ko')),
  ip_hash    text not null check (ip_hash ~ '^[a-f0-9]{32,64}$'),
  created_at timestamptz not null default now(),
  -- 광고·스팸 방지: 링크가 든 요청은 받지 않는다(앱·API도 같은 규칙으로 먼저 막는다)
  constraint product_requests_no_link check (query_text !~* '(https?://|ftp://|www\.)')
);
create index if not exists product_requests_created_idx on public.product_requests (created_at desc);
create index if not exists product_requests_ip_idx on public.product_requests (ip_hash, created_at desc);

alter table public.product_requests enable row level security;

-- 익명은 정해진 칸에 넣기만 한다. 읽기·고치기·지우기 권한은 주지 않는다.
revoke all on public.product_requests from anon, authenticated;
grant insert (query_text, lang, ip_hash) on public.product_requests to anon;
drop policy if exists product_requests_insert_only on public.product_requests;
create policy product_requests_insert_only on public.product_requests
  for insert to anon, authenticated
  with check (created_at <= now() + interval '1 minute');

-- 레이트 리밋(서버 측): 같은 IP 해시로 24시간에 5건을 넘기면 거부한다.
-- PostgREST는 SQLSTATE 'PT429'를 HTTP 429로 돌려주고, API가 앱에 rate_limited로 알려 준다.
create or replace function public.product_requests_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (
    select count(*) from public.product_requests
    where ip_hash = new.ip_hash and created_at > now() - interval '24 hours'
  ) >= 5 then
    raise exception using errcode = 'PT429', message = 'rate_limited';
  end if;
  return new;
end $$;

drop trigger if exists product_requests_rate_limit on public.product_requests;
create trigger product_requests_rate_limit
  before insert on public.product_requests
  for each row execute function public.product_requests_rate_limit();

-- 요청이 들어온 것도 kbr_events에 센다(api/request-product.js가 product_request_submit을 남긴다).
-- migration_v4_events.sql·v5로 만든 이름 제한을 넓힌다(이미 실행한 DB에서도 안전).
alter table if exists public.kbr_events drop constraint if exists kbr_events_name_check;
alter table if exists public.kbr_events add constraint kbr_events_name_check check (name in (
  'referral_visit', 'share_saved_list', 'create_shopping_list',
  'pharmacist_card_open', 'nearby_store', 'outbound_click',
  'product_request_submit'
));

comment on table public.product_requests is 'v29 비공개 제품 요청함 (제품 이름·언어·IP 해시만, 공개 조회 불가)';
