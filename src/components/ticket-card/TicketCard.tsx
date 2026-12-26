"use client";

import { cva } from "class-variance-authority";
import Image, { type StaticImageData } from "next/image";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import BadgeCheckGreen from "@/assets/icons/badge-check-green.svg";
import CardFrame, { isFramedTier } from "@/components/card-frame/CardFrame";
import type { CardTier } from "@/lib/cards/tier";
import { cn } from "@/lib/cn";

export type Ticket = {
  title: string;
  originalTitle: string;
  /** import한 이미지 또는 이미지 URL (TMDB 포스터 등) */
  poster: StaticImageData | string;
  format: string;
  /** 카드 등급 (lib/cards/tier.ts). 브론즈~레드는 테두리 · 뒷면 색이 달라짐, 없으면 노테두리 */
  tier?: CardTier;
  theater: string;
  screen: string;
  watchedAt: string;
  showtime: string;
  seat: string;
  /** 공유 리뷰: 사이트에 공개되는 영화 리뷰 (마이 "관람 리뷰"), 티켓 인증 때 필수. 카드에는 안 보임 */
  review: string;
  /** 소감: 나만 보는 솔직한 느낌, 절취선 아래 밑줄 칸에 들어감. 없으면 빈 줄만 보임 */
  comment?: string;
  releasedAt: string;
  country: string;
  genres: string[];
  certificateId: string;
};

const MAX_TILT_X = 10;
const MAX_TILT_Y = 14;

// 발급 순간 연출: 빛이 카드 가장자리를 따라 한 바퀴 도는 시간 · 반지름(카드 폭 대비)
const INTRO_DURATION_MS = 1600;
const INTRO_DELAY_MS = 300;
const INTRO_RADIUS = 0.4;

// 카드 한 면 공통. 효과 클래스(card-*)는 src/app/card-effects.css
// 모션 줄이기 설정이면 뒤집기는 회전 대신 페이드
const FACE_CLASS =
  "card-face absolute inset-0 block overflow-hidden rounded-(--card-radius) ring-1 ring-common-0/10 backface-hidden motion-reduce:transition-opacity motion-reduce:duration-200";

// 효과 레이어 공통 (카드 위를 덮고 클릭은 통과)
const LAYER_CLASS = "pointer-events-none absolute inset-0";

// 감상평 칸 밑줄 개수
const RULED_LINES = [1, 2, 3];

interface TicketCardProps {
  ticket: Ticket;
  /** 넘기면 바깥에서 앞/뒷면을 제어 (캐러셀 등). 안 넘기면 카드가 스스로 관리 */
  flipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  /**
   * 지금 주목받는 카드인지 (캐러셀 가운데). false면 계속 도는 효과(빛 쓸기)를 끔 (화면에 여러 장일 때 성능).
   * 안 넘기면 true (카드 상세처럼 한 장만 있을 때)
   */
  active?: boolean;
  /** false면 탭해도 뒤집히지 않음 (발급 완료 화면). 기본 true */
  flippable?: boolean;
  /** true면 화면에 나올 때 카드가 한 바퀴 기울며 홀로그램이 반짝임, 한 번만 (발급 완료 화면) */
  intro?: boolean;
  /** 모바일에서 280×392 (카드 상세 · 홈 캐러셀). 기본은 300×420, md부터는 둘 다 360 */
  compact?: boolean;
  /** 화면 크기에 따라 폭을 바꿀 때 (높이는 폭에 맞춰짐) */
  className?: string;
}

const TicketCard = ({
  ticket,
  flipped: flippedProp,
  onFlippedChange,
  active = true,
  flippable = true,
  intro = false,
  compact = false,
  className,
}: TicketCardProps) => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const [innerFlipped, setInnerFlipped] = useState(false);
  const isControlled = flippedProp !== undefined;
  const flipped = isControlled ? flippedProp : innerFlipped;

  const toggleFlipped = () => {
    const next = !flipped;
    if (!isControlled) setInnerFlipped(next);
    onFlippedChange?.(next);
  };

  const setVars = (px: number, py: number) => {
    const scene = sceneRef.current;
    if (!scene) return;

    const dx = px - 0.5;
    const dy = py - 0.5;
    const hyp = Math.min(Math.hypot(dx, dy) / 0.5, 1);

    scene.style.setProperty("--px", px.toFixed(3));
    scene.style.setProperty("--py", py.toFixed(3));
    scene.style.setProperty("--rx", `${(-dy * 2 * MAX_TILT_X).toFixed(2)}deg`);
    scene.style.setProperty("--ry", `${(dx * 2 * MAX_TILT_Y).toFixed(2)}deg`);
    scene.style.setProperty("--hyp", hyp.toFixed(3));
  };

  // 회전하는 카드가 아니라 고정된 scene 기준으로 좌표를 잡아야 떨림이 없음
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const scene = sceneRef.current;
    if (!scene) return;

    const rect = scene.getBoundingClientRect();
    const px = Math.min(
      Math.max((event.clientX - rect.left) / rect.width, 0),
      1,
    );
    const py = Math.min(
      Math.max((event.clientY - rect.top) / rect.height, 0),
      1,
    );

    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => setVars(px, py));
  };

  const handlePointerEnter = () => {
    sceneRef.current?.setAttribute("data-active", "");
  };

  const handlePointerLeave = () => {
    cancelAnimationFrame(frameRef.current);
    sceneRef.current?.removeAttribute("data-active");
    setVars(0.5, 0.5);
    sceneRef.current?.style.setProperty("--hyp", "0");
  };

  // 발급 순간 연출: 포인터 대신 시간으로 같은 변수(--px · --py · --rx · --ry · --hyp)를 한 바퀴 움직임
  // setVars · sceneRef는 렌더마다 같은 요소를 가리켜서 intro가 바뀔 때만 다시 실행하면 됨
  // biome-ignore lint/correctness/useExhaustiveDependencies: 위 설명
  useEffect(() => {
    const scene = sceneRef.current;
    if (!intro || !scene) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let startedAt = 0;

    const step = (now: number) => {
      if (!startedAt) startedAt = now;
      const progress = Math.min((now - startedAt) / INTRO_DURATION_MS, 1);
      const angle = progress * Math.PI * 2 - Math.PI / 2;
      setVars(
        0.5 + Math.cos(angle) * INTRO_RADIUS,
        0.5 + Math.sin(angle) * INTRO_RADIUS,
      );

      if (progress < 1) {
        frame = requestAnimationFrame(step);
        return;
      }
      scene.removeAttribute("data-active");
      setVars(0.5, 0.5);
      scene.style.setProperty("--hyp", "0");
    };

    const timer = setTimeout(() => {
      scene.setAttribute("data-active", "");
      frame = requestAnimationFrame(step);
    }, INTRO_DELAY_MS);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [intro]);

  return (
    <div
      ref={sceneRef}
      className={cn(
        "card-scene relative aspect-5/7 w-75 touch-pan-x touch-pan-y perspective-[1000px] [--card-radius:1.25rem] md:w-90",
        compact && "w-70 max-md:[--card-radius:1rem]",
        className,
      )}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
    >
      <div className="size-full transform-3d animate-card-wobble motion-reduce:animate-none">
        <button
          type="button"
          aria-pressed={flippable ? flipped : undefined}
          aria-disabled={flippable ? undefined : true}
          tabIndex={flippable ? undefined : -1}
          aria-label={
            flippable
              ? `${ticket.title} 관람 인증 카드, ${flipped ? "앞면" : "뒷면"} 보기`
              : `${ticket.title} 관람 인증 카드`
          }
          onClick={flippable ? toggleFlipped : undefined}
          className={cn(
            "card-tilt block size-full rounded-(--card-radius) text-left outline-none transform-3d focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-40",
            flippable ? "cursor-pointer" : "cursor-default",
          )}
        >
          <span
            className={cn(
              "relative block size-full transform-3d transition-transform duration-800 ease-spring",
              flipped && "motion-safe:rotate-y-180",
            )}
          >
            <CardFront ticket={ticket} flipped={flipped} animated={active} />
            <CardBack ticket={ticket} flipped={flipped} compact={compact} />
          </span>
        </button>
      </div>
    </div>
  );
};

interface CardFaceProps {
  ticket: Ticket;
  flipped: boolean;
}

interface CardBackProps extends CardFaceProps {
  compact: boolean;
}

interface CardFrontProps extends CardFaceProps {
  /** 계속 도는 효과(빛 쓸기), 가운데 카드만 */
  animated: boolean;
}

const CardFront = ({ ticket, flipped, animated }: CardFrontProps) => {
  // 포스터 + 효과. 등급 카드는 프레임 안 창에, 기본 카드는 면에 꽉 차게
  const art = (
    <>
      <Image
        src={ticket.poster}
        alt={`${ticket.title} 포스터`}
        // URL 포스터는 크기 정보가 없어서 fill (앞면 span이 absolute라 기준이 됨)
        fill
        placeholder={typeof ticket.poster === "string" ? "empty" : "blur"}
        preload
        sizes="(min-width: 768px) 360px, 300px"
        className="card-parallax size-full object-cover"
      />

      {/* 앞면은 포스터 위로 빛줄기가 가만히 있어도 보이도록 더 진하게 */}
      <span
        className={cn(
          LAYER_CLASS,
          "card-holo [--holo-base:0.4] [--holo-gain:0.45]",
        )}
      />
      <span className={cn(LAYER_CLASS, "card-glare")} />
      {/* 무한 반복이라 매 프레임 다시 그림 → 가운데 카드에만 (옆 카드까지 돌면 렉) */}
      {animated && (
        <span
          className={cn(
            LAYER_CLASS,
            "card-sheen animate-card-sheen motion-reduce:animate-none",
          )}
        />
      )}
    </>
  );

  return (
    <span
      className={cn(
        FACE_CLASS,
        "bg-neutral-99",
        flipped && "motion-reduce:opacity-0",
      )}
    >
      {isFramedTier(ticket.tier) ? (
        <CardFrame
          tier={ticket.tier}
          format={ticket.format}
          theater={ticket.theater}
        >
          {art}
        </CardFrame>
      ) : (
        art
      )}
    </span>
  );
};

// 뒷면 등급 색 (card-effects.css 등급 뒷면): 바탕 · 무지개 띠 · 금속 글자. 노테두리 · 다이아는 기본 뒷면
const backTierVariants = cva("", {
  variants: {
    tier: {
      standard: "",
      bronze: "back-bronze holo-bronze",
      silver: "back-silver holo-silver",
      gold: "back-gold holo-gold",
      diamond: "",
      red: "back-red holo-wine",
    },
  },
});

/** 뒷면 머리글 · 포맷을 등급 색 금속 글자로 쓰는 등급 */
const hasMetalBack = (tier: CardTier | undefined) =>
  tier === "bronze" || tier === "silver" || tier === "gold" || tier === "red";

const CardBack = ({ ticket, flipped, compact }: CardBackProps) => {
  const metal = hasMetalBack(ticket.tier);

  const rows = [
    ["극장", ticket.theater],
    ["상영관", ticket.screen],
    ["일시", `${ticket.watchedAt} ${ticket.showtime}`],
    ["좌석", ticket.seat],
  ];

  return (
    <span
      className={cn(
        FACE_CLASS,
        "card-notched [--notch-y:66%] motion-safe:rotate-y-180",
        backTierVariants({ tier: ticket.tier ?? "standard" }),
        !flipped && "motion-reduce:opacity-0",
      )}
    >
      <span className={cn(LAYER_CLASS, "card-back-bg")} />
      <span className={cn(LAYER_CLASS, "card-guilloche")} />
      <span className={cn(LAYER_CLASS, "card-holo")} />
      <span className={cn(LAYER_CLASS, "card-glare-back")} />

      <span className="relative flex h-full flex-col px-5 pt-6 pb-5">
        <span className="flex items-center justify-between">
          <span
            className={cn(
              "text-label3 font-semibold tracking-widest",
              metal ? "foil-metal" : "foil-text",
            )}
          >
            {ticket.tier === "red" ? "CHAGOK LANDMARK" : "CHAGOK TICKET"}
          </span>
          <span
            className={cn(
              "text-label3 font-extrabold tracking-widest",
              metal ? "foil-metal" : "holo-text",
            )}
          >
            {ticket.format}
          </span>
        </span>

        <span
          className={cn(
            "mt-4 flex items-baseline gap-2 md:flex-wrap md:gap-y-0",
            // md부터 · 작은 카드: 원제가 길면 다음 줄로 내려서 제목이 쪼개지지 않게
            compact && "max-md:mt-3 max-md:flex-wrap max-md:gap-y-0",
          )}
        >
          <span
            className={cn(
              "foil-text text-display2 md:line-clamp-2 md:break-keep md:wrap-anywhere",
              compact &&
                "max-md:line-clamp-2 max-md:break-keep max-md:text-ticket-title max-md:wrap-anywhere",
            )}
          >
            {ticket.title}
          </span>
          <span
            className={cn(
              "text-label2 font-medium tracking-widest text-neutral-20 md:truncate",
              compact && "max-md:truncate",
            )}
          >
            {ticket.originalTitle}
          </span>
        </span>

        <span
          className={cn(
            "mt-6 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2.5",
            compact && "max-md:mt-4 max-md:gap-y-2",
          )}
        >
          {rows.map(([label, value]) => (
            <span key={label} className="contents">
              <span className="text-caption1 text-neutral-30">{label}</span>
              <span className="text-label2 font-medium text-static-white">
                {value}
              </span>
            </span>
          ))}
        </span>

        {/* 절취선: 양쪽 노치 높이(--notch-y)에 맞춘 점선 */}
        <span className="absolute inset-x-0 top-(--notch-y) block before:absolute before:inset-x-4.5 before:top-0 before:border-t-[1.5px] before:border-dashed before:border-common-0/25" />

        <span className="mt-auto flex flex-col gap-2">
          {/* 감상평 밑줄 3칸: 밑줄은 항상 3줄, 글자는 그 위에 겹쳐서 줄마다 앉음 (줄 높이 h-7 = leading-7) */}
          <span className="relative block">
            {RULED_LINES.map((line) => (
              <span
                key={line}
                className="block h-7 border-b border-common-0/25"
                aria-hidden
              />
            ))}
            <span className="absolute inset-0 line-clamp-3 text-label2 leading-7 font-medium wrap-break-word break-keep text-static-white">
              {ticket.comment}
            </span>
          </span>
          <span className="flex items-center justify-between">
            <span className="text-caption2 tracking-wider text-neutral-20">
              {ticket.certificateId}
            </span>
            <span className="flex items-center gap-1 text-caption2 font-semibold text-status-positive">
              <Image
                src={BadgeCheckGreen}
                alt=""
                aria-hidden
                className="size-3.5"
              />
              관람 인증
            </span>
          </span>
        </span>
      </span>
    </span>
  );
};

export default TicketCard;
