import Image from "next/image";
import VerifyHeader from "@/app/verify/_components/VerifyHeader";
import Button from "@/components/button/Button";
import paperTicket from "../../_assets/paper-ticket.webp";
import PhoneScreen from "./PhoneScreen";

/** VerifyStart의 어두운 화면 보조 버튼과 같은 모양 */
const SUB_BUTTON_CLASS =
  "border-line-normal bg-common-0/10 text-body1 font-semibold text-static-white";

/**
 * 1단계 티켓 인증 중: /verify 인식 중 화면(VerifyStart "reading") 모바일 모양.
 * 문구 · 상자 크기 · 빨간 스캔 선은 같고, 상자 속 그림만 일러스트 대신 랜딩의 종이 티켓(날아온 티켓과 같은 그림).
 * 상자(data-ticket-target)가 종이 티켓이 날아와 멈추는 자리 (CardFlowSteps가 위치를 읽음).
 * 티켓이 날아오는 동안 상자는 비어 있고(data-ticket-fill 투명), 닿으면 상자 속 티켓 · 스캔 선이 보임
 * 서비스 화면은 태블릿부터 상자가 커지지만(md:) 폰 속은 모바일 크기라 md 클래스는 뺌
 */
const ReadingPreview = () => {
  return (
    <PhoneScreen>
      <div className="flex flex-1 flex-col px-5 pb-11">
        <VerifyHeader />
        <div className="flex flex-1 flex-col items-center">
          <div className="mt-29.5 flex flex-col items-center gap-1 text-center">
            <p className="text-heading2 font-semibold text-static-white">
              티켓을 읽고 있어요.
            </p>
            <p className="text-body2 text-neutral-10">
              영화 정보를 읽고 있어요.
            </p>
          </div>
          <div
            data-ticket-target
            className="relative mt-6 h-56 w-40 overflow-hidden rounded-lg bg-neutral-99"
          >
            {/* 상자 속 티켓 + 스캔 선: 고정 화면에서는 날아온 티켓이 닿은 뒤에 보임 (CardFlowSteps가 투명도를 정함) */}
            <div data-ticket-fill className="absolute inset-0">
              <Image
                src={paperTicket}
                alt=""
                fill
                sizes="160px"
                className="object-cover"
              />
              <span className="absolute inset-x-0 top-0 h-14 animate-scan-line bg-linear-to-b from-primary-50/0 via-primary-50/28 via-85% to-primary-50 motion-reduce:animate-none" />
            </div>
          </div>
        </div>
        <Button type="button" variant="outline" className={SUB_BUTTON_CLASS}>
          취소하기
        </Button>
      </div>
    </PhoneScreen>
  );
};

export default ReadingPreview;
