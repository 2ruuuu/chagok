import { cva } from "class-variance-authority";
import Image from "next/image";
import type { ReactNode } from "react";
import iphoneFrame from "@/assets/imgs/iphone-17-pro-frame.webp";
import HomeScreenPreview from "./HomeScreenPreview";

interface PhoneMockupProps {
  /** 화면 속 홈 인사 "지금까지 N장" (children이 없을 때 보이는 홈 화면) */
  cardCount?: number;
  /** 홈 대신 넣을 화면 (375 × 815로 그린 것). 영화 관람 기록 섹션의 단계별 화면 */
  children?: ReactNode;
  /** default: 첫 화면(크게, 첫 화면 아래로 넘쳐도 됨) · large: 영화 관람 기록(폰 속 화면을 읽을 수 있게, 한 화면 안) · compact: 마지막 홈 화면 안내(글과 같이 한 화면 안) */
  size?: "default" | "large" | "compact";
}

/** 낮은 화면 조건: md · xl 둘 다 적어야 xl 폭보다 뒤에 적용됨. 두 범위는 겹치지 않게 (겹치면 CSS 순서로 뒤집힘) */
const frameVariants = cva("relative aspect-1311/2708", {
  variants: {
    size: {
      default: "w-70 md:w-80 xl:w-90",
      large:
        "w-70 md:w-75 xl:w-80 md:[@media(min-height:50.01rem)_and_(max-height:53.75rem)]:w-75 xl:[@media(min-height:50.01rem)_and_(max-height:53.75rem)]:w-75 md:[@media(max-height:50rem)]:w-72 xl:[@media(max-height:50rem)]:w-72",
      compact:
        "w-60 md:w-64 xl:w-72 md:[@media(max-height:50rem)]:w-60 xl:[@media(max-height:50rem)]:w-60",
    },
  },
  defaultVariants: { size: "default" },
});

/** 화면 줄이는 비율 = 폰 폭 × 92.2% / 375 (frameVariants 폭과 짝) */
const screenVariants = cva("origin-top-left", {
  variants: {
    size: {
      default: "scale-[0.6884] md:scale-[0.7868] xl:scale-[0.8851]",
      large:
        "scale-[0.6884] md:scale-[0.7376] xl:scale-[0.7868] md:[@media(min-height:50.01rem)_and_(max-height:53.75rem)]:scale-[0.7376] xl:[@media(min-height:50.01rem)_and_(max-height:53.75rem)]:scale-[0.7376] md:[@media(max-height:50rem)]:scale-[0.7081] xl:[@media(max-height:50rem)]:scale-[0.7081]",
      compact:
        "scale-[0.5901] md:scale-[0.6294] xl:scale-[0.7081] md:[@media(max-height:50rem)]:scale-[0.5901] xl:[@media(max-height:50rem)]:scale-[0.5901]",
    },
  },
  defaultVariants: { size: "default" },
});

/**
 * 랜딩 첫 화면 가운데 폰: 화면에 실제 홈 첫 섹션(HomeScreenPreview)을 넣음.
 * 화면은 실제 모바일 크기(375 × 815)로 그린 뒤 폰 화면 폭에 맞게 줄임 (scale, 왼쪽 위 기준).
 * 폰 폭
 * - default(첫 화면): 모바일 280 · 태블릿 320 · 데스크톱 360 (높이 약 578~744). 첫 화면 아래로 넘쳐도 되니 낮은 화면에서도 줄이지 않음
 * - large(영화 관람 기록): 모바일 280 · 태블릿 300 · 데스크톱 320 (높이 약 578~661), 화면 높이 860 이하 300 (약 620), 800 이하 288 (약 595)
 * - compact(마지막 홈 화면 안내): 모바일 240 · 태블릿 256 · 데스크톱 288 (높이 약 496~595), 태블릿 이상 화면 높이 800 이하 240
 * 줄이는 비율 = 화면 폭(폰 폭 × 92.2%) / 375 → 280: 0.6884 · 288: 0.7081 · 300: 0.7376 · 320: 0.7868 · 360: 0.8851 · 240: 0.5901 · 256: 0.6294.
 *   폰 폭을 바꾸면 같이 바꾸기
 *
 * 기기 프레임: AppLaunchFlow 빈 프레임 (iPhone 17 Pro, Pro Max 형태 · 투명 WebP 1311×2708)
 * - 출처 https://www.applaunchflow.com/tools/mockup-generator/iphone-17-pro
 * - 라이선스: 상업적 사용 가능 · 출처 표기 불필요 (2026-12-19 페이지 문구로 확인). "iPhone"은 Apple 상표라 Apple 보증처럼 쓰지 않기
 * - 화면 구멍: 그림의 (53, 43)부터 1206×2622 (17 Pro 화면 해상도 그대로) → 아래 % 값. 모서리 반지름 약 190px
 * - 화면을 구멍보다 1~2px 크게 깔고 프레임을 위에 얹어 틈이 안 보이게. Dynamic Island는 프레임 그림에 있음
 * - 꾸밈이라 화면은 inert (안의 캐러셀 · 카드가 눌리거나 포커스되지 않음), 부모가 aria-hidden
 */
const PhoneMockup = ({ cardCount = 0, children, size }: PhoneMockupProps) => {
  return (
    <div className={frameVariants({ size })}>
      <div
        inert
        className="absolute top-[1.5%] left-[3.9%] h-[97%] w-[92.2%] overflow-hidden rounded-[16%/7.3%] bg-background-alternative"
      >
        <div className={screenVariants({ size })}>
          {children ?? <HomeScreenPreview cardCount={cardCount} />}
        </div>
      </div>

      {/* 기기 프레임 (화면 위에 얹음) */}
      <Image
        src={iphoneFrame}
        alt=""
        sizes={
          size === "large"
            ? "(min-width: 1440px) 320px, 300px"
            : size === "compact"
              ? "(min-width: 1440px) 288px, 256px"
              : "(min-width: 1440px) 360px, (min-width: 768px) 320px, 280px"
        }
        className="pointer-events-none absolute inset-0 size-full"
      />
    </div>
  );
};

export default PhoneMockup;
