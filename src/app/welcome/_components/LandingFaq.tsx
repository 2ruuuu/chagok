import Image from "next/image";
import ChevronBottom from "@/assets/icons/chevron-bottom-white.svg";
import { cn } from "@/lib/cn";
import { LANDING_CONTAINER, LANDING_FAQS, SECTION_SPACE } from "../_constants";
import SectionHeading from "./SectionHeading";

const TITLE_ID = "welcome-faq-title";

/**
 * 자주 묻는 질문: 가입 전에 망설이게 하는 것만 (어떤 티켓 · 캡처 · 옛날 티켓 · 같이 본 친구 · 설치).
 * 마지막 버튼 바로 위에 둠. 펼치기는 테두리 가이드 TierFaq와 같은 브라우저 기본 <details>
 * 데스크톱은 왼쪽 제목 · 오른쪽 목록 2단
 */
const LandingFaq = () => {
  return (
    <section aria-labelledby={TITLE_ID} className={SECTION_SPACE}>
      <div
        className={cn(
          LANDING_CONTAINER,
          "xl:grid xl:grid-cols-[22.5rem_1fr] xl:gap-24",
        )}
      >
        <SectionHeading
          id={TITLE_ID}
          eyebrow="자주 묻는 질문"
          title="시작하기 전에 궁금한 것"
          className="xl:items-start xl:self-start xl:text-left"
        />

        <ul className="mx-auto mt-10 flex max-w-180 flex-col gap-3 md:mt-12 xl:mx-0 xl:mt-0 xl:max-w-none">
          {LANDING_FAQS.map(({ question, answer }) => (
            <li key={question}>
              <details className="group rounded-xl border border-line-alternative bg-background-elevated-alternative">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-5 text-body2 font-semibold outline-none focus-visible:outline-2 focus-visible:outline-primary-40 md:px-6 md:text-body1 [&::-webkit-details-marker]:hidden">
                  {question}
                  <Image
                    src={ChevronBottom}
                    alt=""
                    aria-hidden
                    className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none md:size-5"
                  />
                </summary>
                <p className="-mt-1 px-5 pb-5 text-body3 break-keep text-label-alternative md:px-6 md:pb-6 md:text-body2">
                  {answer}
                </p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default LandingFaq;
