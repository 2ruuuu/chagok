-- scripts/seed-demo.mjs로 넣은 시연용 데모 데이터 지우기
-- Supabase SQL Editor에서 실행 (데이터만 지우는 일회성 SQL)
-- 지우는 것: 데모 티켓(extracted.demo = true)과 그 카드 · 관람평, 데모 유저(user_metadata.chagok_demo = true)
-- 영화(movies)는 실제 영화 정보라 그대로 둠. 마지막에 랭킹을 다시 집계함
-- scripts/seed-tier-demo.mjs로 넣은 등급 데모(extracted.demo_set = 'tiers')도 demo = true라 같이 지워짐

begin;

delete from public.cards
where ticket_id in (select id from public.tickets where extracted ->> 'demo' = 'true');

delete from public.reviews
where ticket_id in (select id from public.tickets where extracted ->> 'demo' = 'true');

delete from public.tickets
where extracted ->> 'demo' = 'true';

-- profiles · rankings는 cascade로 같이 지워짐
delete from auth.users
where raw_user_meta_data ->> 'chagok_demo' = 'true';

commit;

select public.refresh_rankings();

-- ───── 등급 데모만 지우기 (seed-tier-demo.mjs) ─────
-- 위 전체 삭제 대신 이 부분만 주석 풀어서 실행
--
-- begin;
-- delete from public.cards
-- where ticket_id in (select id from public.tickets where extracted ->> 'demo_set' = 'tiers');
-- delete from public.reviews
-- where ticket_id in (select id from public.tickets where extracted ->> 'demo_set' = 'tiers');
-- delete from public.tickets
-- where extracted ->> 'demo_set' = 'tiers';
-- commit;
-- select public.refresh_rankings();
