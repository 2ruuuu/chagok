"use client";

import Image from "next/image";
import Link from "next/link";
import XIcon from "@/assets/icons/X.svg";
import HorizontalScroll from "@/components/horizontal-scroll/HorizontalScroll";
import {
  addRecentSearch,
  clearRecentSearches,
  removeRecentSearch,
  useRecentSearches,
} from "../_hooks/useRecentSearches";

const TITLE_ID = "recent-searches-title";

/** 최근 검색어 칩 (모바일 가로 스크롤 · 태블릿부터 줄바꿈). 누르면 다시 검색, ×로 하나씩 · 전체 삭제로 모두 지움. 없으면 섹션째 숨김 */
const RecentSearches = () => {
  const keywords = useRecentSearches();

  if (keywords.length === 0) return null;

  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2
          id={TITLE_ID}
          className="text-body1 font-semibold text-label-normal"
        >
          최근 검색어
        </h2>
        <button
          type="button"
          onClick={clearRecentSearches}
          className="cursor-pointer rounded-xs text-label2 text-label-alternative outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
        >
          전체 삭제
        </button>
      </div>
      {/* 모바일은 가로 스크롤, 태블릿(md)부터는 가운데 한 열이라 화면 끝까지 이어지지 않아서 줄바꿈 (마우스로 가로 스크롤은 불편) */}
      <HorizontalScroll
        aria-label="최근 검색어"
        className="gap-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        {keywords.map((keyword) => (
          <li
            key={keyword}
            className="flex h-9 shrink-0 snap-start items-center gap-1.5 rounded-full border border-line-neutral bg-background-elevated-alternative pr-3 pl-4"
          >
            <Link
              href={`/search?q=${encodeURIComponent(keyword)}`}
              onClick={() => addRecentSearch(keyword)}
              className="max-w-40 truncate rounded-xs text-label2 font-semibold text-label-normal outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
            >
              {keyword}
            </Link>
            <button
              type="button"
              onClick={() => removeRecentSearch(keyword)}
              aria-label={`${keyword} 삭제`}
              className="flex size-4 cursor-pointer items-center justify-center rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
            >
              {/* X.svg가 흰색이라 시안의 회색에 맞춰 흐리게 */}
              <Image
                src={XIcon}
                alt=""
                aria-hidden
                className="size-3 opacity-50"
              />
            </button>
          </li>
        ))}
      </HorizontalScroll>
    </section>
  );
};

export default RecentSearches;
