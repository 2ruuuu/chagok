import Image from "next/image";
import Link from "next/link";
import chagokLogo from "@/assets/imgs/chagok-logo.png";
import { SITE_NAME } from "@/constants/site";
import { cn } from "@/lib/cn";
import { isSiteOpen } from "@/lib/prelaunch";
import { LANDING_CONTAINER, START_HREF } from "../_constants";
import { landingButton } from "./landing-button";

const FOCUS_CLASS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-40";

/**
 * 랜딩 상단 헤더: 왼쪽 로고, 오른쪽 [로그인] (태블릿부터 [시작하기] 버튼도).
 * 스크롤해도 붙어 있음, 뒤 내용이 비치는 어두운 유리 (TopNav처럼 흐림은 12px까지만)
 * 둘 다 로그인 화면으로 감: 로그인 화면에 소셜 로그인 · 회원가입이 같이 있어서
 */
const LandingHeader = () => {
  return (
    <header className="sticky top-0 z-40 border-line-alternative border-b bg-background-alternative/80 backdrop-blur-md">
      <div
        className={cn(
          LANDING_CONTAINER,
          "flex h-14 items-center justify-between md:h-16 xl:h-18",
        )}
      >
        <Link
          href="/welcome"
          aria-label="차곡 처음으로"
          className={cn("shrink-0 rounded-xs", FOCUS_CLASS)}
        >
          <Image
            src={chagokLogo}
            alt={SITE_NAME}
            preload
            className="h-7 w-auto xl:h-8"
          />
        </Link>
        {/* 출시 전엔 로그인 화면이 막혀 있어서 숨김 */}
        {isSiteOpen() && (
          <nav aria-label="계정" className="flex items-center gap-3 md:gap-4">
            <Link
              href={START_HREF}
              className={cn(
                "rounded-xs px-1 text-label2 text-label-alternative transition-colors hover:text-label-normal md:text-body2 md:font-semibold",
                FOCUS_CLASS,
              )}
            >
              로그인
            </Link>
            <Link
              href={START_HREF}
              className={cn(
                landingButton({ size: "sm" }),
                "hidden md:inline-flex",
              )}
            >
              시작하기
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
};

export default LandingHeader;
