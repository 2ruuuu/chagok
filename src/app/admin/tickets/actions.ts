"use server";

import { RedirectType, redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin";
import {
  type KobisMovieListItem,
  searchMovieListOrThrow,
} from "@/lib/movies/kobis";
import { createAdminClient } from "@/lib/supabase/admin-client";
import { getMovieByCode, toIsoDate } from "@/lib/ticket/movie";
import { saveMovie } from "@/lib/ticket/save-movie";
import { fromDateTimeInput } from "../_data/format";
import {
  type AdminActionResult,
  NOT_ADMIN_ERROR,
  RETRY_ERROR,
  runAdminAction,
} from "../_data/run-admin-action";
import {
  type AdminMovie,
  getNextPendingTicketId,
  MOVIE_SELECT,
  toAdminMovie,
} from "../_data/tickets";
import {
  type ApproveInput,
  approveSchema,
  cancelSchema,
  movieSearchSchema,
  pickMovieSchema,
  rejectSchema,
  resolveTheater,
} from "./schemas";

const INVALID_ERROR = "입력값을 확인해 주세요.";
const ALREADY_DONE_ERROR =
  "이미 처리된 티켓이에요. 목록에서 다시 확인해 주세요.";

/** 다음 티켓으로, 남은 게 없으면 목록으로. 뒤로가기로 처리한 티켓에 돌아오지 않게 replace */
const goToNext = async (done: "approved" | "rejected") => {
  const nextId = await getNextPendingTicketId(createAdminClient());
  redirect(
    nextId ? `/admin/tickets/${nextId}?done=${done}` : `/admin?done=${done}`,
    RedirectType.replace,
  );
};

/** 승인: 화면의 값으로 티켓을 확정하고 회원에게 알림 (approve_ticket) */
export const approveTicket = async (
  input: ApproveInput,
): Promise<AdminActionResult> => {
  const parsed = approveSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? INVALID_ERROR };
  }
  const { ticketId, movieId, chain, theater, screen, screenedAt, seat } =
    parsed.data;

  const result = await runAdminAction(
    "admin_approve_ticket",
    {
      p_ticket_id: ticketId,
      p_movie_id: movieId,
      p_chain: chain,
      p_theater: resolveTheater(chain, theater).name,
      p_screened_at: fromDateTimeInput(screenedAt).toISOString(),
      p_seat: seat,
      p_screen: screen,
    },
    {
      "23505":
        "같은 회차 · 좌석이 이미 인증됐거나, 이 회원이 같은 회차로 이미 카드를 받았거나 인증이 취소됐어요. 값이 맞으면 '이미 인증된 티켓'으로 반려해 주세요.",
      not_pending: ALREADY_DONE_ERROR,
      ticket_not_found: ALREADY_DONE_ERROR,
      poster_required:
        "포스터가 없는 영화예요. 다른 영화를 고르거나 TMDB 주소로 포스터를 연결해 주세요.",
    },
  );
  if (result.error) return result;
  return goToNext("approved");
};

/** 반려: 회원에게 이유와 함께 알림, 같은 티켓으로 다시 시도할 수 있게 풀림 (reject_ticket) */
export const rejectTicket = async (input: {
  ticketId: string;
  reason: string;
}): Promise<AdminActionResult> => {
  const parsed = rejectSchema.safeParse(input);
  if (!parsed.success) return { error: "반려하는 이유를 골라 주세요." };

  const result = await runAdminAction(
    "admin_reject_ticket",
    { p_ticket_id: parsed.data.ticketId, p_reason: parsed.data.reason },
    {
      not_pending: ALREADY_DONE_ERROR,
      ticket_not_found: ALREADY_DONE_ERROR,
    },
  );
  if (result.error) return result;
  return goToNext("rejected");
};

/**
 * 인증 취소: 이 티켓으로 받은 카드 · 관람 리뷰를 지우고 회원에게 이유를 알림 (admin_cancel_ticket).
 * 자동으로 인증된 티켓도 취소할 수 있음
 */
export const cancelTicket = async (input: {
  ticketId: string;
  reason: string;
}): Promise<AdminActionResult> => {
  const parsed = cancelSchema.safeParse(input);
  if (!parsed.success) return { error: "취소하는 이유를 골라 주세요." };
  const { ticketId, reason } = parsed.data;

  const result = await runAdminAction(
    "admin_cancel_ticket",
    { p_ticket_id: ticketId, p_reason: reason },
    {
      not_verified:
        "이미 취소됐거나 인증된 티켓이 아니에요. 새로고침해 주세요.",
    },
  );
  if (result.error) return result;
  redirect(`/admin/tickets/${ticketId}?done=canceled`, RedirectType.replace);
};

export type MovieCandidate = {
  kobisCode: string;
  title: string;
  englishTitle: string;
  productionYear: string;
  /** YYYY-MM-DD, 개봉한 적 없으면 null */
  releasedAt: string | null;
};

const CANDIDATE_LIMIT = 20;

const compact = (title: string) => title.toLowerCase().replace(/\s/g, "");

/** 제목이 똑같은 영화 먼저, 그다음 최근에 개봉한 영화부터 */
const sortCandidates = (movies: KobisMovieListItem[], query: string) => {
  const target = compact(query);
  const rank = (movie: KobisMovieListItem) =>
    compact(movie.movieNm) === target ? 0 : 1;
  return movies.toSorted(
    (a, b) => rank(a) - rank(b) || b.openDt.localeCompare(a.openDt),
  );
};

/** 제목으로 영화 찾기 (KOBIS) */
export const searchTicketMovies = async (
  query: string,
): Promise<{ error: string } | { error: null; movies: MovieCandidate[] }> => {
  if (!(await getAdmin())) return { error: NOT_ADMIN_ERROR };
  const parsed = movieSearchSchema.safeParse({ query });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? INVALID_ERROR };
  }

  try {
    const { movies } = await searchMovieListOrThrow(parsed.data.query);
    return {
      error: null,
      movies: sortCandidates(movies, parsed.data.query)
        .slice(0, CANDIDATE_LIMIT)
        .map((movie) => ({
          kobisCode: movie.movieCd,
          title: movie.movieNm,
          englishTitle: movie.movieNmEn,
          productionYear: movie.prdtYear,
          releasedAt: toIsoDate(movie.openDt),
        })),
    };
  } catch (error) {
    console.error("[admin] 영화 검색 실패", error);
    return { error: "영화 정보를 불러오지 못했어요. 잠시 후 다시 해 주세요." };
  }
};

/**
 * 고른 영화를 movies에 저장하고 돌려줌. 포스터가 없으면 movie가 null
 * -> 화면이 TMDB 주소를 받아 다시 부름 (포스터 없는 영화는 승인이 막혀서)
 */
export const pickTicketMovie = async (input: {
  kobisCode: string;
  tmdb: string;
}): Promise<{ error: string } | { error: null; movie: AdminMovie | null }> => {
  if (!(await getAdmin())) return { error: NOT_ADMIN_ERROR };
  const parsed = pickMovieSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? INVALID_ERROR };
  }
  const { kobisCode, tmdb } = parsed.data;

  const admin = createAdminClient();
  const findSaved = () =>
    admin
      .from("movies")
      .select(MOVIE_SELECT)
      .eq("kobis_code", kobisCode)
      .not("poster_url", "is", null)
      .maybeSingle();

  try {
    const movie = await getMovieByCode(kobisCode, { tmdbId: tmdb });
    if (movie.poster) {
      await saveMovie(admin, movie);
    } else if (tmdb !== undefined) {
      return { error: "그 영화에도 포스터가 없어요. 다른 주소를 넣어 주세요." };
    }
    // 이번엔 포스터를 못 찾았어도 전에 연결해 둔 영화면 그대로 씀
    const { data, error } = await findSaved();
    if (error) throw error;
    return { error: null, movie: data && toAdminMovie(data) };
  } catch (error) {
    console.error("[admin] 영화 저장 실패", error);
    return { error: RETRY_ERROR };
  }
};
