import Image from "next/image";
import ChevronBottom from "@/assets/icons/chevron-bottom-white.svg";
import { TIER_FAQS } from "../_constants";

const TITLE_ID = "tier-faq-title";

/**
 * 테두리 가이드 "자주 묻는 질문" (시안 2026-12-06, 시안 없이 잰 값은 design-system.md)
 * 펼치기는 브라우저 기본 <details> (키보드 · 화면 읽기 그대로), 처음엔 닫힘, 하나씩 따로 열림
 * 열리면 화살표가 위로 돎 (group-open), 모바일 · 태블릿 · 데스크톱마다 글자 · 여백 한 단계씩 크게
 */
const TierFaq = () => {
  return (
    <section aria-labelledby={TITLE_ID} className="mt-8 w-full md:mt-10">
      <h2
        id={TITLE_ID}
        className="text-body1 font-semibold text-label-normal md:text-heading3"
      >
        자주 묻는 질문
      </h2>
      <ul className="mt-3 flex flex-col gap-2 md:mt-4 md:gap-3">
        {TIER_FAQS.map(({ question, answer }) => (
          <li key={question}>
            <details className="group rounded-lg bg-background-elevated-normal">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-4 text-body3 font-semibold text-label-normal outline-none focus-visible:outline-2 focus-visible:outline-primary-40 md:px-5 md:text-body2 xl:px-6 xl:py-5 xl:text-body1 [&::-webkit-details-marker]:hidden">
                {question}
                <Image
                  src={ChevronBottom}
                  alt=""
                  aria-hidden
                  className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none md:size-5"
                />
              </summary>
              <p className="-mt-1 px-4 pb-4 text-label3 break-keep text-label-alternative md:px-5 md:text-body3 xl:px-6 xl:pb-5 xl:text-body2">
                {answer}
              </p>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default TierFaq;
