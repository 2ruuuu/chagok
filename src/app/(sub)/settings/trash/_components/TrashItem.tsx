import Image from "next/image";
import CheckIcon from "@/assets/icons/check.svg";
import MoviePosterImage from "@/components/movie-poster-image/MoviePosterImage";
import type { TrashedCard } from "@/lib/cards/trash";
import { cn } from "@/lib/cn";

/** 완전 삭제까지 이 날 수 이하면 빨간 글자 (곧 개봉 D-day 빨강 기준과 같음) */
const URGENT_DAYS = 7;

interface TrashItemProps {
  card: TrashedCard;
  selecting: boolean;
  selected: boolean;
  onToggle: () => void;
  onRestore: () => void;
  /** 이 카드를 복구하는 중 (복구 버튼 잠금) */
  restoring: boolean;
}

/**
 * 휴지통 카드 한 줄: 포스터 · 제목 · 삭제한 날 · 남은 날 (+ 보통은 오른쪽 [복구], 선택 모드는 왼쪽 동그라미 · 줄 전체가 선택 버튼)
 * 보통 모드에서 카드를 눌러도 아무 동작 없음 (지운 카드는 상세를 열지 않음)
 */
const TrashItem = ({
  card,
  selecting,
  selected,
  onToggle,
  onRestore,
  restoring,
}: TrashItemProps) => {
  const info = (
    <>
      {/* 옆 제목 글자가 영화 이름을 알려줘서 포스터는 꾸밈용 */}
      <MoviePosterImage
        poster={card.poster}
        sizes="(min-width: 768px) 60px, 52px"
        className="aspect-5/7 w-13 shrink-0 rounded-md md:w-15"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-left">
        <p className="truncate text-body1 font-semibold text-label-normal">
          {card.title}
        </p>
        <div className="flex flex-col">
          <p className="text-body2 text-label-alternative">
            {card.deletedOn} 삭제
          </p>
          <p
            className={cn(
              "text-label2 font-medium",
              card.daysLeft <= URGENT_DAYS
                ? "text-status-danger"
                : "text-label-normal",
            )}
          >
            {card.daysLeft === 0
              ? "오늘 완전 삭제"
              : `${card.daysLeft}일 후 완전 삭제`}
          </p>
        </div>
      </div>
    </>
  );

  if (selecting) {
    return (
      // 줄 전체가 체크박스 라벨 (진짜 checkbox는 화면에서만 숨김)
      <label
        className={cn(
          "relative flex w-full cursor-pointer items-center gap-4 rounded-xl border p-3.5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-40 md:p-4",
          selected
            ? "border-primary-40 bg-primary-100/40"
            : "border-line-alternative bg-background-elevated-normal",
        )}
      >
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggle}
          className="sr-only"
        />
        <span
          aria-hidden
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full border-[1.5px]",
            selected ? "border-primary-40 bg-primary-40" : "border-neutral-50",
          )}
        >
          {/* TODO: 흰 체크 아이콘 받으면 교체 (지금은 회색 check.svg를 흰색으로 바꿔 씀) */}
          {selected && (
            <Image
              src={CheckIcon}
              alt=""
              className="size-5 brightness-0 invert"
            />
          )}
        </span>
        {info}
      </label>
    );
  }

  return (
    <div className="flex items-center gap-4 rounded-xl border border-line-alternative bg-background-elevated-normal p-3.5 md:p-4">
      {info}
      <button
        type="button"
        onClick={onRestore}
        disabled={restoring}
        aria-label={`${card.title} 복구`}
        className="h-9 shrink-0 cursor-pointer rounded-lg border border-line-normal bg-fill-strong px-3.5 text-label2 font-semibold text-label-normal outline-none transition-colors hover:bg-fill-normal focus-visible:outline-2 focus-visible:outline-primary-40 disabled:cursor-default disabled:opacity-50"
      >
        복구
      </button>
    </div>
  );
};

export default TrashItem;
