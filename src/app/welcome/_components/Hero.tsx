import type { StaticImageData } from "next/image";
import { BROWSE_HREF } from "@/constants/browse";
import type { CardTier } from "@/lib/cards/tier";
import { cn } from "@/lib/cn";
import { isSiteOpen } from "@/lib/prelaunch";
import { HERO_CTA_ID, LANDING_CONTAINER } from "../_constants";
import HeroCardRail from "./HeroCardRail";
import HeroCardSync, { type HeroCardInfo } from "./HeroCardSync";
import PhoneMockup from "./PhoneMockup";
import StartLink from "./StartLink";

const TITLE_ID = "welcome-hero-title";

/** 첫 화면 버튼 문구 (하단 고정 · 마지막 버튼은 CTA_LABEL 그대로) */
const HERO_CTA_LABEL = "나만의 컬렉션 시작하기";

export type HeroCard = {
  poster: StaticImageData | string;
  tier: CardTier;
  format: string;
  /** 폰 가운데에 왔을 때 카드 아래에 보일 영화 정보 (모르면 null) */
  info: HeroCardInfo | null;
};

interface HeroProps {
  /** 가로줄 카드 7장 (가운데가 4번째). 가운데 카드는 폰 화면 앞에 놓임 */
  cards: HeroCard[];
}

/**
 * 랜딩 첫 화면 (에디토리얼형): 위 가운데 제목 · 한 줄 설명 · 버튼 → 폰(홈 화면) + 화면을 가로지르는 카드 줄. 처음엔 이 순서로 차례로 나타남 (REVEAL).
 * 주변 빛 · 그라디언트 없이 포스터와 카드 색만 보이게
 * - 폰은 실제 홈 첫 섹션을 줄여 넣은 것 (PhoneMockup, 꾸밈이라 aria-hidden)
 * - 카드 줄(HeroCardRail)은 폰 앞에서 끝없이 흐르고, 가운데 카드는 폰 속 홈 캐러셀 자리와 크기 · 중심이 같음 → 하나의 카드로 보임
 *   폰 속 카드 아래 영화 정보는 지금 가운데 카드의 영화 (HeroCardSync)
 */
/**
 * 처음 열릴 때 차례로 나타나기: 제목 → 보조 문구 → 버튼 → 폰(아래에서 올라옴).
 * CSS @starting-style(starting:)이라 JS 없이 첫 화면에서만 한 번 재생, 지원 안 하는 브라우저 · 동작 줄이기는 그냥 보임
 */
const REVEAL =
  "transition-[opacity,translate] duration-700 ease-out starting:opacity-0 motion-reduce:transition-none";

const Hero = ({ cards }: HeroProps) => {
  return (
    <section aria-labelledby={TITLE_ID} className="relative overflow-x-clip">
      <div
        className={cn(
          LANDING_CONTAINER,
          "flex flex-col items-center pt-14 text-center md:pt-24 md:[@media(max-height:56rem)]:pt-14",
        )}
      >
        <h1
          id={TITLE_ID}
          className={cn(
            "text-display2 break-keep text-label-strong md:text-hero2 xl:text-hero1",
            REVEAL,
            "starting:translate-y-4",
          )}
        >
          영화 속 순간을 나만의 카드로
        </h1>
        <p
          className={cn(
            "mt-5 max-w-90 text-body2 break-keep text-neutral-30 md:mt-6 md:max-w-120 md:text-body1",
            REVEAL,
            "delay-500 starting:translate-y-4",
          )}
        >
          차곡에서 극장 티켓으로 관람을 인증하면,
          <br />그 영화가 카드로 남아요.
        </p>
        {/* 버튼은 문구 바로 아래: 노트북(1280×720)에서도 첫 화면 안에 들어오게. 폰은 그 아래로 넘쳐도 됨 */}
        <StartLink
          id={HERO_CTA_ID}
          label={HERO_CTA_LABEL}
          className={cn(
            "mt-8 md:mt-10",
            REVEAL,
            "delay-700 starting:translate-y-4",
          )}
        />
        {/* 로그인 없이 홈으로. Link로 바꾸지 않기 (constants/browse.ts). 출시 전엔 홈이 막혀 있어서 숨김 */}
        {isSiteOpen() && (
          <a
            href={BROWSE_HREF}
            className={cn(
              "mt-3 rounded-xs px-3 py-2 text-body2 text-neutral-30 underline underline-offset-4 outline-none hover:text-label-normal focus-visible:outline-2 focus-visible:outline-primary-40",
              REVEAL,
              "delay-700 starting:translate-y-4",
            )}
          >
            먼저 둘러보기
          </a>
        )}
      </div>

      {/* 무대: 폰은 가운데 고정, 카드 줄만 폰 앞에서 흐름 */}
      <HeroCardSync
        infos={cards.map((card) => card.info)}
        initialIndex={Math.floor(cards.length / 2)}
      >
        <div
          data-hero-stage
          className={cn(
            "relative mt-12 flex justify-center md:mt-16 md:[@media(max-height:50rem)]:mt-12",
            REVEAL,
            "delay-1000 duration-1000 starting:translate-y-24",
          )}
        >
          {/* 폰은 꾸밈이라 읽지 않음 */}
          <div aria-hidden>
            <PhoneMockup cardCount={cards.length} />
          </div>

          {/* 카드 줄: 세로 위치는 HeroCardRail이 폰 속 카드 자리에 맞춰 정함 (JS 전엔 대략 같은 자리). 섹션이 overflow-x-clip이라 페이지는 가로로 안 밀림 */}
          <div className="absolute inset-x-0 top-[12%] z-10">
            <HeroCardRail cards={cards} />
          </div>
        </div>
      </HeroCardSync>

      <div aria-hidden className="h-20 md:h-28 xl:h-32" />
    </section>
  );
};

export default Hero;
