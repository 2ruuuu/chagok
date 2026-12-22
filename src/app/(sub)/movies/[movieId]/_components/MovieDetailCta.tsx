import Link from "next/link";
import { buttonVariants } from "@/components/button/Button";
import { cn } from "@/lib/cn";

/**
 * 영화 상세 · 실관람평 전체보기 하단 고정 (태블릿 · 데스크톱도 같은 고정 버튼, 폭만 가운데 한 열에 맞춤) [티켓 인증하고 리뷰 쓰기] -> /verify (항상 보임)
 * 내용이 버튼 뒤로 지나갈 때 자연스럽게 흐려지게 배경색 그라데이션, 버튼 높이만큼 아래를 비워서 마지막 내용이 안 가림
 */
const MovieDetailCta = () => {
  return (
    <>
      <div aria-hidden className="h-24 shrink-0" />
      <div className="fixed inset-x-0 bottom-0 z-40 bg-linear-to-t from-background-alternative via-background-alternative/90 to-background-alternative/0 px-5 pt-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        {/* 폭은 (sub) 가운데 한 열 내용 폭과 같게: 모바일 390 · 태블릿 560 · 데스크톱 640 */}
        <div className="mx-auto max-w-97.5 md:max-w-140 xl:max-w-160">
          <Link
            href="/verify"
            className={cn(buttonVariants({ variant: "primary" }))}
          >
            티켓 인증하고 리뷰 쓰기
          </Link>
        </div>
      </div>
    </>
  );
};

export default MovieDetailCta;
