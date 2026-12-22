-- 카드 휴지통 (design-system.md 휴지통)
-- 1. cards.deleted_at: 카드 상세에서 삭제하면 휴지통으로 (null = 컬렉션에 있음). 30일 지나면 완전 삭제
--    휴지통 카드는 컬렉션 · 홈 · 마이 장수 · 랭킹에서 바로 빠짐 (앱 조회는 deleted_at is null만)
--    관람평(reviews)은 카드와 따로 남음 (product.md), 티켓 지문도 남아서 같은 티켓 재인증 불가 (ticket-verify.md)
-- 2. trash_card · restore_cards · purge_cards: 본인 카드만, 시각은 서버가 정함 (컬럼 update 권한 안 줌)
-- 3. purge_expired_cards: 30일 지난 카드 완전 삭제, 매일 랭킹 cron(/api/cron/rankings)에서 같이 부름 (service_role만)
-- 4. refresh_rankings: 휴지통 카드 빼고 셈 (20261123100000 내용 그대로 + deleted_at 조건)

-- 1. cards.deleted_at
alter table public.cards add column deleted_at timestamptz;

create index cards_trash_idx on public.cards (user_id, deleted_at)
  where deleted_at is not null;

-- 2. 휴지통으로 · 복구 · 영구 삭제
create function public.trash_card(p_card_id uuid)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with updated as (
    update public.cards
    set deleted_at = now()
    where id = p_card_id
      and user_id = (select auth.uid())
      and deleted_at is null
    returning id
  )
  select exists (select 1 from updated);
$$;

-- 30일이 지났는데 아직 cron이 안 돈 카드는 복구 안 됨 (화면에도 안 보임)
create function public.restore_cards(p_card_ids uuid[])
returns integer
language sql
security definer
set search_path = ''
as $$
  with updated as (
    update public.cards
    set deleted_at = null
    where id = any (p_card_ids)
      and user_id = (select auth.uid())
      and deleted_at is not null
      and deleted_at > now() - interval '30 days'
    returning id
  )
  select count(*)::integer from updated;
$$;

create function public.purge_cards(p_card_ids uuid[])
returns integer
language sql
security definer
set search_path = ''
as $$
  with deleted as (
    delete from public.cards
    where id = any (p_card_ids)
      and user_id = (select auth.uid())
      and deleted_at is not null
    returning id
  )
  select count(*)::integer from deleted;
$$;

revoke execute on function public.trash_card(uuid) from public, anon;
revoke execute on function public.restore_cards(uuid[]) from public, anon;
revoke execute on function public.purge_cards(uuid[]) from public, anon;
grant execute on function public.trash_card(uuid) to authenticated;
grant execute on function public.restore_cards(uuid[]) to authenticated;
grant execute on function public.purge_cards(uuid[]) to authenticated;

-- 3. 30일 지난 카드 완전 삭제
create function public.purge_expired_cards()
returns integer
language sql
security definer
set search_path = ''
as $$
  with deleted as (
    delete from public.cards
    where deleted_at is not null
      and deleted_at <= now() - interval '30 days'
    returning id
  )
  select count(*)::integer from deleted;
$$;

revoke execute on function public.purge_expired_cards() from public, anon, authenticated;
grant execute on function public.purge_expired_cards() to service_role;

-- 4. 랭킹: 휴지통 카드 빼고 셈
create or replace function public.refresh_rankings()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_until timestamptz :=
    date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
  v_last timestamptz;
  v_prev_until timestamptz;
  v_prev jsonb; -- { user_id: 지난 순위 }
begin
  select counted_until, prev_counted_until into v_last, v_prev_until
  from public.ranking_runs;

  if v_last is not null and v_last = v_until then
    -- 같은 기준으로 다시 집계: 지난 순위 · 지난 기준 그대로
    select coalesce(jsonb_object_agg(user_id, prev_rank), '{}') into v_prev
    from public.rankings;
  else
    -- 새 날: 지금 순위가 지난 순위가 됨
    select coalesce(jsonb_object_agg(user_id, rank), '{}') into v_prev
    from public.rankings;
    v_prev_until := v_last;
  end if;

  delete from public.rankings where true;

  insert into public.rankings (user_id, rank, card_count, reached_at, nickname, avatar_path, prev_rank)
  select
    c.user_id,
    rank() over (order by count(*) desc),
    count(*),
    max(c.created_at),
    p.nickname,
    p.avatar_path,
    (v_prev ->> c.user_id::text)::integer
  from public.cards c
  join public.profiles p on p.id = c.user_id
  where c.created_at < v_until
    and c.deleted_at is null
    and p.nickname is not null
  group by c.user_id, p.nickname, p.avatar_path;

  insert into public.ranking_runs (id, counted_until, ranked_count, prev_counted_until)
  values (true, v_until, (select count(*) from public.rankings), v_prev_until)
  on conflict (id) do update
    set counted_until = excluded.counted_until,
        ranked_count = excluded.ranked_count,
        prev_counted_until = excluded.prev_counted_until,
        updated_at = now();
end;
$$;
