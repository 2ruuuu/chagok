import Image, { type StaticImageData } from "next/image";
import CardFrame, { isFramedTier } from "@/components/card-frame/CardFrame";
import type { CardTier } from "@/lib/cards/tier";
import { cn } from "@/lib/cn";

interface MiniCardProps {
  /** import한 이미지 또는 이미지 URL */
  poster: StaticImageData | string;
  /** 포스터 설명. 옆에 제목이 있으면 비워 둠 → 꾸밈 이미지로 처리 */
  alt?: string;
  /** 카드 등급 (lib/cards/tier.ts). 성지 · 프리미엄 · 스페셜은 금속 프레임, 없으면 기본 카드 */
  tier?: CardTier;
  /** 프레임 명판 글자 (컬렉션 크기부터 보임) */
  format?: string;
  theater?: string;
  /** next/image sizes. 80px보다 크게 쓰면 실제 크기에 맞게 넘김 */
  sizes?: string;
  className?: string;
}

/**
 * 80×112 작은 관람 인증 카드 (포스터 + 고정 홀로그램). 앞면 VERIFIED 배지는 없앰 (2026-12-06)
 * 카드 묶음(CardStack), 컬렉션, 최근 남긴 관람 리뷰에서 같이 씀. 등급 카드는 프레임(CardFrame) 안에
 */
const MiniCard = ({
  poster,
  alt = "",
  tier,
  format = "",
  theater = "",
  sizes = "80px",
  className,
}: MiniCardProps) => {
  const art = (
    <>
      <Image
        src={poster}
        alt={alt}
        aria-hidden={alt ? undefined : true}
        fill
        // 흐린 미리보기는 import한 이미지에서만 자동 생성됨
        placeholder={typeof poster === "string" ? "empty" : "blur"}
        sizes={sizes}
        className="object-cover"
      />
      <span
        aria-hidden
        className="card-holo-static pointer-events-none absolute inset-0"
      />
    </>
  );

  return (
    <div
      className={cn(
        // 카드 비율이 5:7이라 모서리를 가로 6% / 세로 4.29%로 줘야 둥근 모서리가 찌그러지지 않음
        // @container: 안쪽 효과 크기를 카드 너비(cqw) 기준으로 맞춤 → 카드 크기가 바뀌어도 비율 유지
        "@container relative h-28 w-20 shrink-0 overflow-hidden rounded-[6%/4.29%]",
        className,
      )}
    >
      {isFramedTier(tier) ? (
        <CardFrame tier={tier} format={format} theater={theater}>
          {art}
        </CardFrame>
      ) : (
        art
      )}
    </div>
  );
};

export default MiniCard;
