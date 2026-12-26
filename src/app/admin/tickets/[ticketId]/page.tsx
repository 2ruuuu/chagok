import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import ActionButton from "@/app/admin/_components/ActionButton";
import DoneMessage from "@/app/admin/_components/DoneMessage";
import MemberLink from "@/app/admin/_components/MemberLink";
import {
  ACTION_LABELS,
  FOCUS_CLASS,
  PANEL_CLASS,
  TICKET_STATUS_LABELS,
} from "@/app/admin/_constants";
import { formatDateTime } from "@/app/admin/_data/format";
import { getAdminLogs } from "@/app/admin/_data/logs";
import { getNicknames } from "@/app/admin/_data/members";
import { type AdminTicket, getTicket } from "@/app/admin/_data/tickets";
import { releaseTicket } from "@/app/admin/members/actions";
import { cancelTicket } from "@/app/admin/tickets/actions";
import {
  CANCEL_REASONS,
  REJECT_REASONS,
  toReviewReasonLabels,
} from "@/constants/ticket-review";
import { requireAdmin } from "@/lib/admin";
import { cn } from "@/lib/cn";
import { formatRelativeTime } from "@/lib/relative-time";
import { theaterLabel } from "@/lib/ticket/display";
import ReasonButton from "./_components/ReasonButton";
import ReviewForm from "./_components/ReviewForm";

interface ValueListProps {
  items: [label: string, value: string | null | undefined][];
}

const ValueList = ({ items }: ValueListProps) => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-body2">
    {items.map(([label, value]) => (
      <div key={label} className="contents">
        <dt className="text-label-alternative">{label}</dt>
        <dd className="wrap-anywhere">{value || "-"}</dd>
      </div>
    ))}
  </dl>
);

/** AI가 사진에서 읽은 글자 그대로 (연도가 없는 티켓은 연도 칸이 빔) */
const readValues = ({
  extracted,
  bookingNumber,
}: AdminTicket): ValueListProps["items"] => [
  ["제목", extracted?.movie_title],
  ["극장", [extracted?.chain, extracted?.theater].filter(Boolean).join(" ")],
  ["상영관", extracted?.screen],
  [
    "일시",
    [
      extracted?.show_year,
      extracted?.show_month_day,
      extracted?.show_weekday && `(${extracted.show_weekday})`,
      extracted?.show_time,
    ]
      .filter(Boolean)
      .join(" "),
  ],
  ["좌석", extracted?.seats?.join(", ")],
  ["예매번호", bookingNumber],
];

/** 취소하면 지워지는 것 (되돌릴 수 없어서 누르기 전에 알려 줌) */
const cancelDescription = ({ hasCard, hasReview }: AdminTicket) => {
  const removed = [
    hasCard && "받은 카드와 메모",
    hasReview && "관람 리뷰",
  ].filter(Boolean);
  const warning =
    removed.length > 0
      ? `${removed.join(", ")}까지 바로 지워지고 되돌릴 수 없어요.`
      : "아직 카드를 받지 않은 티켓이에요. 되돌릴 수 없어요.";
  return `${warning} 고른 이유는 회원 알림에 그대로 나가요. '${CANCEL_REASONS[0].label}'만 같은 티켓으로 다시 인증할 수 있어요.`;
};

/** 티켓 하나: 왼쪽 사진, 오른쪽 읽은 값 + 검수 폼. 이미 처리한 티켓은 보기만 */
const AdminTicketPage = async ({
  params,
  searchParams,
}: PageProps<"/admin/tickets/[ticketId]">) => {
  await requireAdmin();
  const [{ ticketId }, { done }] = await Promise.all([params, searchParams]);
  if (!z.guid().safeParse(ticketId).success) notFound();

  const ticket = await getTicket(ticketId);
  if (!ticket) notFound();
  const [nicknames, logs] = await Promise.all([
    getNicknames([ticket.userId]),
    getAdminLogs(ticket.id),
  ]);
  const reasons = toReviewReasonLabels(ticket.reviewReason);
  const title = ticket.movie?.title ?? ticket.movieTitle ?? "제목 모름";

  return (
    <div className="flex flex-col gap-5">
      <DoneMessage done={done} />
      <div>
        <Link
          href="/admin"
          className={cn(
            "rounded-xs text-body2 text-label-alternative underline underline-offset-2",
            FOCUS_CLASS,
          )}
        >
          검수 목록
        </Link>
        <h1 className="mt-2 text-heading1 break-keep wrap-anywhere">{title}</h1>
        <p className="mt-1 text-body2 text-label-alternative">
          {TICKET_STATUS_LABELS[ticket.status]} ·{" "}
          <MemberLink
            userId={ticket.userId}
            nickname={ticket.userId && nicknames.get(ticket.userId)}
          />{" "}
          · {formatRelativeTime(ticket.requestedAt ?? ticket.createdAt)}
        </p>
      </div>

      <div className="grid items-start gap-5 md:grid-cols-2">
        <section aria-label="티켓 사진" className={PANEL_CLASS}>
          {ticket.imageUrl ? (
            <>
              {/* 비공개 사진이라 next/image 서버 캐시에 남지 않게 unoptimized */}
              <Image
                src={ticket.imageUrl}
                alt="회원이 올린 티켓"
                width={1200}
                height={1600}
                unoptimized
                preload
                className="h-auto w-full rounded-sm"
              />
              <a
                href={ticket.imageUrl}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  "mt-3 inline-block rounded-xs text-body2 underline underline-offset-2",
                  FOCUS_CLASS,
                )}
              >
                새 탭에서 크게 보기
              </a>
            </>
          ) : (
            <p className="py-10 text-center text-body2 break-keep text-label-alternative">
              {ticket.imagePath
                ? "사진을 불러오지 못했어요. 새로고침해 주세요."
                : "보관 기간이 지나 사진이 지워졌어요."}
            </p>
          )}
        </section>

        <div className="flex flex-col gap-5">
          <section className={cn(PANEL_CLASS, "flex flex-col gap-3")}>
            <h2 className="text-label1">AI가 읽은 값</h2>
            {reasons.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {reasons.map((reason) => (
                  <li
                    key={reason}
                    className="rounded-sm bg-yellow-90 px-2 py-1 text-label3 text-yellow-20"
                  >
                    {reason}
                  </li>
                ))}
              </ul>
            )}
            <ValueList items={readValues(ticket)} />
          </section>

          {ticket.status === "pending" ? (
            <section className={PANEL_CLASS}>
              <h2 className="mb-4 text-label1">
                사진과 다른 값만 고쳐서 승인해 주세요
              </h2>
              {/* 다음 티켓으로 넘어가면 폼을 새로 */}
              <ReviewForm key={ticket.id} ticket={ticket} />
            </section>
          ) : (
            <section className={cn(PANEL_CLASS, "flex flex-col gap-3")}>
              <h2 className="text-label1">저장된 값</h2>
              <ValueList
                items={[
                  ["영화", ticket.movie?.title],
                  [
                    "극장",
                    theaterLabel(
                      ticket.chain,
                      ticket.theater,
                      ticket.extracted?.theater ?? null,
                    ),
                  ],
                  ["상영관", ticket.screen],
                  [
                    "일시",
                    ticket.screenedAt && formatDateTime(ticket.screenedAt),
                  ],
                  ["좌석", ticket.seat ?? ticket.seats.join(", ")],
                  ...(ticket.rejectReason
                    ? [
                        [
                          "반려 이유",
                          REJECT_REASONS.find(
                            ({ value }) => value === ticket.rejectReason,
                          )?.label,
                        ] satisfies ValueListProps["items"][number],
                      ]
                    : []),
                  ...(ticket.cancelReason
                    ? [
                        [
                          "취소 이유",
                          CANCEL_REASONS.find(
                            ({ value }) => value === ticket.cancelReason,
                          )?.label,
                        ] satisfies ValueListProps["items"][number],
                      ]
                    : []),
                  ...(ticket.status === "verified"
                    ? [
                        [
                          "카드",
                          ticket.hasCard
                            ? "받음"
                            : ticket.hasReview
                              ? "받은 뒤 지움"
                              : "아직 안 받음",
                        ] satisfies ValueListProps["items"][number],
                      ]
                    : []),
                ]}
              />
              {/* 탈퇴한 회원은 카드도 알릴 사람도 없음 */}
              {ticket.status === "verified" && ticket.userId && (
                <ReasonButton
                  label="인증 취소하기"
                  pendingLabel="취소하는 중"
                  title="왜 취소하나요?"
                  description={cancelDescription(ticket)}
                  reasons={CANCEL_REASONS}
                  action={cancelTicket}
                  ticketId={ticket.id}
                />
              )}
              {ticket.status === "holding" && (
                <ActionButton
                  action={releaseTicket.bind(null, ticket.id)}
                  label="티켓 풀기"
                />
              )}
            </section>
          )}

          {logs.length > 0 && (
            <section className={cn(PANEL_CLASS, "flex flex-col gap-2")}>
              <h2 className="text-label1">처리 기록</h2>
              <ul className="flex flex-col gap-1 text-body2 text-label-neutral">
                {logs.map((log) => (
                  <li key={log.id}>
                    {formatDateTime(log.createdAt)} · {log.adminName} ·{" "}
                    {ACTION_LABELS[log.action]}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminTicketPage;
