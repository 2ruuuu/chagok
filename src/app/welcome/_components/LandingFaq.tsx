import Image from "next/image";
import ChevronBottom from "@/assets/icons/chevron-bottom-white.svg";
import { cn } from "@/lib/cn";
import { LANDING_CONTAINER, LANDING_FAQS, TWO_COLUMN } from "../_constants";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const TITLE_ID = "welcome-faq-title";

/** 등장: 질문 줄이 위에서부터 차례로 왼쪽에서 들어옴 */
const ROW_DELAYS = [
  "delay-0",
  "delay-75",
  "delay-150",
  "delay-225",
  "delay-300",
];

/**
 * 자주 묻는 질문: 가입 전에 망설이게 하는 것만 (어떤 티켓 · 캡처 · 옛날 티켓 · 같이 본 친구 · 설치).
 * 마지막 버튼 바로 위에 둠. 펼치기는 테두리 가이드 TierFaq와 같은 브라우저 기본 <details>
 * 박스 없이 구분선만. 2열 섹션 규칙(TWO_COLUMN): 태블릿부터 왼쪽 제목 · 오른쪽 목록, 제목 윗선 = 목록 맨 위 구분선.
 * 줄마다 위아래 여백 같음(20 / 24), 구분선은 목록 위 · 각 줄 아래 한 줄씩.
 * 위 여백 없음: 바로 위 섹션(또 다른 재미)의 아래 여백이 두 섹션 사이 간격 (위 · 아래 여백이 겹쳐 너무 벌어지지 않게)
 * 헤더 아래에 멈춰(sticky) 있는 동안 마지막 섹션이 아래에서 올라와 덮음. 질문을 여러 개 펼쳐 화면보다 길어지면 아래쪽이 덮일 수 있음
 */
const LandingFaq = () => {
  return (
    <section
      aria-labelledby={TITLE_ID}
      // 헤더 아래에 멈춰 있고, 다음 마지막 섹션이 그 위로 올라와 덮음 (FinalCta). 화면이 낮거나 동작 줄이기면 멈추지 않음
      className="pb-20 md:pb-24 xl:pb-28 [@media(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:sticky [@media(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:top-14 md:[@media(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:top-16 xl:[@media(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:top-18"
    >
      <div
        className={cn(LANDING_CONTAINER, "md:grid md:items-start", TWO_COLUMN)}
      >
        <SectionHeading
          id={TITLE_ID}
          title={
            <>
              시작하기 전에
              <br className="hidden md:block" /> 궁금한 것
            </>
          }
          className="items-start text-left"
        />

        <Reveal as="ul" threshold={0.2} className="mt-8 md:mt-0">
          {LANDING_FAQS.map(({ question, answer }, index) => (
            <li
              key={question}
              className={cn(
                "border-b border-line-alternative last:border-b-0 transition-[opacity,translate] duration-500 ease-out motion-safe:-translate-x-3 motion-safe:opacity-0 motion-safe:group-data-shown:translate-x-0 motion-safe:group-data-shown:opacity-100",
                ROW_DELAYS[index],
              )}
            >
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xs py-5 text-body1 font-semibold break-keep text-label-strong outline-none focus-visible:outline-2 focus-visible:outline-primary-40 md:py-6 md:text-heading3 [&::-webkit-details-marker]:hidden">
                  {question}
                  <Image
                    src={ChevronBottom}
                    alt=""
                    aria-hidden
                    className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none md:size-5"
                  />
                </summary>
                <p className="-mt-1 pr-8 pb-5 text-body2 break-keep text-neutral-30 md:pb-6 md:text-body1">
                  {answer}
                </p>
              </details>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
};

export default LandingFaq;
