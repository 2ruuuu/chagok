import { createAdminClient } from "@/lib/supabase/admin-client";
import { getNicknames } from "./members";

export const REVIEW_PAGE_SIZE = 30;

/** 관람 리뷰, 최근 것부터. q는 본문에 들어간 글자 */
export const getReviews = async ({
  hiddenOnly,
  q,
  page,
}: {
  hiddenOnly: boolean;
  q: string;
  page: number;
}) => {
  const from = (page - 1) * REVIEW_PAGE_SIZE;
  let query = createAdminClient()
    .from("reviews")
    .select("id, user_id, rating, body, created_at, hidden_at, movies(title)", {
      count: "exact",
    });
  if (hiddenOnly) query = query.not("hidden_at", "is", null);
  // %와 _는 아무 글자나 뜻하는 기호라 글자 그대로 찾게
  if (q) query = query.ilike("body", `%${q.replace(/[\\%_]/g, "\\$&")}%`);

  const { data, error, count, status } = await query
    .order("created_at", { ascending: false })
    .order("id")
    .range(from, from + REVIEW_PAGE_SIZE - 1)
    .overrideTypes<
      {
        id: string;
        user_id: string;
        rating: number;
        body: string;
        created_at: string;
        hidden_at: string | null;
        movies: { title: string } | null;
      }[],
      { merge: false }
    >();
  // 마지막 쪽보다 뒤를 열면 416 -> 빈 목록으로
  if (error && status !== 416) {
    throw new Error(`리뷰 조회 실패: ${error.message}`);
  }

  const rows = data ?? [];
  const nicknames = await getNicknames(rows.map((row) => row.user_id));
  return {
    total: count ?? 0,
    reviews: rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      nickname: nicknames.get(row.user_id) ?? null,
      movieTitle: row.movies?.title ?? "",
      rating: row.rating,
      body: row.body,
      createdAt: row.created_at,
      hidden: row.hidden_at !== null,
    })),
  };
};
