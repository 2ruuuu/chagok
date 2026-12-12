-- 영화 상세 "관람객 평점": 차곡 관람평 별점 평균 · 개수 (design-system.md 영화 상세)
-- reviews는 본인 것만 조회라, 영화별 평균 · 개수만 꺼내는 함수로 공개 (누가 몇 점 줬는지는 안 보임)
-- 영화 상세 주소가 TMDB id라 movies.tmdb_id로 찾음 (같은 TMDB id에 KOBIS 행이 여러 개여도 합쳐서 셈)
-- 비로그인(랜딩에서 들어온 사람)도 볼 수 있게 anon에도 열어둠

create function public.get_movie_rating(p_tmdb_id integer)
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
    and p.nickname is not null; -- 실관람평 목록(get_movie_reviews)과 개수를 맞춤
$$;

revoke execute on function public.get_movie_rating(integer) from public;
grant execute on function public.get_movie_rating(integer) to anon, authenticated;
