import Image from "next/image";
import Link from "next/link";
import TmdbLogo from "@/assets/icons/tmdb.svg";
import chagokLogo from "@/assets/imgs/chagok-logo.png";
import { SITE_NAME } from "@/constants/site";
import { cn } from "@/lib/cn";
import { LANDING_CONTAINER } from "../_constants";

interface LandingFooterProps {
  /** 저작권 표시 연도 */
  year: string;
}

/**
 * 랜딩 맨 아래: 로고 · 저작권 · 개인정보 처리방침, 영화 데이터 출처 (TMDB 비상업 이용 조건 문구 · 로고, 영화진흥위원회).
 * 마지막 시트(FinalCta) 안 맨 아래에 들어가서 시트와 함께 한 화면에 담김 → 높이를 줄인 한 줄 구성 (1024부터 왼쪽 · 오른쪽 한 줄)
 * 첫 화면 · 테두리 카드에 박스오피스 포스터를 써서 설정 화면과 같은 출처 표시를 여기도 둠
 * 개인정보 처리방침 링크: 법에서 정한 이름 그대로, 다른 글과 구분되게 굵고 밝은 색 (privacy.md)
 */
const LandingFooter = ({ year }: LandingFooterProps) => {
  return (
    <footer className="border-line-alternative border-t">
      <div
        className={cn(
          LANDING_CONTAINER,
          "flex flex-col gap-4 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] min-[64rem]:flex-row min-[64rem]:items-end min-[64rem]:justify-between min-[64rem]:gap-10 min-[64rem]:py-6",
        )}
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <Image src={chagokLogo} alt={SITE_NAME} className="h-5 w-auto" />
            <p className="text-caption1 text-label-alternative">
              © {year} {SITE_NAME}
            </p>
          </div>
          <Link
            href="/privacy"
            className="self-start rounded-xs text-caption1 font-semibold text-label-normal outline-none hover:underline focus-visible:outline-2 focus-visible:outline-primary-40"
          >
            개인정보 처리방침
          </Link>
        </div>

        <div className="flex flex-col gap-1 text-caption2 break-keep text-label-alternative min-[64rem]:max-w-120 min-[64rem]:items-end min-[64rem]:text-right">
          <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TMDB 사이트 열기"
            className="mb-1 self-start rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-primary-40 min-[64rem]:self-end"
          >
            <Image src={TmdbLogo} alt="" aria-hidden className="h-3.5 w-auto" />
          </a>
          <p>
            This website uses TMDB and the TMDB APIs but is not endorsed,
            certified, or otherwise approved by TMDB.
          </p>
          <p>
            박스오피스 정보: 영화진흥위원회 영화관입장권통합전산망 · 영화
            포스터의 저작권은 각 배급사에 있어요.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
