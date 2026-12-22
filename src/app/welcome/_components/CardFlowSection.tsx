import type { StaticImageData } from "next/image";
import { mockRecognizedTicket } from "@/app/verify/_mocks/recognized";
import type { RecognizedTicket } from "@/app/verify/_stores/useVerifyStore";
import type { Ticket } from "@/components/ticket-card/TicketCard";
import { LANDING_CONTAINER } from "../_constants";
import CardFlowSteps from "./card-flow/CardFlowSteps";
import CardIssuedPreview from "./card-flow/CardIssuedPreview";
import ConfirmPreview from "./card-flow/ConfirmPreview";
import ReadingPreview from "./card-flow/ReadingPreview";

const TITLE_ID = "welcome-card-flow-title";

/**
 * 폰 속 인식 결과: 섹션 처음 영화관 사진 속 종이 티켓(_assets/cinema-ticket.webp · paper-ticket.webp)에 찍힌 그대로
 * (듄: 파트2 · 2024.03.16 토 19:30 · CGV 용산아이파크몰 IMAX관 H열 14번). 영화 정보는 실제 값.
 * 인증 화면 목데이터 모양을 빌려 와 값만 바꿈. 상영관이 랜드마크 IMAX라 레드(랜드마크) 테두리 카드가 나옴
 */
export const PAPER_TICKET: Omit<RecognizedTicket, "poster"> = {
  ...mockRecognizedTicket,
  title: "듄: 파트2",
  originalTitle: "Dune: Part Two",
  productionYear: "2024",
  runtime: 166,
  director: "드니 빌뇌브",
  cast: ["티모시 샬라메", "젠데이아", "레베카 퍼거슨"],
  grade: "12세 관람가",
  releasedAt: "2024.02.28.",
  country: "미국",
  genres: ["SF", "액션"],
  format: "IMAX",
  tier: "red",
  theater: "CGV 용산아이파크몰",
  screen: "IMAX관",
  watchedAt: "2024.03.16",
  weekday: "토",
  showtime: "19:30",
  seats: ["H14"],
  seat: "H열 14번",
  certificateId: "CHG-240316-0001",
};

/** 폰 화면 순서 (= CardFlowSteps 단계 순서) */
const SCREEN = { reading: 0, confirm: 1, issued: 2 };

interface CardFlowSectionProps {
  /** 종이 티켓 영화(듄: 파트2) 포스터 */
  paperPoster: StaticImageData | string;
}

/**
 * 영화 관람 기록 섹션: 종이 티켓 한 장이 폰 속 인증 화면으로 들어가 카드로 발급되기까지 (모으는 이야기는 다음 섹션).
 * 폰 화면은 서비스 화면을 랜딩 전용으로 옮긴 것 (card-flow/*Preview, 공통 컴포넌트를 그대로 가져다 씀).
 * 서비스 화면은 진행 상태(useVerifyStore) · 이동에 묶여 있어서 그대로 넣지 않음
 */
const CardFlowSection = ({ paperPoster }: CardFlowSectionProps) => {
  const recognized: RecognizedTicket = { ...PAPER_TICKET, poster: paperPoster };
  const issuedCard: Ticket = {
    ...recognized,
    review: "",
    comment: "아이맥스로 보길 잘했다. 다음엔 맨 뒷줄 가운데로",
  };

  return (
    <section
      aria-labelledby={TITLE_ID}
      // 넓은 화면의 영화관 사진이 화면 폭으로 펼쳐져서 가로로 잘라 둠 (overflow-x-clip은 sticky를 막지 않음). 고정되는 화면은 위아래 여백 없이 고정 프레임이 가운데 정렬
      className="overflow-x-clip py-28 md:py-40 [@media(min-width:48rem)_and_(min-height:44rem)]:py-0"
    >
      <div className={LANDING_CONTAINER}>
        <CardFlowSteps
          heading={
            <div className="flex flex-col items-center text-center md:items-start md:text-left">
              <h2
                id={TITLE_ID}
                className="text-heading1 break-keep text-label-strong md:text-display1 xl:text-hero2"
              >
                티켓 한 장이면 충분해요
              </h2>
              <p className="mt-3 max-w-100 text-body2 break-keep text-neutral-30 md:mt-4 md:text-body1 xl:max-w-110">
                CGV · 롯데시네마 · 메가박스 티켓을 찍으면 바로 인증되고 카드가
                발급돼요.
              </p>
            </div>
          }
          screens={[
            <ReadingPreview key="reading" />,
            <ConfirmPreview key="confirm" ticket={recognized} />,
            <CardIssuedPreview
              key="issued"
              ticket={issuedCard}
              stepIndex={SCREEN.issued}
            />,
          ]}
        />
      </div>
    </section>
  );
};

export default CardFlowSection;
