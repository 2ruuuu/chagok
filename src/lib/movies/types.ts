import type { StaticImageData } from "next/image";

/** 영화 포스터: TMDB 이미지 URL 또는 import한 이미지. 못 찾으면 null (빈 칸으로 그림) */
export type MoviePoster = StaticImageData | string | null;

/** 홈 "요즘 인기 있는 🔥" (KOBIS 일별 박스오피스) */
export type PopularMovie = {
  /** KOBIS 영화코드 */
  id: string;
  /** 포스터를 찾은 TMDB 영화 id (영화 상세 주소), 못 찾았으면 null */
  tmdbId: string | null;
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

/** 검색 결과 한 편 (TMDB 검색 + 상세). 모르는 값은 null · 빈 배열 (화면에서 그 줄을 숨김) */
export type MovieSearchResult = {
  /** TMDB 영화 id */
  id: string;
  title: string;
  poster: MoviePoster;
  /** 한국 개봉 연도 (없으면 TMDB 대표 개봉 연도) */
  year: number | null;
  /** 첫 번째 장르 */
  genre: string | null;
  /** 분 */
  runtime: number | null;
  director: string | null;
  /** 출연 상위 3명 */
  cast: string[];
  ageRating: AgeRating | null;
};

/** 영화 상세 (/movies/[TMDB id]). 모르는 값은 null · 빈 배열 (화면에서 숨기거나 "-") */
export type MovieDetail = {
  /** TMDB 영화 id */
  id: string;
  title: string;
  poster: MoviePoster;
  /** 한국 개봉 연도 (없으면 TMDB 대표 개봉 연도) */
  year: number | null;
  /** 제작 국가 첫 번째 (한국어 이름) */
  country: string | null;
  /** 첫 번째 장르 */
  genre: string | null;
  /** 분 */
  runtime: number | null;
  ageRating: AgeRating | null;
  /** 한국 개봉일 YYYY-MM-DD (없으면 TMDB 대표 개봉일) */
  releaseDate: string | null;
  overview: string | null;
  directors: string[];
  /** 출연 전체 (크레딧 순서) */
  cast: string[];
  /** 어제 박스오피스 순위, 1~10위 밖이면 null */
  boxOfficeRank: number | null;
  /** 누적 관객 수 (박스오피스 1~10위 안일 때만 알 수 있음) */
  audienceTotal: number | null;
};

/** 관람객 평점 (차곡 관람 리뷰 별점 평균) */
export type MovieRating = {
  /** 평균 별점 (소수 첫째 자리), 관람 리뷰가 없으면 null */
  average: number | null;
  count: number;
};

/** 실관람 리뷰 한 개 (get_movie_reviews). 작성자 id는 안 받음 */
export type MovieReview = {
  id: string;
  nickname: string;
  /** 프로필 사진 공개 URL, 없으면 null (기본 이미지) */
  avatarUrl: string | null;
  /** 1~5 */
  rating: number;
  body: string;
  createdAt: string;
  likeCount: number;
  /** 내가 공감했는지 (비로그인이면 false) */
  liked: boolean;
  /** 이 값을 조회한 시각 (ms). 그 뒤에 누른 공감이 있으면 그쪽을 보여줌 (LikeButton) */
  fetchedAt: number;
};
