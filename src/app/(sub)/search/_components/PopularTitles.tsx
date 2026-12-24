import Link from "next/link";
import { cn } from "@/lib/cn";
import { getBoxOffice } from "@/lib/movies/home";

const TITLE_ID = "popular-titles-title";

/** 2열 × 4줄 */
const TITLE_LIMIT = 8;

/** 1~3위는 빨간 순위 숫자 */
const HIGHLIGHT_RANK = 3;

const ROW_CLASS = "flex h-11 items-center gap-3";

/** 2026-11-01 -> "11월 1일 기준" */
const formatBaseDate = (date: string) => {
  const [, month, day] = date.split("-").map(Number);
  return `${month}월 ${day}일 기준`;
};

/**
 * 인기 영화 1~8위 (어제 박스오피스, 홈 인기 영화와 같은 데이터 · 캐시), 2열 (왼쪽 1~4위 · 오른쪽 5~8위).
 * 누르면 영화 상세, TMDB에서 못 찾은 영화는 검색해도 안 나와서 링크 없음. 못 불러오면 섹션을 숨김 (검색은 그대로 됨)
 */
const PopularTitles = async () => {
  const { date, movies } = await getBoxOffice();
  if (!date) return null;

  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2
          id={TITLE_ID}
          className="text-body1 font-semibold text-label-normal"
        >
          인기 영화
        </h2>
        <p className="text-caption1 text-neutral-50">{formatBaseDate(date)}</p>
      </div>
      <ol className="grid grid-flow-col grid-cols-2 grid-rows-4 gap-x-4">
        {movies.slice(0, TITLE_LIMIT).map(({ id, tmdbId, rank, title }) => {
          const content = (
            <>
              <span
                className={cn(
                  "w-3.5 shrink-0 text-center text-label2 font-bold md:text-body1",
                  rank <= HIGHLIGHT_RANK
                    ? "text-primary-40"
                    : "text-neutral-50",
                )}
              >
                <span className="sr-only">{rank}위 </span>
                <span aria-hidden>{rank}</span>
              </span>
              <span className="truncate text-label2 font-medium text-neutral-10 md:text-body1">
                {title}
              </span>
            </>
          );
          return (
            <li key={id} className="min-w-0">
              {tmdbId ? (
                <Link
                  href={`/movies/${tmdbId}`}
                  className={cn(
                    ROW_CLASS,
                    "rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-primary-40",
                  )}
                >
                  {content}
                </Link>
              ) : (
                <div className={ROW_CLASS}>{content}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default PopularTitles;
