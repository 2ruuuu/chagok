import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import CircleCheckIcon from "@/assets/icons/circle-check-green.svg";
import { buttonVariants } from "@/components/button/Button";
import MiniCard from "@/components/mini-card/MiniCard";
import TicketCard, { type Ticket } from "@/components/ticket-card/TicketCard";
import type { CardTier } from "@/lib/cards/tier";
import { cn } from "@/lib/cn";
import {
  CTA_LABEL,
  HERO_CTA_ID,
  LANDING_CONTAINER,
  START_HREF,
} from "../_constants";

const TITLE_ID = "welcome-hero-title";

type BackCard = {
  poster: StaticImageData | string;
  tier: CardTier;
  format: string;
};

// 뒤 카드 자리: 큰 카드 뒤에서 양옆으로 기울어져 삐져나옴 (모바일은 화면 밖으로 잘림, 섹션이 overflow-x-clip)
const BACK_CARD_PLACES = [
  "left-0 -translate-x-[40%] -rotate-12",
  "right-0 translate-x-[40%] rotate-12",
] as const;

interface HeroProps {
  /** 가운데 큰 카드 (예시 카드) */
  ticket: Ticket;
  /** 뒤에 겹쳐 놓는 카드 2장 (왼쪽 · 오른쪽) */
  backCards: [BackCard, BackCard];
}

/**
 * 랜딩 첫 화면: 결과(카드가 돼요) · 대상(극장에서 본 사람) · 실제 카드 · 근거(3사 바로 인증) · 버튼을 한 화면에.
 * - 모바일 · 태블릿: 글자 → 카드 순으로 가운데 한 열 (버튼이 카드보다 먼저 보이게)
 * - 데스크톱: 왼쪽 글자 · 오른쪽 카드
 * - 카드는 앱의 TicketCard 그대로: 기울이면 반짝이고, 누르면 뒷면(극장 · 상영관 · 좌석 · 메모)
 */
const Hero = ({ ticket, backCards }: HeroProps) => {
  return (
    <section aria-labelledby={TITLE_ID} className="relative overflow-x-clip">
      <div
        className={cn(
          LANDING_CONTAINER,
          "flex flex-col items-center gap-14 pt-12 pb-20 md:gap-16 md:pt-20 md:pb-28 xl:flex-row xl:justify-between xl:gap-10 xl:py-28",
        )}
      >
        <div className="flex flex-col items-center text-center xl:max-w-145 xl:items-start xl:text-left">
          <p className="rounded-full border border-line-normal bg-fill-normal px-3 py-1.5 text-label3 text-label-neutral md:text-label2">
            티켓으로 인증하는 관람 기록
          </p>
          <h1
            id={TITLE_ID}
            className="mt-5 text-display1 break-keep md:mt-6 md:text-hero2 xl:text-hero1"
          >
            극장에서 본 영화만
            <br />
            <span className="foil-metal">카드</span>가 돼요
          </h1>
          <p className="mt-4 max-w-90 text-body2 break-keep text-label-alternative md:mt-5 md:max-w-120 md:text-body1">
            영화 티켓을 찍어 관람을 인증하면 본 영화가 카드로 남아요. 어느
            상영관에서 봤는지에 따라 카드 테두리도 달라져요.
          </p>
          <Link
            id={HERO_CTA_ID}
            href={START_HREF}
            className={cn(
              buttonVariants(),
              "mt-8 max-w-90 md:mt-10 md:w-auto md:px-10",
            )}
          >
            {CTA_LABEL}
          </Link>
          <p className="mt-4 flex items-center gap-1.5 text-caption1 text-label-alternative md:text-label2 md:font-normal">
            <Image
              src={CircleCheckIcon}
              alt=""
              aria-hidden
              className="size-4"
            />
            CGV · 롯데시네마 · 메가박스 티켓은 바로 인증돼요
          </p>
        </div>

        <div className="relative flex flex-col items-center xl:mr-16">
          {/* 카드 뒤 따뜻한 빛 (홈 히어로 배경처럼 금빛 + 와인색). 그림 파일 대신 그라디언트라 내려받을 게 없음 */}
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 size-130 -translate-1/2 bg-radial from-medal-gold/22 via-primary-40/14 via-40% to-transparent to-70% md:size-170"
          />
          <div className="relative">
            {backCards.map((card, index) => (
              <div
                key={BACK_CARD_PLACES[index]}
                aria-hidden
                className={cn(
                  "absolute top-12 w-[58%] brightness-[0.55]",
                  BACK_CARD_PLACES[index],
                )}
              >
                <MiniCard
                  poster={card.poster}
                  tier={card.tier}
                  format={card.format}
                  sizes="(min-width: 768px) 210px, 175px"
                  className="card-mini-shadow aspect-5/7 h-auto w-full"
                />
              </div>
            ))}
            <div className="relative z-10">
              <TicketCard ticket={ticket} />
            </div>
          </div>
          <p className="relative mt-6 text-caption1 text-label-alternative md:text-label3 md:font-normal">
            예시 카드 · 누르면 뒷면을 볼 수 있어요
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
