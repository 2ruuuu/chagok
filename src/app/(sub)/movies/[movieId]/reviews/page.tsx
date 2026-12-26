import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/page-header/PageHeader";
import {
  DEFAULT_REVIEW_SORT,
  isReviewSortValue,
  REVIEW_PAGE_SIZE,
} from "@/constants/review-sort";
import { getMovieRating } from "@/lib/movies/detail";
import { getMovieReviews } from "@/lib/movies/reviews";
import { getMovieDetailOrThrow } from "@/lib/movies/tmdb";
import MovieDetailCta from "../_components/MovieDetailCta";
import ReviewSortButton from "../_components/ReviewSortButton";
import ReviewList from "./_components/ReviewList";

/** 회원이 쓴 관람 리뷰가 있어서 검색 결과에는 안 나오게 (로그인 없이 볼 수는 있음, privacy.md) */
export const metadata: Metadata = { robots: { index: false } };

/**
 * 실관람 리뷰 전체보기 (/movies/[TMDB id]/reviews): 헤더 영화 제목, "실관람 리뷰 N" + 정렬, 스크롤하면 20개씩 더, 하단 고정 버튼.
 * 정렬은 영화 상세에서 고른 걸 이어받음 (?sort=)
 */
const MovieReviewsPage = async ({
  params,
  searchParams,
}: PageProps<"/movies/[movieId]/reviews">) => {
  const [{ movieId }, { sort: sortParam }] = await Promise.all([
    params,
    searchParams,
  ]);
  const tmdbId = Number(movieId);
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) notFound();
  const sort = isReviewSortValue(sortParam) ? sortParam : DEFAULT_REVIEW_SORT;

  const [movie, rating, reviews] = await Promise.all([
    getMovieDetailOrThrow(tmdbId),
    getMovieRating(tmdbId),
    getMovieReviews({ tmdbId, sort, limit: REVIEW_PAGE_SIZE }),
  ]);
  if (!movie) notFound();

  return (
    <>
      <PageHeader
        title={movie.title}
        back={{ fallback: `/movies/${movieId}` }}
        centerTitleOnDesktop
      />

      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-body1 font-semibold text-label-normal md:text-heading3">
          실관람 리뷰{rating && ` ${rating.count.toLocaleString("ko-KR")}`}
        </h2>
        {reviews && reviews.length > 0 && <ReviewSortButton sort={sort} />}
      </div>

      <div className="mt-4 flex flex-col">
        {reviews === null ? (
          <p className="text-body2 text-label-alternative">
            실관람 리뷰를 불러오지 못했어요
          </p>
        ) : reviews.length === 0 ? (
          <p className="text-body2 text-label-alternative">
            아직 실관람 리뷰가 없어요
          </p>
        ) : (
          // 정렬이 바뀌면 목록을 처음부터 다시
          <ReviewList
            key={sort}
            tmdbId={tmdbId}
            sort={sort}
            initialReviews={reviews}
          />
        )}
      </div>

      <MovieDetailCta />
    </>
  );
};

export default MovieReviewsPage;
