"use server";

import { revalidatePath } from "next/cache";
import { RedirectType, redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

/**
 * 카드 삭제 = 휴지통으로 (trash_card, 30일 뒤 완전 삭제). 성공하면 컬렉션으로 replace (뒤로가기로 지운 카드에 안 돌아오게)
 * 휴지통 카드는 컬렉션 · 홈 · 마이 장수에서 바로 빠짐
 */
export const trashCard = async (
  cardId: string,
): Promise<{ error: string | null }> => {
  if (!z.uuid().safeParse(cardId).success) {
    return { error: "카드를 찾을 수 없어요." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims.sub) redirect("/login");

  const { data: trashed, error } = await supabase.rpc("trash_card", {
    p_card_id: cardId,
  });
  if (error) {
    console.error("[trash-card] 휴지통 이동 실패:", error.message);
    return { error: "삭제하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  if (trashed !== true) {
    return { error: "이미 삭제했거나 없는 카드예요." };
  }

  revalidatePath("/", "layout");
  redirect("/collection", RedirectType.replace);
};
