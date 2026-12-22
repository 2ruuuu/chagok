import { notFound } from "next/navigation";
import { type CollectionCard, getMyCard } from "@/lib/cards/my-cards";
import { createClient } from "@/lib/supabase/server";

/** 수정할 내 카드. 남의 카드 · 없는 카드 · 휴지통 카드 · 비로그인이면 404 (카드 상세와 같은 규칙) */
export const getEditCard = async (cardId: string): Promise<CollectionCard> => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  const card = userId ? await getMyCard(supabase, userId, cardId) : null;

  if (!card) {
    notFound();
  }
  return card;
};
