"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
} from "react";
import { cn } from "@/lib/cn";

interface DropdownMenuProps {
  open: boolean;
  onClose: () => void;
  /** 버튼과 메뉴를 같이 감싼 요소 (relative). 이 밖을 누르면 닫힘 */
  containerRef: RefObject<HTMLElement | null>;
  /** 메뉴를 여는 버튼. ESC로 닫으면 여기로 포커스가 돌아감 */
  triggerRef: RefObject<HTMLElement | null>;
  /** 버튼의 aria-controls와 맞춤 */
  id: string;
  /** 스크린 리더가 읽는 메뉴 이름 */
  label: string;
  /** 항목은 DropdownMenuItem, 구분선은 DropdownMenuSeparator */
  children: ReactNode;
  className?: string;
}

/**
 * 데스크톱(xl) 드롭다운 메뉴: 버튼 바로 아래, 버튼 오른쪽 끝에 맞춰 열림 (모바일 · 태블릿은 같은 내용을 바텀시트로)
 * - 열리면 고른 항목(없으면 첫 항목)으로 포커스, 위아래 화살표로 이동, Tab으로 나가면 닫힘
 * - 바깥 클릭 · ESC로 닫힘 (ESC면 버튼으로 포커스 복귀)
 */
const DropdownMenu = ({
  open,
  onClose,
  containerRef,
  triggerRef,
  id,
  label,
  children,
  className,
}: DropdownMenuProps) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // 열릴 때 한 번만 포커스 (다시 그려질 때마다 옮기지 않게 open만 봄)
  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const target =
      menu?.querySelector<HTMLElement>('[aria-checked="true"]') ??
      menu?.querySelector<HTMLElement>('[role^="menuitem"]');
    target?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, containerRef, triggerRef]);

  // 위아래 화살표로 항목 이동 (끝에서 처음으로 돎)
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab") {
      onClose();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ??
        [],
    );
    const current = items.indexOf(document.activeElement as HTMLElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    items.at((current + step) % items.length)?.focus();
  };

  if (!open) return null;

  // ul에는 menu 역할을 줄 수 없어서 div (항목은 button, 구분선은 hr)
  return (
    <div
      ref={menuRef}
      id={id}
      role="menu"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className={cn(
        "absolute top-full right-0 z-20 mt-2 flex min-w-40 flex-col gap-0.5 rounded-xl border border-neutral-75 bg-neutral-80 p-1.5 shadow-lg",
        className,
      )}
    >
      {children}
    </div>
  );
};

export default DropdownMenu;
