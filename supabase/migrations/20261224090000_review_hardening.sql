-- 전체 점검(2026-12-24)에서 찾은 것 보완 (ticket-verify.md 지문 · 인식 횟수, supabase.md)
-- 1. tickets: 같은 사람은 같은 회차에 카드 한 장만 (전엔 좌석이 여러 개인 티켓으로 좌석 수만큼 받을 수 있었음)
-- 2. tickets: 3사 외 극장은 예매번호 지문에 극장도 넣음 (체인이 전부 etc라 다른 극장끼리 번호 · 좌석이 같으면 막혔음)
-- 3. 티켓 인식 하루 횟수 제한 (한 번마다 AI 비용 · 사진 저장이 생김)
-- 4. 관람 리뷰 목록은 로그인한 사람만 (처리방침 "로그인한 다른 회원에게 보여요"와 맞춤)
-- 5. 이메일 가입 여부 조회는 앱 서버만 (publishable key로 직접 불러 대량으로 조회하는 걸 막음)

-- 1. 상태는 다른 지문과 같음 (반려 · 임시 해제되면 다시 시도 가능). 친구는 user_id가 달라서 나머지 좌석을 그대로 인증할 수 있음
--    상영일시 · 극장이 null이면 검사 대상이 아님 -> 검수에서 값을 채워 승인할 때 걸림 (23505 -> reject_ticket(id, 'duplicate'))
--    날짜 조건: 전에 넣은 데모 카드(scripts/seed-demo.mjs)에 우연히 같은 회차가 2쌍 있어서 이 규칙 전 티켓은 뺌
create unique index tickets_user_showtime_idx
  on public.tickets (user_id, chain, theater, screened_at)
  where status in ('holding', 'pending', 'verified')
    and created_at >= timestamptz '2026-12-24 00:00:00+09';

-- 상영일시를 못 읽었거나 극장을 다르게 읽은 경우도 막게 예매번호로 한 번 더
-- 3사 외는 극장까지 같아야 겹침 (극장을 못 읽었으면 null이라 검사 안 함), 3사는 번호만으로
create unique index tickets_user_booking_idx
  on public.tickets (
    user_id, chain, booking_number,
    (case when chain = 'etc' then theater else '' end)
  )
  where status in ('holding', 'pending', 'verified');

-- 2. 보조 지문 다시 만들기 (3사는 전과 같음)
drop index public.tickets_booking_fingerprint_idx;
create unique index tickets_booking_fingerprint_idx
  on public.tickets (
    chain, booking_number, seat,
    (case when chain = 'etc' then theater else '' end)
  )
  where status in ('holding', 'pending', 'verified');

-- 3. 한 사람 1행, 날이 바뀌면 덮어씀 (기록이 쌓이지 않음). 탈퇴하면 같이 삭제
create table public.recognize_usage (
  user_id uuid primary key references auth.users (id) on delete cascade,
  used_on date not null, -- KST 날짜
  used_count integer not null check (used_count > 0)
);

-- 정책 · grant 없음: 아래 함수(security definer)로만 읽고 씀
alter table public.recognize_usage enable row level security;

-- 오늘 횟수를 하나 쓰고 true, 이미 p_limit번 썼으면 그대로 두고 false (동시에 여러 번 불러도 한도를 안 넘음)
create function public.use_recognize_quota(p_user_id uuid, p_limit integer)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with used as (
    insert into public.recognize_usage as u (user_id, used_on, used_count)
    values (p_user_id, (now() at time zone 'Asia/Seoul')::date, 1)
    on conflict (user_id) do update
    set
      used_count = case when u.used_on = excluded.used_on then u.used_count + 1 else 1 end,
      used_on = excluded.used_on
    where u.used_on <> excluded.used_on or u.used_count < p_limit
    returning 1
  )
  select exists (select 1 from used);
$$;

revoke execute on function public.use_recognize_quota(uuid, integer) from public, anon, authenticated;
grant execute on function public.use_recognize_quota(uuid, integer) to service_role;

-- 4. 평점(get_movie_rating)은 평균 · 개수뿐이라 그대로 둠
revoke execute on function public.get_movie_reviews(integer, text, integer, integer) from anon;

-- 5. 가입 · 비밀번호 재설정 화면은 서버 액션이 admin-client로 부름
revoke execute on function public.is_email_registered(text) from anon, authenticated;
grant execute on function public.is_email_registered(text) to service_role;
revoke execute on function public.email_login_method(text) from anon, authenticated;
grant execute on function public.email_login_method(text) to service_role;
