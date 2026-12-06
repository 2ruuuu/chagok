import type { StaticImageData } from "next/image";

/** 영화 포스터: TMDB 이미지 URL 또는 import한 이미지. 못 찾으면 null (빈 칸으로 그림) */
export type MoviePoster = StaticImageData | string | null;

/** 홈 "요즘 인기 있는 🔥" (KOBIS 일별 박스오피스) */
export type PopularMovie = {
  /** KOBIS 영화코드 */
  id: string;
  rank: number;
  title: string;
  poster: MoviePoster;
  /** 개봉 연도 (개봉일이 없으면 제작 연도) */
  year: number | null;
  /** 한국 개봉일 YYYY-MM-DD, 없으면 null (인기 영화 전체 보기에서 씀) */
  openDate: string | null;
  genre: string | null;
  /** 분 */
  runtime: number | null;
  /** 누적 관객 수 (KOBIS audiAcc) */
  audienceTotal: number | null;
};

/** 일별 박스오피스: 집계 날짜 + 1~10위 */
export type BoxOffice = {
  /** 집계 날짜 YYYY-MM-DD (보통 어제). 못 불러오면 null */
  date: string | null;
  movies: PopularMovie[];
};

/** 홈 "곧 개봉해요 🎬" (TMDB 한국 개봉 예정작) */
export type UpcomingMovie = {
  /** TMDB 영화 id */
  id: string;
  title: string;
  poster: MoviePoster;
  /** 한국 개봉일 YYYY-MM-DD */
  releaseDate: string;
  /** 개봉까지 남은 날 (0이면 오늘 개봉 = D-Day) */
  daysLeft: number;
};

/**
 * 관람등급 (영화비디오법 제29조 5단계). 청소년관람불가는 이 법의 청소년(18세 미만) 기준이라 "18"
 * 아이콘: assets/icons/age-all · age-12 · age-15 · age-18 · age-restricted.svg
 */
export type AgeRating = "all" | "12" | "15" | "18" | "restricted";

/** 곧 개봉하는 영화 페이지 (홈 곧 개봉 + TMDB 상세). 모르는 값은 null · 빈 배열 (화면에서 그 줄을 숨김) */
export type UpcomingMovieDetail = UpcomingMovie & {
  /** 첫 번째 장르 */
  genre: string | null;
  /** 분 */
  runtime: number | null;
  director: string | null;
  /** 출연 상위 3명 */
  cast: string[];
  overview: string | null;
  ageRating: AgeRating | null;
};
