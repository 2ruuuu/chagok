import type { Ticket } from "@/components/ticket-card/TicketCard";
import { cn } from "@/lib/cn";
import { LANDING_CONTAINER, VALUE_REVIEWS } from "../_constants";
import Reveal from "./Reveal";
import CollectionScene, {
  type CollectionSceneCard,
} from "./value/CollectionScene";
import FlipScene from "./value/FlipScene";
import ReviewScene, { type ReviewSceneMovie } from "./value/ReviewScene";

const TITLE_ID = "welcome-value-title";

interface ValueSectionProps {
  /** 첫 장면 컬렉션 카드 8장 (맨 앞은 관람 기록 섹션에서 받은 듄 카드) */
  collection: CollectionSceneCard[];
  /** 둘째 장면 카드 (관람 기록 섹션에서 받은 듄 카드 + 소감) */
  ticket: Ticket;
  /** 셋째 장면 영화 (듄: 파트2, 영화 상세와 같은 정보) */
  movie: ReviewSceneMovie;
}

/**
 * 사용자 가치 섹션: 차곡을 쓰면 생기는 즐거움 세 가지를 각자 다른 장면으로 (관람 기록 섹션 바로 다음).
 * 1) 카드 컬렉션: 카드 여러 장이 한 장씩 쌓이다 컬렉션으로 정렬 (가운데 글자 위 + 넓은 무대)
 * 2) 감상 기록: 카드 한 장이 앞면 → 뒷면(관람 정보 · 소감) (왼쪽 카드 + 오른쪽 글자)
 * 3) 실관람 리뷰: 영화 한 편을 가운데 두고 실관람평이 하나씩 (가운데 영화 + 양옆 리뷰)
 * 태블릿 이상 + 충분한 높이에서는 장면마다 화면에 붙어 스크롤만큼 진행 (usePinProgress), 모바일 · 동작 줄이기는 붙지 않고 끝 모습
 */
interface FadeLineProps {
  delay?: string;
  children: string;
}

/**
 * 한 줄씩 아래에서 떠오르며 또렷해지는 글자 (가치 문장 등장). 동작 줄이기면 처음부터 제자리.
 * 가림막(overflow-hidden)으로 자르면 움직이는 동안 한글 획이 가로로 잘려 깨져 보여서, 자르지 않고 투명도 + 짧은 이동만
 */
const FadeLine = ({ delay, children }: FadeLineProps) => (
  <span
    className={cn(
      "block transition-[opacity,translate] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:translate-y-5 motion-safe:opacity-0 motion-safe:group-data-shown:translate-y-0 motion-safe:group-data-shown:opacity-100",
      delay,
    )}
  >
    {children}
  </span>
);

const ValueSection = ({ collection, ticket, movie }: ValueSectionProps) => {
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="pt-28 pb-20 md:pt-36 md:pb-24 xl:pt-40 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:pb-0"
    >
      <div className={LANDING_CONTAINER}>
        <Reveal threshold={1} rootMargin="0px 0px -30% 0px">
          <h2
            id={TITLE_ID}
            className="flex flex-col items-center text-center text-display2 break-keep text-label-strong md:text-hero2 xl:text-hero1"
          >
            <FadeLine>영화를 보는 즐거움에서,</FadeLine>
            <FadeLine delay="delay-250">모으고 기록하는 즐거움까지</FadeLine>
          </h2>
        </Reveal>

        <div className="mt-24 flex flex-col gap-32 md:mt-32 md:gap-40 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:mt-20 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:gap-0">
          <CollectionScene cards={collection} />
          <FlipScene ticket={ticket} />
          <ReviewScene movie={movie} reviews={[...VALUE_REVIEWS]} />
        </div>
      </div>
    </section>
  );
};

export default ValueSection;
