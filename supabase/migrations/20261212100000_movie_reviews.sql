-- 영화 상세 · 실관람평 전체보기 (design-system.md 영화 상세)
-- 1. review_likes: 관람평 공감 (한 사람이 한 관람평에 한 번). 로그인한 사람이 본인 공감만 넣고 뺄 수 있음 (본인 관람평 공감도 됨)
-- 2. get_movie_reviews: 영화(TMDB id)의 관람평 목록 + 닉네임 · 사진 + 공감 수 + 내가 공감했는지
--    reviews · profiles는 본인 것만 조회라 security definer 함수로 필요한 칸만 꺼냄 (user_id는 안 내보냄)
--    비로그인도 볼 수 있게 anon에도 열어둠 (liked는 항상 false)

-- 1. review_likes
create table public.review_likes (
  review_id uuid not null references public.reviews (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (review_id, user_id)
);

create index review_likes_user_id_idx on public.review_likes (user_id);

alter table public.review_likes enable row level security;
grant select, insert, delete on public.review_likes to authenticated;

create policy "본인 공감 조회" on public.review_likes
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "본인 공감 추가" on public.review_likes
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "본인 공감 취소" on public.review_likes
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 2. get_movie_reviews
-- p_sort: latest(최신순) · likes(공감순) · rating_desc(별점 높은순) · rating_asc(별점 낮은순), 값이 같으면 최신순
-- 닉네임 없는 사람(가입 덜 끝남)은 뺌
create function public.get_movie_reviews(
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
  order by
    case when p_sort = 'likes' then coalesce(l.like_count, 0) end desc nulls last,
    case when p_sort = 'rating_desc' then r.rating end desc nulls last,
    case when p_sort = 'rating_asc' then r.rating end asc nulls last,
    r.created_at desc,
    r.id
  limit least(greatest(p_limit, 1), 50)
  offset greatest(p_offset, 0);
$$;

revoke execute on function public.get_movie_reviews(integer, text, integer, integer) from public;
grant execute on function public.get_movie_reviews(integer, text, integer, integer) to anon, authenticated;
