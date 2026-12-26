import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { cn } from "@/lib/cn";
import MemberLink from "../_components/MemberLink";
import { ACTION_LABELS, FOCUS_CLASS, PANEL_CLASS } from "../_constants";
import { formatDateTime } from "../_data/format";
import { type AdminAction, getAdminLogs } from "../_data/logs";
import { getNicknames } from "../_data/members";

/** 누르면 그 티켓을 볼 수 있는 기록 */
const TICKET_ACTIONS: AdminAction[] = [
  "ticket_approved",
  "ticket_rejected",
  "ticket_released",
  "ticket_canceled",
];

/** 처리 기록: 누가 언제 무엇을 했는지 최근 100개 */
const AdminLogsPage = async () => {
  await requireAdmin();
  const logs = await getAdminLogs();
  const nicknames = await getNicknames(logs.map((log) => log.userId));

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-heading1">처리 기록</h1>
        <p className="mt-1 text-body2 break-keep text-label-alternative">
          여기서 한 일은 전부 남아요. 고치거나 지울 수 없어요. 최근 100개까지
          보여요.
        </p>
      </div>
      {logs.length === 0 ? (
        <p className="py-10 text-center text-body1 text-label-alternative">
          아직 한 일이 없어요.
        </p>
      ) : (
        <ul className={cn(PANEL_CLASS, "flex flex-col gap-4")}>
          {logs.map((log) => (
            <li key={log.id} className="flex flex-col gap-0.5">
              <p className="text-body2 text-label-alternative">
                {formatDateTime(log.createdAt)} · {log.adminName}
              </p>
              <p className="text-body1 break-keep wrap-anywhere">
                <span className="font-semibold">
                  {ACTION_LABELS[log.action]}
                </span>
                {log.detail && ` · ${log.detail}`}
                {log.userId && (
                  <>
                    {" · "}
                    <MemberLink
                      userId={log.userId}
                      nickname={nicknames.get(log.userId)}
                    />
                  </>
                )}
                {log.targetId && TICKET_ACTIONS.includes(log.action) && (
                  <>
                    {" · "}
                    <Link
                      href={`/admin/tickets/${log.targetId}`}
                      className={cn(
                        "rounded-xs underline underline-offset-2",
                        FOCUS_CLASS,
                      )}
                    >
                      티켓 보기
                    </Link>
                  </>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AdminLogsPage;
