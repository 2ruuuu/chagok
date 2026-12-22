import Image from "next/image";
import Link from "next/link";
import ChevronLeftIcon from "@/assets/icons/chevron-left-white.svg";
import ChevronRightIcon from "@/assets/icons/chevron-right-gray.svg";
import EmptyState from "@/components/empty-state/EmptyState";
import PageHeader from "@/components/page-header/PageHeader";
import ReturnToast from "@/components/return-toast/ReturnToast";
import { type CollectionCard, getMyCards } from "@/lib/cards/my-cards";
import { createClient } from "@/lib/supabase/server";
import PageTabs from "./_components/PageTabs";
import RecordItem from "./_components/RecordItem";

type RecordTab = "memo" | "review";

const MEMO_HREF = "/my/records";
const UNWRITTEN_HREF = "/my/records?view=unwritten";

const TABS: { id: RecordTab; label: string; href: string }[] = [
  { id: "memo", label: "나의 감상", href: MEMO_HREF },
  { id: "review", label: "관람 리뷰", href: "/my/records?tab=review" },
];

const BAR_CLASS =
  "mt-5 flex h-12 items-center gap-1.5 rounded-lg text-body2 text-neutral-10 outline-none transition-colors focus-visible:outline-2 focus-visible:outline-primary-40 md:h-14 md:text-body1";

/** 관람일 최신순 (같은 날이면 늦은 회차 먼저) */
const byWatchedAt = (a: CollectionCard, b: CollectionCard) =>
  `${b.watchedAt} ${b.showtime}`.localeCompare(`${a.watchedAt} ${a.showtime}`);

/**
 * 나의 기록 (시안 2026-12-21): 나의 감상(기본) · 관람 리뷰(?tab=review)
 * - 나의 감상 안에서 "감상을 남기지 않은 카드"(?view=unwritten)로 바꿔 볼 수 있음
 * - 줄을 누르면 수정 화면, 저장하면 이 목록으로 돌아와 안내 (useSaveEdit의 back)
 * - 탭 · 보기 이동은 전부 replace라 헤더 뒤로가기는 한 번에 마이로
 */
const MyRecordsPage = async ({ searchParams }: PageProps<"/my/records">) => {
  const { tab: tabParam, view } = await searchParams;
  const tab: RecordTab = tabParam === "review" ? "review" : "memo";
  const showsUnwritten = tab === "memo" && view === "unwritten";

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  const cards = userId
    ? (await getMyCards(supabase, userId)).sort(byWatchedAt)
    : [];

  const written = cards.filter((card) => card.comment);
  const unwritten = cards.filter((card) => !card.comment);
  const reviewed = cards.filter((card) => card.review);

  const list = {
    review: {
      cards: reviewed,
      count: `리뷰 ${reviewed.length}개`,
      empty: "아직 남긴 관람 리뷰가 없어요",
    },
    written: {
      cards: written,
      count: `감상 ${written.length}개`,
      empty: "아직 남긴 감상이 없어요",
    },
    unwritten: {
      cards: unwritten,
      count: `카드 ${unwritten.length}장`,
      empty: "모든 카드에 감상을 남겼어요",
    },
  }[tab === "review" ? "review" : showsUnwritten ? "unwritten" : "written"];

  return (
    <>
      <PageHeader title="나의 기록" back={{ fallback: "/my" }} />
      <PageTabs
        idPrefix="records"
        label="기록 종류"
        tabs={TABS}
        current={tab}
      />

      <div
        role="tabpanel"
        id={`records-panel-${tab}`}
        aria-labelledby={`records-tab-${tab}`}
        className="flex flex-1 flex-col"
      >
        {cards.length === 0 ? (
          <EmptyState message="아직 모은 카드가 없어요" />
        ) : (
          <>
            <div className="mt-8 flex justify-between gap-3 text-caption1 text-neutral-50 md:text-body3">
              <p>{list.count}</p>
              <p>
                {tab === "review"
                  ? "다른 관객에게 공개돼요"
                  : "나만 볼 수 있어요"}
              </p>
            </div>

            {tab === "memo" && !showsUnwritten && unwritten.length > 0 && (
              <Link
                href={UNWRITTEN_HREF}
                replace
                className={`${BAR_CLASS} bg-common-0/6 pr-3 pl-4 hover:bg-common-0/10`}
              >
                <span className="flex-1">감상을 남기지 않은 카드</span>
                <span className="font-semibold text-static-white">
                  {unwritten.length}장
                </span>
                <Image
                  src={ChevronRightIcon}
                  alt=""
                  aria-hidden
                  className="size-4"
                />
              </Link>
            )}
            {showsUnwritten && (
              <Link
                href={MEMO_HREF}
                replace
                className={`${BAR_CLASS} px-3 hover:bg-common-0/6`}
              >
                <Image
                  src={ChevronLeftIcon}
                  alt=""
                  aria-hidden
                  className="size-4"
                />
                {written.length > 0
                  ? `남긴 감상 ${written.length}개 보기`
                  : "나의 감상으로 돌아가기"}
              </Link>
            )}

            {list.cards.length > 0 ? (
              <ul className="-mx-5 mt-5 flex flex-col md:mx-0">
                {list.cards.map((card) => (
                  <RecordItem
                    key={card.id}
                    card={card}
                    text={
                      tab === "review"
                        ? card.review
                        : card.comment || "아직 남긴 감상이 없어요."
                    }
                    href={`/collection/${card.id}/${tab}`}
                  />
                ))}
              </ul>
            ) : (
              <EmptyState message={list.empty} />
            )}
          </>
        )}
      </div>
      <ReturnToast />
    </>
  );
};

export default MyRecordsPage;
