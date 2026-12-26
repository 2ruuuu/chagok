import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import ActionButton from "@/app/admin/_components/ActionButton";
import FailureList from "@/app/admin/_components/FailureList";
import TicketRowLink from "@/app/admin/_components/TicketRowLink";
import {
  FOCUS_CLASS,
  PANEL_CLASS,
  TICKET_STATUS_LABELS,
} from "@/app/admin/_constants";
import { getMember } from "@/app/admin/_data/members";
import { DAILY_RECOGNIZE_LIMIT } from "@/app/verify/_constants";
import { requireAdmin } from "@/lib/admin";
import { cn } from "@/lib/cn";
import { formatDate, formatRelativeTime } from "@/lib/relative-time";
import { releaseTicket, resetQuota } from "../actions";

/** 회원 한 명: 오늘 쓴 횟수 · 안 읽힌 기록 · 최근 티켓 */
const AdminMemberPage = async ({
  params,
}: PageProps<"/admin/members/[userId]">) => {
  await requireAdmin();
  const { userId } = await params;
  if (!z.guid().safeParse(userId).success) notFound();
  const member = await getMember(userId);
  if (!member) notFound();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link
          href="/admin/members"
          className={cn(
            "rounded-xs text-body2 text-label-alternative underline underline-offset-2",
            FOCUS_CLASS,
          )}
        >
          막힌 회원
        </Link>
        <h1 className="mt-2 text-heading1">
          {member.nickname ?? "닉네임 없음 (가입을 마치지 않음)"}
        </h1>
        <p className="mt-1 text-body2 text-label-alternative">
          {formatDate(member.joinedAt)} 가입
        </p>
      </div>

      <section
        className={cn(
          PANEL_CLASS,
          "flex flex-wrap items-center justify-between gap-3",
        )}
      >
        <div>
          <h2 className="text-label1">오늘 티켓을 올린 횟수</h2>
          <p className="mt-1 text-body2 text-label-alternative">
            {DAILY_RECOGNIZE_LIMIT}번 중 {member.usedCount}번
            {member.usedCount >= DAILY_RECOGNIZE_LIMIT &&
              " · 오늘은 더 올릴 수 없어요"}
          </p>
        </div>
        {member.usedCount > 0 && (
          <ActionButton
            action={resetQuota.bind(null, member.id)}
            label="횟수 초기화"
          />
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-heading3">안 읽힌 티켓</h2>
        <FailureList failures={member.failures} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-heading3">최근 티켓</h2>
        {member.tickets.length === 0 ? (
          <p className="text-body2 text-label-alternative">
            인식된 티켓이 없어요.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {member.tickets.map((ticket) => (
              <li key={ticket.id} className="flex flex-col gap-2">
                <TicketRowLink
                  ticket={ticket}
                  meta={`${TICKET_STATUS_LABELS[ticket.status]} · ${formatRelativeTime(ticket.createdAt)}`}
                />
                {ticket.status === "holding" && (
                  <ActionButton
                    action={releaseTicket.bind(null, ticket.id)}
                    label="티켓 풀기"
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default AdminMemberPage;
