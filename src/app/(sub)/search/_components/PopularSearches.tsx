"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { addRecentSearch } from "../_hooks/useRecentSearches";
import { popularSearches } from "../_mocks/popular-searches";

const TITLE_ID = "popular-searches-title";

/** 1~3위는 빨간 순위 숫자 */
const HIGHLIGHT_RANK = 3;

/** 2026-11-01 -> "11월 1일 기준" */
const formatBaseDate = (date: string) => {
  const [, month, day] = date.split("-").map(Number);
  return `${month}월 ${day}일 기준`;
};

/** 인기 검색어 1~8위, 2열 (왼쪽 1~4위 · 오른쪽 5~8위). 누르면 그 검색어로 검색 */
const PopularSearches = () => {
  const { date, keywords } = popularSearches;

  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2
          id={TITLE_ID}
          className="text-body1 font-semibold text-label-normal"
        >
          인기 검색어
        </h2>
        <p className="text-caption1 text-label-alternative">
          {formatBaseDate(date)}
        </p>
      </div>
      <ol className="grid grid-flow-col grid-cols-2 grid-rows-4 gap-x-4">
        {keywords.map((keyword, index) => {
          const rank = index + 1;
          return (
            <li key={keyword} className="min-w-0">
              <Link
                href={`/search?q=${encodeURIComponent(keyword)}`}
                onClick={() => addRecentSearch(keyword)}
                className="flex items-center gap-4 rounded-xs py-2.5 outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
              >
                <span
                  className={cn(
                    "w-3 shrink-0 text-center text-body1 font-semibold",
                    rank <= HIGHLIGHT_RANK
                      ? "text-primary-40"
                      : "text-label-alternative",
                  )}
                >
                  <span className="sr-only">{rank}위 </span>
                  <span aria-hidden>{rank}</span>
                </span>
                <span className="truncate text-body1 text-label-normal">
                  {keyword}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default PopularSearches;
