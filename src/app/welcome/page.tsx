import type { Metadata } from "next";
import type { StaticImageData } from "next/image";
import samplePoster from "@/assets/imgs/sample-poster.webp";
import sample1 from "@/assets/imgs/verify-sample-1.webp";
import sample2 from "@/assets/imgs/verify-sample-2.webp";
import sample3 from "@/assets/imgs/verify-sample-3.webp";
import ThemedScreen from "@/components/themed-screen/ThemedScreen";
import { GUIDE_TIERS } from "@/constants/card-tiers";
import { SITE_DESCRIPTION, SITE_NAME } from "@/constants/site";
import { kstDate } from "@/lib/movies/date";
import { getBoxOffice } from "@/lib/movies/home";
import ArchiveFeatures from "./_components/ArchiveFeatures";
import FinalCta from "./_components/FinalCta";
import Hero from "./_components/Hero";
import HowItWorks from "./_components/HowItWorks";
import LandingFaq from "./_components/LandingFaq";
import LandingFooter from "./_components/LandingFooter";
import LandingHeader from "./_components/LandingHeader";
import Manifesto from "./_components/Manifesto";
import ProblemSection from "./_components/ProblemSection";
import StickyCta from "./_components/StickyCta";
import TierShowcase from "./_components/TierShowcase";
import WithdrawnToast from "./_components/WithdrawnToast";
import { buildSampleTicket } from "./_data/sample-ticket";

export const metadata: Metadata = {
  title: `${SITE_NAME} - 티켓으로 인증하는 관람 기록`,
  description: SITE_DESCRIPTION,
};

/** 박스오피스를 못 불러오거나 포스터가 모자랄 때 쓰는 가상 포스터 (첫 번째는 "마지막 회차") */
const FALLBACK_POSTERS: StaticImageData[] = [
  samplePoster,
  sample1,
  sample2,
  sample3,
];

/**
 * 박스오피스를 못 불러왔을 때 첫 화면 카드 제목 (가상 포스터 "마지막 회차"와 맞춤).
 * 원제는 비워 둠: 카드 뒷면에서 제목 옆에 붙어 제목이 두 줄로 쪼개짐
 */
const FALLBACK_TITLE = { title: "마지막 회차", originalTitle: "" };

/** 컬렉션 카드 묶음 예시 (박스오피스 순위 · 등급, 최신순) */
const STACK_SAMPLES = [
  { rank: 3, tier: "silver" },
  { rank: 4, tier: "standard" },
  { rank: 5, tier: "bronze" },
  { rank: 6, tier: "standard" },
  { rank: 7, tier: "gold" },
] as const;

/**
 * 랜딩 (/welcome, 시안 없이 만든 것): 로그인 전 사람에게 차곡을 소개하고 로그인 화면으로 보냄.
 * 순서: 첫 화면 → 문제 → 이용 방법 → 왜 티켓인지 → 카드 테두리 → 모으면 생기는 것 → 자주 묻는 질문 → 마지막 버튼
 * - 같은 앱 안의 화면이라 따로 배포하지 않음 (PWA 설치 · 로그인 쿠키가 같은 도메인)
 * - 카드 포스터는 어제 박스오피스 1위부터 (홈 인기 영화와 같은 데이터 · 캐시), 못 불러오면 가상 포스터
 * - 다크 테마 화면(ThemedScreen)이라 시맨틱 토큰으로 칠함
 */
const WelcomePage = async () => {
  const { date, movies } = await getBoxOffice();

  /** index번째 박스오피스 포스터. 카드가 커서 홈(w342)보다 큰 크기, 없으면 가상 포스터 */
  const posterAt = (index: number, size: "w500" | "w780" = "w500") => {
    const poster = movies[index]?.poster;
    if (typeof poster === "string")
      return poster.replace("/w342/", `/${size}/`);
    return FALLBACK_POSTERS[index % FALLBACK_POSTERS.length];
  };

  const top = movies[0];
  // 첫 화면 큰 카드: 360px(2배 화면 720)이라 w780
  const heroTicket = buildSampleTicket({
    ...(top && typeof top.poster === "string"
      ? { title: top.title, originalTitle: "" }
      : FALLBACK_TITLE),
    poster: posterAt(0, "w780"),
    watchedDate: date ?? kstDate(-1),
  });

  return (
    <ThemedScreen>
      <LandingHeader />
      <main>
        <Hero
          ticket={heroTicket}
          backCards={[
            { poster: posterAt(1), tier: "diamond", format: "DOLBY CINEMA" },
            { poster: posterAt(2), tier: "gold", format: "ULTRA 4DX" },
          ]}
        />
        <ProblemSection />
        <HowItWorks />
        <Manifesto />
        <TierShowcase
          posters={GUIDE_TIERS.map((_, index) => posterAt(index))}
        />
        <ArchiveFeatures
          stackCards={STACK_SAMPLES.map(({ rank, tier }) => ({
            id: `sample-${rank}`,
            poster: posterAt(rank - 1),
            tier,
          }))}
          sharePoster={posterAt(0)}
        />
        <LandingFaq />
        <FinalCta />
      </main>
      <LandingFooter year={kstDate().slice(0, 4)} />
      <StickyCta />
      <WithdrawnToast />
    </ThemedScreen>
  );
};

export default WelcomePage;
