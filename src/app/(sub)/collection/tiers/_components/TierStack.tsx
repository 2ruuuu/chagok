"use client";

import type { StaticImageData } from "next/image";
import { type PointerEvent, useRef } from "react";
import MiniCard from "@/components/mini-card/MiniCard";
import { GUIDE_TIERS, TIER_GUIDES } from "@/constants/card-tiers";
import { cn } from "@/lib/cn";

/** 이만큼 넘게 밀면 다음 · 이전 카드로 */
const SWIPE_THRESHOLD = 40;
const COUNT = GUIDE_TIERS.length;

/**
 * 가운데에서 떨어진 칸별 위치 · 크기 · 어둡기 (시안 375 기준: 카드 196px, 가까운 카드 ±44px · 90%, 먼 카드 ±88px · 80%)
 * 옮기는 거리는 카드 폭 대비 %라 태블릿 · 데스크톱에서 카드가 커져도 같은 비율
 * 6장이라 가운데 반대편 한 장은 뒤에 숨김
 */
const SLOT_CLASS = {
  center: "z-30",
  right1: "z-20 translate-x-[22.5%] scale-90",
  right2: "z-10 translate-x-[45%] scale-80",
  hidden: "z-0 scale-75 opacity-0",
  left2: "z-10 -translate-x-[45%] scale-80",
  left1: "z-20 -translate-x-[22.5%] scale-90",
} as const;

/** 가운데에서 오른쪽으로 몇 칸인지(0~5) -> 자리 */
const SLOTS = [
  "center",
  "right1",
  "right2",
  "hidden",
  "left2",
  "left1",
] as const;

/** 뒤 카드일수록 어둡게 (카드 위 검은 막) */
const DIM_CLASS = {
  center: "opacity-0",
  right1: "opacity-25",
  right2: "opacity-50",
  hidden: "opacity-0",
  left2: "opacity-50",
  left1: "opacity-25",
} as const;

interface TierStackProps {
  /** GUIDE_TIERS 순서대로 카드 포스터 */
  posters: (StaticImageData | string)[];
  activeIndex: number;
  onPrev: () => void;
  onNext: () => void;
}

/**
 * 테두리 가이드 입체 캐러셀: 가운데 카드 뒤로 양옆 2장씩 겹쳐 쌓임, 끝없이 돎.
 * 좌우로 밀어서 넘김 (마우스로 끌어도 됨). 누르기 · 키보드는 썸네일 · 화살표 버튼이 맡아서 화면 읽기에선 숨김
 */
const TierStack = ({
  posters,
  activeIndex,
  onPrev,
  onNext,
}: TierStackProps) => {
  const startXRef = useRef<number | null>(null);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary) return;
    startXRef.current = event.clientX;
    // 밖에서 손을 떼도 pointerup을 받게
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    const deltaX = event.clientX - startXRef.current;
    startXRef.current = null;
    if (deltaX <= -SWIPE_THRESHOLD) onNext();
    if (deltaX >= SWIPE_THRESHOLD) onPrev();
  };

  return (
    <div
      aria-hidden
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        startXRef.current = null;
      }}
      // 세로 스크롤은 브라우저에 두고 가로 밀기만 받음, 이미지 끌기 · 글자 선택 막음
      // isolate: 카드 z-index가 밖으로 안 나가게 (스크롤할 때 헤더를 덮지 않게)
      // -mx-5 px-5 overflow-x-clip: 320 폭에서 옆 카드가 화면 밖으로 나가 가로 스크롤이 생기지 않게 화면 끝에서 자름
      className="isolate -mx-5 flex touch-pan-y self-stretch overflow-x-clip px-5 justify-center select-none [&_img]:pointer-events-none"
    >
      <div className="relative aspect-5/7 w-49 md:w-60">
        {GUIDE_TIERS.map((tier, index) => {
          const slot = SLOTS[(index - activeIndex + COUNT) % COUNT];
          const { plate } = TIER_GUIDES[tier];
          return (
            <div
              key={tier}
              className={cn(
                "absolute inset-0 transition-[translate,scale,opacity] duration-300 ease-out motion-reduce:transition-none",
                SLOT_CLASS[slot],
              )}
            >
              <MiniCard
                poster={posters[index]}
                tier={tier}
                format={plate.format}
                theater={plate.theater}
                sizes="(min-width: 768px) 240px, 196px"
                className="card-mini-shadow aspect-5/7 h-auto w-full"
              />
              <span
                className={cn(
                  "pointer-events-none absolute inset-0 rounded-[6%/4.29%] bg-common-100 transition-opacity duration-300 motion-reduce:transition-none",
                  DIM_CLASS[slot],
                )}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TierStack;
