import type { SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { DAILY_RECOGNIZE_LIMIT } from "@/app/verify/_constants";
import type { RecognizeResult } from "@/app/verify/_stores/useVerifyStore";
import {
  type CancelReason,
  canRetryAfterCancel,
} from "@/constants/ticket-review";
import { createAdminClient } from "@/lib/supabase/admin-client";
import { createClient } from "@/lib/supabase/server";
import { buildRecognizedTicket } from "@/lib/ticket/display";
import {
  type ExtractedTicket,
  extractTicket,
  type ImageMediaType,
  isAcceptedScreen,
  isTicketWithoutCode,
} from "@/lib/ticket/extract";
import { findMovie, type MatchedMovie } from "@/lib/ticket/movie";
import {
  expandSeats,
  isAutoChain,
  normalizeBookingNumber,
  normalizeChain,
  normalizeTheater,
  pickShowtimeByRelease,
  resolveShowtime,
} from "@/lib/ticket/normalize";
import { saveMovie } from "@/lib/ticket/save-movie";
import {
  findTheater,
  screenInTheater,
  theaterInScreen,
} from "@/lib/ticket/theaters";

/**
 * 티켓 인식 (ticket-verify.md)
 * 사진 받기 -> LLM 값 추출 -> 코드로 정규화 · 대조 -> 원본 저장 -> tickets에 holding(30분)으로 기록
 * 판정은 전부 여기서 함. 클라이언트는 사진만 보내고, user_id도 세션에서 꺼냄
 */

// LLM 추출이 4초 안팎, 영화 대조까지 여유 있게
export const maxDuration = 30;

const BUCKET = "ticket-images";
// 앱에서 긴 변 1600px jpeg로 줄여 보내서 보통 1MB 안쪽. 압축이 안 된 경우 대비 (버킷 제한과 같음)
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const EXTENSIONS: Record<ImageMediaType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const HOLD_MS = 30 * 60 * 1000;
const FINGERPRINT_STATUSES = ["holding", "pending", "verified"];

const isImageType = (type: string): type is ImageMediaType =>
  type in EXTENSIONS;

const errorResponse = (status: number, error: string) =>
  NextResponse.json({ error }, { status });

const result = (body: RecognizeResult) => NextResponse.json(body);

/**
 * 안 읽힌 이유를 남김 (관리자 화면 "막힌 회원", 30일 뒤 삭제). 사진 · 티켓 내용은 안 남김.
 * 기록에 실패해도 인식 결과는 그대로 돌려줌
 */
const saveFailure = async (
  admin: SupabaseClient,
  userId: string,
  reason:
    | "not_ticket"
    | "multiple"
    | "future"
    | "duplicate"
    | "read_error"
    | "movie_error",
) => {
  const { error } = await admin
    .from("recognize_failures")
    .insert({ user_id: userId, reason });
  if (error) {
    console.error("[verify/recognize] 실패 기록 저장 실패", error.message);
  }
};

/**
 * 중복으로 막힌 게 내 티켓 때문이면 그 상태 (안내 문구가 달라짐). 좌석은 안 봄: 한 사람은 같은 회차에 한 장만.
 * pending: 확인 중 / approved: 확인이 끝나 카드를 받을 수 있음 / issued: 이미 카드를 받은 회차 / canceled: 인증이 취소돼 다시 못 하는 회차
 * 조회가 실패하면 일반 중복 안내로
 */
const findMyTicket = async (
  admin: SupabaseClient,
  userId: string,
  ticket: {
    chain: string | null;
    theater: string | null;
    screenedAt: Date | null;
    bookingNumber: string | null;
  },
): Promise<"pending" | "approved" | "issued" | "canceled" | undefined> => {
  const { data, error } = await admin
    .from("tickets")
    .select(
      "status, cancel_reason, theater, screened_at, booking_number, cards(id), reviews(id)",
    )
    .eq("user_id", userId)
    .in("status", ["pending", "verified", "canceled"])
    .eq("chain", ticket.chain ?? "")
    .overrideTypes<
      {
        status: "pending" | "verified" | "canceled";
        cancel_reason: CancelReason | null;
        theater: string | null;
        screened_at: string | null;
        booking_number: string | null;
        cards: { id: string } | { id: string }[] | null;
        reviews: { id: string } | { id: string }[] | null;
      }[],
      { merge: false }
    >();
  if (error) {
    console.error("[verify/recognize] 내 티켓 조회 실패", error);
    return undefined;
  }

  const isEmpty = (value: unknown) =>
    value === null || (Array.isArray(value) && value.length === 0);
  const matched = data.filter(
    (row) =>
      (row.theater === ticket.theater &&
        row.screened_at !== null &&
        Date.parse(row.screened_at) === ticket.screenedAt?.getTime()) ||
      // 3사 외는 극장까지 같아야 같은 예매 (DB 예매번호 지문과 같은 기준)
      (ticket.bookingNumber !== null &&
        row.booking_number === ticket.bookingNumber &&
        (ticket.chain !== "etc" || row.theater === ticket.theater)),
  );
  const mine = matched.filter((row) => row.status !== "canceled");
  if (mine.length === 0) {
    // 다시 인증할 수 있는 취소면 막은 건 다른 사람 티켓 -> 일반 중복 안내
    return matched.some((row) => !canRetryAfterCancel(row.cancel_reason))
      ? "canceled"
      : undefined;
  }
  if (mine.some((row) => row.status === "pending")) return "pending";
  return mine.some((row) => isEmpty(row.cards) && isEmpty(row.reviews))
    ? "approved"
    : "issued";
};

export async function POST(request: Request) {
  // 인식 순서의 기준 (created_at으로 저장). 취소한 요청이 늦게 끝나도 뒤에 시작한 인식을 풀지 않게
  const startedAt = new Date();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return errorResponse(401, "로그인이 필요해요.");

  // proxy는 /api의 가입 완료를 안 봄 -> 약관에 동의하지 않은 계정의 사진이 AI 업체로 가지 않게 여기서 확인
  const profile = await supabase
    .from("profiles")
    .select("nickname, terms_agreed_at")
    .eq("id", user.id)
    .maybeSingle();
  if (profile.error) {
    console.error("[verify/recognize] 프로필 조회 실패", profile.error);
    return errorResponse(500, "잠시 후 다시 시도해 주세요.");
  }
  if (!profile.data?.nickname || !profile.data.terms_agreed_at) {
    return errorResponse(403, "가입을 먼저 끝내 주세요.");
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("image");
  if (
    !(file instanceof File) ||
    !isImageType(file.type) ||
    file.size === 0 ||
    file.size > MAX_IMAGE_BYTES
  ) {
    return errorResponse(400, "이미지를 확인해 주세요.");
  }
  const mediaType = file.type;
  const image = Buffer.from(await file.arrayBuffer());

  // 횟수는 인식 전에 셈 (취소 · 실패해도 AI 비용은 들어서 돌려주지 않음)
  const admin = createAdminClient();
  const quota = await admin.rpc("use_recognize_quota", {
    p_user_id: user.id,
    p_limit: DAILY_RECOGNIZE_LIMIT,
  });
  if (quota.error) {
    console.error("[verify/recognize] 횟수 확인 실패", quota.error);
    return errorResponse(500, "잠시 후 다시 시도해 주세요.");
  }
  if (quota.data !== true) return result({ status: "limited" });

  let extracted: ExtractedTicket;
  try {
    extracted = await extractTicket(image, mediaType, request.signal);
  } catch (error) {
    console.error("[verify/recognize] 추출 실패", error);
    // 취소해서 멈춘 건 실패가 아님
    if (!request.signal.aborted)
      await saveFailure(admin, user.id, "read_error");
    return errorResponse(502, "티켓을 읽지 못했어요.");
  }

  // 읽는 동안 취소했으면 기록을 남기지 않음 (받을 화면이 없음)
  if (request.signal.aborted) return errorResponse(499, "취소된 요청이에요.");

  const unreadable = async (reason: "not_ticket" | "multiple" | "future") => {
    await saveFailure(admin, user.id, reason);
    return result({ status: "unreadable", reason });
  };

  // 티켓이 아님 (예매 상세 · 결제 내역 화면도 여기, 인정 안 함: ticket-verify.md "LLM 추출") · 여러 장
  if (!isAcceptedScreen(extracted)) {
    return unreadable("not_ticket");
  }
  if (extracted.ticket_layout === "several") {
    return unreadable("multiple");
  }

  const showtimeResult = resolveShowtime({
    year: extracted.show_year,
    monthDay: extracted.show_month_day,
    weekday: extracted.show_weekday,
    time: extracted.show_time,
  });
  if (!showtimeResult.ok && showtimeResult.reason === "future") {
    return unreadable("future");
  }
  let showtime = showtimeResult.ok ? showtimeResult.showtime : null;

  const chain = normalizeChain(extracted.chain);
  // 자동 인증 대상 체인 (3사)만, 아니면 null
  const autoChain = isAutoChain(chain) ? chain : null;
  const theaterName = normalizeTheater(extracted.theater);
  // 지점 칸이 비고 상영관 칸에 같이 읽혔으면 ("코엑스 스크린B") 둘로 나눔
  const splitScreen =
    autoChain && !theaterName && extracted.screen
      ? theaterInScreen(autoChain, extracted.screen)
      : null;
  const standardTheater =
    splitScreen?.theater ??
    (autoChain && theaterName ? findTheater(autoChain, theaterName) : null);
  const theater = standardTheater ?? theaterName;
  // 상영관이 지점 칸에 섞여 읽혔으면 거기서 꺼냄 (카드 등급을 상영관으로 정해서)
  const screen =
    splitScreen?.screen ||
    extracted.screen ||
    (autoChain && extracted.theater
      ? screenInTheater(autoChain, extracted.theater)
      : null);
  // 연속 좌석 표기("F열9-10번")는 펼침, 못 읽은 표기는 null
  const normalizedSeats = expandSeats(extracted.seats);
  const seats = [...new Set(normalizedSeats.flatMap((seat) => seat ?? []))];
  const seat = seats.length === 1 ? seats[0] : null;
  const bookingNumber = normalizeBookingNumber(extracted.reservation_number);

  let movie: MatchedMovie | null = null;
  if (showtime && extracted.movie_title) {
    try {
      movie = await findMovie(extracted.movie_title, showtime.date);
    } catch (error) {
      // KOBIS · TMDB가 잠깐 안 되는 것 -> "영화 없음"으로 검수에 넘기지 않고 다시 시도하게
      console.error("[verify/recognize] 영화 대조 실패", error);
      await saveFailure(admin, user.id, "movie_error");
      return errorResponse(503, "잠시 후 다시 시도해 주세요.");
    }
  }
  // 연도 없는 모바일 티켓은 영화 개봉일로 해를 다시 고름 ("돈" 2019년 3/23(토)가 2024년으로 잡히던 문제)
  let yearReason: string | null = null;
  if (movie && showtime) {
    const picked = pickShowtimeByRelease(showtime, movie.releasedAt);
    showtime = picked.showtime;
    yearReason = picked.reason;
  }
  // 곧 올 날짜와도 맞는데 지난 해로는 맞는 영화가 없음 = 미리 올린 예매 티켓 (연도 없는 모바일 티켓이 2020년 티켓으로 읽히던 문제)
  if (showtime?.hasUpcoming && (!movie || yearReason === "future")) {
    return unreadable("future");
  }
  // TODO: 포스터 없는 영화를 4번 화면에 그릴 빈 포스터가 없어서 일단 검수로
  if (movie && !movie.poster) movie = null;

  // 하나라도 있으면 자동 인증하지 않고 검수 (pending 사유는 검수할 때 보려고 저장)
  const reviewReasons = [
    !autoChain && (chain === null ? "chain_unknown" : "other_chain"),
    autoChain && !standardTheater && "theater_not_found",
    !showtimeResult.ok && `showtime_${showtimeResult.reason}`,
    showtime?.yearGuessed && "year_guessed",
    yearReason,
    !movie && "movie_not_found",
    seats.length === 0 && "seat_missing",
    normalizedSeats.includes(null) && "seat_unparsed",
    isTicketWithoutCode(extracted) && "no_entry_code",
    extracted.confidence === "low" && "low_confidence",
  ].filter((reason): reason is string => typeof reason === "string");

  const now = new Date();

  let movieId: string | null = null;
  if (movie) {
    try {
      movieId = await saveMovie(admin, movie);
    } catch (error) {
      console.error("[verify/recognize] 영화 저장 실패", error);
      return errorResponse(500, "잠시 후 다시 시도해 주세요.");
    }
  }

  // 이 요청보다 늦게 시작한 인식이 이미 티켓을 잡았으면 멈춤 (취소하고 바로 다시 찍은 경우)
  const newer = await admin
    .from("tickets")
    .select("id", { count: "exact", head: true })
    .eq("status", "holding")
    .eq("user_id", user.id)
    .gt("created_at", startedAt.toISOString());
  if (newer.error) {
    console.error("[verify/recognize] 임시 상태 확인 실패", newer.error);
    return errorResponse(500, "잠시 후 다시 시도해 주세요.");
  }
  if ((newer.count ?? 0) > 0) {
    return errorResponse(409, "다른 인증을 진행하고 있어요.");
  }

  // 지문 정리: 내 임시 상태(다시 올렸을 때 자기 자신 때문에 막히지 않게) + 만료된 임시 상태
  const releaseMine = await admin
    .from("tickets")
    .update({ status: "released" })
    .eq("status", "holding")
    .eq("user_id", user.id);
  const releaseExpired = await admin
    .from("tickets")
    .update({ status: "released" })
    .eq("status", "holding")
    .lt("hold_expires_at", now.toISOString());
  if (releaseMine.error || releaseExpired.error) {
    console.error(
      "[verify/recognize] 임시 상태 정리 실패",
      releaseMine.error ?? releaseExpired.error,
    );
    return errorResponse(500, "잠시 후 다시 시도해 주세요.");
  }

  const duplicateResult = async () => {
    await saveFailure(admin, user.id, "duplicate");
    return result({
      status: "duplicate",
      mine: await findMyTicket(admin, user.id, {
        chain,
        theater,
        screenedAt: showtime?.screenedAt ?? null,
        bookingNumber,
      }),
    });
  };

  // 좌석이 여러 개면 좌석을 고를 때 지문을 잡음. 이미 인증된 좌석은 확인 화면에서 못 고르게 알려주고,
  // 남은 좌석이 하나도 없으면 지금 막음
  let takenSeats: string[] = [];
  if (seats.length > 1 && chain && theater && showtime) {
    const { data, error } = await admin
      .from("tickets")
      .select("seat")
      .eq("chain", chain)
      .eq("theater", theater)
      .eq("screened_at", showtime.screenedAt.toISOString())
      .in("seat", seats)
      .in("status", FINGERPRINT_STATUSES)
      .overrideTypes<{ seat: string }[], { merge: false }>();
    if (error) {
      console.error("[verify/recognize] 좌석 중복 확인 실패", error);
      return errorResponse(500, "잠시 후 다시 시도해 주세요.");
    }
    takenSeats = data.map((row) => row.seat);
    if (takenSeats.length >= seats.length) return duplicateResult();
  }

  // 원본은 검수 · 이의 제기 근거로 보관 (보관 기한은 ticket-verify.md "업로드")
  // 기록을 먼저 남기고 사진을 올림: 중간에 끊겨도 매일 정리(daily-cleanup)가 image_path로 사진을 찾아 지울 수 있게
  const ticketId = crypto.randomUUID();
  const imagePath = `${user.id}/${ticketId}.${EXTENSIONS[mediaType]}`;
  const insert = await admin.from("tickets").insert({
    id: ticketId,
    user_id: user.id,
    status: "holding",
    chain,
    theater,
    screen,
    screened_at: showtime?.screenedAt.toISOString() ?? null,
    seats,
    seat,
    booking_number: bookingNumber,
    movie_title: extracted.movie_title,
    movie_id: movieId,
    image_path: imagePath,
    extracted,
    review_reason: reviewReasons.join(",") || null,
    created_at: startedAt.toISOString(),
    hold_expires_at: new Date(now.getTime() + HOLD_MS).toISOString(),
  });
  if (insert.error) {
    // 지문 unique에 걸림 = 누가 이미 인증했거나 인증 중인 티켓, 또는 내가 이미 인증한 회차 (동시 요청 포함)
    if (insert.error.code === "23505") return duplicateResult();
    console.error("[verify/recognize] tickets 기록 실패", insert.error);
    return errorResponse(500, "잠시 후 다시 시도해 주세요.");
  }

  const upload = await admin.storage
    .from(BUCKET)
    .upload(imagePath, image, { contentType: mediaType });
  if (upload.error) {
    console.error("[verify/recognize] 이미지 저장 실패", upload.error);
    // 지문만 풀어 줌. 응답만 실패하고 사진은 올라갔을 수 있어서 image_path는 남겨 둠 (30일 뒤 정리)
    const release = await admin
      .from("tickets")
      .update({ status: "released" })
      .eq("id", ticketId)
      .eq("status", "holding");
    if (release.error) {
      console.error("[verify/recognize] 임시 상태 해제 실패", release.error);
    }
    return errorResponse(500, "잠시 후 다시 시도해 주세요.");
  }

  // 영화 정보를 보여줄 수 없으면 사진만 접수 (자동 인증이 어려운 티켓 화면)
  if (!movie || !showtime) {
    return result({
      status: "unsupported",
      ticketId,
      autoChain: autoChain !== null,
    });
  }

  const ticket = buildRecognizedTicket({
    ticketId,
    // 포스터 없는 영화는 위에서 걸러서 여기선 항상 있음
    movie: { ...movie, poster: movie.poster ?? "" },
    chain,
    theater,
    rawTheater: extracted.theater,
    screen,
    screenedAt: showtime.screenedAt,
    seats,
    takenSeats,
    seat,
    needsReview: reviewReasons.length > 0,
  });
  return result({ status: "recognized", ticket });
}
