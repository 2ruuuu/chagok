"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import ChevronBottom from "@/assets/icons/chevron-bottom-white.svg";
import BottomSheet from "@/components/bottom-sheet/BottomSheet";
import DropdownMenu from "@/components/dropdown-menu/DropdownMenu";
import DropdownMenuItem from "@/components/dropdown-menu/DropdownMenuItem";
import {
  REVIEW_SORT_OPTIONS,
  type ReviewSortValue,
  withReviewSort,
} from "@/constants/review-sort";
import { useMediaQuery, XL_QUERY } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";

const TITLE_ID = "review-sort-sheet-title";
const MENU_ID = "review-sort-menu";

interface ReviewSortButtonProps {
  sort: ReviewSortValue;
}

/**
 * 실관람 리뷰 정렬 버튼 (영화 상세 · 실관람 리뷰 전체보기, 같은 주소에 ?sort=만 바꿈).
 * 컬렉션 SortButton과 같은 방식:
 * - 모바일 · 태블릿: 누르면 정렬 바텀시트가 올라옴
 * - 데스크톱(xl): 버튼 바로 아래 드롭다운 (components/dropdown-menu)
 * 열려 있는 동안 창 크기가 바뀌면 시트 <-> 드롭다운이 알아서 바뀜
 */
const ReviewSortButton = ({ sort }: ReviewSortButtonProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const isDesktop = useMediaQuery(XL_QUERY);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const currentLabel = REVIEW_SORT_OPTIONS.find(
    (option) => option.value === sort,
  )?.label;
  const menuOpen = open && isDesktop;

  const handleSelect = (value: ReviewSortValue) => {
    setOpen(false);
    if (value !== sort) {
      router.replace(withReviewSort(pathname, value), { scroll: false });
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup={isDesktop ? "menu" : "dialog"}
        aria-expanded={open}
        aria-controls={menuOpen ? MENU_ID : undefined}
        onClick={() => setOpen((value) => !value)}
        className="flex cursor-pointer items-center gap-1 text-label2 text-static-white md:text-label1 outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
      >
        <span className="sr-only">정렬: </span>
        {currentLabel}
        <Image
          src={ChevronBottom}
          alt=""
          aria-hidden
          className={cn(
            "size-4 transition-transform duration-200 motion-reduce:transition-none",
            menuOpen && "rotate-180",
          )}
        />
      </button>

      <DropdownMenu
        open={menuOpen}
        onClose={() => setOpen(false)}
        containerRef={containerRef}
        triggerRef={buttonRef}
        id={MENU_ID}
        label="정렬"
      >
        {REVIEW_SORT_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.value}
            checked={option.value === sort}
            onSelect={() => handleSelect(option.value)}
          >
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenu>

      <BottomSheet
        open={open && !isDesktop}
        onClose={() => setOpen(false)}
        labelledBy={TITLE_ID}
        className="bg-neutral-80 px-5 text-static-white"
      >
        <h2 id={TITLE_ID} className="sr-only">
          정렬
        </h2>
        <ul className="mt-4 flex flex-col gap-1">
          {REVIEW_SORT_OPTIONS.map((option) => {
            const isSelected = option.value === sort;
            return (
              <li key={option.value}>
                <button
                  type="button"
                  aria-current={isSelected || undefined}
                  onClick={() => handleSelect(option.value)}
                  className={cn(
                    "flex h-14 w-full cursor-pointer items-center rounded-lg px-4 text-left text-body1 text-neutral-15 outline-none focus-visible:outline-2 focus-visible:outline-primary-40",
                    isSelected && "bg-neutral-75",
                  )}
                >
                  {option.label}
                </button>
              </li>
            );
          })}
        </ul>
      </BottomSheet>
    </div>
  );
};

export default ReviewSortButton;
