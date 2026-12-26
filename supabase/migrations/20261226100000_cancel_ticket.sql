-- 인증 취소 (관리자 화면 티켓 상세, admin.md · 이용약관 제5조 · 제8조)
-- 1. tickets: 상태 canceled + 취소 이유. 티켓 지문은 풀려서 진짜 주인은 그 티켓으로 인증할 수 있음
-- 2. 우리가 잘못 확인한 게 아니면(중복 · 남의 티켓 · 위조) 같은 사람은 그 회차를 다시 인증 못 함
--    -> 막지 않으면 같은 사진을 다시 올리는 순간 자동 인증돼서 취소한 의미가 없음
-- 3. 알림 종류 ticket_canceled, 처리 기록 종류 ticket_canceled
-- 4. admin_cancel_ticket: 카드 · 관람 리뷰 삭제 + 알림 + 기록을 한 번에

-- 1. verified_at은 그대로 둠 (원본 사진 보관 기간 "카드 발급 후 90일"의 기준, daily-cleanup)
alter table public.tickets
  add column cancel_reason text
    check (cancel_reason in ('wrong_info', 'duplicate', 'not_owned', 'forged')),
  drop constraint tickets_status_check,
  add constraint tickets_status_check
    check (status in ('holding', 'pending', 'verified', 'rejected', 'released', 'canceled')),
  add constraint tickets_canceled_reason
    check ((status = 'canceled') = (cancel_reason is not null));

-- 2. 20261224090000과 같은 인덱스 + 취소된 티켓. 값이 겹치면 23505
drop index public.tickets_user_showtime_idx;
create unique index tickets_user_showtime_idx
  on public.tickets (user_id, chain, theater, screened_at)
  where (status in ('holding', 'pending', 'verified')
      or (status = 'canceled' and cancel_reason <> 'wrong_info'))
    and created_at >= timestamptz '2026-12-24 00:00:00+09';

drop index public.tickets_user_booking_idx;
create unique index tickets_user_booking_idx
  on public.tickets (
    user_id, chain, booking_number,
    (case when chain = 'etc' then theater else '' end)
  )
  where status in ('holding', 'pending', 'verified')
    or (status = 'canceled' and cancel_reason <> 'wrong_info');

-- 3.
alter table public.notifications
  drop constraint notifications_type_check,
  add constraint notifications_type_check
    check (type in ('ticket_approved', 'ticket_rejected', 'ticket_canceled', 'notice'));

alter table public.admin_logs
  drop constraint admin_logs_action_check,
  add constraint admin_logs_action_check check (action in (
    'ticket_approved', 'ticket_rejected', 'ticket_released', 'ticket_canceled', 'quota_reset',
    'inquiry_handled', 'inquiry_reopened',
    'notice_created', 'notice_updated', 'notice_deleted',
    'review_hidden', 'review_shown'
  ));

-- 4. 자동 인증 · 검수 승인 둘 다 취소할 수 있음. 카드를 휴지통이 아니라 바로 지우는 이유: 휴지통은 회원이 복구할 수 있음
--    관람 리뷰도 지움: "실관람" 리뷰인데 관람 인증이 없어진 것이라서. 공감은 cascade
--    랭킹은 다음 집계(00:00)부터 빠짐
create function public.admin_cancel_ticket(p_admin_id uuid, p_ticket_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ticket public.tickets;
  v_title text;
  v_reason text;
  v_had_card boolean;
  v_had_review boolean;
begin
  -- 문구는 constants/ticket-review.ts CANCEL_REASONS와 같게
  v_reason := case p_reason
    when 'wrong_info' then '티켓 정보를 잘못 확인했어요'
    when 'duplicate' then '이미 인증된 티켓이에요'
    when 'not_owned' then '본인이 관람한 티켓이 아니에요'
    when 'forged' then '사진이 수정된 티켓이에요'
  end;
  if v_reason is null then
    raise exception 'invalid_reason';
  end if;

  -- 카드 발급(issue_card)도 같은 줄을 잠금 -> 발급하는 도중에 취소해도 카드가 남지 않음
  select * into v_ticket from public.tickets where id = p_ticket_id for update;
  if not found or v_ticket.status <> 'verified' then
    raise exception 'not_verified';
  end if;

  delete from public.cards where ticket_id = p_ticket_id;
  v_had_card := found;
  delete from public.reviews where ticket_id = p_ticket_id;
  v_had_review := found;

  update public.tickets
  set status = 'canceled', cancel_reason = p_reason
  where id = p_ticket_id;

  select coalesce(m.title, v_ticket.movie_title, '제목 모름') into v_title
  from (select 1) as one
  left join public.movies m on m.id = v_ticket.movie_id;

  -- 탈퇴한 회원이면 알릴 사람이 없음
  if v_ticket.user_id is not null then
    insert into public.notifications (user_id, type, ticket_id, body)
    values (
      v_ticket.user_id,
      'ticket_canceled',
      p_ticket_id,
      v_title || ' 관람 인증이 취소됐어요. ' || v_reason || '. '
        || case
          when v_had_card and v_had_review then '받은 카드와 관람 리뷰도 지워졌어요. '
          when v_had_card then '받은 카드도 지워졌어요. '
          when v_had_review then '관람 리뷰도 지워졌어요. '
          else ''
        end
        || case
          when p_reason = 'wrong_info' then '번거롭지만 다시 인증해 주세요.'
          else '사실과 다르면 문의해 주세요.'
        end
    );
  end if;

  perform public.log_admin_action(
    p_admin_id, 'ticket_canceled', p_ticket_id, v_ticket.user_id,
    v_title || ' (' || v_reason || ')'
      || case
        when v_had_card and v_had_review then ', 카드 · 리뷰 지움'
        when v_had_card then ', 카드 지움'
        when v_had_review then ', 리뷰 지움'
        else ''
      end
  );
end;
$$;

revoke execute on function public.admin_cancel_ticket(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.admin_cancel_ticket(uuid, uuid, text) to service_role;
