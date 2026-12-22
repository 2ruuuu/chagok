"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  type MemoEditValues,
  memoEditSchema,
  type ReviewEditValues,
  reviewEditSchema,
} from "./schemas";

type EditResult = { error: string | null };

const SAVE_ERROR = "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";

/**
 * 관람 리뷰 · 메모 수정 공통: 로그인 확인 -> RPC (본인 카드만, 휴지통 카드는 안 됨).
 * 다른 액션과 달리 redirect 안 함: 카드 상세로 "뒤로" 가야 방문 기록에 같은 화면이 안 쌓임 (useSaveEdit)
 */
const runEditRpc = async (
  rpc: "update_card_review" | "update_card_memo",
  cardId: string,
  params: Record<string, string | number>,
): Promise<EditResult> => {
  if (!z.uuid().safeParse(cardId).success) {
    return { error: "카드를 찾을 수 없어요." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims.sub) redirect("/login");

  const { data: updated, error } = await supabase.rpc(rpc, {
    p_card_id: cardId,
    ...params,
  });
  if (error) {
    console.error(`[card-edit] ${rpc} 실패:`, error.message);
    return { error: SAVE_ERROR };
  }
  if (updated !== true) {
    return { error: "삭제했거나 없는 카드예요." };
  }

  // 카드 상세 · 컬렉션 별점 · 영화 상세 실관람 리뷰 · 마이 나의 감상 개수가 바뀜
  revalidatePath("/", "layout");
  return { error: null };
};

/** 관람 리뷰(별점 · 관람 리뷰) 수정. 영화 상세의 평점 · 실관람 리뷰에도 바로 반영됨 */
export const updateReview = async (
  cardId: string,
  input: ReviewEditValues,
): Promise<EditResult> => {
  const parsed = reviewEditSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? SAVE_ERROR };
  }
  return runEditRpc("update_card_review", cardId, {
    p_rating: parsed.data.rating,
    p_body: parsed.data.body,
  });
};

/** 나의 감상(카드 메모) 수정. 비우고 저장하면 메모가 지워짐 */
export const updateMemo = async (
  cardId: string,
  input: MemoEditValues,
): Promise<EditResult> => {
  const parsed = memoEditSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? SAVE_ERROR };
  }
  return runEditRpc("update_card_memo", cardId, { p_memo: parsed.data.memo });
};
