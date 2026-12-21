"use client";

import { type ReactNode, useEffect, useState } from "react";

/** 버튼 아래 여백 (아래 pb-[max(2.75rem,...)]와 같은 값) */
const BOTTOM_SPACE = 44;
/** 키보드가 열렸을 때 버튼과 키보드 사이 간격 */
const KEYBOARD_GAP = 10;
/** 주소창이 접히고 펴질 때의 높이 변화는 키보드로 보지 않음 */
const KEYBOARD_THRESHOLD = 100;
/** 버튼을 내리는 최대 거리. 더 내리면 문서 밖이라 사파리가 안 그림 */
const MAX_DROP = BOTTOM_SPACE - KEYBOARD_GAP;
/** 스크롤이 멈춘 걸로 보는 시간 (ms) */
const SCROLL_IDLE_MS = 80;

interface FixedCtaProps {
  children: ReactNode;
}

/**
 * (sub) 입력 화면의 아래 고정 버튼 (문의하기 · 탈퇴하기). 폭은 가운데 한 열 내용 폭.
 * 키보드가 열린 채 끝까지 내리면 버튼이 키보드 위 10에 오게 함 (iOS 사파리)
 * - 버튼 아래 여백만큼 버튼을 내림
 * - 사파리는 문서 끝보다 100쯤 더 내려가서 버튼 밑이 휑해짐 -> 손을 떼면 문서 끝으로 되돌림
 * 올리지는 않음: 쓰고 있는 입력칸을 버튼이 덮을 수 있어서 (키보드 뒤에 있다가 내리면 보임)
 */
const FixedCta = ({ children }: FixedCtaProps) => {
  const [drop, setDrop] = useState(0);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const root = document.documentElement;
    let visibleHeight = 0; // 키보드 위로 실제 보이는 높이
    let isTouching = false;
    let snapTimer: ReturnType<typeof setTimeout> | undefined;

    const update = () => {
      clearTimeout(snapTimer);
      // window.innerHeight는 iOS에서 키보드가 열리면 같이 줄어서 못 씀
      const isKeyboardOpen =
        root.clientHeight - viewport.height > KEYBOARD_THRESHOLD;
      if (!isKeyboardOpen) {
        visibleHeight = 0;
        setDrop(0);
        return;
      }

      // 문서 끝을 넘어가면 사파리가 넘어간 만큼 height를 작게 알려줌 -> 그 전 값을 씀
      const isAtEnd =
        viewport.pageTop + viewport.height >= root.scrollHeight - 1;
      visibleHeight = isAtEnd
        ? Math.max(visibleHeight, viewport.height)
        : viewport.height;

      // 화면 아래쪽이 키보드에 가린 높이
      const hidden = root.clientHeight - visibleHeight - viewport.offsetTop;
      setDrop(Math.min(MAX_DROP, Math.max(0, MAX_DROP - hidden)));

      const endTop = root.scrollHeight - visibleHeight;
      if (!isTouching && viewport.pageTop > endTop + 1) {
        snapTimer = setTimeout(() => {
          window.scrollTo({ top: endTop, behavior: "smooth" });
        }, SCROLL_IDLE_MS);
      }
    };

    const handleTouchStart = () => {
      isTouching = true;
      clearTimeout(snapTimer);
    };
    const handleTouchEnd = () => {
      isTouching = false;
      update();
    };

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", handleTouchEnd, { passive: true });
    return () => {
      clearTimeout(snapTimer);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, []);

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 bg-linear-to-t from-background-alternative via-background-alternative/90 to-background-alternative/0 px-5 pt-6 pb-[max(2.75rem,env(safe-area-inset-bottom))]"
      style={drop > 0 ? { transform: `translateY(${drop}px)` } : undefined}
    >
      {/* 모바일 390 · 태블릿 560 · 데스크톱 640 */}
      <div className="mx-auto max-w-97.5 md:max-w-140 xl:max-w-160">
        {children}
      </div>
    </div>
  );
};

export default FixedCta;
