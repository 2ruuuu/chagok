import type { StaticImageData } from "next/image";
import MiniCard from "@/components/mini-card/MiniCard";
import { GUIDE_TIERS, TIER_GUIDES } from "@/constants/card-tiers";
import { CARD_TIER_NAMES } from "@/constants/collection";
import { LANDING_CONTAINER, SECTION_SPACE } from "../_constants";
import SectionHeading from "./SectionHeading";

const TITLE_ID = "welcome-tier-title";

/** 등급마다 보여 줄 대표 상영관 수 (칩이 길어서 앞에서 두 개만) */
const SCREEN_COUNT = 2;

interface TierShowcaseProps {
  /** GUIDE_TIERS 순서(랜드마크 → 기본)대로 카드 포스터 */
  posters: (StaticImageData | string)[];
}

/**
 * 카드 테두리 6단계 (product.md 카드 등급, 문구는 테두리 가이드와 같은 constants/card-tiers.ts).
 * 모바일: 가로로 밀어 보는 줄(화면 끝까지), 태블릿 3칸 × 2줄, 데스크톱 6칸 한 줄
 * 카드는 앱의 MiniCard 그대로 (명판 포맷은 140px 넘는 카드부터 보임)
 */
const TierShowcase = ({ posters }: TierShowcaseProps) => {
  return (
    <section aria-labelledby={TITLE_ID} className={SECTION_SPACE}>
      <div className={LANDING_CONTAINER}>
        <SectionHeading
          id={TITLE_ID}
          eyebrow="카드 테두리"
          title={
            <>
              어디서 봤는지도
              <br className="md:hidden" /> 카드에 남아요
            </>
          }
          description="특별한 상영관에서 볼수록 귀한 테두리를 받아요. 국내에 한 곳뿐인 상영관에서 봤다면 랜드마크 카드예요."
        />

        {/*
          모바일: 화면 끝까지 닿는 가로 스크롤 (HorizontalScroll과 같은 여백 상쇄), 키보드로도 밀 수 있게 목록에 포커스.
          relative: 안의 absolute 요소가 스크롤 밖으로 빠져 페이지 폭을 늘리지 않게
        */}
        <ul
          aria-label="카드 테두리 6단계"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: 가로 스크롤 목록은 키보드(화살표)로 밀 수 있어야 함 (안에 누를 것이 없음)
          tabIndex={0}
          className="landing-reveal relative -mx-5 mt-12 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto rounded-xs px-5 pb-2 outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-primary-40 md:mx-0 md:mt-16 md:grid md:snap-none md:grid-cols-3 md:gap-x-6 md:gap-y-12 md:overflow-visible md:px-0 xl:grid-cols-6 [&::-webkit-scrollbar]:hidden"
        >
          {GUIDE_TIERS.map((tier, index) => {
            const guide = TIER_GUIDES[tier];
            const poster = posters[index];
            return (
              <li key={tier} className="w-40 shrink-0 snap-start md:w-auto">
                {poster && (
                  <MiniCard
                    poster={poster}
                    tier={tier}
                    format={guide.plate.format}
                    theater={guide.plate.theater}
                    sizes="(min-width: 1440px) 180px, (min-width: 768px) 30vw, 160px"
                    className="card-mini-shadow aspect-5/7 h-auto w-full"
                  />
                )}
                <p className="mt-4 text-body1 font-semibold xl:text-heading3">
                  {CARD_TIER_NAMES[tier]}
                </p>
                <p className="mt-1 text-body3 break-keep text-label-neutral md:text-body2">
                  {guide.description}
                </p>
                <p className="mt-2 text-caption1 break-keep text-label-alternative md:text-label3 md:font-normal">
                  {guide.screens.slice(0, SCREEN_COUNT).join(" · ")}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default TierShowcase;
