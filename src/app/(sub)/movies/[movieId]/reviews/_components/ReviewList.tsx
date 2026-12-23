"use client";

import { useEffect, useRef, useState } from "react";
import {
  REVIEW_PAGE_SIZE,
  type ReviewSortValue,
} from "@/constants/review-sort";
import type { MovieReview } from "@/lib/movies/types";
import ReviewCard from "../../_components/ReviewCard";
import ReviewCardSkeleton from "../../_components/ReviewCardSkeleton";
import { loadMoreReviews } from "../../actions";

interface ReviewListProps {
  tmdbId: number;
  sort: ReviewSortValue;
  /** 서버에서 받은 첫 20개 */
  initialReviews: MovieReview[];
}

/**
 * 실관람 리뷰 전체 목록. 바닥 근처(아래 400px 전)에 오면 다음 20개를 불러옴 (불러오는 동안 빈 카드 2개).
 * 20개보다 적게 오면 끝. 정렬이 바뀌면 page에서 key로 새로 그림
 * 다음 요청 위치는 화면 개수가 아니라 서버에서 받은 개수로 셈 -> 새 관람 리뷰로 목록이 밀려 중복만 와도 같은 페이지를 반복 요청하지 않음
 */
const ReviewList = ({ tmdbId, sort, initialReviews }: ReviewListProps) => {
  const [reviews, setReviews] = useState(initialReviews);
  const [hasMore, setHasMore] = useState(
    initialReviews.length === REVIEW_PAGE_SIZE,
  );
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  // 같은 offset을 두 번 부르지 않게 (관찰자가 연달아 불러도)
  const loadingRef = useRef(false);
  // 지금까지 서버에서 받은 개수 (중복을 걸러도 줄지 않음) = 다음 요청 offset
  const offsetRef = useRef(initialReviews.length);

  const loadMore = async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setFailed(false);
    // 연결이 끊기면 액션이 에러를 던짐 -> 조회 실패(null)와 똑같이 [다시 시도]
    const { reviews: next } = await loadMoreReviews(
      tmdbId,
      sort,
      offsetRef.current,
    ).catch(() => ({ reviews: null }));
    if (next === null) {
      setFailed(true);
    } else {
      offsetRef.current += next.length;
      // 그사이 새 관람 리뷰가 생겨 밀린 경우 같은 관람 리뷰가 두 번 오지 않게
      setReviews((current) => {
        const seen = new Set(current.map((review) => review.id));
        return [...current, ...next.filter((review) => !seen.has(review.id))];
      });
      setHasMore(next.length === REVIEW_PAGE_SIZE);
    }
    setLoading(false);
    loadingRef.current = false;
  };

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || failed) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) loadMore();
      },
      { rootMargin: "0px 0px 400px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  });

  return (
    <>
      <ul className="flex flex-col gap-4">
        {reviews.map((review) => (
          <li key={review.id}>
            <ReviewCard review={review} />
          </li>
        ))}
      </ul>
      {loading && (
        <div className="mt-4 flex flex-col gap-4">
          <output className="sr-only">실관람 리뷰를 더 불러오고 있어요</output>
          <ReviewCardSkeleton />
          <ReviewCardSkeleton />
        </div>
      )}
      {failed && (
        <button
          type="button"
          onClick={loadMore}
          className="mt-4 cursor-pointer self-center rounded-xs text-label2 text-label-alternative underline outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
        >
          불러오지 못했어요. 다시 시도
        </button>
      )}
      {hasMore && <div ref={sentinelRef} aria-hidden className="h-px" />}
    </>
  );
};

export default ReviewList;
