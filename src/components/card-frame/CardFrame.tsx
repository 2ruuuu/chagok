import { cva } from "class-variance-authority";
import type { ReactNode } from "react";
import type { CardTier } from "@/lib/cards/tier";
import { cn } from "@/lib/cn";

/** 테두리가 있는 등급. 노테두리(standard) 카드는 지금처럼 포스터만 꽉 차게 */
export type FramedTier = Exclude<CardTier, "standard">;

export const isFramedTier = (tier: CardTier | undefined): tier is FramedTier =>
  tier !== undefined && tier !== "standard";

// 재질 (card-effects.css 카드 등급 프레임)
const frameVariants = cva("card-frame @container absolute inset-0 block", {
  variants: {
    tier: {
      bronze: "frame-bronze",
      silver: "frame-silver",
      gold: "frame-gold",
      diamond: "frame-diamond",
      red: "frame-red",
    },
  },
});

// 명판 글자: 금속 · 크리스탈은 새긴 글자, 레드는 금박
const plateTextVariants = cva("", {
  variants: {
    tier: {
      bronze: "plate-engrave",
      silver: "plate-engrave",
      gold: "plate-engrave",
      diamond: "plate-engrave",
      red: "foil-metal",
    },
  },
});

interface CardFrameProps {
  tier: FramedTier;
  /** 포맷 이름 (명판 왼쪽, 레드는 오른쪽 극장 뒤) */
  format: string;
  /** 극장 이름 (명판 오른쪽, 큰 카드에서만) */
  theater: string;
  /** 포스터 창 안에 들어갈 것 (포스터 · 홀로그램 · 배지). 창이 absolute 기준이 됨 */
  children: ReactNode;
}

/**
 * 등급 카드 테두리 (product.md 카드 등급): 포스터를 테두리 안 창에 넣고 아래 명판에 포맷 · 극장을 새김.
 * 단계가 오를수록 재질이 귀해짐: 브론즈 무광 < 실버 광택 < 골드 반짝이 < 다이아 은은한 무지개 < 레드 와인빛 · 금 테 · 금빛 포스터
 * 다이아 · 레드도 브론즈 · 실버처럼 은은하게 (기울이면 살짝 빛남)
 * 카드 면을 꽉 채움 (absolute inset-0). 크기는 카드 폭 기준(cqw)이라 큰 카드 · 작은 카드 같은 비율
 * - 테두리 3.4cqw (300 카드에서 약 10px), 명판 포함 아래 11cqw
 * - 명판 글자: 140px 미만(카드 묶음)은 없음 / 컬렉션 크기는 포맷만 / 240px 이상(큰 카드)은 극장까지
 * 포인터 값(--px · --py · --hyp)은 TicketCard의 card-scene에서 옴, 작은 카드는 기본값(가운데 · 0)
 */
const CardFrame = ({ tier, format, theater, children }: CardFrameProps) => {
  const label = tier === "red" ? "LANDMARK" : format;
  const detail = tier === "red" ? `${theater} · ${format}` : theater;
  const sparkles = tier === "gold" || tier === "diamond" || tier === "red";

  return (
    <span className={frameVariants({ tier })}>
      {tier === "diamond" && (
        <span
          aria-hidden
          className="card-frame-prism pointer-events-none absolute inset-0"
        />
      )}
      {sparkles && (
        <span
          aria-hidden
          className="card-frame-sparkle pointer-events-none absolute inset-0"
        />
      )}

      <span
        className={cn(
          "card-art-window absolute inset-x-[3.4cqw] top-[3.4cqw] bottom-[11cqw] block overflow-hidden rounded-[2.6cqw] bg-neutral-99",
          // 레드: 포스터 위 홀로그램을 금빛으로
          tier === "red" && "holo-gold",
        )}
      >
        {children}
      </span>

      {/* 같은 정보가 카드 뒷면 · 아래 글자에 있어서 스크린 리더에는 숨김 */}
      <span
        aria-hidden
        className="absolute inset-x-[4.6cqw] bottom-0 hidden h-[11cqw] items-center justify-between gap-[3cqw] pt-[1cqw] @min-[8.75rem]:flex"
      >
        <span
          className={cn(
            "shrink-0 text-[max(3.8cqw,0.5625rem)] leading-none font-extrabold tracking-[0.12em]",
            plateTextVariants({ tier }),
          )}
        >
          {label}
        </span>
        <span
          className={cn(
            "hidden min-w-0 truncate text-[3.1cqw] leading-none font-semibold tracking-[0.04em] @min-[15rem]:block",
            plateTextVariants({ tier }),
          )}
        >
          {detail}
        </span>
      </span>
    </span>
  );
};

export default CardFrame;
