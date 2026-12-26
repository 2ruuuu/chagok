"use server";

import { z } from "zod";
import {
  type AdminActionResult,
  RETRY_ERROR,
  runAdminAction,
} from "../_data/run-admin-action";

/** 관람 리뷰를 영화 상세에서 가리거나 다시 보임. 쓴 사람의 기록에는 그대로 남음 */
export const setReviewHidden = async (
  reviewId: string,
  hidden: boolean,
): Promise<AdminActionResult> => {
  const parsed = z
    .object({ reviewId: z.guid(), hidden: z.boolean() })
    .safeParse({ reviewId, hidden });
  if (!parsed.success) return { error: RETRY_ERROR };
  return runAdminAction(
    "admin_set_review_hidden",
    { p_review_id: reviewId, p_hidden: hidden },
    { already_done: "이미 바뀌었거나 지워진 리뷰예요. 새로고침해 주세요." },
  );
};
