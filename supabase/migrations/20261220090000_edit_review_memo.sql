-- 관람평 · 카드 메모 수정 (카드 상세 ⋮ 메뉴, design-system.md 관람평 · 나의 감상 수정)
-- 본인 카드(휴지통 아님)만. 컬럼 update 권한을 주지 않고 함수로만 고침
--   -> 영화 · 티켓 · 좌석 · 인증번호 같은 다른 컬럼은 못 바꿈 (ticket-verify.md 원칙)
-- 반환값: 고쳤으면 true, 없는 카드 · 남의 카드 · 휴지통 카드면 false

-- 1. 관람평: 별점(1~5) + 본문(1~500자). 범위는 reviews의 check 제약이 막음
create function public.update_card_review(
  p_card_id uuid,
  p_rating smallint,
  p_body text
)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with updated as (
    update public.reviews r
    set rating = p_rating,
        body = btrim(p_body),
        updated_at = now()
    from public.cards c
    where c.id = p_card_id
      and c.user_id = (select auth.uid())
      and c.deleted_at is null
      and r.ticket_id = c.ticket_id
      and r.user_id = c.user_id
    returning r.id
  )
  select exists (select 1 from updated);
$$;

-- 2. 카드 메모: 비우면 null (마이 "나의 감상" 개수에서 빠짐). 500자 제한은 cards의 check 제약
create function public.update_card_memo(p_card_id uuid, p_memo text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with updated as (
    update public.cards
    set memo = nullif(btrim(p_memo), '')
    where id = p_card_id
      and user_id = (select auth.uid())
      and deleted_at is null
    returning id
  )
  select exists (select 1 from updated);
$$;

revoke execute on function public.update_card_review(uuid, smallint, text) from public, anon;
revoke execute on function public.update_card_memo(uuid, text) from public, anon;
grant execute on function public.update_card_review(uuid, smallint, text) to authenticated;
grant execute on function public.update_card_memo(uuid, text) to authenticated;
