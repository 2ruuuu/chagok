import { requireAdmin } from "@/lib/admin";
import { formatRelativeTime } from "@/lib/relative-time";
import DoneMessage from "./_components/DoneMessage";
import TicketRowLink from "./_components/TicketRowLink";
import { getNicknames } from "./_data/members";
import { getPendingTickets } from "./_data/tickets";

/** 회원에게 약속한 처리 시간 ("24시간 안에") */
const REVIEW_DEADLINE_MS = 24 * 60 * 60 * 1000;

/** 티켓 검수: 확인을 기다리는 티켓, 오래 기다린 것부터 */
const AdminTicketsPage = async ({ searchParams }: PageProps<"/admin">) => {
  await requireAdmin();
  const { done } = await searchParams;
  const tickets = await getPendingTickets();
  const nicknames = await getNicknames(tickets.map((ticket) => ticket.userId));
  const now = Date.now();

  return (
    <div className="flex flex-col gap-5">
      <DoneMessage done={done} />
      <div>
        <h1 className="text-heading1">티켓 검수</h1>
        <p className="mt-1 text-body2 break-keep text-label-alternative">
          오래 기다린 것부터예요. 회원에게는 24시간 안에 확인해 준다고 안내하고
          있어요.
        </p>
      </div>
      {tickets.length === 0 ? (
        <p className="py-10 text-center text-body1 text-label-alternative">
          확인을 기다리는 티켓이 없어요.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {tickets.map((ticket) => {
            const waitedFrom = ticket.requestedAt ?? ticket.createdAt;
            const late = now - Date.parse(waitedFrom) > REVIEW_DEADLINE_MS;
            return (
              <li key={ticket.id}>
                <TicketRowLink
                  ticket={ticket}
                  nickname={
                    ticket.userId ? nicknames.get(ticket.userId) : "탈퇴한 회원"
                  }
                  meta={`${formatRelativeTime(waitedFrom, now)}${late ? " · 늦었어요" : ""}`}
                  urgent={late}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default AdminTicketsPage;
