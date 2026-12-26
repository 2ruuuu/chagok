import {
  getMovieInfoOrThrow,
  type KobisMovieInfo,
  type KobisMovieListItem,
  LIST_PAGE_SIZE,
  type OpenYears,
  searchMovieListOrThrow,
} from "@/lib/movies/kobis";
import {
  getMovieCredits,
  getMovieDetailOrThrow,
  posterUrl,
  searchMovieOrThrow,
} from "@/lib/movies/tmdb";

/**
 * 티켓에 적힌 제목 + 관람일로 영화를 찾음 (4번 화면 영화 정보 + 대조)
 * 제목은 상영 표기("(디지털)" · "(2D자막)")를 떼고, 공백 · 기호를 빼고 정확히 같아야 함 (오독한 제목을 비슷한 영화로 잘못 붙이지 않게, 못 찾으면 검수)
 * 제작연도 · 등급 · 장르 · 국가 · 러닝타임은 KOBIS, 포스터 · 감독 · 출연은 TMDB (ticket-verify.md 4번 화면)
 */

// 개봉 전 시사회 · 유료 시사로 볼 수 있는 기간
const PREVIEW_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const CAST_COUNT = 3;
/** 개봉 연도로 좁혀도 많을 때 받아 볼 최대 쪽수. "사랑"처럼 이보다 많으면 고르지 않고 검수로 */
const MAX_LIST_PAGES = 5;

const normalizeTitle = (title: string) =>
  title.toLowerCase().replace(/[\s\p{P}\p{S}]/gu, "");

// 제목 앞뒤 괄호에 붙는 상영 표기. 괄호 안이 전부 이 말들일 때만 뗌 (제목의 일부인 괄호는 그대로)
const FORMAT_WORDS =
  /디지털|DIGITAL|2D|3D|4DX|MX4D|SUPER4D|수퍼4D|IMAX|아이맥스|SCREENX|스크린X|DOLBYCINEMA|DOLBYVISION|DOLBYATMOS|DOLBY|돌비시네마|돌비비전|돌비애트모스|돌비|ATMOS|애트모스|LASER|레이저|LED|SCREEN|HFR|4K|자막|더빙|우리말|한글|영어|무대인사|시네마톡|CGV|GV|회원|초청|유료|미리보기|시사회|시사|재개봉|SUB|DUB/g;

/** 괄호 안이 상영 표기뿐인지 */
const isFormatLabel = (text: string) =>
  text
    .toUpperCase()
    .replace(/[\s\p{P}\p{S}]/gu, "")
    .replace(FORMAT_WORDS, "") === "";

/** "오디세이(디지털)" -> "오디세이", "[IMAX] 호프 (자막)" -> "호프". 뗄 게 없으면 그대로 */
export const stripFormatLabels = (title: string) => {
  const stripped = title
    // 메가박스 "[025] 반짝이는 박수 소리"의 번호, "[F] 큐어"의 표시
    .replace(/^\s*\[(?:\d{3}|F)\]/, "")
    // 기획전 이름: 롯데 "애니열전 늑대아이", CGV "괴인(경기인디시네마 PICK)"
    .replace(/^\s*애니열전\s+/, "")
    .replace(/\([^()]*PICK\)/i, " ")
    .replace(/\(([^()]*)\)|\[([^[\]]*)\]/g, (whole, round, square) =>
      isFormatLabel(round ?? square) ? " " : whole,
    )
    // 괄호 없이 뒤에 붙은 표기: "조커-디지털(자막)", "Thor: The Dark World_4DX 3D"
    .replace(/[-_]([^-_]+)$/, (whole, label) =>
      isFormatLabel(label) ? " " : whole,
    )
    .replace(/\s+/g, " ")
    .trim();
  return stripped || title;
};

/**
 * KOBIS에 보낼 검색어. KOBIS는 적힌 글자가 그대로 들어간 제목만 찾아서 기호가 다르면 빈 결과가 옴
 * ("달짝지근해-7510" <-> "달짝지근해: 7510") -> 기호로 나눈 조각 중 가장 긴 것으로 넓게 찾고, 고르는 건 pickCandidate가 전체 제목으로
 */
const longestPart = (title: string) =>
  title
    .split(/[\p{P}\p{S}]+/u)
    .map((part) => part.trim())
    .reduce((longest, part) => (part.length > longest.length ? part : longest));

/** YYYYMMDD -> YYYY-MM-DD */
export const toIsoDate = (value: string) =>
  /^\d{8}$/.test(value)
    ? `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`
    : null;

export type MatchedMovie = {
  kobisCode: string;
  tmdbId: number | null;
  title: string;
  originalTitle: string;
  poster: string | null;
  productionYear: string;
  runtime: number | null;
  director: string;
  cast: string[];
  grade: string;
  /** 최초 개봉일 YYYY-MM-DD */
  releasedAt: string;
  country: string;
  genres: string[];
};

/** 관람일(YYYY-MM-DD)에 볼 수 있었던 영화 중 개봉일이 가장 가까운 것 */
const pickCandidate = (
  list: KobisMovieListItem[],
  title: string,
  date: string,
) => {
  const target = normalizeTitle(title);
  const watched = Date.parse(date);
  return list
    .filter(
      (movie) =>
        normalizeTitle(movie.movieNm) === target ||
        normalizeTitle(movie.movieNmEn) === target,
    )
    .map((movie) => ({ movie, openDate: toIsoDate(movie.openDt) }))
    .filter(
      (item): item is { movie: KobisMovieListItem; openDate: string } =>
        item.openDate !== null &&
        Date.parse(item.openDate) - PREVIEW_DAYS * DAY_MS <= watched,
    )
    .sort((a, b) => b.openDate.localeCompare(a.openDate))[0];
};

/** 범위 안의 영화를 전부 받음. 너무 많아 다 못 받으면 null */
const searchAllPages = async (query: string, openYears: OpenYears) => {
  const first = await searchMovieListOrThrow(query, { openYears });
  const pageCount = Math.ceil(first.total / LIST_PAGE_SIZE);
  if (pageCount > MAX_LIST_PAGES) return null;

  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, i) =>
      searchMovieListOrThrow(query, { openYears, page: i + 2 }),
    ),
  );
  return [first, ...rest].flatMap(({ movies }) => movies);
};

/**
 * 검색어로 찾아서 제목 · 관람일이 맞는 영화를 고름.
 * 짧은 제목("멘" 665편 · "돈" 350편)은 목록이 100편에서 잘림. 잘린 목록에서 고르면 못 찾거나
 * 옛날 같은 제목("돈" 2019년 티켓에 1950년 영화)을 잡음 -> 관람일 무렵 개봉한 영화부터, 없으면 그 전 영화에서 전부 받아 고름
 */
const searchCandidate = async (query: string, title: string, date: string) => {
  const { movies, total } = await searchMovieListOrThrow(query);
  if (total <= movies.length) return pickCandidate(movies, title, date);

  const from = Number(date.slice(0, 4)) - 1;
  const to = new Date(
    Date.parse(date) + PREVIEW_DAYS * DAY_MS,
  ).getUTCFullYear();
  for (const openYears of [{ from, to }, { to: from - 1 }]) {
    const all = await searchAllPages(query, openYears);
    // 다 못 봤으면 더 옛날 영화로 넘어가지 않음 (가까운 해에 같은 제목이 있을 수 있어서)
    if (!all) return undefined;
    const candidate = pickCandidate(all, title, date);
    if (candidate) return candidate;
  }
  return undefined;
};

/** TMDB에서 포스터 · 감독 · 출연. tmdbId를 넘기면 제목으로 찾지 않고 그 영화로 */
const findOnTmdb = async (
  info: KobisMovieInfo,
  openYear: string | undefined,
  tmdbId: number | undefined,
) => {
  if (tmdbId !== undefined) {
    const detail = await getMovieDetailOrThrow(tmdbId);
    return detail && { id: tmdbId, title: "", posterPath: detail.posterPath };
  }
  const movie =
    (await searchMovieOrThrow(info.movieNm, openYear)) ??
    (info.movieNmEn
      ? await searchMovieOrThrow(info.movieNmEn, openYear)
      : null);
  return (
    movie && {
      id: movie.id,
      title: movie.original_title,
      posterPath: movie.poster_path,
    }
  );
};

/**
 * KOBIS 영화 코드로 영화 정보 전부 (인식에서 고른 영화 · 관리자가 고른 영화). 요청이 실패하면 throw
 * 개봉하지 않은 영화(영화제 상영작 등)는 releasedAt이 null
 */
export const getMovieByCode = async (
  movieCd: string,
  {
    openDate: knownOpenDate,
    tmdbId,
  }: { openDate?: string; tmdbId?: number } = {},
): Promise<
  Omit<MatchedMovie, "releasedAt"> & { releasedAt: string | null }
> => {
  const info = await getMovieInfoOrThrow(movieCd);
  const openDate = knownOpenDate ?? toIsoDate(info.openDt);
  const tmdb = await findOnTmdb(info, openDate?.slice(0, 4), tmdbId);
  const credits = tmdb ? await getMovieCredits(tmdb.id) : null;
  const runtime = Number(info.showTm);

  return {
    kobisCode: info.movieCd,
    tmdbId: tmdb?.id ?? null,
    title: info.movieNm,
    originalTitle: info.movieNmEn || tmdb?.title || info.movieNm,
    poster: posterUrl(tmdb?.posterPath ?? null),
    productionYear: info.prdtYear,
    runtime: Number.isFinite(runtime) && runtime > 0 ? runtime : null,
    director: credits?.directors[0] ?? info.directors[0]?.peopleNm ?? "",
    cast: (credits?.cast.length
      ? credits.cast
      : info.actors.map((actor) => actor.peopleNm)
    ).slice(0, CAST_COUNT),
    grade: info.audits.at(-1)?.watchGradeNm ?? "",
    releasedAt: openDate,
    country: info.nations[0]?.nationNm ?? "",
    genres: info.genres.map((genre) => genre.genreNm),
  };
};

/** 못 찾으면 null -> 검수. KOBIS · TMDB 요청이 실패하면 throw -> 다시 시도 (있는 영화를 "없음"으로 처리하지 않게) */
export const findMovie = async (
  title: string,
  watchedDate: string,
): Promise<MatchedMovie | null> => {
  // 적힌 그대로 -> 상영 표기를 떼고 -> 기호로 나눈 조각으로 넓게 (셋 다 전체 제목이 같아야 인정)
  const stripped = stripFormatLabels(title);
  const searches = new Map([
    [title, title],
    [stripped, stripped],
  ]);
  const part = longestPart(stripped);
  if (part && !searches.has(part)) searches.set(part, stripped);

  let candidate: ReturnType<typeof pickCandidate> | undefined;
  for (const [query, name] of searches) {
    candidate = await searchCandidate(query, name, watchedDate);
    if (candidate) break;
  }
  if (!candidate) return null;

  const { openDate } = candidate;
  const details = await getMovieByCode(candidate.movie.movieCd, { openDate });
  return { ...details, releasedAt: openDate };
};
