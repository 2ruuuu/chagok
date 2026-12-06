import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface DropdownMenuItemProps {
  onSelect: () => void;
  /** 정렬처럼 하나를 고르는 메뉴면 지금 고른 항목인지 (넘기면 menuitemradio) */
  checked?: boolean;
  /** 삭제 같은 위험한 동작 (빨간 글자) */
  danger?: boolean;
  /** 글자 (아이콘이 있으면 앞에 같이) */
  children: ReactNode;
}

/** DropdownMenu 항목 한 줄. 고른 항목 · 호버는 neutral-75 배경 */
const DropdownMenuItem = ({
  onSelect,
  checked,
  danger = false,
  children,
}: DropdownMenuItemProps) => {
  const className = cn(
    "flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-body2 whitespace-nowrap outline-none hover:bg-neutral-75 focus-visible:outline-2 focus-visible:outline-primary-40",
    danger ? "text-status-danger" : "text-neutral-15",
    checked && "bg-neutral-75 font-semibold",
  );

  // role을 조건식으로 넣으면 Biome가 역할을 못 읽어서 aria-checked를 button 기준으로 검사함 -> 나눠서 씀
  if (checked === undefined) {
    return (
      <button
        type="button"
        role="menuitem"
        onClick={onSelect}
        className={className}
      >
        {children}
      </button>
    );
  }

  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      onClick={onSelect}
      className={className}
    >
      {children}
    </button>
  );
};

/** 항목 묶음 사이 구분선 (예: 카드 메뉴의 삭제 위). hr이 원래 separator 역할 */
export const DropdownMenuSeparator = () => (
  <hr className="mx-1.5 my-1 h-px border-0 bg-neutral-75" />
);

export default DropdownMenuItem;
