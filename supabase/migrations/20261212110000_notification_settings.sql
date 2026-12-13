-- 설정 > 서비스 알림 (design-system.md 서비스 알림)
-- 개봉 알림 · 랭킹 소식 · 리뷰 반응(공감) 받을지. 기본은 켜짐, 본인이 직접 바꿈
-- 아직 세 알림을 보내는 기능은 없음 -> 알림 보낼 때 이 값을 보고 보냄
-- 이벤트 · 혜택 알림은 따로 칸을 두지 않고 기존 marketing_agreed (record_signup_agreements로 바꿈)

alter table public.profiles
  add column notify_release boolean not null default true,  -- 개봉 알림 (알림 받기 한 영화가 개봉하는 날)
  add column notify_ranking boolean not null default true,  -- 랭킹 소식 (내 랭킹 변화 · 주간 랭킹)
  add column notify_review_like boolean not null default true; -- 리뷰 반응 (내 관람평에 공감)

-- 기존 "본인 프로필 수정" 정책 안에서 이 세 칸만 직접 수정 가능
grant update (notify_release, notify_ranking, notify_review_like)
  on public.profiles to authenticated;
