import Image from "next/image";
import ChevronBottom from "@/assets/icons/chevron-bottom-white.svg";
import { TIER_FAQS } from "../_constants";

const TITLE_ID = "tier-faq-title";

/**
 * 테두리 가이드 "자주 묻는 질문" (2026-12-21 시안 수치로 맞춤)
 * 펼치기는 브라우저 기본 <details> (키보드 · 화면 읽기 그대로), 처음엔 닫힘, 하나씩 따로 열림
 * 열리면 화살표가 위로 돎 (group-open), 모바일 · 태블릿 · 데스크톱마다 글자 · 여백 한 단계씩 크게
 */
const TierFaq = () => {
  return (
    <section aria-labelledby={TITLE_ID} className="mt-6 w-full md:mt-10">
      <h2
        id={TITLE_ID}
        className="text-label2 text-static-white md:text-heading3"
      >
        자주 묻는 질문
      </h2>
      <ul className="mt-4 flex flex-col gap-2 md:gap-3">
        {TIER_FAQS.map(({ question, answer }) => (
          <li key={question}>
            <details className="group rounded-lg bg-common-0/8">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-5 py-4 text-label2 text-static-white outline-none focus-visible:outline-2 focus-visible:outline-primary-40 md:px-6 md:py-5 md:text-label1 xl:px-7 xl:py-6 xl:text-heading3 [&::-webkit-details-marker]:hidden">
                {question}
                <Image
                  src={ChevronBottom}
                  alt=""
                  aria-hidden
                  className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <p className="px-5 pb-5 text-body2 break-keep text-neutral-20 md:px-6 md:pb-6 md:text-body1 xl:px-7 xl:pb-6.5">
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
