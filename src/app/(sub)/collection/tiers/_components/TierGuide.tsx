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

// 보이는 크기는 시안(16)대로, 누르는 영역만 40. 넘치는 만큼(위아래 6)은 -my-1.5로 줄 높이 28에서 뺌
const ARROW_CLASS =
  "-my-1.5 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-colors hover:bg-fill-normal focus-visible:outline-2 focus-visible:outline-primary-40";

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
    <div className="mt-9.25 flex flex-col items-center md:mt-10">
      <TierStack
        posters={posters}
        activeIndex={index}
        onPrev={() => go(-1)}
        onNext={() => go(1)}
      />

      <ul
        aria-label="카드 테두리"
        className="mt-8.25 grid w-full max-w-84 grid-cols-6 gap-0.5 md:mt-10 md:max-w-96"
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
                  // 고른 썸네일만 흰 테두리 (바깥으로 그려서 고를 때 안 밀림)
                  "block w-full cursor-pointer rounded-lg p-0.75 ring-2 outline-none transition-[opacity,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-40",
                  isActive
                    ? "ring-static-white"
                    : "ring-transparent opacity-45 hover:opacity-80",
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

      <div className="mt-5 flex h-7 items-center gap-1.5">
        <button
          type="button"
          aria-label="이전 테두리"
          onClick={() => go(-1)}
          className={ARROW_CLASS}
        >
          <Image src={ChevronLeftIcon} alt="" aria-hidden className="size-4" />
        </button>
        {/* 등급마다 글자 수가 달라도 화살표가 안 움직이게 폭 고정 */}
        <p
          aria-live="polite"
          className="min-w-18 text-center text-label1 text-static-white md:min-w-24 md:text-heading3"
        >
          {name}
        </p>
        <button
          type="button"
          aria-label="다음 테두리"
          onClick={() => go(1)}
          className={ARROW_CLASS}
        >
          <Image src={ChevronRightIcon} alt="" aria-hidden className="size-4" />
        </button>
      </div>

      <section
        aria-labelledby={INFO_TITLE_ID}
        className="mt-5 flex min-h-62.5 w-full flex-col gap-2 rounded-lg bg-common-0/8 px-5 py-4.5 md:mt-6 md:p-6"
      >
        <h2
          id={INFO_TITLE_ID}
          className="text-label1 text-static-white md:text-heading3"
        >
          {name}
        </h2>
        <p className="text-body3 text-neutral-20 md:text-body2">
          {guide.description}
        </p>
        <h3 className="border-t border-line-alternative pt-2 text-caption1 text-neutral-50 md:text-body3">
          해당 상영관
        </h3>
        <ul className="flex flex-wrap gap-1 md:gap-1.5">
          {guide.screens.map((screen) => (
            <li
              key={screen}
              className="rounded-md bg-common-0/10 px-2 py-1 text-label3 text-static-white md:text-label2"
            >
              {screen}
            </li>
          ))}
        </ul>
        {guide.note && (
          <p className="text-body3 break-keep text-neutral-30 md:text-body2">
            {guide.note}
          </p>
        )}
      </section>
    </div>
  );
};

export default TierGuide;
