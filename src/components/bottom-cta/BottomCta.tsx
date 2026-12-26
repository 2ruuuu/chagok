"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { useKeyboardInset } from "@/hooks/useKeyboardInset";
import { cn } from "@/lib/cn";

// AuthLayout의 하단 여백(pb-11 = 44px)
const AUTH_LAYOUT_BOTTOM_SPACE = 44;
// 키보드가 열렸을 때 버튼과 키보드 사이 간격
const KEYBOARD_GAP = 10;
// 올라온 버튼과 입력칸 사이에 남길 최소 간격
const FIELD_GAP = 10;

interface BottomCtaProps {
  children: ReactNode;
  /** 버튼 아래 레이아웃 여백(px). 기본은 AuthLayout의 44, 여백이 다른 레이아웃에서는 넘김 */
  bottomSpace?: number;
  className?: string;
}

/**
 * 화면 하단 버튼 영역. 평소에는 부모 flex 레이아웃에서 하단에 놓이고,
 * 모바일 키보드가 올라오면 키보드 바로 위로 올라감.
 * 위치 방식(fixed 등)을 바꾸지 않고 transform만 움직여서 키보드와 함께 부드럽게 이동함.
 * 작은 화면이라 올리면 입력칸을 덮게 될 때는 올리지 않고 원래 자리에 둠
 * (입력칸 아래 안내 문구는 덮을 수 있음. 숫자 키패드는 확인 키가 없어서 버튼이 보이는 게 먼저).
 * 페이지가 화면 높이를 넘지 않는다는 전제 (스크롤되는 페이지에서는 위치가 어긋남).
 */
const BottomCta = ({
  children,
  bottomSpace = AUTH_LAYOUT_BOTTOM_SPACE,
  className,
}: BottomCtaProps) => {
  const keyboardInset = useKeyboardInset();
  const ref = useRef<HTMLDivElement>(null);
  // 마지막 입력칸과 버튼 영역 사이 높이 (이만큼까지만 올릴 수 있음)
  const [room, setRoom] = useState(Number.POSITIVE_INFINITY);

  useEffect(() => {
    const cta = ref.current;
    const content = cta?.previousElementSibling;
    if (!cta || !(content instanceof HTMLElement)) return;

    // offsetTop은 transform을 빼고 계산되어서 올라간 상태에서도 원래 자리 기준
    const measure = () => {
      const field = [...content.querySelectorAll("input, textarea")].at(-1);
      if (!field) return;
      const fieldBottom =
        field.getBoundingClientRect().bottom -
        content.getBoundingClientRect().top;
      // 버튼 위 여백(pt-5 등)은 입력칸과 겹쳐도 되는 빈자리라, 최소 간격만 남기고 더 올릴 수 있게
      const spareTop = Math.max(
        0,
        Number.parseFloat(getComputedStyle(cta).paddingTop) - FIELD_GAP,
      );
      setRoom(cta.offsetTop + spareTop - content.offsetTop - fieldBottom);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(cta);
    observer.observe(content);
    // 화면 높이만 바뀌면 두 요소의 크기는 그대로라 따로 봄
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const lift = Math.max(0, keyboardInset - bottomSpace + KEYBOARD_GAP);
  const offset = lift <= room ? lift : 0;

  return (
    <div
      ref={ref}
      className={cn(
        "flex flex-col gap-2.5 transition-transform duration-250 ease-out",
        className,
      )}
      style={{ transform: `translateY(-${offset}px)` }}
    >
      {children}
    </div>
  );
};

export default BottomCta;
