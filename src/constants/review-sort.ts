/**
 * 실관람 리뷰 정렬 (영화 상세 · 실관람 리뷰 전체보기). 첫 번째가 기본값 (URL에 sort가 없을 때)
 * 값은 get_movie_reviews의 p_sort와 같음, 같은 값이면 최신순
 */
export const REVIEW_SORT_OPTIONS = [
  { value: "latest", label: "최신순" },
  { value: "likes", label: "공감순" },
  { value: "rating_desc", label: "별점 높은순" },
  { value: "rating_asc", label: "별점 낮은순" },
] as const;

export type ReviewSortValue = (typeof REVIEW_SORT_OPTIONS)[number]["value"];

export const DEFAULT_REVIEW_SORT: ReviewSortValue =
  REVIEW_SORT_OPTIONS[0].value;

export const isReviewSortValue = (value: unknown): value is ReviewSortValue =>
  REVIEW_SORT_OPTIONS.some((option) => option.value === value);

/** 실관람 리뷰 전체보기에서 한 번에 불러오는 개수 */
export const REVIEW_PAGE_SIZE = 20;

/** 영화 상세에 보이는 실관람 리뷰 개수 (이보다 많으면 전체보기 버튼) */
export const REVIEW_PREVIEW_COUNT = 3;

/** 정렬을 붙인 주소. 기본값(최신순)은 쿼리에서 뺌 */
export const withReviewSort = (path: string, sort: ReviewSortValue) =>
  sort === DEFAULT_REVIEW_SORT ? path : `${path}?sort=${sort}`;
