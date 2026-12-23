import type { Metadata } from "next";
import type { StaticImageData } from "next/image";
import samplePoster from "@/assets/imgs/sample-poster.webp";
import sample1 from "@/assets/imgs/verify-sample-1.webp";
import sample2 from "@/assets/imgs/verify-sample-2.webp";
import sample3 from "@/assets/imgs/verify-sample-3.webp";
import ThemedScreen from "@/components/themed-screen/ThemedScreen";
import { AGE_ICONS } from "@/constants/age-ratings";
import { SITE_DESCRIPTION, SITE_NAME } from "@/constants/site";
import { kstDate } from "@/lib/movies/date";
import { getMovieDetailPage } from "@/lib/movies/detail";
import { getBoxOffice } from "@/lib/movies/home";
import { getMovieInfo } from "@/lib/movies/kobis";
import { posterUrl, searchMovie } from "@/lib/movies/tmdb";
import { isSiteOpen } from "@/lib/prelaunch";
import ArchiveFeatures from "./_components/ArchiveFeatures";
import CardFlowSection, { PAPER_TICKET } from "./_components/CardFlowSection";
import FinalCta from "./_components/FinalCta";
import Hero from "./_components/Hero";
import InstalledAppRedirect from "./_components/InstalledAppRedirect";
import LandingFaq from "./_components/LandingFaq";
import LandingHeader from "./_components/LandingHeader";
import SiteJsonLd from "./_components/SiteJsonLd";
import StickyCta from "./_components/StickyCta";
import TierShowcase from "./_components/TierShowcase";
import ValueSection from "./_components/ValueSection";

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_NAME}(chagok) - 영화 티켓으로 인증하는 관람 기록`,
  },
  description: SITE_DESCRIPTION,
  // 비로그인 /에도 이 화면이 떠서, 검색에는 / 하나로 잡히게 (seo.md)
  alternates: { canonical: "/" },
};

/** 박스오피스를 못 불러오거나 포스터가 모자랄 때 쓰는 가상 포스터 (첫 번째는 "마지막 회차") */
const FALLBACK_POSTERS: StaticImageData[] = [
  samplePoster,
  sample1,
  sample2,
  sample3,
];

/** 영화 관람 기록 섹션의 영화관 사진 속 종이 티켓(_assets/cinema-ticket.webp)에 찍힌 영화. 폰 속 인증 · 카드 · 컬렉션이 이 영화로 이어짐 */
const PAPER_MOVIE = { title: "듄: 파트2", year: "2024" };

/** 첫 화면 가로줄 카드 7장 (박스오피스 순위 · 등급 · 명판). 가운데(4번째)가 1위 · 다이아 */
const HERO_ROW = [
  { rank: 6, tier: "bronze", format: "4DX" },
  { rank: 4, tier: "silver", format: "SCREENX" },
  { rank: 2, tier: "gold", format: "ULTRA 4DX" },
  { rank: 1, tier: "diamond", format: "IMAX" },
  { rank: 3, tier: "red", format: "IMAX" },
  { rank: 5, tier: "standard", format: "2D" },
  { rank: 7, tier: "gold", format: "SUPER PLEX" },
] as const;

/** 박스오피스를 못 불러왔을 때 첫 카드(가상 포스터 "마지막 회차") 제목 */
const FALLBACK_TITLE = "마지막 회차";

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
 * 순서: 첫 화면 → 영화 관람 기록(종이 티켓 → 인증 → 카드 발급 → 컬렉션) → 사용자 가치(컬렉션 · 감상 기록 · 실관람평) → 카드 테두리(같은 영화 카드가 6가지 테두리로 펼쳐짐) → 모으면 생기는 것 → 자주 묻는 질문 → 마지막 버튼
 * - 같은 앱 안의 화면이라 따로 배포하지 않음 (PWA 설치 · 로그인 쿠키가 같은 도메인)
 * - 카드 포스터는 어제 박스오피스 1위부터 (홈 인기 영화와 같은 데이터 · 캐시), 못 불러오면 가상 포스터
 * - 다크 테마 화면(ThemedScreen)이라 시맨틱 토큰으로 칠함
 */
const WelcomePage = async () => {
  const { movies } = await getBoxOffice();

  /** index번째 박스오피스 포스터. 카드가 커서 홈(w342)보다 큰 크기, 없으면 가상 포스터 */
  const posterAt = (index: number, size: "w500" | "w780" = "w500") => {
    const poster = movies[index]?.poster;
    if (typeof poster === "string")
      return poster.replace("/w342/", `/${size}/`);
    return FALLBACK_POSTERS[index % FALLBACK_POSTERS.length];
  };

  // 첫 화면 가로 캐러셀 카드. 폰 가운데에 오면 카드 아래에 그 영화 정보 (KOBIS, 박스오피스와 같은 캐시)
  const heroCards = await Promise.all(
    HERO_ROW.map(async ({ rank, tier, format }) => {
      const movie = movies[rank - 1];
      const hasPoster = typeof movie?.poster === "string";
      const movieInfo = hasPoster ? await getMovieInfo(movie.id) : null;
      const info = hasPoster
        ? {
            title: movie.title,
            // 홈 카드와 같은 모양 (my-cards.ts: "2026.12.16.")
            releasedAt: movie.openDate
              ? `${movie.openDate.replaceAll("-", ".")}.`
              : "",
            country: movieInfo?.nations[0]?.nationNm ?? "",
            genres: movieInfo?.genres.map(({ genreNm }) => genreNm) ?? [],
          }
        : rank === 1
          ? { title: FALLBACK_TITLE, releasedAt: "", country: "", genres: [] }
          : null;
      return { poster: posterAt(rank - 1), tier, format, info };
    }),
  );

  // 종이 티켓 영화 포스터: TMDB (하루 캐시), 못 불러오면 어제 박스오피스 1위 포스터
  const paperMovie = await searchMovie(PAPER_MOVIE.title, PAPER_MOVIE.year);
  const paperPoster =
    posterUrl(paperMovie?.poster_path ?? null)?.replace("/w342/", "/w500/") ??
    posterAt(0);

  // 사용자 가치 섹션: 관람 기록 섹션에서 받은 듄 카드 · 그 영화 상세 정보로 이어감
  const paperCard = {
    ...PAPER_TICKET,
    poster: paperPoster,
    review: "",
    comment: "모래벌레 장면에서 숨 참고 봤다. 아이맥스로 보길 잘했다",
  };
  const paperDetail = paperMovie
    ? await getMovieDetailPage(paperMovie.id).catch((error) => {
        // 곁들이는 정보라 못 받아도 랜딩은 떠야 함 (아래 예시 값으로 보임)
        console.error("[welcome] 영화 상세 조회 실패", error);
        return null;
      })
    : null;
  const paperAge = paperDetail?.ageRating
    ? AGE_ICONS[paperDetail.ageRating]
    : null;
  const paperRelease = paperDetail?.releaseDate
    ? `${paperDetail.releaseDate.replaceAll("-", ".")} 개봉`
    : null;
  const valueMovie = {
    title: paperDetail?.title ?? PAPER_TICKET.title,
    poster: paperDetail?.poster ?? paperPoster,
    // 영화 상세와 같은 순서: 연도 · 나라 · 장르 · 상영 시간
    info: (paperDetail
      ? [
          paperDetail.year,
          paperDetail.country,
          paperDetail.genre,
          paperDetail.runtime && `${paperDetail.runtime}분`,
        ]
      : [
          PAPER_TICKET.productionYear,
          PAPER_TICKET.country,
          PAPER_TICKET.genres[0],
          `${PAPER_TICKET.runtime}분`,
        ]
    )
      .filter(Boolean)
      .join(" · "),
    age: paperAge
      ? {
          icon: paperAge.icon,
          label: [paperAge.label, paperRelease].filter(Boolean).join(" · "),
        }
      : null,
  };

  return (
    <ThemedScreen>
      <SiteJsonLd />
      {/* 출시 전엔 로그인 화면이 다시 /로 돌려보내서 빼 둠 */}
      {isSiteOpen() && <InstalledAppRedirect />}
      <LandingHeader />
      <main>
        <Hero cards={heroCards} />
        <CardFlowSection paperPoster={paperPoster} />
        <ValueSection
          collection={[
            {
              poster: paperPoster,
              tier: PAPER_TICKET.tier ?? "red",
              format: PAPER_TICKET.format,
              theater: PAPER_TICKET.theater,
            },
            ...heroCards.map(({ poster, tier, format }) => ({
              poster,
              tier,
              format,
              theater: "",
            })),
          ]}
          ticket={paperCard}
          movie={valueMovie}
        />
        <TierShowcase />
        <ArchiveFeatures
          stackCards={STACK_SAMPLES.map(({ rank, tier }) => ({
            id: `sample-${rank}`,
            poster: posterAt(rank - 1),
            tier,
          }))}
          sharePoster={posterAt(0)}
        />
        <LandingFaq />
        <FinalCta photo={paperPoster} year={kstDate().slice(0, 4)} />
      </main>
      {/* 출시 전엔 갈 곳이 없어서 하단 고정 버튼도 없음 */}
      {isSiteOpen() && <StickyCta />}
    </ThemedScreen>
  );
};

export default WelcomePage;
