import Image from "next/image";
import BadgeCheckGreen from "@/assets/icons/badge-check-green.svg";
import { LANDING_CONTAINER } from "../_constants";

const TITLE_ID = "welcome-why-title";

/**
 * 왜 티켓이어야 하는지 (product.md 인증이 번거로운 이유): "더 편하게"가 아니라 "그래서 귀하다"로 답함.
 * 판 전체를 큰 티켓처럼: 아래 절취선 + 양쪽 반원 노치(card-notched, 노치 높이 = 아래 꼬리표 64px 위)
 * 꼬리표는 카드 뒷면과 같은 말(CHAGOK TICKET · 관람 인증)
 */
const Manifesto = () => {
  return (
    <section aria-labelledby={TITLE_ID} className="py-10 md:py-16">
      <div className={LANDING_CONTAINER}>
        <div className="landing-reveal card-notched relative overflow-hidden rounded-3xl bg-background-elevated-alternative [--notch-y:calc(100%-4rem)] md:[--notch-y:calc(100%-4.5rem)]">
          <span
            aria-hidden
            className="absolute inset-0 bg-radial-[at_50%_0%] from-primary-40/25 to-transparent to-65%"
          />
          <div className="relative flex flex-col items-center px-6 pt-14 pb-12 text-center md:px-12 md:pt-20 md:pb-16 xl:pt-24 xl:pb-20">
            <p className="text-label2 font-semibold text-primary-30 md:text-label1">
              왜 티켓이어야 해요?
            </p>
            <h2
              id={TITLE_ID}
              className="mt-4 text-display2 break-keep md:text-hero2 xl:text-hero1"
            >
              쉽게 얻으면,
              <br />
              모을 이유가 없으니까요
            </h2>
            <p className="mt-6 max-w-140 text-body2 break-keep text-label-alternative md:text-body1 xl:mt-8">
              차곡의 카드는 티켓이 있어야만 생겨요. 산 정상에서 찍은 인증샷이나
              스탬프 투어의 도장처럼, 직접 다녀온 사람만 가질 수 있어요. 같은
              티켓은 한 번만 인증할 수 있어서 모든 카드가 진짜 관람이에요.
            </p>
          </div>

          {/* 절취선 아래 꼬리표 */}
          <div className="relative flex h-16 items-center justify-between border-line-normal border-t border-dashed px-8 md:h-18 md:px-12">
            <span className="foil-text text-label3 tracking-widest md:text-label2">
              CHAGOK TICKET
            </span>
            <span className="flex items-center gap-1 text-caption1 font-semibold text-status-positive md:text-label3">
              <Image
                src={BadgeCheckGreen}
                alt=""
                aria-hidden
                className="size-3.5 md:size-4"
              />
              관람 인증
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Manifesto;
