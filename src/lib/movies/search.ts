import { toAgeRating } from "./home";
import { getMovieDetail, posterUrl, searchMovies } from "./tmdb";
import type { MovieSearchResult } from "./types";

/** 검색 결과는 상위 10편만 (영화마다 상세 요청이 한 번씩 더 나감) */
const SEARCH_LIMIT = 10;

/** YYYY-MM-DD -> 연도, 빈 값이면 null */
const toYear = (date: string | undefined) => {
  const year = Number(date?.slice(0, 4));
  return year > 0 ? year : null;
};

/**
 * 검색 화면: 영화 제목으로 TMDB 검색 -> 관련도순 상위 10편 + 관람등급 · 장르 · 러닝타임 · 감독 · 출연.
 * TMDB 호출은 검색 1번 + 영화마다 상세 1번 (둘 다 하루 캐시). 검색 요청이 실패하면 null (화면에서 다시 시도 안내)
 */
export const getMovieSearchResults = async (
  query: string,
): Promise<MovieSearchResult[] | null> => {
  const results = await searchMovies(query);
  if (!results) return null;

  const candidates = results.slice(0, SEARCH_LIMIT);
  const details = await Promise.all(
    candidates.map((movie) => getMovieDetail(movie.id)),
  );

  return candidates.map((candidate, index) => {
    const detail = details[index];
    return {
      id: String(candidate.id),
      title: detail?.title || candidate.title,
      poster: posterUrl(detail?.posterPath ?? candidate.poster_path),
      year: toYear(detail?.release?.date) ?? toYear(candidate.release_date),
      genre: detail?.genres[0] ?? null,
      runtime: detail?.runtime ?? null,
      director: detail?.directors[0] ?? null,
      cast: detail?.cast.slice(0, 3) ?? [],
      ageRating: toAgeRating(detail?.release?.certification ?? ""),
    };
  });
};
