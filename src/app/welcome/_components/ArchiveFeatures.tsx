import Image, { type StaticImageData } from "next/image";
import MonthlyCountChart from "@/app/(main)/_components/MonthlyCountChart";
import Podium from "@/app/(main)/ranking/_components/Podium";
import CardStack, { type StackCard } from "@/components/card-stack/CardStack";
import MiniCard from "@/components/mini-card/MiniCard";
import { cn } from "@/lib/cn";
import type { RankingEntry } from "@/lib/ranking/get-ranking";
import {
  FEATURES,
  type FeatureId,
  HEADING_TO_CONTENT,
  LANDING_CONTAINER,
  SECTION_SPACE,
} from "../_constants";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const TITLE_ID = "welcome-archive-title";

/** 관람 통계 예시: 최근 6달 월별 카드 수 (홈 수집 현황 막대 그대로, 마지막 = 이번 달) */
const SAMPLE_MONTHLY = [
  { month: 7, count: 2 },
  { month: 8, count: 4 },
  { month: 9, count: 1 },
  { month: 10, count: 5 },
  { month: 11, count: 3 },
  { month: 12, count: 6 },
];

/** 랭킹 예시: 1~3위 (랭킹 화면 시상대 그대로, 사진은 기본 이미지) */
const SAMPLE_PODIUM: RankingEntry[] = [
  {
    userId: "landing-rank-1",
    rank: 1,
    cardCount: 124,
    nickname: "용아맥러",
    avatarUrl: null,
    change: { type: "same" },
  },
  {
    userId: "landing-rank-2",
    rank: 2,
    cardCount: 98,
    nickname: "주말극장",
    avatarUrl: null,
    change: { type: "up", value: 1 },
  },
  {
    userId: "landing-rank-3",
    rank: 3,
    cardCount: 87,
    nickname: "팝콘",
    avatarUrl: null,
    change: { type: "down", value: 1 },
  },
];

/** 항목마다 나타나는 시점 (왼쪽부터 차례로) */
const DELAYS = ["delay-0", "delay-150", "delay-300", "delay-450"];

interface FeatureVisualProps {
  id: FeatureId;
  stackCards: StackCard[];
  sharePoster: StaticImageData | string;
}

/**
 * 기능 그림 (꾸밈, 화면 읽기에서 숨김). 서비스 컴포넌트를 그대로 쓰고, 같은 크기 판(FeatureCard) 가운데에 판 폭 기준으로 맞춤
 * (판 폭: 모바일 약 160 · 태블릿 약 336 · 1024 약 222 · 1280 약 270 · 1440 약 282)
 * - 컬렉션: 홈 카드 묶음(CardStack)
 * - 관람 통계: 홈 수집 현황 월별 막대(MonthlyCountChart)
 * - 공유: 공유 이미지 구성(흐린 포스터 + 가운데 카드 + "차곡", lib/card-image는 서버 PNG라 같은 구성을 작게)
 * - 랭킹: 랭킹 화면 1~3위 시상대(Podium, 560px 폭을 줄임)
 */
const FeatureVisual = ({ id, stackCards, sharePoster }: FeatureVisualProps) => {
  if (id === "collection") {
    return <CardStack cards={stackCards} className="w-[84%]" />;
  }

  if (id === "stats") {
    return (
      // 224px로 그리고 판 폭에 맞춰 줄임 (좁은 칸에서 "12월"이 줄바뀌지 않게)
      <div className="w-56 shrink-0 scale-[0.62] md:scale-100 min-[64rem]:scale-[0.85] xl:scale-100">
        <MonthlyCountChart counts={SAMPLE_MONTHLY} />
      </div>
    );
  }

  if (id === "share") {
    return (
      <div className="relative flex aspect-9/16 h-[82%] flex-col items-center justify-center gap-2 overflow-hidden rounded-xl">
        <Image
          src={sharePoster}
          alt=""
          fill
          sizes="100px"
          className="scale-125 object-cover opacity-70 blur-sm"
        />
        <MiniCard
          poster={sharePoster}
          sizes="56px"
          className="aspect-5/7 h-auto w-[62%]"
        />
        <span className="relative text-caption2 font-semibold text-static-white">
          차곡
        </span>
      </div>
    );
  }

  // 시상대 원래 크기(560 × 약 330)를 판 폭의 약 80%로 줄여 가운데
  return (
    <div className="relative size-full">
      <div className="absolute top-1/2 left-1/2 w-140 -translate-1/2 scale-[0.24] md:scale-[0.48] min-[64rem]:scale-[0.32] xl:scale-[0.4]">
        <Podium entries={SAMPLE_PODIUM} />
      </div>
    </div>
  );
};

interface ArchiveFeaturesProps {
  stackCards: StackCard[];
  sharePoster: StaticImageData | string;
}

/**
 * 영화를 즐기는 또 다른 재미: 수집 · 관람 통계 · 공유 · 랭킹을 가볍게 (앞 섹션보다 힘을 뺀 정리 구간).
 * 같은 크기 판(바탕보다 한 단계 밝은 면, 테두리 없음, 모바일 1:1 · 태블릿부터 4:3) 가운데에 그림, 아래 왼쪽 정렬 기능명 + 한 줄.
 * 모바일 · 태블릿 2 × 2 → 1024부터 4칸, 화면에 들어오면 왼쪽부터 차례로 나타남
 */
const ArchiveFeatures = ({ stackCards, sharePoster }: ArchiveFeaturesProps) => {
  return (
    <section aria-labelledby={TITLE_ID} className={SECTION_SPACE}>
      <div className={LANDING_CONTAINER}>
        <SectionHeading
          id={TITLE_ID}
          title="영화를 즐기는 또 다른 재미"
          description="모으고, 돌아보고, 함께 나누는 나만의 영화 생활"
        />

        <Reveal
          as="ul"
          className={cn(
            "grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-8 md:gap-y-10 min-[64rem]:grid-cols-4 min-[64rem]:gap-x-6",
            HEADING_TO_CONTENT,
          )}
        >
          {FEATURES.map((feature, index) => (
            <li
              key={feature.id}
              className={cn(
                "flex flex-col transition-[opacity,translate] duration-700 ease-out motion-safe:translate-y-6 motion-safe:opacity-0 motion-safe:group-data-shown:translate-y-0 motion-safe:group-data-shown:opacity-100",
                DELAYS[index],
              )}
            >
              <div
                aria-hidden
                className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-background-elevated-alternative md:aspect-4/3 md:rounded-2xl"
              >
                <FeatureVisual
                  id={feature.id}
                  stackCards={stackCards}
                  sharePoster={sharePoster}
                />
              </div>
              <h3 className="mt-4 text-body1 font-semibold break-keep text-label-strong md:text-heading3">
                {feature.title}
              </h3>
              <p className="mt-1 text-body3 break-keep text-neutral-30 md:text-body2">
                {feature.description}
              </p>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
};

export default ArchiveFeatures;
