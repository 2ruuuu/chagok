-- 티켓 검수 · 파기 보완 (ticket-verify.md 검수 운영, privacy.md)
-- 1. approve_ticket: 상영관도 고칠 수 있게 p_screen 추가 (상영관으로 카드 등급이 정해져서, 잘못 읽으면 등급이 틀린 채 발급됐음)
--    포스터 없는 영화는 승인 막음 (빈 카드가 나와서), 3사 외 극장 이름은 공백을 빼고 저장 (인식 때 지문과 같은 모양)
-- 2. purge_expired_tickets: 승인됐는데 아직 카드를 안 받은 티켓은 남김 (상영일이 1년 넘은 티켓이 카드를 받기 전에 지워졌음)

-- 1. 인자가 늘어서 새로 만듦 (그냥 만들면 인자 6개짜리와 겹쳐 어느 함수인지 모른다는 에러가 남)
drop function public.approve_ticket(uuid, uuid, text, text, timestamptz, text);

-- 원본 사진을 보고 틀린 값만 넘김 (null이면 인식한 값 그대로)
-- 영화를 못 찾은 티켓은 movies 행의 id를 넘김 (movies에 없으면 poster_url까지 채워서 먼저 넣기)
-- 폐관 · 표기가 다른 지점이면 src/constants/theaters.ts에 추가한 표준 이름으로 theater를 넘김
-- 지문이 다른 티켓과 겹치면 23505 -> reject_ticket(id, 'duplicate')
create function public.approve_ticket(
  p_ticket_id uuid,
  p_movie_id uuid default null,
  p_chain text default null,
  p_theater text default null,
  p_screened_at timestamptz default null,
  p_seat text default null,
  p_screen text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ticket public.tickets;
  v_movie_id uuid;
  v_chain text;
  v_theater text;
  v_seat text;
  v_title text;
  v_poster_url text;
begin
  select * into v_ticket from public.tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'ticket_not_found';
  end if;
  if v_ticket.status <> 'pending' then
    raise exception 'not_pending (지금 상태: %)', v_ticket.status;
  end if;

  v_movie_id := coalesce(p_movie_id, v_ticket.movie_id);
  if v_movie_id is null then
    raise exception 'movie_required: p_movie_id로 movies 행의 id를 넘겨 주세요';
  end if;
  select title, poster_url into v_title, v_poster_url
  from public.movies where id = v_movie_id;
  if coalesce(v_poster_url, '') = '' then
    raise exception 'poster_required: movies 행의 poster_url을 먼저 채워 주세요 (없는 영화 id여도 이 에러)';
  end if;

  v_chain := coalesce(p_chain, v_ticket.chain);
  v_theater := coalesce(p_theater, v_ticket.theater);
  -- 3사는 constants/theaters.ts 표준 이름 그대로 (공백이 든 이름도 있음)
  if v_chain = 'etc' then
    v_theater := regexp_replace(v_theater, '\s', '', 'g');
  end if;

  v_seat := coalesce(p_seat, v_ticket.seat);
  if v_seat is null and coalesce(array_length(v_ticket.seats, 1), 0) = 1 then
    v_seat := v_ticket.seats[1];
  end if;
  if v_chain is null
    or v_theater is null
    or coalesce(p_screened_at, v_ticket.screened_at) is null
    or v_seat is null then
    raise exception 'fingerprint_required: 체인 · 극장 · 상영일시 · 좌석을 모두 정해 주세요';
  end if;

  update public.tickets
  set
    status = 'verified',
    movie_id = v_movie_id,
    chain = v_chain,
    theater = v_theater,
    screen = coalesce(p_screen, screen),
    screened_at = coalesce(p_screened_at, screened_at),
    seat = v_seat,
    -- 고친 좌석이 인식한 목록에 없으면 추가 (seat는 seats 안에 있어야 함)
    seats = case when v_seat = any (seats) then seats else array_append(seats, v_seat) end,
    reviewed_at = now(),
    verified_at = now()
  where id = p_ticket_id;

  if v_ticket.user_id is not null then
    insert into public.notifications (user_id, type, ticket_id, body)
    values (
      v_ticket.user_id,
      'ticket_approved',
      p_ticket_id,
      v_title || ' 티켓 확인이 끝났어요. 별점과 리뷰를 남기고 카드를 받아보세요.'
    );
  end if;
end;
$$;

revoke execute on function public.approve_ticket(uuid, uuid, text, text, timestamptz, text, text) from public, anon, authenticated;
grant execute on function public.approve_ticket(uuid, uuid, text, text, timestamptz, text, text) to service_role;

-- 2. 20261213100000 내용 그대로 + 카드를 안 받은 승인 티켓 제외
--    (verified인데 카드도 관람 리뷰도 없음 = 아직 안 받음. 탈퇴하면 user_id가 비워져서 원래 기준대로 파기)
create or replace function public.purge_expired_tickets()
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
      and not (t.status = 'verified' and t.user_id is not null)
      and t.image_path is null
      and not exists (select 1 from public.cards c where c.ticket_id = t.id)
      and not exists (select 1 from public.reviews r where r.ticket_id = t.id)
  );

  delete from public.tickets t
  where coalesce(t.screened_at, t.created_at) < now() - interval '1 year'
    and t.status <> 'pending'
    and not (t.status = 'verified' and t.user_id is not null)
    and t.image_path is null
    and not exists (select 1 from public.cards c where c.ticket_id = t.id)
    and not exists (select 1 from public.reviews r where r.ticket_id = t.id)
    and not exists (select 1 from public.notifications n where n.ticket_id = t.id);

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;
