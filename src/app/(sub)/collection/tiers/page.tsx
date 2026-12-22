import samplePoster from "@/assets/imgs/sample-poster.webp";
import PageHeader from "@/components/page-header/PageHeader";
import { GUIDE_TIERS } from "@/constants/card-tiers";
import { CARD_TIERS, type CardTier } from "@/lib/cards/tier";
import { getPopularMovies } from "@/lib/movies/home";
import TierFaq from "./_components/TierFaq";
import TierGuide from "./_components/TierGuide";

const isCardTier = (value: unknown): value is CardTier =>
  CARD_TIERS.some((tier) => tier === value);

/**
 * 카드 테두리 가이드 (디자이너 시안 2026-12-06): 소개 문구 + 입체 캐러셀 + 썸네일 + < 등급 이름 > + 정보 상자 + 자주 묻는 질문
 * - 높은 등급부터 끝없이 돎 (GUIDE_TIERS)
 * - 카드 포스터: 어제 박스오피스 1~6위를 랜드마크부터 차례로, 못 불러온 자리는 가상 포스터("마지막 회차")
 * - ?tier=diamond면 그 등급부터 (발급 완료 [테두리 보기]), 없거나 기본이면 랜드마크부터
 * - 들어오는 곳: 컬렉션 헤더 [테두리 가이드], 발급 완료 화면 [테두리 보기]
 * - 하단 바 없는 하위 화면 (시안엔 하단 바가 있었지만 뒤로가기 화면으로 둠, 2026-12-06)
 */
const CardTiersPage = async ({
  searchParams,
}: PageProps<"/collection/tiers">) => {
  const { tier } = await searchParams;
  const startTier = isCardTier(tier) && tier !== "standard" ? tier : "red";

  const movies = await getPopularMovies();
  const posters = GUIDE_TIERS.map((_, index) => {
    const poster = movies[index]?.poster;
    // 카드가 196~240px이라 2~3배 화면에서 안 흐리게 홈(w342)보다 큰 w500 (인증 시작 화면과 같음)
    if (typeof poster === "string") return poster.replace("/w342/", "/w500/");
    return poster ?? samplePoster;
  });

  return (
    <>
      <PageHeader
        title="카드 테두리 가이드"
        back={{ fallback: "/collection" }}
      />
      <div className="mt-2 flex flex-col gap-1.5 xl:mt-4">
        <p className="text-heading3 font-bold text-label-normal md:text-heading2">
          상영관에 따라 카드 테두리가 달라져요
        </p>
        <p className="text-body3 text-label-alternative md:text-body2">
          특별한 상영관에서 볼수록 귀한 테두리를 받아요!
        </p>
      </div>
      <TierGuide
        posters={posters}
        initialIndex={GUIDE_TIERS.indexOf(startTier)}
      />
      <TierFaq />
    </>
  );
};

export default CardTiersPage;
