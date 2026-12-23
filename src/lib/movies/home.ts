import { daysBetween, kstDate } from "./date";
import { getDailyBoxOffice, getMovieInfo } from "./kobis";
import {
  discoverAllKoreanReleases,
  discoverKoreanReleases,
  getKoreanReleaseDate,
  getMovieDetail,
  posterUrl,
  searchPosterMovies,
  type TmdbMovie,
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

/** 공백 · 기호 차이는 무시 ("듄: 파트 3" = "듄 파트3") */
const normalizeTitle = (title: string) =>
  title.toLowerCase().replace(/[\s\p{P}\p{S}]/gu, "");

/** 한쪽 제목이 다른 쪽에 들어 있으면 같은 제목으로 봄 (부제 · "극장판"이 한쪽에만 붙는 경우) */
const isSameTitle = (a: string, b: string) => {
  const [x, y] = [normalizeTitle(a), normalizeTitle(b)];
  return x !== "" && y !== "" && (x.includes(y) || y.includes(x));
};

type KobisTitle = {
  title: string;
  titleEn: string;
  /** 개봉 연도 · 제작 연도 (모르면 빈 문자열). 재개봉작은 둘이 많이 다름 */
  openYear: string;
  productionYear: string;
};

/** TMDB 검색 결과가 이 영화인지: 제목이 같고 연도 차이가 1년 이하 (나라마다 개봉이 해를 넘기기도 해서) */
const isSameMovie = (movie: TmdbMovie, target: KobisTitle) => {
  const sameTitle = [target.title, target.titleEn].some(
    (title) =>
      isSameTitle(movie.title, title) ||
      isSameTitle(movie.original_title, title),
  );
  const movieYear = Number(movie.release_date.slice(0, 4));
  const years = [target.openYear, target.productionYear]
    .map(Number)
    .filter((year) => year > 0);
  if (!sameTitle) return false;
  // 어느 쪽이든 연도를 모르면 제목만으로
  if (!movieYear || years.length === 0) return true;
  return years.some((year) => Math.abs(year - movieYear) <= 1);
};

/**
 * KOBIS 영화 → TMDB 영화(포스터 · id). 한글 제목+연도 → 한글 제목 → 영문 제목 순으로 찾고,
 * 제목 · 연도가 맞는 것만 (제목만 비슷한 다른 영화의 포스터 · 상세로 이어지지 않게). 못 찾으면 둘 다 null
 */
const findTmdbMovie = async (target: KobisTitle) => {
  const { title, titleEn, openYear } = target;
  const searches: [title: string, year?: string][] = [
    ...(openYear ? [[title, openYear] as [string, string]] : []),
    [title],
    ...(titleEn ? [[titleEn] as [string]] : []),
  ];
  for (const [query, year] of searches) {
    const results = await searchPosterMovies(query, year);
    // 요청이 실패하면 더 찾지 않음 (늦은 응답을 여러 번 기다리지 않게)
    if (!results) break;
    const matches = results.filter((result) => isSameMovie(result, target));
    // 제목이 똑같은 것 먼저 ("호프"를 찾을 때 "호프 스프링즈"보다 "호프")
    const movie =
      matches.find(
        (match) => normalizeTitle(match.title) === normalizeTitle(title),
      ) ?? matches[0];
    if (movie) {
      return {
        poster: posterUrl(movie.poster_path),
        tmdbId: String(movie.id),
      };
    }
  }
  return { poster: null, tmdbId: null };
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
      const { poster, tmdbId } = await findTmdbMovie({
        title: item.movieNm,
        titleEn: info?.movieNmEn ?? "",
        openYear: openDt.slice(0, 4),
        productionYear: info?.prdtYear ?? "",
      });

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
 * 불러오기 실패면 null (개봉작이 없는 것과 구분)
 */
export const getUpcomingMovies = async (): Promise<UpcomingMovie[] | null> => {
  const today = kstDate();
  const releases = await discoverKoreanReleases(today, kstDate(UPCOMING_DAYS));
  if (!releases) return null;
  const candidates = releases.filter((movie) => movie.poster_path);

  let failedCount = 0;
  const movies = await Promise.all(
    candidates.map(async (movie) => {
      const releaseDate = await getKoreanReleaseDate(movie.id);
      if (releaseDate === undefined) failedCount += 1;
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

  if (failedCount > 0 && failedCount === candidates.length) return null;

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
 * TMDB 호출은 영화마다 한 번 (getMovieDetail, 하루 캐시). 불러오기 실패면 null (개봉작이 없는 것과 구분)
 */
export const getUpcomingMovieDetails = async (): Promise<
  UpcomingMovieDetail[] | null
> => {
  const today = kstDate();
  const releases = await discoverAllKoreanReleases(
    today,
    kstDate(UPCOMING_DAYS),
  );
  if (!releases) return null;
  const candidates = releases.filter((movie) => movie.poster_path);

  // 캐시가 빌 때(빌드 · 하루 1번) 상세 요청이 최대 100개라 TMDB 초당 한도(약 50)를 안 넘게 나눠서 보냄
  const details: Awaited<ReturnType<typeof getMovieDetail>>[] = [];
  for (let start = 0; start < candidates.length; start += DETAIL_BATCH_SIZE) {
    const batch = candidates.slice(start, start + DETAIL_BATCH_SIZE);
    details.push(
      ...(await Promise.all(batch.map((movie) => getMovieDetail(movie.id)))),
    );
  }

  if (details.length > 0 && details.every((detail) => detail === null)) {
    return null;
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
