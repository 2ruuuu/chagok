import Link from "next/link";
import { buttonVariants } from "@/components/button/Button";
import {
  REVIEW_PREVIEW_COUNT,
  type ReviewSortValue,
  withReviewSort,
} from "@/constants/review-sort";
import { cn } from "@/lib/cn";
import type { MovieReview } from "@/lib/movies/types";
import ReviewCard from "./ReviewCard";
import ReviewSortButton from "./ReviewSortButton";

const TITLE_ID = "movie-reviews-title";

interface MovieReviewsSectionProps {
  movieId: string;
  sort: ReviewSortValue;
  /** 정렬대로 앞에서 3개. 불러오기 실패면 null */
  reviews: MovieReview[] | null;
  /** 실관람 리뷰 전체 개수 (get_movie_rating). 불러오기 실패면 null */
  totalCount: number | null;
}

/**
 * 영화 상세 실관람 리뷰: 제목 + 정렬, 카드 3개, 4개 이상이면 [실관람 리뷰 전체보기].
 * 없으면 안내 한 줄 (정렬 · 전체보기 숨김)
 */
const MovieReviewsSection = ({
  movieId,
  sort,
  reviews,
  totalCount,
}: MovieReviewsSectionProps) => {
  const hasReviews = reviews !== null && reviews.length > 0;

  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2
          id={TITLE_ID}
          className="text-body1 font-semibold text-label-normal md:text-heading3"
        >
          실관람 리뷰
        </h2>
        {hasReviews && <ReviewSortButton sort={sort} />}
      </div>

      {reviews === null ? (
        <p className="text-body2 text-label-alternative">
          실관람 리뷰를 불러오지 못했어요
        </p>
      ) : !hasReviews ? (
        <p className="text-body2 text-label-alternative">
          아직 실관람 리뷰가 없어요
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-4">
            {reviews.map((review) => (
              <li key={review.id}>
                <ReviewCard review={review} />
              </li>
            ))}
          </ul>
          {/* 개수를 모르면 3개가 꽉 찼을 때 보여줌 */}
          {(totalCount === null
            ? reviews.length === REVIEW_PREVIEW_COUNT
            : totalCount > REVIEW_PREVIEW_COUNT) && (
            <Link
              href={withReviewSort(`/movies/${movieId}/reviews`, sort)}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              실관람 리뷰 전체보기
            </Link>
          )}
        </>
      )}
    </section>
  );
};

export default MovieReviewsSection;
