import { redirect } from "next/navigation";
import { getTrashedCards } from "@/lib/cards/trash";
import { createClient } from "@/lib/supabase/server";
import TrashView from "./_components/TrashView";

/**
 * 설정 > 휴지통: 카드 상세에서 삭제한 카드 (30일 보관, 매일 cron이 지난 카드 완전 삭제).
 * 반응형: (sub) 가운데 한 열, md부터 포스터 · 글자 · 여백 한 단계 크게, 선택 모드 아래 버튼 폭은 한 열 폭
 */
const TrashPage = async () => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) redirect("/login");

  const cards = await getTrashedCards(supabase, userId);

  return <TrashView initialCards={cards} />;
};

export default TrashPage;
