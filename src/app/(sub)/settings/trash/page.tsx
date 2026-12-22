import { getTrashedCards, type TrashedCard } from "@/lib/cards/trash";
import { createClient } from "@/lib/supabase/server";
import TrashView from "./_components/TrashView";

/** TODO: 임시. 설정이 로그인 없이 열려 있는 동안 비로그인 화면 확인용 (proxy.ts 임시 공개 정리할 때 같이 삭제) */
const MOCK_TRASHED_CARDS: TrashedCard[] = [
  {
    id: "mock-1",
    title: "Hope",
    poster: null,
    deletedOn: "2026.10.05",
    daysLeft: 3,
  },
  {
    id: "mock-2",
    title: "Hope",
    poster: null,
    deletedOn: "2026.10.29",
    daysLeft: 27,
  },
  {
    id: "mock-3",
    title: "Hope",
    poster: null,
    deletedOn: "2026.11.01",
    daysLeft: 30,
  },
];

/**
 * 설정 > 휴지통: 카드 상세에서 삭제한 카드 (30일 보관, 매일 cron이 지난 카드 완전 삭제).
 * 반응형: (sub) 가운데 한 열, md부터 포스터 · 글자 · 여백 한 단계 크게, 선택 모드 아래 버튼 폭은 한 열 폭
 */
const TrashPage = async () => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;

  // 비로그인(proxy 임시 공개 중)이면 목데이터 (복구 · 영구 삭제를 누르면 /login)
  const cards = userId
    ? await getTrashedCards(supabase, userId)
    : MOCK_TRASHED_CARDS;

  return <TrashView initialCards={cards} />;
};

export default TrashPage;
