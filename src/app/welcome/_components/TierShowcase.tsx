"use client";

import { useRef } from "react";
import TicketCard, { type Ticket } from "@/components/ticket-card/TicketCard";
import { TIER_GUIDES } from "@/constants/card-tiers";
import { CARD_TIER_NAMES } from "@/constants/collection";
import { CARD_TIERS, type CardTier } from "@/lib/cards/tier";
import { cn } from "@/lib/cn";
import { LANDING_CONTAINER } from "../_constants";
import Reveal from "./Reveal";
import {
  clamp01,
  easeInOut,
  lerp,
  usePinProgress,
  within,
} from "./value/usePinProgress";

const TITLE_ID = "welcome-tier-title";

/** 등급마다 보여 줄 대표 상영관 수 (앞에서 두 개) */
const SCREEN_COUNT = 2;
/** TicketCard 기본 폭 (md부터 w-90 = 360px, 모바일 w-75 = 300px). 화면에서는 scale로 줄임 */
const CARD_BASE = { width: 360, height: 504 };
/** 왼쪽 기본 → 오른쪽 랜드마크 (낮은 등급부터, 오른쪽으로 갈수록 귀함) */
const ORDER = CARD_TIERS;
/** 붙지 않는 화면 목록 등장: 오른쪽에서 한 장씩 밀려 들어옴 (밀어서 보는 가로 목록이라) */
const ITEM_DELAYS = [
  "delay-0",
  "delay-75",
  "delay-150",
  "delay-225",
  "delay-300",
  "delay-375",
];
const CENTER_TIER: CardTier = "red";

/**
 * 스크롤 구간
 * - APPEAR: 가운데 랜드마크 카드가 크게 나타남 (가장 귀한 테두리로 시작, 포스터가 없어 기본 카드는 처음에 거의 안 보여서)
 * - SPREAD: 랜드마크 카드 뒤에서 다른 테두리 카드들이 펼쳐짐 (가까운 자리부터 조금씩 늦게), 랜드마크 카드는 오른쪽 끝 제자리로 작아짐
 * - LABEL: 정렬이 끝나면 카드 아래 등급명 · 상영관
 * 그 뒤는 펼쳐진 채로 머물다 다음 섹션으로
 */
const APPEAR = { start: 0, length: 0.12 };
const SPREAD = { start: 0.14, length: 0.46, stagger: 0.05 };
const LABEL = { start: 0.72, length: 0.1 };

/**
 * 포스터 자리를 비우는 투명 1px (data URL이라 next/image가 최적화 없이 그대로 씀).
 * 포스터가 없으니 테두리 · 금속 질감 · 홀로그램만 보임
 */
const EMPTY_POSTER =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/** 등급 예시 카드: 포스터 없이 테두리 + 등급 명판만. 앞면만 보이고 뒤집히지 않아 뒷면 관람 정보는 안 씀 */
const ticketFor = (tier: CardTier): Ticket => ({
  title: "",
  originalTitle: "",
  poster: EMPTY_POSTER,
  format: TIER_GUIDES[tier].plate.format,
  tier,
  theater: TIER_GUIDES[tier].plate.theater,
  screen: "",
  watchedAt: "",
  showtime: "",
  seat: "",
  review: "",
  releasedAt: "",
  country: "",
  genres: [],
  certificateId: "",
});

interface TierLabelProps {
  tier: CardTier;
}

/** 카드 아래 등급명 · 한 줄 설명 · 대표 상영관 두 곳 (테두리 가이드와 같은 constants/card-tiers.ts) */
const TierLabel = ({ tier }: TierLabelProps) => {
  const guide = TIER_GUIDES[tier];
  return (
    <>
      <p className="text-body1 font-semibold text-label-strong xl:text-heading3">
        {CARD_TIER_NAMES[tier]}
      </p>
      <p className="mt-1 text-body3 break-keep text-neutral-30 md:text-body2">
        {guide.description}
      </p>
      <ul className="mt-2 flex flex-col gap-0.5 text-caption1 break-keep text-neutral-40 md:text-label3 md:font-normal">
        {guide.screens.slice(0, SCREEN_COUNT).map((screen) => (
          <li key={screen}>{screen}</li>
        ))}
      </ul>
    </>
  );
};

/**
 * 카드 테두리 섹션: 포스터 없는 카드 한 장이 관람한 상영관에 따라 6가지 테두리로 펼쳐짐.
 * 카드는 카드 상세의 TicketCard 그대로 (테두리 · 홀로그램 · 마우스를 올리면 기울며 빛 반사), 줄여서 씀. 뒤집기는 끔
 * - 붙는 화면(태블릿 이상 + 충분한 높이, usePinProgress와 같은 조건): 가운데 랜드마크 카드 → 뒤에서 양옆으로 펼쳐지며 움직이는 동안 홀로그램이 비침 → 같은 크기 · 같은 간격 한 줄 → 아래 등급명 · 상영관. 위로 올리면 거꾸로
 * - 모바일 · 낮은 화면 · 동작 줄이기: 붙지 않고 카드 + 설명 목록 (모바일은 가로로 밀어 보기, 태블릿 3칸 · 데스크톱 6칸)
 */
const TierShowcase = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // 카드마다 움직이는 중인지 (움직이는 동안만 홀로그램 변수를 넣고, 멈추면 한 번 되돌림)
  const movingRef = useRef<boolean[]>([]);

  const place = (progress: number | null) => {
    const stage = stageRef.current;
    if (!stage || progress === null) return;
    const row = stage.querySelector<HTMLElement>("[data-tier-row]");
    const labels = stage.querySelector<HTMLElement>("[data-tier-labels]");
    const cards = stage.querySelectorAll<HTMLElement>("[data-tier-card]");
    if (!row || !labels) return;

    const width = stage.clientWidth;
    const stageHeight = stage.clientHeight;
    const gap = width >= 1100 ? 24 : 16;
    const count = ORDER.length;
    // 설명 줄 높이 + 카드와의 간격 (설명은 카드 바로 아래)
    const labelsHeight =
      labels.offsetHeight +
      Number.parseFloat(getComputedStyle(labels).marginTop);
    // 정렬된 카드 크기: 6장이 폭에, 카드 + 설명이 무대 높이에 들어가게
    const cardWidth = Math.min(
      (width - gap * (count - 1)) / count,
      ((stageHeight - labelsHeight) * CARD_BASE.width) / CARD_BASE.height,
    );
    const rowScale = cardWidth / CARD_BASE.width;
    stage.style.setProperty("--tier-card-w", `${cardWidth}px`);
    stage.style.setProperty("--tier-gap", `${gap}px`);
    row.style.height = `${(cardWidth * CARD_BASE.height) / CARD_BASE.width}px`;
    // 처음 가운데 카드: 무대 높이의 90% (설명이 나오기 전이라 아래 칸까지 씀)
    const openScale = Math.min(
      (stageHeight * 0.9) / CARD_BASE.height,
      rowScale * 2.4,
    );
    const centerIndex = ORDER.indexOf(CENTER_TIER);
    const appeared = easeInOut(within(progress, APPEAR.start, APPEAR.length));

    cards.forEach((card, index) => {
      const finalX = (index - (count - 1) / 2) * (cardWidth + gap);
      const isCenter = index === centerIndex;
      // 가까운 자리부터 펼쳐짐 (가운데 카드는 맨 처음 움직임)
      const order = Math.abs(finalX) / (cardWidth + gap);
      const spread = easeInOut(
        within(
          progress,
          SPREAD.start + (isCenter ? 0 : order * SPREAD.stagger),
          SPREAD.length,
        ),
      );
      const arc = Math.sin(Math.PI * spread);
      const side = finalX === 0 ? 0 : Math.sign(finalX);
      const startScale = isCenter ? openScale : openScale * 0.92;
      const x = lerp(0, finalX, spread);
      // 처음엔 설명 칸까지 써서 가운데, 펼쳐지며 줄 가운데로. 움직이는 동안 살짝 떠오름
      const y = lerp(labelsHeight / 2, 0, spread) - arc * 16;
      const scale = lerp(startScale, rowScale, spread);
      const rotate = arc * side * 5;
      card.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotate}deg) scale(${scale})`;
      // 가운데 카드가 맨 앞, 나머지는 그 뒤에서 나옴
      card.style.zIndex = isCenter
        ? `${count + 1}`
        : `${count - Math.round(order)}`;
      card.style.opacity = isCenter
        ? `${appeared}`
        : `${clamp01(spread * 4) * appeared}`;

      // 펼쳐지는 동안 홀로그램 · 빛 반사가 비침 (마우스를 올렸을 때와 같은 변수를 시간 대신 스크롤로)
      const scene = card.querySelector<HTMLElement>(".card-scene");
      if (!scene) return;
      const moving = spread > 0 && spread < 1;
      if (moving) {
        scene.style.setProperty("--px", `${0.5 + side * 0.35 * arc}`);
        scene.style.setProperty("--py", `${0.5 - 0.3 * arc}`);
        scene.style.setProperty("--hyp", `${arc * 0.9}`);
        scene.style.setProperty("--ry", `${side * arc * 10}deg`);
      } else if (movingRef.current[index]) {
        for (const name of ["--px", "--py", "--hyp", "--ry"]) {
          scene.style.removeProperty(name);
        }
      }
      movingRef.current[index] = moving;
    });

    const labeled = easeInOut(within(progress, LABEL.start, LABEL.length));
    labels.style.opacity = `${labeled}`;
    labels.style.transform = `translate3d(0, ${lerp(16, 0, labeled)}px, 0)`;
  };

  usePinProgress(trackRef, place);

  return (
    <section aria-labelledby={TITLE_ID}>
      <div
        ref={trackRef}
        className="relative py-20 md:py-24 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-[200svh] [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:py-0"
      >
        <div className="relative [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:sticky [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:top-16 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-[calc(100svh-4rem)] xl:[@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:top-18 xl:[@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-[calc(100svh-4.5rem)]">
          <div
            className={`${LANDING_CONTAINER} flex h-full flex-col [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:py-10`}
          >
            <div className="flex flex-col items-center text-center">
              <p className="text-label2 font-semibold text-label-strong md:text-label1">
                특별한 관람 경험
              </p>
              <h2
                id={TITLE_ID}
                className="mt-3 text-heading1 break-keep text-label-strong md:text-display1 xl:text-hero2"
              >
                같은 영화라도,
                <br />
                나의 관람 경험은 다르니까
              </h2>
              <p className="mt-3 text-body2 break-keep text-neutral-30 md:mt-4 md:text-body1">
                어떤 상영관에서 영화를 봤는지에 따라
                <br />
                서로 다른 테두리의 카드를 만날 수 있어요.
              </p>
            </div>

            {/* 붙는 화면: 카드 줄(카드 높이) + 설명 줄을 남은 높이 가운데에. 카드는 줄 가운데 기준으로 place가 옮김 */}
            <div
              ref={stageRef}
              className="mt-8 hidden min-h-0 flex-1 flex-col justify-center [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:flex"
            >
              <div data-tier-row className="relative shrink-0">
                {ORDER.map((tier) => (
                  <div
                    key={tier}
                    data-tier-card
                    aria-hidden
                    className="absolute top-1/2 left-1/2 -mt-63 -ml-45 h-126 w-90 opacity-0 will-change-transform"
                  >
                    <TicketCard
                      ticket={ticketFor(tier)}
                      flippable={false}
                      active={false}
                    />
                  </div>
                ))}
              </div>
              <ul
                data-tier-labels
                aria-label="카드 테두리 6단계"
                className="mt-5 grid grid-cols-[repeat(6,var(--tier-card-w,1fr))] justify-center gap-x-(--tier-gap) text-center opacity-0"
              >
                {ORDER.map((tier) => (
                  <li key={tier}>
                    <TierLabel tier={tier} />
                  </li>
                ))}
              </ul>
            </div>

            {/*
              붙지 않는 화면: 모바일은 화면 끝까지 닿는 가로 스크롤(밀어서 6장 다 보기), 태블릿 3칸 · 데스크톱 6칸.
              카드는 같은 TicketCard를 줄여 넣음 (모바일 기본 폭 300 → 200)
              relative: 안의 absolute 요소가 스크롤 밖으로 빠져 페이지 폭을 늘리지 않게
            */}
            <Reveal
              as="ul"
              threshold={0.2}
              aria-label="카드 테두리 6단계"
              // tabIndex: 가로 스크롤 목록은 키보드(화살표)로 밀 수 있어야 함 (안의 카드는 뒤집히지 않아 누를 것이 없음)
              tabIndex={0}
              className="relative -mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto rounded-xs px-5 pt-2 pb-2 outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-primary-40 md:mx-0 md:mt-14 md:grid md:snap-none md:grid-cols-3 md:gap-x-6 md:gap-y-12 md:overflow-visible md:px-0 xl:grid-cols-6 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:hidden [&::-webkit-scrollbar]:hidden"
            >
              {ORDER.map((tier, index) => (
                <li
                  key={tier}
                  className={cn(
                    "w-50 shrink-0 snap-start text-center transition-[opacity,translate] duration-700 ease-out md:w-auto motion-safe:translate-x-10 motion-safe:opacity-0 motion-safe:group-data-shown:translate-x-0 motion-safe:group-data-shown:opacity-100",
                    ITEM_DELAYS[index],
                  )}
                >
                  <div aria-hidden className="relative mx-auto h-70 w-50">
                    <div className="absolute top-0 left-0 origin-top-left scale-[0.6667] md:scale-[0.5556]">
                      <TicketCard
                        ticket={ticketFor(tier)}
                        flippable={false}
                        active={false}
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <TierLabel tier={tier} />
                  </div>
                </li>
              ))}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TierShowcase;
