import Link from "next/link";
import { buttonVariants } from "@/components/button/Button";
import { cn } from "@/lib/cn";
import {
  CTA_LABEL,
  FINAL_CTA_ID,
  LANDING_CONTAINER,
  START_HREF,
} from "../_constants";

const TITLE_ID = "welcome-final-title";

/**
 * 마지막 버튼: 지금 할 수 있는 첫 행동(서랍 속 티켓 꺼내기)으로 다시 한 번.
 * 바탕은 첫 화면과 같은 따뜻한 빛(아래에서 올라옴), 버튼은 첫 화면과 같은 문구
 */
const FinalCta = () => {
  return (
    <section aria-labelledby={TITLE_ID} className="pt-10 pb-20 md:pb-28">
      <div className={LANDING_CONTAINER}>
        <div className="landing-reveal relative overflow-hidden rounded-3xl border border-line-alternative bg-background-elevated-alternative px-6 py-16 text-center md:py-24">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-radial-[at_50%_110%] from-medal-gold/20 via-primary-40/18 via-35% to-transparent to-70%"
          />
          <div className="relative flex flex-col items-center">
            <h2
              id={TITLE_ID}
              className="text-display2 break-keep md:text-hero2 xl:text-hero1"
            >
              서랍 속 티켓부터
              <br />
              꺼내 보세요
            </h2>
            <p className="mt-4 max-w-110 text-body2 break-keep text-label-neutral md:mt-6 md:text-body1">
              지난주에 본 영화도, 몇 년 전에 본 영화도 티켓만 있으면 카드가
              돼요.
            </p>
            <Link
              id={FINAL_CTA_ID}
              href={START_HREF}
              className={cn(
                buttonVariants(),
                "mt-8 max-w-90 md:mt-10 md:w-auto md:px-10",
              )}
            >
              {CTA_LABEL}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCta;
