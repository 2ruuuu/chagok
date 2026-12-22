import type { StaticImageData } from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import {
  CTA_LABEL,
  FINAL_CTA_ID,
  LANDING_CONTAINER,
  START_HREF,
  TWO_COLUMN,
} from "../_constants";
import HomeScreenAddedPreview from "./install/HomeScreenAddedPreview";
import InstallGuide from "./install/InstallGuide";
import LandingFooter from "./LandingFooter";
import { landingButton } from "./landing-button";
import PhoneMockup from "./PhoneMockup";
import Reveal from "./Reveal";

const TITLE_ID = "welcome-final-title";

/** 등장: 글 · 버튼은 아래에서 차례로, 폰은 조금 늦게 (폰 속 차곡 아이콘이 마지막에 놓임) */
const FADE_UP =
  "transition-[opacity,translate] duration-700 ease-out motion-safe:translate-y-4 motion-safe:opacity-0 motion-safe:group-data-shown:translate-y-0 motion-safe:group-data-shown:opacity-100";

/**
 * 마지막 섹션: 차곡을 시작하게 하는 마무리 화면.
 * - 바탕만 한 단계 밝게(background-elevated-alternative) 해서 페이지의 끝을 알림 (테두리 · 그라데이션 없음)
 * - 2열 규칙(TWO_COLUMN): 왼쪽 메시지(메시지 크기 제목) · 버튼, 오른쪽 차곡 아이콘이 막 추가된 홈 화면 폰. 모바일은 글 → 버튼 → 폰
 * - 주 버튼 [첫 카드 받으러 가기](모바일 하단 고정 버튼이 이 버튼을 보고 숨음, FINAL_CTA_ID),
 *   보조 버튼 [홈 화면에 추가하는 방법] → 통합 안내 창 (InstallGuide, 접속 환경에 따라 바로 설치까지)
 * - 페이지의 끝: 위 질문 섹션 위로 시트처럼 올라와 헤더 아래 한 화면을 딱 채움. 푸터도 시트 안 맨 아래라 끝까지 내려도 시트 위가 헤더 밑으로 잘리지 않음
 *   폰은 남는 높이 안에 놓이고, 모자라면 아래가 잘린 채 올라오는 모습 (모바일). 화면이 640보다 낮으면 높이를 고정하지 않고 내용만큼
 */
interface FinalCtaProps {
  /** 폰 속 사진 위젯 포스터 */
  photo: StaticImageData | string;
  /** 푸터 저작권 표시 연도 */
  year: string;
}

const FinalCta = ({ photo, year }: FinalCtaProps) => {
  return (
    <section
      aria-labelledby={TITLE_ID}
      // 위 질문 섹션(멈춰 있음) 위로 올라와 덮는 시트: 위에 쌓이고(relative z-10) 위 모서리만 둥글게, 높이는 헤더 아래 한 화면 (헤더 높이 56 / 64 / 72)
      className="relative z-10 flex flex-col overflow-hidden rounded-t-[2rem] bg-background-elevated-alternative md:rounded-t-[2.5rem] [@media(min-height:40rem)]:h-[calc(100svh-3.5rem)] md:[@media(min-height:40rem)]:h-[calc(100svh-4rem)] xl:[@media(min-height:40rem)]:h-[calc(100svh-4.5rem)]"
    >
      <Reveal
        threshold={0.3}
        className={cn(
          LANDING_CONTAINER,
          // 푸터를 뺀 남는 높이: 모바일은 글 → 버튼 → 폰(넘치면 아래가 잘림), 태블릿부터 2열 세로 가운데
          "grid min-h-0 flex-1 content-start justify-items-center gap-y-8 overflow-hidden pt-12 md:content-center md:items-center md:py-12",
          TWO_COLUMN,
        )}
      >
        <div className="flex flex-col items-center text-center md:items-start md:justify-self-stretch md:text-left">
          <h2
            id={TITLE_ID}
            className={cn(
              "text-display2 break-keep text-label-strong md:text-hero2 xl:text-hero1",
              FADE_UP,
            )}
          >
            오늘 본 영화부터,
            <br />
            차곡차곡
          </h2>
          <p
            className={cn(
              "mt-3 text-body2 break-keep text-neutral-30 md:mt-4 md:text-body1",
              FADE_UP,
              "delay-100",
            )}
          >
            별도의 앱 다운로드 없이,
            <br />
            나만의 영화 컬렉션을 시작해 보세요.
          </p>

          <div
            className={cn(
              // 태블릿은 왼쪽 칸이 좁아 두 버튼을 위아래로 (칸 폭 꽉), 1024부터 나란히
              "mt-8 flex w-full flex-col items-center gap-3 md:mt-10 md:max-w-90 md:*:w-full min-[64rem]:w-auto min-[64rem]:max-w-none min-[64rem]:flex-row min-[64rem]:*:w-auto",
              FADE_UP,
              "delay-200",
            )}
          >
            <Link
              id={FINAL_CTA_ID}
              href={START_HREF}
              className={landingButton()}
            >
              {CTA_LABEL}
            </Link>
            <InstallGuide />
          </div>
        </div>

        <div aria-hidden className={cn(FADE_UP, "delay-300 duration-1000")}>
          <PhoneMockup size="compact">
            <HomeScreenAddedPreview photo={photo} />
          </PhoneMockup>
        </div>
      </Reveal>
      <LandingFooter year={year} />
    </section>
  );
};

export default FinalCta;
