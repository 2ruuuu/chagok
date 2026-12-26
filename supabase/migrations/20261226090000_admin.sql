-- 관리자 화면 (/admin, admin.md): 티켓 검수 · 막힌 회원 풀기 · 문의 · 공지 · 리뷰 가리기
-- 1. admins: 관리자 명단. 여기 있는 회원만 /admin에 들어감 (행을 지우면 바로 막힘)
-- 2. admin_logs: 누가 언제 무엇을 했는지. 아래 admin_* 함수가 처리와 한 트랜잭션으로 남김 (기록 없이 처리되는 일이 없게)
-- 3. recognize_failures: 티켓이 안 읽힌 이유 (사진 · 티켓 내용 없이 이유와 시각만, 30일). 전엔 어디에도 안 남아서 문의가 와도 왜 막혔는지 몰랐음
-- 4. inquiries.handled_at: 처리한 문의 표시
-- 5. reviews.hidden_at: 가린 리뷰는 영화 상세 목록 · 평점에서 뺌. 지우지 않는 이유: 쓴 사람 기록은 남기고 되돌릴 수 있게
-- 6. admin_* 함수: 서버(admin-client)만 부름. 함수 안에서도 관리자인지 확인해서, 화면 코드가 확인을 빠뜨려도 막힘
-- 7. profiles 조회 권한(service_role): 닉네임 표시용. 없으면 가입 미완료 계정 자동 파기(daily-cleanup, 아직 배포 전)도 42501로 실패함

-- 1. 등록 · 해제는 SQL Editor에서 한 줄 (admin.md)
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 20), -- 처리 기록에 남는 이름
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security; -- 정책 없음: 회원은 못 봄
grant select on public.admins to service_role;

-- 2.
create table public.admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references auth.users (id) on delete set null,
  admin_name text not null, -- 관리자가 탈퇴해도 남게 그때 이름을 적어 둠
  action text not null check (action in (
    'ticket_approved', 'ticket_rejected', 'ticket_released', 'quota_reset',
    'inquiry_handled', 'inquiry_reopened',
    'notice_created', 'notice_updated', 'notice_deleted',
    'review_hidden', 'review_shown'
  )),
  target_id uuid, -- 티켓 · 문의 · 공지 · 리뷰 id (지워져도 기록은 남게 참조는 안 걺)
  user_id uuid references auth.users (id) on delete set null, -- 어느 회원 일인지. 탈퇴하면 연결이 끊김
  detail text, -- 영화 · 공지 제목, 고친 칸 · 반려 이유. 닉네임 · 이메일 · 본문은 넣지 않기
  created_at timestamptz not null default now()
);

create index admin_logs_created_at_idx on public.admin_logs (created_at desc);
create index admin_logs_target_id_idx on public.admin_logs (target_id);

alter table public.admin_logs enable row level security;
grant select on public.admin_logs to service_role; -- 쓰기는 아래 함수로만 (고치거나 지울 수 없음)

-- 관리자가 아니면 not_admin으로 멈춤 -> 부른 함수가 한 일도 같이 취소됨
create function public.log_admin_action(
  p_admin_id uuid,
  p_action text,
  p_target_id uuid,
  p_user_id uuid,
  p_detail text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  select a.name into v_name from public.admins a where a.user_id = p_admin_id;
  if v_name is null then
    raise exception 'not_admin';
  end if;
  insert into public.admin_logs (admin_id, admin_name, action, target_id, user_id, detail)
  values (p_admin_id, v_name, p_action, p_target_id, p_user_id, p_detail);
end;
$$;

-- 3.
create table public.recognize_failures (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- not_ticket: 티켓 화면이 아님 / multiple: 여러 장 / future: 상영 전 / duplicate: 이미 인증된 티켓
  -- read_error: AI가 답을 못 줌 / movie_error: 영화 정보(KOBIS · TMDB)를 못 불러옴
  -- 하루 횟수를 다 쓴 것은 안 남김 (recognize_usage로 알 수 있고, 계속 누르면 끝없이 쌓임)
  reason text not null check (reason in (
    'not_ticket', 'multiple', 'future', 'duplicate', 'read_error', 'movie_error'
  )),
  created_at timestamptz not null default now()
);

create index recognize_failures_created_at_idx on public.recognize_failures (created_at desc);
create index recognize_failures_user_id_idx on public.recognize_failures (user_id, created_at desc);

alter table public.recognize_failures enable row level security;
grant select, insert on public.recognize_failures to service_role;

create function public.purge_expired_recognize_failures()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  delete from public.recognize_failures where created_at < now() - interval '30 days';
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- 4. 새 칸은 회원이 못 넣게 insert 권한을 쓰는 칸으로 좁힘 (전엔 created_at도 직접 넣을 수 있었음)
alter table public.inquiries add column handled_at timestamptz;
revoke insert on public.inquiries from authenticated;
grant insert (user_id, category, body, reply_email) on public.inquiries to authenticated;

-- 5. 두 함수 모두 20261212 내용 그대로 + 가린 리뷰 제외 (목록과 개수가 맞게 같이)
alter table public.reviews add column hidden_at timestamptz;

create or replace function public.get_movie_rating(p_tmdb_id integer)
returns table (average numeric, review_count integer)
language sql
stable
security definer
set search_path = ''
as $$
  select
    round(avg(r.rating), 1) as average,
    count(*)::integer as review_count
  from public.reviews r
  join public.movies m on m.id = r.movie_id
  join public.profiles p on p.id = r.user_id
  where m.tmdb_id = p_tmdb_id
    and p.nickname is not null -- 실관람평 목록(get_movie_reviews)과 개수를 맞춤
    and r.hidden_at is null;
$$;

create or replace function public.get_movie_reviews(
  p_tmdb_id integer,
  p_sort text default 'latest',
  p_limit integer default 20,
  p_offset integer default 0
)
returns table (
  id uuid,
  nickname text,
  avatar_path text,
  rating smallint,
  body text,
  created_at timestamptz,
  like_count integer,
  liked boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    r.id,
    p.nickname,
    p.avatar_path,
    r.rating,
    r.body,
    r.created_at,
    coalesce(l.like_count, 0) as like_count,
    exists (
      select 1 from public.review_likes mine
      where mine.review_id = r.id and mine.user_id = (select auth.uid())
    ) as liked
  from public.reviews r
  join public.movies m on m.id = r.movie_id
  join public.profiles p on p.id = r.user_id
  left join lateral (
    select count(*)::integer as like_count
    from public.review_likes rl
    where rl.review_id = r.id
  ) l on true
  where m.tmdb_id = p_tmdb_id
    and p.nickname is not null
    and r.hidden_at is null
  order by
    case when p_sort = 'likes' then coalesce(l.like_count, 0) end desc nulls last,
    case when p_sort = 'rating_desc' then r.rating end desc nulls last,
    case when p_sort = 'rating_asc' then r.rating end asc nulls last,
    r.created_at desc,
    r.id
  limit least(greatest(p_limit, 1), 50)
  offset greatest(p_offset, 0);
$$;

-- 6-1. 승인: approve_ticket 그대로 부르고 고친 칸을 기록
create function public.admin_approve_ticket(
  p_admin_id uuid,
  p_ticket_id uuid,
  p_movie_id uuid,
  p_chain text,
  p_theater text,
  p_screened_at timestamptz,
  p_seat text,
  p_screen text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_before public.tickets;
  v_after public.tickets;
  v_title text;
  v_changes text;
begin
  -- 두 사람이 같은 티켓을 동시에 눌러도 한 명씩 (늦은 쪽은 not_pending)
  select * into v_before from public.tickets where id = p_ticket_id for update;
  perform public.approve_ticket(
    p_ticket_id => p_ticket_id,
    p_movie_id => p_movie_id,
    p_chain => p_chain,
    p_theater => p_theater,
    p_screened_at => p_screened_at,
    p_seat => p_seat,
    -- 상영관이 원래 없던 티켓에 빈 글자가 들어가지 않게
    p_screen => case when p_screen = '' and v_before.screen is null then null else p_screen end
  );
  select * into v_after from public.tickets where id = p_ticket_id;
  select m.title into v_title from public.movies m where m.id = v_after.movie_id;

  v_changes := concat_ws(
    ', ',
    case when v_before.movie_id is distinct from v_after.movie_id then '영화' end,
    case when v_before.chain is distinct from v_after.chain then '체인' end,
    case when v_before.theater is distinct from v_after.theater then '극장' end,
    case when coalesce(v_before.screen, '') <> coalesce(v_after.screen, '') then '상영관' end,
    case when v_before.screened_at is distinct from v_after.screened_at then '상영 일시' end,
    case when v_before.seat is distinct from v_after.seat then '좌석' end
  );
  perform public.log_admin_action(
    p_admin_id, 'ticket_approved', p_ticket_id, v_after.user_id,
    v_title || case when v_changes <> '' then ' (고친 값: ' || v_changes || ')' else '' end
  );
end;
$$;

-- 6-2. 반려
create function public.admin_reject_ticket(p_admin_id uuid, p_ticket_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ticket public.tickets;
begin
  perform public.reject_ticket(p_ticket_id, p_reason);
  select * into v_ticket from public.tickets where id = p_ticket_id;
  perform public.log_admin_action(
    p_admin_id, 'ticket_rejected', p_ticket_id, v_ticket.user_id,
    coalesce(v_ticket.movie_title, '제목 모름') || ' (' || case p_reason
      when 'blurry' then '사진이 흐려요'
      when 'not_ticket' then '티켓이 아니에요'
      else '이미 인증된 티켓이에요'
    end || ')'
  );
end;
$$;

-- 6-3. 인증하다 만 티켓이 잡고 있는 자리 풀기 (30분 지나면 저절로 풀리지만 바로 풀어 줄 때)
create function public.admin_release_ticket(p_admin_id uuid, p_ticket_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ticket public.tickets;
begin
  update public.tickets set status = 'released'
  where id = p_ticket_id and status = 'holding'
  returning * into v_ticket;
  if not found then
    raise exception 'not_holding';
  end if;
  perform public.log_admin_action(
    p_admin_id, 'ticket_released', p_ticket_id, v_ticket.user_id,
    coalesce(v_ticket.movie_title, '제목 모름')
  );
end;
$$;

-- 6-4. 오늘 인식 횟수를 0으로
create function public.admin_reset_quota(p_admin_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_used integer;
begin
  delete from public.recognize_usage where user_id = p_user_id
  returning used_count into v_used;
  if not found then
    raise exception 'quota_empty';
  end if;
  perform public.log_admin_action(
    p_admin_id, 'quota_reset', null, p_user_id, v_used || '번 쓴 상태에서 초기화'
  );
end;
$$;

-- 6-5. 문의 처리 표시 · 다시 열기
create function public.admin_set_inquiry_handled(
  p_admin_id uuid,
  p_inquiry_id uuid,
  p_handled boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
begin
  update public.inquiries
  set handled_at = case when p_handled then now() end
  where id = p_inquiry_id and (handled_at is not null) <> p_handled
  returning user_id into v_user_id;
  if not found then
    raise exception 'already_done';
  end if;
  perform public.log_admin_action(
    p_admin_id,
    case when p_handled then 'inquiry_handled' else 'inquiry_reopened' end,
    p_inquiry_id, v_user_id, null
  );
end;
$$;

-- 6-6. 공지 쓰기(p_notice_id null) · 고치기 · 지우기. 이벤트 · 혜택(promotion)은 아직 안 올림
create function public.admin_save_notice(
  p_admin_id uuid,
  p_notice_id uuid,
  p_title text,
  p_body text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_notice_id is null then
    insert into public.notices (category, title, body)
    values ('info', btrim(p_title), btrim(p_body))
    returning id into v_id;
  else
    update public.notices set title = btrim(p_title), body = btrim(p_body)
    where id = p_notice_id
    returning id into v_id;
    if not found then
      raise exception 'notice_not_found';
    end if;
  end if;
  perform public.log_admin_action(
    p_admin_id,
    case when p_notice_id is null then 'notice_created' else 'notice_updated' end,
    v_id, null, btrim(p_title)
  );
end;
$$;

create function public.admin_delete_notice(p_admin_id uuid, p_notice_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_title text;
begin
  delete from public.notices where id = p_notice_id returning title into v_title;
  if not found then
    raise exception 'notice_not_found';
  end if;
  perform public.log_admin_action(p_admin_id, 'notice_deleted', p_notice_id, null, v_title);
end;
$$;

-- 6-7. 리뷰 가리기 · 다시 보이기
create function public.admin_set_review_hidden(
  p_admin_id uuid,
  p_review_id uuid,
  p_hidden boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_review public.reviews;
  v_title text;
begin
  update public.reviews
  set hidden_at = case when p_hidden then now() end
  where id = p_review_id and (hidden_at is not null) <> p_hidden
  returning * into v_review;
  if not found then
    raise exception 'already_done';
  end if;
  select m.title into v_title from public.movies m where m.id = v_review.movie_id;
  perform public.log_admin_action(
    p_admin_id,
    case when p_hidden then 'review_hidden' else 'review_shown' end,
    p_review_id, v_review.user_id, v_title
  );
end;
$$;

-- 기록 함수는 위 함수들만 부름 (따로 부르면 하지 않은 일을 기록할 수 있어서 서버에도 안 줌)
revoke execute on function public.log_admin_action(uuid, text, uuid, uuid, text) from public, anon, authenticated, service_role;

revoke execute on function public.purge_expired_recognize_failures() from public, anon, authenticated;
revoke execute on function public.admin_approve_ticket(uuid, uuid, uuid, text, text, timestamptz, text, text) from public, anon, authenticated;
revoke execute on function public.admin_reject_ticket(uuid, uuid, text) from public, anon, authenticated;
revoke execute on function public.admin_release_ticket(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.admin_reset_quota(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.admin_set_inquiry_handled(uuid, uuid, boolean) from public, anon, authenticated;
revoke execute on function public.admin_save_notice(uuid, uuid, text, text) from public, anon, authenticated;
revoke execute on function public.admin_delete_notice(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.admin_set_review_hidden(uuid, uuid, boolean) from public, anon, authenticated;

grant execute on function public.purge_expired_recognize_failures() to service_role;
grant execute on function public.admin_approve_ticket(uuid, uuid, uuid, text, text, timestamptz, text, text) to service_role;
grant execute on function public.admin_reject_ticket(uuid, uuid, text) to service_role;
grant execute on function public.admin_release_ticket(uuid, uuid) to service_role;
grant execute on function public.admin_reset_quota(uuid, uuid) to service_role;
grant execute on function public.admin_set_inquiry_handled(uuid, uuid, boolean) to service_role;
grant execute on function public.admin_save_notice(uuid, uuid, text, text) to service_role;
grant execute on function public.admin_delete_notice(uuid, uuid) to service_role;
grant execute on function public.admin_set_review_hidden(uuid, uuid, boolean) to service_role;

-- 7. 읽기만
grant select on public.profiles to service_role;
grant select on public.recognize_usage to service_role;
