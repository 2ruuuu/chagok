import Image, { type StaticImageData } from "next/image";
import crownBronze from "@/assets/imgs/crown-bronze.png";
import crownGold from "@/assets/imgs/crown-gold.png";
import crownSilver from "@/assets/imgs/crown-silver.png";
import CardStack, { type StackCard } from "@/components/card-stack/CardStack";
import MiniCard from "@/components/mini-card/MiniCard";
import { cn } from "@/lib/cn";
import {
  FEATURES,
  type FeatureId,
  LANDING_CONTAINER,
  SECTION_SPACE,
} from "../_constants";
import SectionHeading from "./SectionHeading";

const TITLE_ID = "welcome-archive-title";

/** 수집 현황 그림: 최근 6달 막대 (높이는 예시 값, 마지막 = 이번 달만 빨강, 홈 월별 기록과 같은 색) */
const MONTH_BARS = [
  { month: 1, height: "h-6" },
  { month: 2, height: "h-10" },
  { month: 3, height: "h-4" },
  { month: 4, height: "h-12" },
  { month: 5, height: "h-8" },
  { month: 6, height: "h-16" },
] as const;

/** 수집 현황 그림: 많이 본 포맷 칩 (예시) */
const SAMPLE_FORMATS = ["IMAX", "4DX", "2D"] as const;

/** 랭킹 그림: 시상대 (가운데 1위가 제일 높음) */
const PODIUM = [
  { crown: crownSilver, height: "h-10" },
  { crown: crownGold, height: "h-16" },
  { crown: crownBronze, height: "h-7" },
] as const;

interface FeatureVisualProps {
  id: FeatureId;
  /** 컬렉션 카드 묶음 */
  stackCards: StackCard[];
  /** 공유 이미지 예시 포스터 */
  sharePoster: StaticImageData | string;
}

/** 기능마다 위에 놓는 작은 그림 (꾸밈, 화면 읽기에서는 숨김). 앱 화면에서 쓰는 모양을 작게 옮김 */
const FeatureVisual = ({ id, stackCards, sharePoster }: FeatureVisualProps) => {
  if (id === "collection") {
    return <CardStack cards={stackCards} className="max-w-60" />;
  }

  if (id === "stats") {
    return (
      <div className="flex w-full max-w-52 flex-col gap-3">
        <ol className="flex h-16 items-end gap-2">
          {MONTH_BARS.map(({ month, height }, index) => (
            <li
              key={month}
              className={cn(
                "flex-1 rounded-xs",
                height,
                index === MONTH_BARS.length - 1
                  ? "bg-primary-40"
                  : "bg-neutral-70",
              )}
            />
          ))}
        </ol>
        <div className="flex gap-1.5">
          {SAMPLE_FORMATS.map((format) => (
            <span
              key={format}
              className="rounded-md bg-fill-strong px-2 py-0.5 text-caption2 font-semibold text-label-neutral"
            >
              {format}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (id === "share") {
    // 공유 이미지(1080×1920): 흐린 포스터 바탕 + 가운데 카드 + 아래 "차곡"
    return (
      <div className="relative flex aspect-9/16 h-36 flex-col items-center justify-center gap-2 overflow-hidden rounded-xl ring-1 ring-line-alternative">
        <Image
          src={sharePoster}
          alt=""
          aria-hidden
          fill
          sizes="81px"
          className="scale-125 object-cover opacity-60 blur-sm"
        />
        <MiniCard
          poster={sharePoster}
          sizes="44px"
          className="aspect-5/7 h-auto w-11 shadow-lg"
        />
        <span className="relative text-caption2 font-semibold text-static-white">
          차곡
        </span>
      </div>
    );
  }

  return (
    <ol className="flex items-end gap-1.5">
      {PODIUM.map(({ crown, height }) => (
        <li key={height} className="flex w-14 flex-col items-center gap-1">
          <Image
            src={crown}
            alt=""
            aria-hidden
            sizes="28px"
            className="size-7"
          />
          <span
            className={cn(
              "w-full rounded-t-md border border-line-normal border-b-0 bg-fill-strong",
              height,
            )}
          />
        </li>
      ))}
    </ol>
  );
};

interface ArchiveFeaturesProps {
  stackCards: StackCard[];
  sharePoster: StaticImageData | string;
}

/**
 * 모을수록 생기는 것: 컬렉션 · 수집 현황 · 공유 이미지 · 랭킹 (이미 있는 화면들)
 * 모바일 한 열 → 태블릿 2칸 → 데스크톱 4칸
 */
const ArchiveFeatures = ({ stackCards, sharePoster }: ArchiveFeaturesProps) => {
  return (
    <section aria-labelledby={TITLE_ID} className={SECTION_SPACE}>
      <div className={LANDING_CONTAINER}>
        <SectionHeading
          id={TITLE_ID}
          eyebrow="컬렉션"
          title={
            <>
              모을수록
              <br className="md:hidden" /> 나만의 관람 기록이 돼요
            </>
          }
          description="인증한 카드는 모두 컬렉션에 쌓이고, 언제든 다시 꺼내 볼 수 있어요."
        />

        <ul className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2 md:gap-5 xl:grid-cols-4 xl:gap-6">
          {FEATURES.map((feature) => (
            <li
              key={feature.id}
              className="landing-reveal flex flex-col rounded-2xl border border-line-alternative bg-background-elevated-alternative p-6"
            >
              <div
                aria-hidden
                className="flex h-44 items-center justify-center rounded-xl bg-fill-alternative px-4"
              >
                <FeatureVisual
                  id={feature.id}
                  stackCards={stackCards}
                  sharePoster={sharePoster}
                />
              </div>
              <h3 className="mt-6 text-heading3 break-keep">{feature.title}</h3>
              <p className="mt-2 text-body2 break-keep text-label-alternative">
                {feature.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ArchiveFeatures;
