-- v33 (2026-12-20): kbr_event_counts 집계 뷰를 공개(anon) 키로 읽을 수 있던 구멍을 막는다.
-- 이전: migration_v4_events.sql이 `grant select on kbr_event_counts to anon`을 줘서
--       앱에 공개된 anon 키만으로 REST(/rest/v1/kbr_event_counts)에서 집계가 그대로 보였다.
-- 이후: 뷰 조회 권한을 회수하고, 집계는 kbr_event_summary(p_key, p_since) RPC로만 읽는다.
--       RPC는 p_key의 SHA-256이 kbr_private.summary_key에 등록된 값과 같을 때만 행을 돌려준다.
--       service_role 키는 서버에 넣지 않는다(.env.example 규칙 유지).
--
-- 실행 순서 (Supabase Dashboard → SQL Editor, 소유자만):
--   1) 이 파일 전체 실행
--   2) Vercel 환경변수 EVENT_SUMMARY_KEY와 같은 값을 등록 (값은 저장소·대화방에 쓰지 말 것)
--        insert into kbr_private.summary_key (id, key_sha256)
--        values (1, encode(sha256(convert_to('<EVENT_SUMMARY_KEY 값>', 'UTF8')), 'hex'))
--        on conflict (id) do update set key_sha256 = excluded.key_sha256;

revoke all on public.kbr_event_counts from anon, authenticated, public;

create schema if not exists kbr_private;
revoke all on schema kbr_private from public, anon, authenticated;

create table if not exists kbr_private.summary_key (
  id int primary key default 1 check (id = 1),
  key_sha256 text not null check (key_sha256 ~ '^[0-9a-f]{64}$')
);
revoke all on kbr_private.summary_key from public, anon, authenticated;

create or replace function public.kbr_event_summary(p_key text, p_since date)
returns table (day date, name text, ref text, n int)
language plpgsql
security definer
set search_path = public, kbr_private, pg_temp
as $$
begin
  if p_key is null or length(p_key) < 16 or not exists (
       select 1 from kbr_private.summary_key k
        where k.key_sha256 = encode(sha256(convert_to(p_key, 'UTF8')), 'hex')) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;
  return query
    select c.day, c.name, c.ref, c.n
      from public.kbr_event_counts c
     where c.day >= coalesce(p_since, current_date - 30)
     order by c.day desc, c.name asc;
end;
$$;

revoke all on function public.kbr_event_summary(text, date) from public;
grant execute on function public.kbr_event_summary(text, date) to anon, authenticated;

comment on function public.kbr_event_summary(text, date) is 'v33 /api/event?summary=1 전용 집계. 등록된 집계 키 해시와 맞을 때만';
