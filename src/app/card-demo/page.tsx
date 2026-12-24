import { notFound } from "next/navigation";
import MiniCard from "@/components/mini-card/MiniCard";
import type { Ticket } from "@/components/ticket-card/TicketCard";
import TicketCarousel from "@/components/ticket-carousel/TicketCarousel";
import { CARD_TIERS, type CardTier, cardTier } from "@/lib/cards/tier";
import type { Chain } from "@/lib/ticket/normalize";

/** TMDB 포스터 (홈 인기 영화에서 실제로 쓰는 이미지). 카드가 360(2배 720)이라 w780 */
const tmdbPoster = (path: string) => `https://image.tmdb.org/t/p/w780${path}`;

/** 체인 · 표준 지점 이름 · 상영관으로 포맷 · 등급을 정함 (실제 카드와 같은 규칙, lib/cards/tier.ts) */
const withTier = (ticket: Ticket, chain: Chain, theater: string): Ticket => ({
  ...ticket,
  ...cardTier({ chain, theater, screen: ticket.screen }),
});

const TIER_LABELS: Record<CardTier, string> = {
  standard: "노테두리",
  bronze: "브론즈",
  silver: "실버",
  gold: "골드",
  diamond: "다이아",
  red: "레드",
};

// 예시 데이터 (홈 "요즘 인기 있는" 영화로 만든 가짜 관람 기록, 최신 관람순)
// 개봉일 · 국가 · 원제 · 극장 · 좌석 · 소감은 지어낸 값, 등급은 극장 · 상영관으로 정해짐
const tickets: Ticket[] = [
  withTier(
    {
      title: "오디세이",
      originalTitle: "THE ODYSSEY",
      poster: tmdbPoster("/8ze9OcVuFiy94s6FFPvsn4oC2e1.jpg"),
      format: "IMAX",
      theater: "CGV 용산아이파크몰",
      screen: "IMAX관",
      watchedAt: "2026.10.29",
      showtime: "19:30",
      seat: "H열 14번",
      review: "172분이 짧게 느껴지는 바다",
      releasedAt: "2026.07.17.",
      country: "미국",
      genres: ["액션", "모험"],
      certificateId: "CHG-261029-0013",
      comment: "아이맥스로 본 게 신의 한 수. 파도 장면에서 숨 참고 봄",
    },
    "cgv",
    "용산아이파크몰",
  ),
  withTier(
    {
      title: "타짜: 벨제붑의 노래",
      originalTitle: "TAZZA",
      poster: tmdbPoster("/ueigb5zra1tj6FTK9yhh2P33P9B.jpg"),
      format: "DOLBY CINEMA",
      theater: "메가박스 코엑스",
      screen: "돌비 시네마",
      watchedAt: "2026.10.25",
      showtime: "21:10",
      seat: "F열 9번",
      review: "판이 커졌는데 긴장감은 그대로",
      releasedAt: "2026.10.01.",
      country: "한국",
      genres: ["범죄", "드라마"],
      certificateId: "CHG-261025-0012",
      comment: "마지막 판에서 소름. 전편 다시 보고 싶어짐",
    },
    "megabox",
    "코엑스",
  ),
  withTier(
    {
      title: "룩백",
      originalTitle: "LOOK BACK",
      poster: tmdbPoster("/ehl2Du38qbg9M2cqfoVPUKgVDTy.jpg"),
      format: "2D",
      theater: "CGV 연남",
      screen: "3관",
      watchedAt: "2026.10.19",
      showtime: "14:20",
      seat: "E열 7번",
      review: "짧은데 오래 남는 영화",
      releasedAt: "2026.10.08.",
      country: "일본",
      genres: ["애니메이션", "드라마"],
      certificateId: "CHG-261019-0011",
    },
    "cgv",
    "연남",
  ),
  withTier(
    {
      title: "암살자(들)",
      originalTitle: "ASSASSINS",
      poster: tmdbPoster("/c55ijsOdntj6P25vDwHLdgsBpmV.jpg"),
      format: "SCREENX",
      theater: "CGV 여의도",
      screen: "SCREENX관",
      watchedAt: "2026.10.12",
      showtime: "18:40",
      seat: "J열 12번",
      review: "양옆 화면까지 쓰는 액션이 시원함",
      releasedAt: "2026.10.08.",
      country: "한국",
      genres: ["범죄", "액션"],
      certificateId: "CHG-261012-0010",
      comment: "스크린X로 볼 만했음",
    },
    "cgv",
    "여의도",
  ),
  withTier(
    {
      title: "클레이페이스",
      originalTitle: "CLAYFACE",
      poster: tmdbPoster("/LSGpoSAlitss0KOvVakkeUToZo.jpg"),
      format: "ULTRA 4DX",
      theater: "CGV 영등포타임스퀘어",
      screen: "ULTRA 4DX관",
      watchedAt: "2026.10.05",
      showtime: "22:00",
      seat: "D열 5번",
      review: "의자까지 흔들리니까 두 배로 무서웠음",
      releasedAt: "2026.09.11.",
      country: "미국",
      genres: ["공포(호러)"],
      certificateId: "CHG-261005-0009",
    },
    "cgv",
    "영등포타임스퀘어",
  ),
  withTier(
    {
      title: "극장판 치이카와: 인어 섬의 비밀",
      originalTitle: "CHIIKAWA",
      poster: tmdbPoster("/5TMyytCI5Pfc9c1eNsljiCdiB05.jpg"),
      format: "4DX",
      theater: "CGV 왕십리",
      screen: "4DX관",
      watchedAt: "2026.10.02",
      showtime: "11:00",
      seat: "G열 10번",
      review: "귀여움으로 98분 버팀",
      releasedAt: "2026.09.24.",
      country: "일본",
      genres: ["애니메이션"],
      certificateId: "CHG-261002-0008",
      comment: "물 뿌리는 장면에서 옆자리랑 같이 웃음",
    },
    "cgv",
    "왕십리",
  ),
];

/** 등급 비교 그리드는 낮은 등급부터 (노테두리 -> 레드) */
const byTier = tickets.toSorted(
  (a, b) =>
    CARD_TIERS.indexOf(a.tier ?? "standard") -
    CARD_TIERS.indexOf(b.tier ?? "standard"),
);

/** 등급 비교 (개발 모드에서만): 컬렉션 크기 작은 카드 + 아래 캐러셀에 큰 카드 (실제 컬렉션 · 홈과 같은 컴포넌트) */
const CardDemoPage = () => {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className="flex flex-1 flex-col gap-10 overflow-x-hidden py-10">
      <section
        aria-labelledby="tier-title"
        className="mx-auto w-full max-w-160 px-5"
      >
        <h1
          id="tier-title"
          className="text-heading3 font-semibold text-static-white"
        >
          카드 등급 비교
        </h1>
        <p className="mt-1 text-caption1 text-neutral-40">
          상영관으로 정해짐 (product.md 카드 등급)
        </p>
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3">
          {byTier.map((ticket) => (
            <li key={ticket.certificateId}>
              <MiniCard
                poster={ticket.poster}
                tier={ticket.tier}
                format={ticket.format}
                theater={ticket.theater}
                sizes="(min-width: 768px) 200px, 50vw"
                className="card-mini-shadow aspect-5/7 h-auto w-full"
              />
              <p className="mt-2.5 flex items-center gap-1.5">
                <span className="shrink-0 text-label2 font-semibold text-static-white">
                  {TIER_LABELS[ticket.tier ?? "standard"]}
                </span>
                <span className="truncate text-caption1 text-neutral-40">
                  {ticket.format} · {ticket.theater}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </section>
      <TicketCarousel tickets={tickets} />
    </main>
  );
};

export default CardDemoPage;
