import Avatar from "@/components/avatar/Avatar";
import { cn } from "@/lib/cn";
import type { RankingEntry } from "@/lib/ranking/get-ranking";
import RankChangeBadge from "./RankChangeBadge";

interface RankingListProps {
  /** 시상대 아래 (4번째부터 100번째까지) */
  entries: RankingEntry[];
  /** 내 줄 강조 + [내 순위로 이동]의 도착점 (#my-rank) */
  myUserId: string | null;
}

/**
 * 랭킹 4위 아래 목록. 공동 순위면 같은 숫자가 이어짐 (4 · 4 · 4 · 7)
 * 순위 아래 지난 집계보다 변화, 내 줄은 밝은 배경 + "나" 표시 (시안 없이 만든 것)
 * 태블릿(md)부터 사진 · 글자 한 단계 크게
 */
const RankingList = ({ entries, myUserId }: RankingListProps) => {
  return (
    <ol
      aria-label="4위 아래 순위"
      className="mt-10 divide-y divide-line-alternative overflow-hidden rounded-xl bg-common-0/4"
    >
      {entries.map((entry) => {
        const isMe = entry.userId === myUserId;
        return (
          <li
            key={entry.userId}
            id={isMe ? "my-rank" : undefined}
            className={cn(
              // 이동했을 때 위에 붙는 헤더(xl 72)에 가리지 않게
              "flex scroll-mt-4 items-center gap-3 py-4 pr-4 pl-3 md:h-20 xl:scroll-mt-28 md:gap-4 md:px-6 md:py-0",
              isMe && "bg-common-0/8",
            )}
          >
            {/* 시안은 폭 24 · 간격 16이지만 "100"이 넘쳐서 32 · 12 (숫자 가운데와 사진 위치는 시안과 같음) */}
            <span className="flex w-8 shrink-0 flex-col items-center md:w-9">
              <span className="text-label1 text-neutral-10">
                {entry.rank}
                <span className="sr-only">위</span>
              </span>
              <RankChangeBadge
                change={entry.change}
                className="text-caption2 md:text-caption1"
              />
            </span>
            <div className="flex min-w-0 flex-1 items-center gap-2.5 md:gap-3">
              <Avatar
                src={entry.avatarUrl}
                size={48}
                className="size-10 md:size-12"
              />
              <span className="truncate text-label1 font-semibold text-static-white md:text-body1">
                {entry.nickname}
              </span>
              {isMe && (
                <span className="shrink-0 rounded-xs bg-primary-40 px-1.5 py-0.5 text-caption2 font-semibold text-static-white">
                  나
                </span>
              )}
            </div>
            <span className="shrink-0 text-label2 font-medium text-neutral-20">
              {entry.cardCount}장
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export default RankingList;
