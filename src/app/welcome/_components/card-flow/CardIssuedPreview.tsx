import Image from "next/image";
import Button from "@/components/button/Button";
import TicketCard, { type Ticket } from "@/components/ticket-card/TicketCard";
import { CARD_TIER_NAMES } from "@/constants/collection";
import PhoneScreen from "./PhoneScreen";
import ReplayOnSelect from "./ReplayOnSelect";

interface CardIssuedPreviewProps {
  ticket: Ticket;
  /** 이 화면의 단계 번호 (고를 때마다 카드 등장 연출을 다시 보여줌) */
  stepIndex: number;
}

/**
 * 3단계 영화 카드 발급받기: /verify/complete (CompleteView) 모바일 모양.
 * 흐린 포스터 배경 · New 배지 · 카드(TicketCard, 발급 연출 intro 그대로) · 등급 안내 · 버튼이 같음
 * 카드는 태블릿부터 커지는 클래스라(md:w-90) 폰 속에서는 모바일 크기(300)로 되돌림
 */
const CardIssuedPreview = ({ ticket, stepIndex }: CardIssuedPreviewProps) => {
  const tier = ticket.tier ?? "standard";

  return (
    <PhoneScreen className="isolate">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <Image
          src={ticket.poster}
          alt=""
          fill
          sizes="375px"
          className="scale-125 object-cover opacity-40 blur-[40px]"
        />
        <div className="absolute inset-0 bg-secondary-100/60" />
      </div>

      <div className="flex flex-1 flex-col px-5 pb-11">
        <div className="flex flex-1 flex-col items-center pt-4">
          <div className="flex flex-col items-center gap-1 text-center">
            <div className="flex items-center gap-2.5">
              <span className="holo-border relative rounded-full px-2 py-1 text-caption1 font-semibold text-static-white">
                New
              </span>
              <p className="text-heading2 font-semibold text-static-white">
                카드가 발급되었어요.
              </p>
            </div>
            <p className="text-body2 text-neutral-10">
              발급된 카드는 컬렉션에서 확인하실 수 있어요.
            </p>
          </div>
          <div className="mt-5 h-105 w-75">
            <div className="origin-top-left md:scale-[0.8333]">
              <ReplayOnSelect stepIndex={stepIndex}>
                <TicketCard ticket={ticket} flippable={false} intro />
              </ReplayOnSelect>
            </div>
          </div>
          <p className="mt-4 text-label3 text-neutral-60">탭하면 뒷면으로</p>
          <p className="mt-3 flex items-center gap-1.5 text-label3">
            <span className="text-neutral-30">
              {tier === "standard"
                ? "특별관에서 보면 테두리가 달라져요"
                : `${CARD_TIER_NAMES[tier]} 카드예요`}
            </span>
            <span className="font-semibold text-static-white underline">
              테두리 보기
            </span>
          </p>
        </div>

        <div className="mt-5 flex flex-col">
          <span className="flex h-12 items-center justify-center text-label3 font-semibold text-static-white underline">
            공유하기
          </span>
          <div className="flex gap-2.5">
            <Button type="button" variant="secondary" className="flex-1">
              이미지로 저장
            </Button>
            <Button type="button" className="flex-1">
              확인
            </Button>
          </div>
        </div>
      </div>
    </PhoneScreen>
  );
};

export default CardIssuedPreview;
