import { z } from "zod";
import type { ReviewSortValue } from "@/constants/review-sort";
import { getAvatarUrl } from "@/lib/avatar";
import { createClient } from "@/lib/supabase/server";
import { getMockReviews, MOCK_REVIEWS_ENABLED } from "@/mocks/movie-reviews";
import type { MovieReview } from "./types";

/** get_movie_reviews 결과 (DB 타입 생성 안 해서 직접 확인) */
const reviewRowSchema = z.object({
  id: z.string(),
  nickname: z.string(),
  avatar_path: z.string().nullable(),
  rating: z.number(),
  body: z.string(),
  created_at: z.string(),
  like_count: z.number(),
  liked: z.boolean(),
});

/**
 * 영화(TMDB id)의 실관람 리뷰 (get_movie_reviews, 닉네임 · 사진 · 공감 수 · 내가 공감했는지).
 * 로그인 세션을 그대로 넘겨서 liked가 나한테 맞게 옴. 실패하면 null
 */
export const getMovieReviews = async ({
  tmdbId,
  sort,
  limit,
  offset = 0,
}: {
  tmdbId: number;
  sort: ReviewSortValue;
  limit: number;
  offset?: number;
}): Promise<MovieReview[] | null> => {
  const supabase = await createClient();
  const fetchedAt = Date.now();
  const { data, error } = await supabase.rpc("get_movie_reviews", {
    p_tmdb_id: tmdbId,
    p_sort: sort,
    p_limit: limit,
    p_offset: offset,
  });
  if (error) {
    // 개발 서버 + db push 전: 화면 확인용 목데이터 (mocks/movie-reviews.ts)
    if (MOCK_REVIEWS_ENABLED) return getMockReviews(sort, limit, offset);
    console.error("[movie-reviews] 실관람 리뷰 조회 실패:", error.message);
    return null;
  }
  const parsed = z.array(reviewRowSchema).safeParse(data);
  if (!parsed.success) {
    console.error("[movie-reviews] 응답 형식이 다름:", parsed.error.issues[0]);
    return null;
  }
  return parsed.data.map((row) => ({
    id: row.id,
    nickname: row.nickname,
    avatarUrl: getAvatarUrl(row.avatar_path),
    rating: row.rating,
    body: row.body,
    createdAt: row.created_at,
    likeCount: row.like_count,
    liked: row.liked,
    fetchedAt,
  }));
};
