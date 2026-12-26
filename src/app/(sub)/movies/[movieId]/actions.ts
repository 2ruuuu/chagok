"use server";

import { z } from "zod";
import { isReviewSortValue, REVIEW_PAGE_SIZE } from "@/constants/review-sort";
import { getMovieReviews } from "@/lib/movies/reviews";
import { createClient } from "@/lib/supabase/server";
import {
  MOCK_REVIEW_ID_PREFIX,
  MOCK_REVIEWS_ENABLED,
} from "@/mocks/movie-reviews";

const likeSchema = z.object({ reviewId: z.uuid(), liked: z.boolean() });

/**
 * 관람 리뷰 공감 켜기 · 끄기 (liked = 바꾼 뒤 상태). 비로그인이면 저장하지 않고 needsLogin (화면이 로그인할지 물어봄).
 * 성공하면 저장한 시각(savedAt)도 돌려줌 -> 화면이 조회한 값과 어느 쪽이 나중인지 비교 (LikeButton)
 * 이미 켜져 있는데 또 켜거나(23505) 없는 걸 지워도 결과는 같아서 에러로 안 봄
 */
export const toggleReviewLike = async (
  reviewId: string,
  liked: boolean,
): Promise<{
  error: string | null;
  savedAt?: number;
  needsLogin?: boolean;
}> => {
  const input = likeSchema.safeParse({ reviewId, liked });
  if (!input.success) return { error: "잠시 후 다시 시도해 주세요." };

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) return { error: null, needsLogin: true };

  // 목데이터 관람 리뷰는 DB에 없어서 저장 없이 성공으로 (하트가 바뀌는 것만 확인)
  if (
    MOCK_REVIEWS_ENABLED &&
    input.data.reviewId.startsWith(MOCK_REVIEW_ID_PREFIX)
  ) {
    return { error: null, savedAt: Date.now() };
  }

  const { error } = input.data.liked
    ? await supabase
        .from("review_likes")
        .insert({ review_id: input.data.reviewId, user_id: userId })
    : await supabase
        .from("review_likes")
        .delete()
        .eq("review_id", input.data.reviewId)
        .eq("user_id", userId);

  if (error && error.code !== "23505") {
    console.error("[review-like] 공감 저장 실패:", error.message);
    return { error: "잠시 후 다시 시도해 주세요." };
  }
  return { error: null, savedAt: Date.now() };
};

const moreSchema = z.object({
  tmdbId: z.number().int().positive(),
  offset: z.number().int().min(0),
});

/** 실관람 리뷰 전체보기: 스크롤 끝에서 다음 20개 */
export const loadMoreReviews = async (
  tmdbId: number,
  sort: string,
  offset: number,
) => {
  const input = moreSchema.safeParse({ tmdbId, offset });
  if (!input.success || !isReviewSortValue(sort)) {
    return { reviews: null };
  }
  const reviews = await getMovieReviews({
    tmdbId: input.data.tmdbId,
    sort,
    limit: REVIEW_PAGE_SIZE,
    offset: input.data.offset,
  });
  return { reviews };
};
