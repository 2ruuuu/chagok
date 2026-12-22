"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// 휴지통 조회가 한 번에 최대 1000장이라(Supabase API 기본값) 전체 선택해도 이 안
const idsSchema = z.array(z.uuid()).min(1).max(1000);

type TrashActionResult = { error: string | null; count: number };

/** 복구 · 영구 삭제 공통: 로그인 확인 -> RPC (본인 휴지통 카드만 처리, 처리한 장수 반환) */
const runTrashRpc = async (
  rpc: "restore_cards" | "purge_cards",
  cardIds: string[],
  failMessage: string,
): Promise<TrashActionResult> => {
  const input = idsSchema.safeParse(cardIds);
  if (!input.success) return { error: failMessage, count: 0 };

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims.sub) redirect("/login");

  const { data, error } = await supabase.rpc(rpc, { p_card_ids: input.data });
  if (error) {
    console.error(`[trash] ${rpc} 실패:`, error.message);
    return { error: failMessage, count: 0 };
  }

  // 컬렉션 · 홈 · 마이 장수가 바뀜
  revalidatePath("/", "layout");
  return { error: null, count: typeof data === "number" ? data : 0 };
};

/** 휴지통 카드 복구 (컬렉션으로 돌아감) */
export const restoreCards = async (cardIds: string[]) =>
  runTrashRpc(
    "restore_cards",
    cardIds,
    "복구하지 못했어요. 잠시 후 다시 시도해 주세요.",
  );

/** 휴지통 카드 영구 삭제 (관람 리뷰 · 티켓 지문은 남음) */
export const purgeCards = async (cardIds: string[]) =>
  runTrashRpc(
    "purge_cards",
    cardIds,
    "삭제하지 못했어요. 잠시 후 다시 시도해 주세요.",
  );
