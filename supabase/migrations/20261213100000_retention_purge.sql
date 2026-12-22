-- 개인정보 보유 기간 자동 파기 (개인정보 처리방침 /privacy 와 같은 기간, .claude/docs/privacy.md)
-- 매일 랭킹 cron(/api/cron/rankings)이 집계 전에 부름. 전부 service_role만
-- 1. purge_expired_tickets: 티켓 정보(지문) — 카드도, 그 티켓으로 쓴 관람평도 없는 티켓은 상영일(없으면 인증 시도일)로부터 1년 뒤 삭제
--    검수 대기(pending)는 검수가 끝날 때까지 남김, 원본 사진(image_path)은 cron이 Storage에서 먼저 지운 뒤에만 삭제
--    탈퇴한 회원의 티켓도 user_id가 비워진 채로 여기서 같이 정리됨 (재가입 · 재인증 방지는 1년까지)
-- 2. purge_expired_inquiries: 문의는 문의일로부터 1년
-- 3. purge_auth_audit_logs: 로그인 기록(auth.audit_log_entries, IP 포함)은 3개월 (통신비밀보호법 로그기록 보관 기간과 같게)
--    Supabase 권한 정책으로 실패하면 cron 로그에 남음 -> privacy.md "확인할 것" 참고

-- 1. 티켓 정보
create function public.purge_expired_tickets()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  -- 알림이 가리키는 티켓은 연결만 끊음 (알림 글은 회원 탈퇴 때까지 남음)
  update public.notifications n
  set ticket_id = null
  where n.ticket_id in (
    select t.id
    from public.tickets t
    where coalesce(t.screened_at, t.created_at) < now() - interval '1 year'
      and t.status <> 'pending'
      and t.image_path is null
      and not exists (select 1 from public.cards c where c.ticket_id = t.id)
      and not exists (select 1 from public.reviews r where r.ticket_id = t.id)
  );

  delete from public.tickets t
  where coalesce(t.screened_at, t.created_at) < now() - interval '1 year'
    and t.status <> 'pending'
    and t.image_path is null
    and not exists (select 1 from public.cards c where c.ticket_id = t.id)
    and not exists (select 1 from public.reviews r where r.ticket_id = t.id)
    and not exists (select 1 from public.notifications n where n.ticket_id = t.id);

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- 2. 문의
create function public.purge_expired_inquiries()
returns integer
language sql
security definer
set search_path = ''
as $$
  with deleted as (
    delete from public.inquiries
    where created_at < now() - interval '1 year'
    returning id
  )
  select count(*)::integer from deleted;
$$;

-- 3. 로그인 기록
create function public.purge_auth_audit_logs()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  delete from auth.audit_log_entries
  where created_at < now() - interval '3 months';
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke execute on function public.purge_expired_tickets() from public, anon, authenticated;
revoke execute on function public.purge_expired_inquiries() from public, anon, authenticated;
revoke execute on function public.purge_auth_audit_logs() from public, anon, authenticated;
grant execute on function public.purge_expired_tickets() to service_role;
grant execute on function public.purge_expired_inquiries() to service_role;
grant execute on function public.purge_auth_audit_logs() to service_role;
