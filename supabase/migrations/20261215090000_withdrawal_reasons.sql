-- 탈퇴 이유 (설정 > 연결된 계정 > 탈퇴하기, auth.md 회원 탈퇴)
-- 탈퇴가 끝난 뒤 서버가 1건 = 1행으로 넣음. 이유를 안 고르면 행이 없음
-- 누가 골랐는지 알 수 없게 함: user_id 없음, 시각 대신 날짜만 (시각이 있으면 접속 로그와 맞춰 볼 수 있음)
-- '기타'에 적은 글에 개인정보가 섞일 수 있어서 1년 뒤 행을 통째로 삭제 (privacy.md 보유 기간)

create table public.withdrawal_reasons (
  id uuid primary key default gen_random_uuid(),
  reason text not null check (
    reason in ('rarely_used', 'verify_hassle', 'missing_feature', 'other_service', 'etc')
  ),
  -- '기타'를 골랐을 때만, 비워도 됨
  detail text check (char_length(detail) <= 200 and btrim(detail) <> ''),
  withdrawn_on date not null default ((now() at time zone 'Asia/Seoul')::date),
  constraint withdrawal_reasons_detail_only_etc check (detail is null or reason = 'etc')
);

-- 정책 없음: 앱 사용자는 조회 · 작성 전부 불가, 서버(admin-client)만
alter table public.withdrawal_reasons enable row level security;
grant select, insert, delete on public.withdrawal_reasons to service_role;

-- 1년 지난 탈퇴 이유 삭제 (매일 랭킹 cron이 집계 전에 부름, lib/retention/daily-cleanup.ts)
create function public.purge_expired_withdrawal_reasons()
returns integer
language sql
security definer
set search_path = ''
as $$
  with deleted as (
    delete from public.withdrawal_reasons
    where withdrawn_on < (now() at time zone 'Asia/Seoul')::date - interval '1 year'
    returning id
  )
  select count(*)::integer from deleted;
$$;

revoke execute on function public.purge_expired_withdrawal_reasons() from public, anon, authenticated;
grant execute on function public.purge_expired_withdrawal_reasons() to service_role;
