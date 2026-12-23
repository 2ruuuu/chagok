import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getMockRating, MOCK_REVIEWS_ENABLED } from "@/mocks/movie-reviews";
import { getBoxOffice, toAgeRating } from "./home";
import { getMovieDetailOrThrow, posterUrl } from "./tmdb";
import type { MovieDetail, MovieRating } from "./types";

/** get_movie_rating 결과 한 행 (DB 타입 생성 안 해서 직접 확인). avg는 numeric이라 문자열로 올 수 있음 */
const ratingRowSchema = z.object({
  average: z
    .union([z.number(), z.string()])
    .nullable()
    .transform((value) => (value === null ? null : Number(value))),
  review_count: z.number(),
});

const COUNTRY_NAMES = new Intl.DisplayNames(["ko"], { type: "region" });

/** 국가 코드 -> 한국어 이름. 시안 표기에 맞춰 KR은 "한국" (Intl은 "대한민국") */
const toCountryName = (code: string) => {
  if (code === "KR") return "한국";
  try {
    return COUNTRY_NAMES.of(code) ?? null;
  } catch {
    return null;
  }
};

/** YYYY-MM-DD -> 연도, 빈 값이면 null */
const toYear = (date: string | null | undefined) => {
  const year = Number(date?.slice(0, 4));
  return year > 0 ? year : null;
};

/**
 * 영화 상세: TMDB 상세(+감독 · 출연 · 한국 개봉 정보, 하루 캐시) + 어제 박스오피스 순위 · 누적 관객.
 * 박스오피스는 홈과 같은 데이터(KOBIS 1~10위)에서 TMDB id가 같은 영화를 찾음 -> 순위 밖이면 null.
 * TMDB에 없는 id면 null (화면에서 404), 요청 실패면 throw (불러오기 실패 화면)
 */
export const getMovieDetailPage = async (
  tmdbId: number,
): Promise<MovieDetail | null> => {
  const [detail, boxOffice] = await Promise.all([
    getMovieDetailOrThrow(tmdbId),
    getBoxOffice(),
  ]);
  if (!detail) return null;

  const ranked = boxOffice.movies.find(
    (movie) => movie.tmdbId === String(tmdbId),
  );
  const releaseDate = detail.release?.date ?? detail.releaseDate;

  return {
    id: String(tmdbId),
    title: detail.title,
    // 포스터 168px의 2~3배 화면에서 안 흐리게 w500
    poster: posterUrl(detail.posterPath)?.replace("/w342/", "/w500/") ?? null,
    year: toYear(releaseDate),
    country: detail.countries[0] ? toCountryName(detail.countries[0]) : null,
    // 박스오피스에 있으면 홈 · 인기 영화와 같은 KOBIS 값 (TMDB와 장르 · 상영시간이 달라서)
    genre: ranked?.genre ?? detail.genres[0] ?? null,
    runtime: ranked?.runtime ?? detail.runtime,
    ageRating: toAgeRating(detail.release?.certification ?? ""),
    releaseDate,
    overview: detail.overview,
    directors: detail.directors,
    cast: detail.cast,
    boxOfficeRank: ranked?.rank ?? null,
    audienceTotal: ranked?.audienceTotal ?? null,
  };
};

/** 관람객 평점: 차곡 관람 리뷰 별점 평균 (get_movie_rating). 실패하면 null (리뷰 0개와 구분) */
export const getMovieRating = async (
  tmdbId: number,
): Promise<MovieRating | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("get_movie_rating", { p_tmdb_id: tmdbId })
    .maybeSingle();
  if (error) {
    // 개발 서버 + db push 전: 화면 확인용 목데이터 (mocks/movie-reviews.ts)
    if (MOCK_REVIEWS_ENABLED) return getMockRating();
    console.error("[movie-rating] 평점 조회 실패:", error.message);
    return null;
  }
  const parsed = ratingRowSchema.safeParse(data);
  if (!parsed.success) {
    console.error("[movie-rating] 응답 형식이 다름:", parsed.error.issues[0]);
    return null;
  }
  return { average: parsed.data.average, count: parsed.data.review_count };
};
