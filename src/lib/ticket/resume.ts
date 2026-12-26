import type { RecognizedTicket } from "@/app/verify/_stores/useVerifyStore";
import { buildRecognizedTicket } from "./display";
import type { Chain } from "./normalize";

/**
 * 검수에서 승인된 티켓을 별점부터 이어 쓸 때 필요한 값 (홈 "확인 중인 티켓" · 알림에서 같이 씀).
 * tickets 조회에 RESUME_TICKET_SELECT를 넣고 toResumeTicket으로 바꿈
 */
export const RESUME_TICKET_SELECT =
  "id, status, chain, theater, screen, screened_at, seats, seat, extracted, movies(title, original_title, poster_url, production_year, runtime, director, cast_members, grade, released_on, country, genres), cards(id, deleted_at), reviews(id)";

type MovieRow = {
  title: string;
  original_title: string;
  poster_url: string | null;
  production_year: string | null;
  runtime: number | null;
  director: string;
  cast_members: string[];
  grade: string;
  released_on: string | null;
  country: string;
  genres: string[];
};

type CardRow = { id: string; deleted_at: string | null };
type ReviewRow = { id: string };

export type ResumeTicketRow = {
  id: string;
  status:
    | "holding"
    | "pending"
    | "verified"
    | "rejected"
    | "released"
    | "canceled";
  chain: Chain | null;
  theater: string | null;
  screen: string | null;
  screened_at: string | null;
  seats: string[];
  seat: string | null;
  extracted: { theater?: string | null } | null;
  movies: MovieRow | null;
  /** cards · reviews는 1:1이라 객체로 오지만 혹시 배열이어도 처리 */
  cards: CardRow | CardRow[] | null;
  reviews: ReviewRow | ReviewRow[] | null;
};

const first = <T>(value: T | T[] | null): T | null =>
  Array.isArray(value) ? (value[0] ?? null) : value;

/** 이 티켓으로 받은 카드 (휴지통에 있으면 deleted_at 있음, 안 받았거나 영구 삭제했으면 null) */
export const getTicketCard = (row: ResumeTicketRow) => first(row.cards);

/**
 * 이미 카드를 발급받은 티켓인지.
 * 카드를 영구 삭제해도 관람 리뷰는 남고 다시 발급할 수 없어서 관람 리뷰도 같이 봄
 */
export const isTicketIssued = (row: ResumeTicketRow) =>
  getTicketCard(row) !== null || first(row.reviews) !== null;

/** 승인됐는데 아직 카드를 안 받은 티켓 -> 별점부터 이어 쓸 관람 정보. 이어 쓸 수 없으면 null */
export const toResumeTicket = (
  row: ResumeTicketRow,
): RecognizedTicket | null => {
  const movie = row.movies;
  if (row.status !== "verified" || isTicketIssued(row)) return null;
  // 승인된 티켓은 영화 · 상영일시가 항상 있음 (approve_ticket이 확인)
  if (!movie || !row.screened_at) return null;

  return buildRecognizedTicket({
    ticketId: row.id,
    movie: {
      title: movie.title,
      originalTitle: movie.original_title,
      poster: movie.poster_url ?? "",
      productionYear: movie.production_year ?? "",
      runtime: movie.runtime,
      director: movie.director,
      cast: movie.cast_members,
      grade: movie.grade,
      releasedAt: movie.released_on ?? "",
      country: movie.country,
      genres: movie.genres,
    },
    chain: row.chain,
    theater: row.theater,
    rawTheater: row.extracted?.theater ?? null,
    screen: row.screen,
    screenedAt: new Date(row.screened_at),
    seats: row.seats,
    seat: row.seat,
    needsReview: false,
  });
};
