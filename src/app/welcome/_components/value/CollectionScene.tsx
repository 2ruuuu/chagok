"use client";

import type { StaticImageData } from "next/image";
import { useRef } from "react";
import MiniCard from "@/components/mini-card/MiniCard";
import type { CardTier } from "@/lib/cards/tier";
import {
  clamp01,
  easeInOut,
  easeOut,
  lerp,
  usePinProgress,
  within,
} from "./usePinProgress";

export type CollectionSceneCard = {
  poster: StaticImageData | string;
  tier: CardTier;
  format: string;
  theater: string;
};

/** 카드 기본 크기 (CSS w-50 h-70과 같게). 화면에서는 scale로 키우고 줄임 */
const BASE = { width: 200, height: 280 };
/** 컬렉션 정렬: 4칸 × 2줄 */
const COLUMNS = 4;
/** 카드가 한 장씩 들어오는 때: 첫 장은 혼자 오래 보이고, 나머지는 차례로 위에 얹힘 */
const ARRIVE = (index: number) => (index === 0 ? 0 : 0.1 + (index - 1) * 0.06);
const ARRIVE_LENGTH = 0.08;
/** 쌓인 카드 → 컬렉션 정렬 (카드마다 조금씩 늦게 출발) */
const ARRANGE = { start: 0.6, length: 0.26, stagger: 0.015 };
/** 쌓일 때 카드마다 다른 기울기 · 어긋남 (손으로 모은 느낌) */
const PILE_TILT = [0, -5, 4, -3, 6, -6, 3, -2];
const PILE_SHIFT = [0, -14, 12, -8, 16, -16, 8, -4];

interface CollectionSceneProps {
  cards: CollectionSceneCard[];
}

/**
 * 첫 번째 가치(카드 컬렉션)의 시각 요소: 컬렉션 카드(MiniCard)가 한 장씩 들어와 쌓이고, 4 × 2 컬렉션으로 정렬됨.
 * - 붙는 화면(usePinProgress): 처음엔 카드 한 장이 크게(소장 가치) → 차례로 위에 얹힘 → 작아지며 칸에 맞춰 정렬(풍성함). 거꾸로 스크롤하면 거꾸로
 * - 모바일 · 낮은 화면 · 동작 줄이기: 처음부터 4 × 2 정렬 (화면에 들어올 때 살짝 떠오름)
 * - 꾸밈이라 화면 읽기에서 숨김 (설명은 옆 글자)
 */
const CollectionScene = ({ cards }: CollectionSceneProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const place = (progress: number | null) => {
    const stage = stageRef.current;
    if (!stage) return;
    const items = stage.querySelectorAll<HTMLElement>("[data-collection-card]");
    if (progress === null) {
      for (const item of items) {
        item.style.removeProperty("transform");
        item.style.removeProperty("opacity");
        item.style.removeProperty("z-index");
      }
      return;
    }

    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const gap = width >= 1000 ? 24 : 16;
    const rows = Math.ceil(items.length / COLUMNS);
    // 정렬된 카드 높이: 2줄이 높이에, 4칸이 폭에 들어가게
    const gridHeight = Math.min(
      (height - gap * (rows - 1)) / rows,
      ((width - gap * (COLUMNS - 1)) / COLUMNS) * (BASE.height / BASE.width),
    );
    const gridScale = gridHeight / BASE.height;
    const gridWidth = BASE.width * gridScale;
    // 쌓일 때 카드 높이: 무대 높이의 90%
    const pileScale = Math.min(
      (height * 0.9) / BASE.height,
      (width * 0.9) / BASE.width,
    );

    items.forEach((item, index) => {
      const column = index % COLUMNS;
      const row = Math.floor(index / COLUMNS);
      const gridX = (column - (COLUMNS - 1) / 2) * (gridWidth + gap);
      const gridY = (row - (rows - 1) / 2) * (gridHeight + gap);

      const arrived = easeOut(within(progress, ARRIVE(index), ARRIVE_LENGTH));
      const arranged = easeInOut(
        within(
          progress,
          ARRANGE.start + index * ARRANGE.stagger,
          ARRANGE.length,
        ),
      );
      // 들어오기: 아래에서 올라오며 나타남 (첫 장은 처음부터 있음)
      const enterY = index === 0 ? 0 : (1 - arrived) * height * 0.6;
      const pileX = PILE_SHIFT[index % PILE_SHIFT.length] ?? 0;
      const pileTilt = PILE_TILT[index % PILE_TILT.length] ?? 0;

      const x = lerp(pileX, gridX, arranged);
      const y = lerp(enterY, gridY, arranged);
      const rotate = lerp(pileTilt * arrived, 0, arranged);
      const scale = lerp(pileScale, gridScale, arranged);

      item.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotate}deg) scale(${scale})`;
      item.style.opacity = `${index === 0 ? 1 : clamp01(arrived * 1.5)}`;
      item.style.zIndex = `${index + 1}`;
    });
  };

  usePinProgress(trackRef, place);

  return (
    <div
      ref={trackRef}
      className="relative [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-[220svh]"
    >
      <div className="relative flex flex-col [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:sticky [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:top-16 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-[calc(100svh-4rem)] [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:py-10 xl:[@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:top-18 xl:[@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-[calc(100svh-4.5rem)]">
        <div className="flex flex-col items-center text-center">
          <h3 className="text-heading1 break-keep text-label-strong md:text-display2 xl:text-display1">
            한 편씩 모아가는
            <br />
            나만의 영화 컬렉션
          </h3>
          <p className="mt-3 max-w-120 text-body2 break-keep text-neutral-30 md:mt-4 md:text-body1">
            극장에서 본 영화가 한 장씩 카드로 쌓여요.
            <br />
            나만의 취향과 관람 기록으로 컬렉션을 완성해 보세요.
          </p>
        </div>

        {/* 무대: 붙는 화면은 남은 높이 전부 + 카드가 가운데 기준 absolute, 아니면 4 × 2 칸 */}
        <div
          ref={stageRef}
          aria-hidden
          className="landing-reveal mt-10 grid grid-cols-4 gap-2 md:gap-4 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:relative [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:mt-8 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:block [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:flex-1 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:animate-none"
        >
          {cards.map((card, index) => (
            <div
              // 같은 포스터가 두 번 올 수 있어 순서를 섞어 key로
              key={`${index}-${card.tier}`}
              data-collection-card
              className="aspect-5/7 w-full [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:absolute [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:top-1/2 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:left-1/2 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:-mt-35 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:-ml-25 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-70 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:w-50 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:opacity-0 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:will-change-transform"
            >
              <MiniCard
                poster={card.poster}
                tier={card.tier}
                format={card.format}
                theater={card.theater}
                sizes="(min-width: 768px) 440px, 90px"
                className="size-full shadow-xl"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CollectionScene;
