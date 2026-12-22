import PageHeader from "@/components/page-header/PageHeader";
import { getMyCardCounts } from "@/lib/cards/my-cards";
import { createClient } from "@/lib/supabase/server";
import WithdrawForm from "./_components/WithdrawForm";

/** TODO: 임시. 설정이 로그인 없이 열려 있는 동안 비로그인 화면 확인용 (proxy.ts 임시 공개 정리할 때 같이 삭제) */
const MOCK_RECORD = { cardCount: 8, rank: 118 };

/** 사라지는 기록: 모은 카드(휴지통 빼고, 마이의 보유 카드와 같은 수) · 마지막 집계 순위(없으면 null) */
const getMyRecord = async () => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) return MOCK_RECORD;

  const [{ cardCount }, ranking] = await Promise.all([
    getMyCardCounts(supabase, userId),
    supabase
      .from("rankings")
      .select("rank")
      .eq("user_id", userId)
      .maybeSingle<{ rank: number }>(),
  ]);
  if (ranking.error) {
    console.error("[withdraw] 순위 조회 실패", ranking.error);
  }
  return { cardCount, rank: ranking.data?.rank ?? null };
};

/**
 * 설정 > 연결된 계정 > 탈퇴하기: 안내 · 사라지는 기록 · 이유(선택) · 동의 -> 확인 창 -> 완료 화면(/withdrawn).
 * 반응형(시안 없음): (sub) 가운데 한 열, md부터 설정 화면처럼 글자 · 여백 한 단계 크게
 */
const WithdrawPage = async () => {
  const { cardCount, rank } = await getMyRecord();

  return (
    <>
      <PageHeader
        title="탈퇴하기"
        back={{ fallback: "/settings/connected-accounts" }}
      />
      <WithdrawForm cardCount={cardCount} rank={rank} />
    </>
  );
};

export default WithdrawPage;
