import { CHAIN_LABELS } from "@/lib/ticket/display";
import type { Chain } from "@/lib/ticket/normalize";
import type { AdminAction } from "./_data/logs";
import type { TicketStatus } from "./_data/tickets";

export const CHAIN_OPTIONS: { value: Chain; label: string }[] = [
  { value: "cgv", label: CHAIN_LABELS.cgv },
  { value: "lotte", label: CHAIN_LABELS.lotte },
  { value: "megabox", label: CHAIN_LABELS.megabox },
  { value: "etc", label: "그 외 극장" },
];

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  holding: "인증하는 중",
  pending: "확인 대기",
  verified: "인증됨",
  rejected: "반려됨",
  released: "인증하다 그만둠",
  canceled: "취소됨",
};

/** 티켓이 안 읽힌 이유 (recognize_failures.reason) */
export const FAILURE_LABELS: Record<string, string> = {
  not_ticket: "티켓 화면이 아니라고 봄 (예매 내역 · 결제 내역 · 다른 사진)",
  multiple: "티켓이 여러 장 찍힘",
  future: "아직 상영 전인 티켓",
  duplicate:
    "이미 인증된 티켓이거나 같은 회차를 이미 인증함 (취소된 티켓 포함)",
  read_error: "AI가 응답하지 않음 (회원 잘못 아님)",
  movie_error: "영화 정보를 불러오지 못함 (회원 잘못 아님)",
};

export const ACTION_LABELS: Record<AdminAction, string> = {
  ticket_approved: "티켓 승인",
  ticket_rejected: "티켓 반려",
  ticket_released: "잡힌 티켓 풀기",
  ticket_canceled: "인증 취소",
  quota_reset: "인식 횟수 초기화",
  inquiry_handled: "문의 처리",
  inquiry_reopened: "문의 다시 열기",
  notice_created: "공지 올리기",
  notice_updated: "공지 고치기",
  notice_deleted: "공지 지우기",
  review_hidden: "리뷰 가리기",
  review_shown: "리뷰 다시 보이기",
};

/** 티켓 승인 · 반려 · 취소 뒤 화면에 보여줄 안내 (?done=) */
export const DONE_MESSAGES: Record<string, string> = {
  approved: "승인했어요. 회원에게 알림이 갔어요.",
  rejected: "반려했어요. 회원에게 알림이 갔어요.",
  canceled: "인증을 취소했어요. 회원에게 알림이 갔어요.",
};

/** 관리자 화면 공통 상자 */
export const PANEL_CLASS =
  "rounded-lg border border-line-neutral bg-background-elevated-alternative p-4 md:p-5";

export const FOCUS_CLASS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-40";

/** 입력칸 공통 모양 (상자 · 글자). 에러면 테두리를 INPUT_ERROR_CLASS로 */
export const INPUT_CLASS =
  "h-11 w-full rounded-lg border border-line-normal bg-common-0/10 px-3 text-body1 text-label-normal outline-none placeholder:text-neutral-50 focus:border-neutral-30 scheme-dark";
export const INPUT_ERROR_CLASS =
  "border-status-danger focus:border-status-danger";
