import { z } from "zod";
import { requireEnv } from "@/lib/env";

/**
 * TMDB API v3 (서버에서만 호출, 토큰 노출 금지)
 * 비상업 용도로 발급받은 키 → 설정 화면 하단에 로고 + 출처 문구 필수
 */

const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

const DAY = 60 * 60 * 24;

/** 응답을 기다리는 시간. 곁들이는 내용은 짧게 (늦으면 화면 전체가 같이 기다려서), 꼭 필요한 조회는 길게 */
const SIDE_TIMEOUT_MS = 4_000;
const MAIN_TIMEOUT_MS = 10_000;

const movieListSchema = z.object({
  results: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      original_title: z.string(),
      poster_path: z.string().nullable(),
      /** YYYY-MM-DD 또는 빈 문자열 */
      release_date: z.string().optional().default(""),
    }),
  ),
  total_pages: z.number().optional().default(1),
});

const releaseDatesSchema = z.object({
  results: z.array(
    z.object({
      iso_3166_1: z.string(),
      release_dates: z.array(
        z.object({
          /** ISO 날짜시각 (2026-11-12T00:00:00.000Z) */
          release_date: z.string(),
          /** 1 프리미어, 2 제한 상영, 3 극장 개봉, 4 디지털, 5 실물, 6 TV */
          type: z.number(),
          /** 관람등급 (한국: All · 12 · 15 · 18 · Restricted Screening 등, 개봉 전엔 빈 경우 많음) */
          certification: z.string().optional().default(""),
        }),
      ),
    }),
  ),
});

const creditsSchema = z.object({
  cast: z.array(z.object({ name: z.string(), order: z.number() })),
  crew: z.array(z.object({ name: z.string(), job: z.string() })),
});

/** 영화 상세 + 크레딧 + 개봉 정보 (append_to_response로 한 번에) */
const movieDetailSchema = z.object({
  id: z.number(),
  title: z.string(),
  poster_path: z.string().nullable(),
  overview: z.string().nullable().optional(),
  /** 분, 개봉 전엔 0이나 null인 경우 많음 */
  runtime: z.number().nullable().optional(),
  genres: z
    .array(z.object({ name: z.string() }))
    .optional()
    .default([]),
  credits: creditsSchema.optional(),
  release_dates: releaseDatesSchema.optional(),
  /** TMDB 대표 개봉일 YYYY-MM-DD 또는 빈 문자열 (한국 개봉일이 없을 때 대신 씀) */
  release_date: z.string().optional().default(""),
  production_countries: z
    .array(z.object({ iso_3166_1: z.string() }))
    .optional()
    .default([]),
});

export type TmdbMovie = z.infer<typeof movieListSchema>["results"][number];

/** TMDB 요청. 없는 id(404)면 null, 그 밖의 실패(연결 · 시간 초과 · 응답 오류 · 형식 다름)는 throw */
const tmdbRequest = async <T extends z.ZodType>(
  path: string,
  params: Record<string, string>,
  schema: T,
  revalidate: number,
  timeoutMs = MAIN_TIMEOUT_MS,
): Promise<z.output<T> | null> => {
  const token = requireEnv(process.env.TMDB_ACCESS_TOKEN, "TMDB_ACCESS_TOKEN");
  const query = new URLSearchParams({ language: "ko-KR", ...params });
  const res = await fetch(`${BASE_URL}${path}?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`[tmdb] 응답 실패: ${path} ${res.status}`);
  const parsed = schema.safeParse(await res.json());
  if (!parsed.success) {
    throw new Error(`[tmdb] 응답 형식이 다름: ${path}`, {
      cause: parsed.error.issues[0],
    });
  }
  return parsed.data;
};

/** 곁들이는 내용용: 실패해도 화면 전체가 깨지지 않게 null (그 부분만 비고 로그 남김) */
const tmdbFetch = async <T extends z.ZodType>(
  path: string,
  params: Record<string, string>,
  schema: T,
  revalidate: number,
): Promise<z.output<T> | null> => {
  try {
    return await tmdbRequest(path, params, schema, revalidate, SIDE_TIMEOUT_MS);
  } catch (error) {
    console.error("[tmdb] 요청 실패:", path, error);
    return null;
  }
};

/** 포스터 경로 → 이미지 URL (w342: 홈 포스터 84~100px의 3배 정도) */
export const posterUrl = (path: string | null) =>
  path ? `${IMAGE_BASE_URL}/w342${path}` : null;

/** 제목(+연도)으로 검색. 포스터 있는 첫 결과. 요청 실패는 throw (티켓 인증: "영화 없음"과 구분) */
export const searchMovieOrThrow = async (title: string, year?: string) => {
  const data = await tmdbRequest(
    "/search/movie",
    { query: title, region: "KR", ...(year ? { year } : {}) },
    movieListSchema,
    DAY,
  );
  return data?.results.find((movie) => movie.poster_path) ?? null;
};

/** 제목(+연도)으로 검색한 결과 중 포스터 있는 것 전부 (박스오피스 연결: 제목 · 연도는 쓰는 쪽에서 대조). 요청 실패면 null */
export const searchPosterMovies = async (title: string, year?: string) => {
  const data = await tmdbFetch(
    "/search/movie",
    { query: title, region: "KR", ...(year ? { year } : {}) },
    movieListSchema,
    DAY,
  );
  return data?.results.filter((movie) => movie.poster_path) ?? null;
};

/** 제목(+연도)으로 검색. 요청이 실패해도 null (랜딩 포스터 등 곁들이는 내용) */
export const searchMovie = async (title: string, year?: string) => {
  try {
    return await searchMovieOrThrow(title, year);
  } catch (error) {
    console.error("[tmdb] 요청 실패: /search/movie", error);
    return null;
  }
};

/** 검색 화면: 제목으로 검색한 결과 전부 (TMDB 관련도순, 한 페이지 20편). 요청 실패면 null */
export const searchMovies = async (query: string) => {
  const data = await tmdbFetch(
    "/search/movie",
    { query, region: "KR", include_adult: "false" },
    movieListSchema,
    DAY,
  );
  return data?.results ?? null;
};

/** 한국 극장 개봉일이 from~to(YYYY-MM-DD) 사이인 영화, 인기순 20편. 요청 실패면 null */
export const discoverKoreanReleases = async (from: string, to: string) => {
  const data = await tmdbFetch(
    "/discover/movie",
    {
      region: "KR",
      with_release_type: "2|3", // 제한 상영 · 극장 개봉
      "release_date.gte": from,
      "release_date.lte": to,
      sort_by: "popularity.desc",
      include_adult: "false",
    },
    movieListSchema,
    6 * 60 * 60,
  );
  return data?.results ?? null;
};

/**
 * 한국 개봉 정보: 개봉일 YYYY-MM-DD (극장 개봉 → 제한 상영 순으로 가장 이른 날) + 관람등급 (적혀 있는 것, 없으면 빈 문자열)
 */
const koreanRelease = (
  data: z.output<typeof releaseDatesSchema> | null | undefined,
) => {
  const korea = data?.results.find((item) => item.iso_3166_1 === "KR");
  if (!korea) return null;
  const pick = (type: number) =>
    korea.release_dates
      .filter((item) => item.type === type)
      .sort((a, b) => a.release_date.localeCompare(b.release_date))[0];
  const release = pick(3) ?? pick(2);
  if (!release) return null;
  const certification =
    release.certification ||
    korea.release_dates.find((item) => item.certification)?.certification ||
    "";
  return { date: release.release_date.slice(0, 10), certification };
};

/** 한국 극장 개봉일 YYYY-MM-DD (극장 개봉 → 제한 상영 순으로 찾음). 없으면 null, 요청 실패면 undefined */
export const getKoreanReleaseDate = async (movieId: number) => {
  const data = await tmdbFetch(
    `/movie/${movieId}/release_dates`,
    {},
    releaseDatesSchema,
    DAY,
  );
  return data ? (koreanRelease(data)?.date ?? null) : undefined;
};

/** 크레딧 -> 감독 · 출연 (출연은 크레딧 순서대로) */
const toPeople = (data: z.output<typeof creditsSchema>) => ({
  directors: data.crew
    .filter((person) => person.job === "Director")
    .map((person) => person.name),
  cast: [...data.cast]
    .sort((a, b) => a.order - b.order)
    .map((person) => person.name),
});

/** 감독 · 출연 (출연은 크레딧 순서대로). 잘 안 바뀌어서 7일 캐시 */
export const getMovieCredits = async (movieId: number) => {
  const data = await tmdbFetch(
    `/movie/${movieId}/credits`,
    {},
    creditsSchema,
    7 * DAY,
  );
  return data ? toPeople(data) : null;
};

/**
 * 한국 극장 개봉일이 from~to(YYYY-MM-DD) 사이인 영화 전부 (곧 개봉하는 영화 페이지).
 * discover는 한 번에 20편이라 마지막 페이지까지 받되 최대 maxPages까지 (인기순이라 뒤쪽은 거의 안 알려진 영화). 첫 페이지부터 실패하면 null
 */
export const discoverAllKoreanReleases = async (
  from: string,
  to: string,
  maxPages = 5,
) => {
  const fetchPage = (page: number) =>
    tmdbFetch(
      "/discover/movie",
      {
        region: "KR",
        with_release_type: "2|3", // 제한 상영 · 극장 개봉
        "release_date.gte": from,
        "release_date.lte": to,
        sort_by: "popularity.desc",
        include_adult: "false",
        page: String(page),
      },
      movieListSchema,
      6 * 60 * 60,
    );

  const first = await fetchPage(1);
  if (!first) return null;
  const lastPage = Math.min(first.total_pages, maxPages);
  const rest = await Promise.all(
    Array.from({ length: lastPage - 1 }, (_, index) => fetchPage(index + 2)),
  );
  // 페이지마다 따로 캐시돼서 인기순이 바뀌면 같은 영화가 두 번 올 수 있음 -> id로 한 번만
  const seen = new Set<number>();
  return [first, ...rest]
    .flatMap((data) => data?.results ?? [])
    .filter((movie) => {
      if (seen.has(movie.id)) return false;
      seen.add(movie.id);
      return true;
    });
};

const toMovieDetail = (data: z.output<typeof movieDetailSchema>) => ({
  title: data.title,
  posterPath: data.poster_path,
  overview: data.overview?.trim() || null,
  runtime: data.runtime || null,
  genres: data.genres.map((genre) => genre.name),
  ...(data.credits ? toPeople(data.credits) : { directors: [], cast: [] }),
  release: koreanRelease(data.release_dates),
  releaseDate: data.release_date || null,
  /** 제작 국가 코드 (KR, US 등) */
  countries: data.production_countries.map((country) => country.iso_3166_1),
});

/** 상세(장르 · 러닝타임 · 줄거리) + 감독 · 출연 + 한국 개봉일 · 관람등급을 한 번에 */
const MOVIE_DETAIL_PARAMS = { append_to_response: "credits,release_dates" };

/**
 * 영화 정보 (곧 개봉하는 영화 페이지 · 검색): 여러 편 중 한 편이 실패해도 목록은 나오게 null.
 * 개봉 전이라 정보가 바뀔 수 있어서 하루 캐시
 */
export const getMovieDetail = async (movieId: number) => {
  const data = await tmdbFetch(
    `/movie/${movieId}`,
    MOVIE_DETAIL_PARAMS,
    movieDetailSchema,
    DAY,
  );
  return data ? toMovieDetail(data) : null;
};

/** 영화 정보가 주 내용인 화면 (영화 상세 · 실관람 리뷰 전체보기): 없는 영화만 null(404), 요청 실패는 throw(error.tsx) */
export const getMovieDetailOrThrow = async (movieId: number) => {
  const data = await tmdbRequest(
    `/movie/${movieId}`,
    MOVIE_DETAIL_PARAMS,
    movieDetailSchema,
    DAY,
  );
  return data ? toMovieDetail(data) : null;
};
