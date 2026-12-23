import Link from "next/link";
import MiniCard from "@/components/mini-card/MiniCard";
import type { CollectionCard } from "@/lib/cards/my-cards";

interface RecordItemProps {
  card: CollectionCard;
  /** 감상 · 관람 리뷰 본문 (3줄까지 보임) */
  text: string;
  /** 누르면 갈 수정 화면 */
  href: string;
}

/** 나의 기록 한 줄: 작은 카드 + 제목 · 관람일 + 글. 누르거나 올리면 바탕이 살짝 밝아짐 */
const RecordItem = ({ card, text, href }: RecordItemProps) => {
  return (
    <li className="border-b border-line-normal last:border-b-0">
      <Link
        href={href}
        className="flex gap-3 px-8 py-4 outline-none transition-colors hover:bg-neutral-10/6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-40 active:bg-neutral-10/6 md:gap-4 md:px-5 md:py-5"
      >
        <MiniCard
          poster={card.poster}
          tier={card.tier}
          sizes="(min-width: 768px) 80px, 60px"
          className="card-mini-shadow h-21 w-15 md:h-28 md:w-20"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-baseline gap-2">
            <h2 className="truncate text-label1 text-static-white md:text-heading3">
              {card.title}
            </h2>
            <p className="shrink-0 text-caption1 text-neutral-50 md:text-body3">
              {card.watchedAt} 관람
            </p>
          </div>
          <p className="line-clamp-3 text-body2 break-keep wrap-break-word whitespace-pre-line text-neutral-10 md:text-body1">
            {text}
          </p>
        </div>
      </Link>
    </li>
  );
};

export default RecordItem;
