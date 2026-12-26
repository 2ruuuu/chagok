-- 로그인 없이 둘러보기 (product.md): 영화 상세의 실관람 리뷰를 비로그인도 볼 수 있게
-- 20261224090000_review_hardening에서 막았던 anon 실행 권한을 되돌림 (처리방침 · 가입 동의서를 "누구나 볼 수 있어요"로 같이 바꿈)
-- 함수는 닉네임 · 사진 · 별점 · 본문 · 작성일 · 공감 수만 돌려주고 user_id는 안 내보냄, 비로그인이면 liked는 항상 false
-- 랭킹(rankings · ranking_runs)은 그대로 로그인한 사람만
grant execute on function public.get_movie_reviews(integer, text, integer, integer) to anon;
