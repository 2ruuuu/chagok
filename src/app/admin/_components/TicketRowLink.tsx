import Link from "next/link";
import {
  CANCEL_REASONS,
  REJECT_REASONS,
  toReviewReasonLabels,
} from "@/constants/ticket-review";
import { cn } from "@/lib/cn";
import { theaterLabel } from "@/lib/ticket/display";
import { FOCUS_CLASS, PANEL_CLASS } from "../_constants";
import { formatDateTime } from "../_data/format";
import type { AdminTicket } from "../_data/tickets";

interface TicketRowLinkProps {
  ticket: AdminTicket;
  /** 오른쪽 위 작은 글자 (기다린 시간 · 상태) */
  meta: string;
  /** meta를 눈에 띄게 (24시간 지남) */
  urgent?: boolean;
  nickname?: string;
}

/** 티켓 목록 한 줄. 누르면 사진과 값을 보는 화면 */
const TicketRowLink = ({
  ticket,
  meta,
  urgent = false,
  nickname,
}: TicketRowLinkProps) => {
  const reasons = toReviewReasonLabels(ticket.reviewReason);
  // 반려 · 취소된 티켓은 그 이유
  const failed =
    REJECT_REASONS.find(({ value }) => value === ticket.rejectReason) ??
    CANCEL_REASONS.find(({ value }) => value === ticket.cancelReason);
  const place = theaterLabel(
    ticket.chain,
    ticket.theater,
    ticket.extracted?.theater ?? null,
  );

  return (
    <Link
      href={`/admin/tickets/${ticket.id}`}
      className={cn(
        PANEL_CLASS,
        FOCUS_CLASS,
        "flex flex-col gap-2 transition-colors hover:bg-background-elevated-normal",
      )}
    >
      <span className="flex items-start justify-between gap-4">
        <span className="text-label1 break-keep wrap-anywhere">
          {ticket.movie?.title ?? ticket.movieTitle ?? "제목 모름"}
        </span>
        <span
          className={cn(
            "shrink-0 text-label2",
            urgent ? "text-red-30" : "text-label-alternative",
          )}
        >
          {meta}
        </span>
      </span>
      <span className="text-body2 break-keep text-label-neutral">
        {[
          nickname,
          place || "극장 모름",
          ticket.screenedAt
            ? formatDateTime(ticket.screenedAt)
            : "상영 일시 모름",
          ticket.seat ?? (ticket.seats.join(", ") || "좌석 모름"),
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
      {(failed || reasons.length > 0) && (
        <span className="flex flex-wrap gap-1.5">
          {failed && (
            <span className="rounded-sm bg-primary-50 px-2 py-1 text-label3">
              {failed.label}
            </span>
          )}
          {reasons.map((reason) => (
            <span
              key={reason}
              className="rounded-sm bg-fill-strong px-2 py-1 text-label3 text-label-normal"
            >
              {reason}
            </span>
          ))}
        </span>
      )}
    </Link>
  );
};

export default TicketRowLink;
