import type { SupabaseClient } from "@supabase/supabase-js";
import type { CancelReason, RejectReason } from "@/constants/ticket-review";
import { TICKET_IMAGE_BUCKET } from "@/lib/retention/daily-cleanup";
import { createAdminClient } from "@/lib/supabase/admin-client";
import type { ExtractedTicket } from "@/lib/ticket/extract";
import type { Chain } from "@/lib/ticket/normalize";

/** 검수 대기 목록에 보여줄 최대 개수 (오래 기다린 것부터) */
const PENDING_LIMIT = 100;
/** 사진 주소가 열려 있는 시간. 비공개 버킷이라 볼 때마다 새 주소를 만듦 */
const IMAGE_URL_SECONDS = 60 * 60;

export type TicketStatus =
  | "holding"
  | "pending"
  | "verified"
  | "rejected"
  | "released"
  | "canceled";

export type AdminMovie = {
  id: string;
  title: string;
  poster: string | null;
  productionYear: string | null;
  releasedAt: string | null;
  director: string;
};

type MovieRow = {
  id: string;
  title: string;
  poster_url: string | null;
  production_year: string | null;
  released_on: string | null;
  director: string;
};

export const MOVIE_SELECT =
  "id, title, poster_url, production_year, released_on, director";

export const toAdminMovie = (row: MovieRow): AdminMovie => ({
  id: row.id,
  title: row.title,
  poster: row.poster_url,
  productionYear: row.production_year,
  releasedAt: row.released_on,
  director: row.director,
});

export const TICKET_SELECT = `id, user_id, status, chain, theater, screen, screened_at, seats, seat, booking_number, movie_title, image_path, extracted, review_reason, reject_reason, cancel_reason, hold_expires_at, created_at, requested_at, reviewed_at, movies(${MOVIE_SELECT}), cards(id), reviews(id)`;

export type TicketRow = {
  id: string;
  user_id: string | null;
  status: TicketStatus;
  chain: Chain | null;
  theater: string | null;
  screen: string | null;
  screened_at: string | null;
  seats: string[];
  seat: string | null;
  booking_number: string | null;
  movie_title: string | null;
  image_path: string | null;
  extracted: Partial<ExtractedTicket> | null;
  review_reason: string | null;
  reject_reason: RejectReason | null;
  cancel_reason: CancelReason | null;
  hold_expires_at: string | null;
  created_at: string;
  requested_at: string | null;
  reviewed_at: string | null;
  movies: MovieRow | null;
  /** 티켓 하나에 하나씩이라(ticket_id unique) 배열이 아니라 객체로 옴 */
  cards: { id: string } | null;
  reviews: { id: string } | null;
};

export const toAdminTicket = (row: TicketRow) => ({
  id: row.id,
  /** 탈퇴한 회원이면 null */
  userId: row.user_id,
  status: row.status,
  chain: row.chain,
  theater: row.theater,
  screen: row.screen,
  screenedAt: row.screened_at,
  seats: row.seats,
  seat: row.seat,
  bookingNumber: row.booking_number,
  /** 티켓에 적힌 제목 */
  movieTitle: row.movie_title,
  imagePath: row.image_path,
  extracted: row.extracted,
  reviewReason: row.review_reason,
  rejectReason: row.reject_reason,
  cancelReason: row.cancel_reason,
  createdAt: row.created_at,
  requestedAt: row.requested_at,
  reviewedAt: row.reviewed_at,
  movie: row.movies && toAdminMovie(row.movies),
  /** 이 티켓으로 받은 카드 (휴지통에 있어도) · 쓴 관람 리뷰가 남아 있는지 */
  hasCard: row.cards !== null,
  hasReview: row.reviews !== null,
});

export type AdminTicket = ReturnType<typeof toAdminTicket>;

/** 확인을 기다리는 티켓, 오래 기다린 것부터 */
export const getPendingTickets = async (): Promise<AdminTicket[]> => {
  const { data, error } = await createAdminClient()
    .from("tickets")
    .select(TICKET_SELECT)
    .eq("status", "pending")
    .order("requested_at")
    .limit(PENDING_LIMIT)
    .overrideTypes<TicketRow[], { merge: false }>();
  if (error) throw new Error(`검수 목록 조회 실패: ${error.message}`);
  return data.map(toAdminTicket);
};

/** 다음에 볼 티켓 (방금 처리한 것 다음으로 오래 기다린 것). 없으면 null */
export const getNextPendingTicketId = async (admin: SupabaseClient) => {
  const { data, error } = await admin
    .from("tickets")
    .select("id")
    .eq("status", "pending")
    .order("requested_at")
    .limit(1)
    .maybeSingle<{ id: string }>();
  // 처리는 이미 끝났으니 못 찾으면 목록으로
  if (error) console.error("[admin] 다음 티켓 조회 실패", error);
  return data?.id ?? null;
};

/** 티켓 하나 + 사진 주소. 없으면 null */
export const getTicket = async (ticketId: string) => {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("tickets")
    .select(TICKET_SELECT)
    .eq("id", ticketId)
    .maybeSingle<TicketRow>();
  if (error) throw new Error(`티켓 조회 실패: ${error.message}`);
  if (!data) return null;

  let imageUrl: string | null = null;
  if (data.image_path) {
    const signed = await admin.storage
      .from(TICKET_IMAGE_BUCKET)
      .createSignedUrl(data.image_path, IMAGE_URL_SECONDS);
    if (signed.error) console.error("[admin] 사진 주소 실패", signed.error);
    imageUrl = signed.data?.signedUrl ?? null;
  }
  return { ...toAdminTicket(data), imageUrl };
};
