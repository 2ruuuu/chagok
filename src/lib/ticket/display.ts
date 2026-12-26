import type { RecognizedTicket } from "@/app/verify/_stores/useVerifyStore";
import { cardTier, screenFormat } from "@/lib/cards/tier";
import {
  type AutoChain,
  type Chain,
  isAutoChain,
  normalizeTheater,
} from "./normalize";

/**
 * 티켓 · 영화 값을 인증 화면(RecognizedTicket) 모양으로 바꿈.
 * 인식 직후(/api/verify/recognize)와 검수 승인 뒤 홈 "확인 중인 티켓"에서 같이 씀
 */

export const CHAIN_LABELS: Record<AutoChain, string> = {
  cgv: "CGV",
  lotte: "롯데시네마",
  megabox: "메가박스",
};

const KST_PARTS = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export type TicketMovie = {
  title: string;
  originalTitle: string;
  poster: string;
  productionYear: string;
  runtime: number | null;
  director: string;
  cast: string[];
  grade: string;
  /** 최초 개봉일 YYYY-MM-DD, 없으면 빈 글자 */
  releasedAt: string;
  country: string;
  genres: string[];
};

/**
 * 화면에 보이는 극장 이름: 3사는 "CGV 광주터미널", 그 외는 티켓에 적힌 그대로 (띄어쓰기가 살아 있어서)
 * 검수에서 극장 이름을 고쳤으면(적힌 이름과 다르면) 고친 이름
 */
export const theaterLabel = (
  chain: Chain | null,
  theater: string | null,
  rawTheater: string | null,
) =>
  isAutoChain(chain)
    ? `${CHAIN_LABELS[chain]} ${theater ?? ""}`.trim()
    : ((normalizeTheater(rawTheater) === theater ? rawTheater : theater) ?? "");

/** 상영 시작 -> 관람일 YYYY.MM.DD · 요일 · HH:mm (KST) */
export const showtimeParts = (screenedAt: Date) => {
  const parts = Object.fromEntries(
    KST_PARTS.formatToParts(screenedAt).map((part) => [part.type, part.value]),
  );
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  return {
    watchedAt: date.replaceAll("-", "."),
    weekday: WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()],
    showtime: `${parts.hour}:${parts.minute}`,
  };
};

/**
 * 상영관 이름에서 상영 포맷 (IMAX · DOLBY CINEMA · 4DX · SCREENX 등, 없으면 2D).
 * 규칙은 lib/cards/tier.ts (CGV "Dolby"는 Dolby Atmos라 체인도 같이 봄)
 */
export const formatFromScreen = (
  screen: string | null,
  chain: Chain | null = null,
) => screenFormat(screen, chain).format;

export const buildRecognizedTicket = (input: {
  ticketId: string;
  movie: TicketMovie;
  chain: Chain | null;
  theater: string | null;
  rawTheater: string | null;
  screen: string | null;
  screenedAt: Date;
  seats: string[];
  /** 좌석이 여러 개일 때 이미 인증된 좌석 (확인 화면에서 못 고름) */
  takenSeats?: string[];
  seat: string | null;
  needsReview: boolean;
}): RecognizedTicket => ({
  ticketId: input.ticketId,
  title: input.movie.title,
  originalTitle: input.movie.originalTitle,
  poster: input.movie.poster,
  productionYear: input.movie.productionYear,
  runtime: input.movie.runtime ?? 0,
  director: input.movie.director,
  cast: input.movie.cast,
  grade: input.movie.grade,
  // 개봉하지 않은 영화(영화제 상영작 등, 검수에서 연결)는 빈 글자
  releasedAt: input.movie.releasedAt
    ? `${input.movie.releasedAt.replaceAll("-", ".")}.`
    : "",
  country: input.movie.country,
  genres: input.movie.genres,
  format: formatFromScreen(input.screen, input.chain),
  // 카드 등급 (성지 · 프리미엄 · 스페셜 · 기본): 발급 화면 카드에 바로 보임
  tier: cardTier({
    chain: input.chain,
    theater: input.theater,
    screen: input.screen,
  }).tier,
  theater: theaterLabel(input.chain, input.theater, input.rawTheater),
  screen: input.screen ?? "",
  ...showtimeParts(input.screenedAt),
  seats: input.seats,
  takenSeats: input.takenSeats ?? [],
  seat: input.seat ?? "",
  needsReview: input.needsReview,
  // 카드 발급 때 정함
  certificateId: "",
});
