import Image from "next/image";
import ticketReading from "@/assets/imgs/ticket-reading.png";
import { LANDING_CONTAINER, SECTION_SPACE, STEPS } from "../_constants";
import SectionHeading from "./SectionHeading";

const TITLE_ID = "welcome-how-title";

/**
 * 이용 방법: 티켓 읽는 그림(인증 화면의 읽는 중 일러스트 + 스캔 선 그대로) + 3단계.
 * 단계 사이는 티켓 절취선 같은 점선. 모바일은 그림 아래 단계, 태블릿부터 나란히
 * 스캔 선 이동 거리(--scan-distance) = 그림 높이 - 선 높이(56): 모바일 224 · 태블릿 280 · 데스크톱 336
 */
const HowItWorks = () => {
  return (
    <section aria-labelledby={TITLE_ID} className={SECTION_SPACE}>
      <div className={LANDING_CONTAINER}>
        <SectionHeading
          id={TITLE_ID}
          eyebrow="이용 방법"
          title="티켓 한 장이면 충분해요"
          description="사진 한 장으로 관람을 인증하고, 그 자리에서 카드를 받아요."
        />

        <div className="mt-12 flex flex-col items-center gap-12 md:mt-16 md:flex-row md:items-center md:justify-center md:gap-16 xl:gap-28">
          <div aria-hidden className="landing-reveal relative shrink-0">
            <span className="absolute -inset-16 bg-radial from-primary-40/30 to-transparent to-70%" />
            <div className="relative h-56 w-40 overflow-hidden rounded-2xl ring-1 ring-line-alternative md:h-70 md:w-50 md:[--scan-distance:224px] xl:h-84 xl:w-60 xl:[--scan-distance:280px]">
              <Image
                src={ticketReading}
                alt=""
                fill
                sizes="(min-width: 1440px) 240px, (min-width: 768px) 200px, 160px"
                className="object-cover"
              />
              <span className="absolute inset-x-0 top-0 h-14 animate-scan-line bg-linear-to-b from-primary-50/0 via-primary-50/28 via-85% to-primary-50 motion-reduce:animate-none" />
            </div>
          </div>

          <ol className="flex w-full max-w-110 flex-col xl:max-w-120">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="landing-reveal flex gap-4 pb-8 last:pb-0 md:gap-5"
              >
                <div className="flex flex-col items-center">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-40 text-label2 text-static-white md:size-10 md:text-label1">
                    {index + 1}
                  </span>
                  {index < STEPS.length - 1 && (
                    <span
                      aria-hidden
                      className="mt-2 w-0 flex-1 border-line-normal border-l border-dashed"
                    />
                  )}
                </div>
                <div className="pt-1.5 md:pt-2">
                  <h3 className="text-heading3 xl:text-heading2">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-body2 break-keep text-label-alternative xl:text-body1">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
