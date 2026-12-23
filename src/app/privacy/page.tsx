import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/page-header/PageHeader";
import ThemedScreen from "@/components/themed-screen/ThemedScreen";
import {
  CURRENT_PRIVACY_POLICY,
  PRIVACY_POLICY_INTRO,
  PRIVACY_POLICY_SECTIONS,
  PRIVACY_POLICY_SUMMARY,
} from "@/constants/privacy-policy";
import { SITE_NAME } from "@/constants/site";
import PolicyBlockView from "./_components/PolicyBlockView";
import PolicyRichText from "./_components/PolicyRichText";

export const metadata: Metadata = {
  title: "개인정보 처리방침",
  description: `${SITE_NAME}이 처리하는 개인정보와 보유 기간, 회원의 권리를 알려드려요.`,
  alternates: { canonical: "/privacy" },
};

const SECTION_TITLE_CLASS =
  "text-body1 font-semibold text-label-normal md:text-heading3";

/**
 * 개인정보 처리방침 (공개 문서). 로그인 · 가입 상태와 상관없이 열림 (proxy OPEN_DOCUMENT_PATHS)
 * 본문은 constants/privacy-policy.ts, 운영 규칙은 .claude/docs/privacy.md
 * (sub)와 같은 가운데 한 열, 상단 헤더(TopNav)는 없음 (로그인 전 · 가입 중에도 보는 화면)
 */
const PrivacyPolicyPage = () => {
  const { version, effectiveDate } = CURRENT_PRIVACY_POLICY;

  return (
    <ThemedScreen>
      <div className="mx-auto flex w-full max-w-107.5 flex-1 flex-col px-5 pb-[calc(2.5rem+env(safe-area-inset-bottom))] md:max-w-150 xl:max-w-170 xl:pb-20">
        <PageHeader title="개인정보 처리방침" back={{ fallback: "/" }} />

        <div className="flex flex-col gap-8 pt-7.5 md:gap-10">
          <div className="flex flex-col gap-2">
            <p className="text-caption1 text-neutral-30 md:text-label2">
              시행일 {effectiveDate} · 버전 {version}
            </p>
            <p className="text-body2 break-keep text-neutral-20 md:text-body1">
              {PRIVACY_POLICY_INTRO}
            </p>
          </div>

          <section
            aria-labelledby="privacy-summary"
            className="rounded-lg border border-line-normal bg-common-0/10 px-4 py-4 md:px-5 md:py-5"
          >
            <h2 id="privacy-summary" className={SECTION_TITLE_CLASS}>
              한눈에 보기
            </h2>
            <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-body2 break-keep wrap-anywhere text-neutral-20 marker:text-label-assistive md:text-body1">
              {PRIVACY_POLICY_SUMMARY.map((item, index) => (
                // 항목 순서는 바뀌지 않는 정적 데이터
                // biome-ignore lint/suspicious/noArrayIndexKey: static content
                <li key={index}>
                  <PolicyRichText text={item} />
                </li>
              ))}
            </ul>
          </section>

          <nav aria-labelledby="privacy-toc">
            <h2 id="privacy-toc" className={SECTION_TITLE_CLASS}>
              목차
            </h2>
            <ol className="mt-2 grid gap-y-2 md:grid-cols-2 md:gap-x-6">
              {PRIVACY_POLICY_SECTIONS.map((section, index) => (
                <li key={section.id}>
                  {/* replace: 목차를 누른 만큼 뒤로가기를 더 눌러야 나가지는 일이 없게 */}
                  <Link
                    href={`#${section.id}`}
                    replace
                    className="rounded-xs text-body2 break-keep text-neutral-20 underline-offset-2 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-primary-40 md:text-body1"
                  >
                    {index + 1}. {section.title}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>

          {PRIVACY_POLICY_SECTIONS.map((section, index) => (
            // 목차 링크로 왔을 때 모바일 sticky 헤더(56px)에 제목이 가리지 않게 scroll-mt
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-title`}
              className="flex scroll-mt-18 flex-col gap-2 xl:scroll-mt-6"
            >
              <h2 id={`${section.id}-title`} className={SECTION_TITLE_CLASS}>
                {index + 1}. {section.title}
              </h2>
              <div className="flex flex-col gap-3 md:gap-4">
                {section.blocks.map((block, blockIndex) => (
                  // 블록 순서는 바뀌지 않는 정적 데이터
                  // biome-ignore lint/suspicious/noArrayIndexKey: static content
                  <PolicyBlockView key={blockIndex} block={block} />
                ))}
              </div>
            </section>
          ))}

          <p className="text-caption1 text-neutral-30 md:text-label2">
            부칙: 이 처리방침은 {effectiveDate}부터 시행해요.
          </p>
        </div>
      </div>
    </ThemedScreen>
  );
};

export default PrivacyPolicyPage;
