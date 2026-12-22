"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import ChevronBottom from "@/assets/icons/chevron-bottom-white.svg";
import BottomSheet from "@/components/bottom-sheet/BottomSheet";
import DropdownMenu from "@/components/dropdown-menu/DropdownMenu";
import DropdownMenuItem from "@/components/dropdown-menu/DropdownMenuItem";
import {
  collectionHref,
  SORT_OPTIONS,
  type SortValue,
} from "@/constants/collection";
import { useMediaQuery, XL_QUERY } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";

const TITLE_ID = "collection-sort-sheet-title";
const MENU_ID = "collection-sort-menu";

interface SortButtonProps {
  /** 지금 고른 연도 탭 (정렬을 바꿔도 유지) */
  year: string | null;
  sort: SortValue;
}

/**
 * 컬렉션 정렬 버튼.
 * - 모바일 · 태블릿: 누르면 정렬 바텀시트가 올라옴
 * - 데스크톱(xl): 버튼 바로 아래 드롭다운 (components/dropdown-menu)
 * 열려 있는 동안 창 크기가 바뀌면 시트 <-> 드롭다운이 알아서 바뀜
 */
const SortButton = ({ year, sort }: SortButtonProps) => {
  const router = useRouter();
  const isDesktop = useMediaQuery(XL_QUERY);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const currentLabel = SORT_OPTIONS.find(
    (option) => option.value === sort,
  )?.label;
  const menuOpen = open && isDesktop;

  const handleSelect = (value: SortValue) => {
    setOpen(false);
    if (value !== sort) {
      router.replace(collectionHref(year, value), { scroll: false });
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
        {SORT_OPTIONS.map((option) => (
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
        <ul className="mt-6.5 mb-4 flex flex-col">
          {SORT_OPTIONS.map((option) => {
            const isSelected = option.value === sort;
            return (
              <li key={option.value}>
                <button
                  type="button"
                  aria-current={isSelected || undefined}
                  onClick={() => handleSelect(option.value)}
                  className={cn(
                    "flex h-13 w-full cursor-pointer items-center rounded-lg px-3 text-left text-label1 font-medium text-neutral-15 outline-none focus-visible:outline-2 focus-visible:outline-primary-40",
                    isSelected && "bg-background-transparent-normal",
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

export default SortButton;
