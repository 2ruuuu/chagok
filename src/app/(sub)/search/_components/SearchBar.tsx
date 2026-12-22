"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { type FormEvent, useRef, useState } from "react";
import ClearIcon from "@/assets/icons/clear.svg";
import SearchIcon from "@/assets/icons/search.svg";
import BackButton from "@/components/back-button/BackButton";
import { cn } from "@/lib/cn";
import { addRecentSearch } from "../_hooks/useRecentSearches";

interface SearchBarProps {
  /** 주소의 검색어 (?q=), 없으면 빈 문자열 */
  query: string;
}

/**
 * 검색 화면 상단: 뒤로가기 + 검색창. 엔터(키보드 검색)를 누르면 검색 (?q=로 이동 + 최근 검색어에 저장).
 * 비어 있을 땐 돋보기 + 안내 문구, 입력하면 돋보기 대신 오른쪽에 지우기 (시안)
 */
const SearchBar = ({ query }: SearchBarProps) => {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(query);

  // 뒤로가기 · 최근 검색어로 주소의 검색어가 바뀌면 입력창도 맞춤
  const [prevQuery, setPrevQuery] = useState(query);
  if (query !== prevQuery) {
    setPrevQuery(query);
    setValue(query);
  }

  const goBack = () => {
    // 링크로 바로 들어와 이전 화면이 없으면 홈으로
    if (window.history.length > 1) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const keyword = value.trim();
    if (!keyword) return;
    addRecentSearch(keyword);
    // 결과를 볼 수 있게 키보드 내림
    inputRef.current?.blur();
    router.push(`/search?q=${encodeURIComponent(keyword)}`);
  };

  const handleClear = () => {
    setValue("");
    inputRef.current?.focus();
    // 결과 화면이었으면 최근 · 인기 검색어 화면으로
    if (query) router.replace("/search");
  };

  return (
    // 레이아웃 px-5를 상쇄해서 배경이 화면 끝까지 (스크롤할 때 아래 내용을 가림)
    // 데스크톱(xl)은 상단 헤더(TopNav)가 고정이라 이 헤더는 고정 안 함 (PageHeader와 같은 규칙)
    <header className="sticky top-0 z-30 -mx-5 flex items-center gap-3 bg-background-alternative px-5 py-2 xl:static xl:pt-10 xl:pb-2">
      <BackButton onClick={goBack} className="size-6 shrink-0 rounded-xs" />
      <search className="flex-1">
        <form onSubmit={handleSubmit} className="relative">
          {!value && (
            <Image
              src={SearchIcon}
              alt=""
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
            />
          )}
          <input
            ref={inputRef}
            type="search"
            // 모바일 키보드의 엔터 키를 "검색"으로
            enterKeyHint="search"
            aria-label="영화 검색"
            placeholder="영화 검색해서 리뷰보러가기"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            // text-body1(16px): iOS는 16px보다 작은 입력창에 포커스하면 화면을 확대함
            className={cn(
              "h-12 w-full rounded-lg border border-line-neutral bg-background-elevated-alternative text-body1 text-label-normal outline-none placeholder:text-label-assistive focus:border-line-normal",
              // 브라우저 기본 × 버튼 숨김 (직접 만든 지우기 버튼 사용)
              "[&::-webkit-search-cancel-button]:hidden",
              value ? "pr-12 pl-4" : "pr-4 pl-11",
            )}
          />
          {value && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="검색어 지우기"
              className="absolute top-1/2 right-3 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
            >
              <Image src={ClearIcon} alt="" aria-hidden className="size-4" />
            </button>
          )}
        </form>
      </search>
    </header>
  );
};

export default SearchBar;
