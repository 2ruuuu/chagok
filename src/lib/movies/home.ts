import { daysBetween, kstDate } from "./date";
import { getDailyBoxOffice, getMovieInfo } from "./kobis";
import {
  discoverAllKoreanReleases,
  discoverKoreanReleases,
  getKoreanReleaseDate,
  getMovieDetail,
  posterUrl,
  searchMovie,
} from "./tmdb";
import type {
  AgeRating,
  BoxOffice,
  PopularMovie,
  UpcomingMovie,
  UpcomingMovieDetail,
} from "./types";

/** 곧 개봉: 오늘부터 며칠 뒤까지 · 최대 몇 편 */
const UPCOMING_DAYS = 30;
const UPCOMING_LIMIT = 10;
/** 곧 개봉 전체 페이지: 상세 정보를 한 번에 몇 편씩 받을지 */
const DETAIL_BATCH_SIZE = 20;

const toYmd = (date: string) => date.replaceAll("-", "");

const toNumber = (value: string) => {
  const number = Number.parseInt(value, 10);
  return Number.isNaN(number) ? null : number;
};

/** YYYYMMDD -> YYYY-MM-DD, 형식이 다르면 null */
const toDashedDate = (ymd: string) =>
  /^\d{8}$/.test(ymd)
    ? `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6)}`
    : null;

/** KOBIS 영화 → TMDB 영화(포스터 · id). 한글 제목+연도 → 한글 제목 → 영문 제목 순으로 찾음 */
const findTmdbMovie = async (title: string, titleEn: string, year: string) => {
  const movie =
    (year ? await searchMovie(title, year) : null) ??
    (await searchMovie(title)) ??
    (titleEn ? await searchMovie(titleEn, year || undefined) : null);
  return {
    poster: posterUrl(movie?.poster_path ?? null),
    tmdbId: movie ? String(movie.id) : null,
  };
};

/**
 * 어제 일별 박스오피스 1~10위 + 집계 날짜 (인기 영화 전체 보기 "YYYY.MM.DD 기준").
 * 새벽에는 어제 집계가 아직 없을 수 있어서 비어 있으면 그저께로.
 * 실패하면 빈 목록 · date null (화면에서 안내 문구)
 */
export const getBoxOffice = async (): Promise<BoxOffice> => {
  let date = kstDate(-1);
  let list = await getDailyBoxOffice(toYmd(date));
  if (list.length === 0) {
    date = kstDate(-2);
    list = await getDailyBoxOffice(toYmd(date));
  }

  const movies = await Promise.all(
    list.map(async (item) => {
      const info = await getMovieInfo(item.movieCd);
      const openDt = info?.openDt || item.openDt.replaceAll("-", "");
      const year = openDt.slice(0, 4) || info?.prdtYear || "";
      const { poster, tmdbId } = await findTmdbMovie(
        item.movieNm,
        info?.movieNmEn ?? "",
        year,
      );

      return {
        id: item.movieCd,
        tmdbId,
        rank: Number(item.rank),
        title: item.movieNm,
        poster,
        year: toNumber(year),
        openDate: toDashedDate(openDt),
        genre: info?.genres[0]?.genreNm ?? null,
        runtime: info ? toNumber(info.showTm) : null,
        audienceTotal: toNumber(item.audiAcc),
      } satisfies PopularMovie;
    }),
  );

  return { date: list.length > 0 ? date : null, movies };
};

/** 홈 "요즘 인기 있는 🔥" · 인증 · 카드 미리보기: 박스오피스 1~10위만 */
export const getPopularMovies = async (): Promise<PopularMovie[]> =>
  (await getBoxOffice()).movies;

/**
 * 홈 "곧 개봉해요 🎬": 한국 개봉일이 오늘~30일 뒤인 영화, 개봉일 가까운 순 최대 10편.
 * discover는 인기순으로 받고, 정확한 한국 개봉일은 영화마다 다시 확인 (D-N 계산용)
 */
export const getUpcomingMovies = async (): Promise<UpcomingMovie[]> => {
  const today = kstDate();
  const candidates = (
    await discoverKoreanReleases(today, kstDate(UPCOMING_DAYS))
  ).filter((movie) => movie.poster_path);

  const movies = await Promise.all(
    candidates.map(async (movie) => {
      const releaseDate = await getKoreanReleaseDate(movie.id);
      if (!releaseDate) return null;
      const daysLeft = daysBetween(today, releaseDate);
      if (daysLeft < 0 || daysLeft > UPCOMING_DAYS) return null;
      return {
        id: String(movie.id),
        title: movie.title,
        poster: posterUrl(movie.poster_path),
        releaseDate,
        daysLeft,
      } satisfies UpcomingMovie;
    }),
  );

  return movies
    .filter((movie) => movie !== null)
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, UPCOMING_LIMIT);
};

/**
 * TMDB 한국 관람등급 -> 5단계. 표기가 여러 가지라 글자로 봄 (All · 전체관람가 / 12 / 15 / 18 · 19 · 청소년관람불가 / Restricted Screening · 제한상영가)
 * 모르는 표기 · 빈 값이면 null (배지 안 보임)
 */
export const toAgeRating = (certification: string): AgeRating | null => {
  const value = certification.replaceAll(" ", "");
  if (!value) return null;
  if (/restricted|제한/i.test(value)) return "restricted";
  if (/all|전체/i.test(value)) return "all";
  if (/18|19|청소년|청불/.test(value)) return "18";
  if (/15/.test(value)) return "15";
  if (/12/.test(value)) return "12";
  return null;
};

/**
 * 곧 개봉하는 영화 페이지: 오늘~30일 안 한국 개봉작 전부 (홈은 10편), 개봉일 가까운 순 · 같은 날은 인기순.
 * 홈과 같은 기준 (포스터 없는 영화 빼고, 한국 개봉일은 영화마다 다시 확인) + 장르 · 러닝타임 · 감독 · 출연 · 줄거리 · 관람등급
 * TMDB 호출은 영화마다 한 번 (getMovieDetail, 하루 캐시)
 */
export const getUpcomingMovieDetails = async (): Promise<
  UpcomingMovieDetail[]
> => {
  const today = kstDate();
  const candidates = (
    await discoverAllKoreanReleases(today, kstDate(UPCOMING_DAYS))
  ).filter((movie) => movie.poster_path);

  // 캐시가 빌 때(빌드 · 하루 1번) 상세 요청이 최대 100개라 TMDB 초당 한도(약 50)를 안 넘게 나눠서 보냄
  const details: Awaited<ReturnType<typeof getMovieDetail>>[] = [];
  for (let start = 0; start < candidates.length; start += DETAIL_BATCH_SIZE) {
    const batch = candidates.slice(start, start + DETAIL_BATCH_SIZE);
    details.push(
      ...(await Promise.all(batch.map((movie) => getMovieDetail(movie.id)))),
    );
  }

  const movies = candidates.map((candidate, index) => {
    const detail = details[index];
    const releaseDate = detail?.release?.date;
    if (!detail || !releaseDate) return null;
    const daysLeft = daysBetween(today, releaseDate);
    if (daysLeft < 0 || daysLeft > UPCOMING_DAYS) return null;
    return {
      id: String(candidate.id),
      title: detail.title || candidate.title,
      // 카드가 160~285px이라 2~3배 화면에서 안 흐리게 w500
      poster:
        posterUrl(detail.posterPath ?? candidate.poster_path)?.replace(
          "/w342/",
          "/w500/",
        ) ?? null,
      releaseDate,
      daysLeft,
      genre: detail.genres[0] ?? null,
      runtime: detail.runtime,
      director: detail.directors[0] ?? null,
      cast: detail.cast.slice(0, 3),
      overview: detail.overview,
      ageRating: toAgeRating(detail.release?.certification ?? ""),
    } satisfies UpcomingMovieDetail;
  });

  // sort는 같은 값이면 순서를 유지 -> 같은 날 개봉은 discover 인기순 그대로
  return movies
    .filter((movie) => movie !== null)
    .sort((a, b) => a.daysLeft - b.daysLeft);
};
