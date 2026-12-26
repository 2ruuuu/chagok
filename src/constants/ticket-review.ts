/** 티켓이 자동 인증되지 않고 검수로 온 이유 (tickets.review_reason). 디스코드 알림 · 관리자 화면에서 같이 씀 */
const REVIEW_REASON_LABELS: Record<string, string> = {
  chain_unknown: "체인 못 읽음",
  other_chain: "3사 외 극장",
  theater_not_found: "지점 목록에 없음",
  showtime_missing: "상영일시 못 읽음",
  showtime_mismatch: "연도 · 요일 안 맞음",
  year_guessed: "연도 추정",
  year_ambiguous: "연도 애매 (재개봉 · 상영 전 티켓일 수도)",
  movie_not_found: "영화 못 찾음",
  seat_missing: "좌석 없음",
  seat_unparsed: "좌석 표기 못 읽음",
  no_entry_code: "QR · 바코드 안 보임 (취소한 예매일 수도)",
  low_confidence: "확신도 낮음",
  user_reported: "사용자가 정보 다름 신고",
};

/** "theater_not_found,seat_missing" -> ["지점 목록에 없음", "좌석 없음"] */
export const toReviewReasonLabels = (reviewReason: string | null) =>
  (reviewReason ?? "")
    .split(",")
    .filter(Boolean)
    .map((reason) => REVIEW_REASON_LABELS[reason] ?? reason);

/** 반려 이유 (tickets.reject_reason). 문구는 reject_ticket이 알림에 쓰는 것과 같게 */
export const REJECT_REASONS = [
  { value: "blurry", label: "사진이 흐려요" },
  { value: "not_ticket", label: "티켓이 아니에요" },
  { value: "duplicate", label: "이미 인증된 티켓이에요" },
] as const;

export type RejectReason = (typeof REJECT_REASONS)[number]["value"];

/** 인증 취소 이유 (tickets.cancel_reason). 문구는 admin_cancel_ticket이 알림에 쓰는 것과 같게 */
export const CANCEL_REASONS = [
  { value: "wrong_info", label: "티켓 정보를 잘못 확인했어요" },
  { value: "duplicate", label: "이미 인증된 티켓이에요" },
  { value: "not_owned", label: "본인이 관람한 티켓이 아니에요" },
  { value: "forged", label: "사진이 수정된 티켓이에요" },
] as const;

export type CancelReason = (typeof CANCEL_REASONS)[number]["value"];

/** 우리가 잘못 확인한 것만 같은 티켓으로 다시 인증할 수 있음 (나머지는 DB unique 인덱스가 막음) */
export const canRetryAfterCancel = (reason: CancelReason | null) =>
  reason === "wrong_info";
