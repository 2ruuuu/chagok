import Image from "next/image";
import Link from "next/link";
import TmdbLogo from "@/assets/icons/tmdb.svg";
import chagokLogo from "@/assets/imgs/chagok-logo.png";
import { SITE_DESCRIPTION, SITE_NAME } from "@/constants/site";
import { cn } from "@/lib/cn";
import { LANDING_CONTAINER } from "../_constants";

interface LandingFooterProps {
  /** 저작권 표시 연도 */
  year: string;
}

/**
 * 랜딩 아래: 로고 · 한 줄 소개, 영화 데이터 출처 (TMDB 비상업 이용 조건 문구 · 로고, 영화진흥위원회).
 * 첫 화면 · 테두리 카드에 박스오피스 포스터를 써서 설정 화면과 같은 출처 표시를 여기도 둠
 * 개인정보 처리방침 링크: 법에서 정한 이름 그대로, 다른 글과 구분되게 굵고 밝은 색 (privacy.md)
 */
const LandingFooter = ({ year }: LandingFooterProps) => {
  return (
    <footer className="border-line-alternative border-t">
      <div
        className={cn(
          LANDING_CONTAINER,
          "flex flex-col gap-8 pt-10 pb-[calc(2.5rem+env(safe-area-inset-bottom))] xl:flex-row xl:items-end xl:justify-between",
        )}
      >
        <div className="flex flex-col gap-3">
          <Image
            src={chagokLogo}
            alt={SITE_NAME}
            className="h-6 w-auto self-start"
          />
          <p className="text-body3 text-label-alternative">
            {SITE_DESCRIPTION}
          </p>
          <Link
            href="/privacy"
            className="self-start rounded-xs text-caption1 font-semibold text-label-normal outline-none hover:underline focus-visible:outline-2 focus-visible:outline-primary-40"
          >
            개인정보 처리방침
          </Link>
          <p className="text-caption1 text-label-alternative">
            © {year} {SITE_NAME}
          </p>
        </div>

        <div className="flex flex-col gap-2 text-caption1 break-keep text-label-alternative xl:max-w-110 xl:items-end xl:text-right">
          <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TMDB 사이트 열기"
            className="self-start rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-primary-40 xl:self-end"
          >
            <Image src={TmdbLogo} alt="" aria-hidden className="h-4 w-auto" />
          </a>
          <p>
            This website uses TMDB and the TMDB APIs but is not endorsed,
            certified, or otherwise approved by TMDB.
          </p>
          <p>박스오피스 정보: 영화진흥위원회 영화관입장권통합전산망</p>
          <p>영화 포스터의 저작권은 각 배급사에 있어요.</p>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
