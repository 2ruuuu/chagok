"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import ChevronLeftIcon from "@/assets/icons/chevron-left-white.svg";
import ChevronRightIcon from "@/assets/icons/chevron-right-white.svg";
import MiniCard from "@/components/mini-card/MiniCard";
import { GUIDE_TIERS, TIER_GUIDES } from "@/constants/card-tiers";
import { CARD_TIER_NAMES } from "@/constants/collection";
import { cn } from "@/lib/cn";
import TierStack from "./TierStack";

const INFO_TITLE_ID = "tier-guide-title";

const ARROW_CLASS =
  "flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-colors hover:bg-fill-normal focus-visible:outline-2 focus-visible:outline-primary-40";

interface TierGuideProps {
  /** GUIDE_TIERS 순서대로 카드 포스터 */
  posters: (StaticImageData | string)[];
  /** 처음 보여 줄 등급 (GUIDE_TIERS 안 위치) */
  initialIndex: number;
}

/**
 * 테두리 가이드 본문 (디자이너 시안 2026-12-06): 입체 캐러셀 -> 썸네일 -> < 등급 이름 > -> 정보 상자
 * - 넘기기: 캐러셀 밀기 · 썸네일 누르기 · 화살표, 끝에서 처음으로 돎
 * - 썸네일은 6칸을 똑같이 나눔 (시안 375에서 335 폭에 딱 맞음, 좁은 폰에서도 가로 스크롤 없이 작아짐)
 * - 정보 상자는 높이를 잡아 둬서 등급마다 칩 수가 달라도 위쪽이 안 흔들림 (기본처럼 길면 아래로만 늘어남)
 * - 태블릿 · 데스크톱: (sub) 가운데 한 열 그대로, 카드 · 썸네일 · 글자만 한 단계 크게
 */
const TierGuide = ({ posters, initialIndex }: TierGuideProps) => {
  const [index, setIndex] = useState(initialIndex);
  const tier = GUIDE_TIERS[index];
  const guide = TIER_GUIDES[tier];
  const name = CARD_TIER_NAMES[tier];

  const go = (step: number) =>
    setIndex(
      (current) => (current + step + GUIDE_TIERS.length) % GUIDE_TIERS.length,
    );

  return (
    <div className="mt-8 flex flex-col items-center md:mt-10">
      <TierStack
        posters={posters}
        activeIndex={index}
        onPrev={() => go(-1)}
        onNext={() => go(1)}
      />

      <ul
        aria-label="카드 테두리"
        className="mt-8 grid w-full max-w-84 grid-cols-6 md:mt-10 md:max-w-96"
      >
        {GUIDE_TIERS.map((item, itemIndex) => {
          const isActive = itemIndex === index;
          return (
            <li key={item}>
              <button
                type="button"
                aria-label={`${CARD_TIER_NAMES[item]} 카드`}
                aria-current={isActive || undefined}
                onClick={() => setIndex(itemIndex)}
                className={cn(
                  // 고른 썸네일만 흰 테두리 (테두리 자리는 늘 있어서 고를 때 안 밀림)
                  "block w-full cursor-pointer rounded-lg border-2 p-0.5 outline-none transition-[opacity,border-color] focus-visible:outline-2 focus-visible:outline-primary-40",
                  isActive
                    ? "border-static-white"
                    : "border-transparent opacity-50 hover:opacity-80",
                )}
              >
                <MiniCard
                  poster={posters[itemIndex]}
                  tier={item}
                  sizes="(min-width: 768px) 56px, 48px"
                  className="aspect-5/7 h-auto w-full"
                />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-3 flex items-center gap-5 md:mt-4">
        <button
          type="button"
          aria-label="이전 테두리"
          onClick={() => go(-1)}
          className={ARROW_CLASS}
        >
          <Image src={ChevronLeftIcon} alt="" aria-hidden className="size-6" />
        </button>
        {/* 등급마다 글자 수가 달라도 화살표가 안 움직이게 폭 고정 */}
        <p
          aria-live="polite"
          className="min-w-20 text-center text-heading3 font-semibold text-label-normal md:min-w-24 md:text-heading2"
        >
          {name}
        </p>
        <button
          type="button"
          aria-label="다음 테두리"
          onClick={() => go(1)}
          className={ARROW_CLASS}
        >
          <Image src={ChevronRightIcon} alt="" aria-hidden className="size-6" />
        </button>
      </div>

      <section
        aria-labelledby={INFO_TITLE_ID}
        className="mt-4 flex min-h-62 w-full flex-col rounded-2xl bg-background-elevated-normal p-5 md:mt-6 md:min-h-68 md:p-6"
      >
        <h2
          id={INFO_TITLE_ID}
          className="text-body1 font-semibold text-label-normal md:text-heading3"
        >
          {name}
        </h2>
        <p className="mt-2 text-body2 text-label-alternative md:text-body1">
          {guide.description}
        </p>
        <h3 className="mt-5 text-label3 text-label-assistive md:text-label2">
          해당 상영관
        </h3>
        <ul className="mt-2.5 flex flex-wrap gap-2">
          {guide.screens.map((screen) => (
            <li
              key={screen}
              className="rounded-md bg-fill-strong px-2.5 py-1 text-body3 font-semibold text-label-normal md:text-body2"
            >
              {screen}
            </li>
          ))}
        </ul>
        {guide.note && (
          <p className="mt-3 text-body3 break-keep text-label-alternative md:text-body2">
            {guide.note}
          </p>
        )}
      </section>
    </div>
  );
};

export default TierGuide;
