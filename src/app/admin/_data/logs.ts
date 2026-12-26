import { createAdminClient } from "@/lib/supabase/admin-client";

const LOG_LIMIT = 100;

export type AdminAction =
  | "ticket_approved"
  | "ticket_rejected"
  | "ticket_released"
  | "ticket_canceled"
  | "quota_reset"
  | "inquiry_handled"
  | "inquiry_reopened"
  | "notice_created"
  | "notice_updated"
  | "notice_deleted"
  | "review_hidden"
  | "review_shown";

/** 처리 기록, 최근 것부터. targetId를 넘기면 그 티켓 · 문의 등의 기록만 */
export const getAdminLogs = async (targetId?: string) => {
  const query = createAdminClient()
    .from("admin_logs")
    .select("id, admin_name, action, target_id, user_id, detail, created_at");
  const { data, error } = await (targetId
    ? query.eq("target_id", targetId)
    : query
  )
    .order("created_at", { ascending: false })
    .limit(LOG_LIMIT)
    .overrideTypes<
      {
        id: string;
        admin_name: string;
        action: AdminAction;
        target_id: string | null;
        user_id: string | null;
        detail: string | null;
        created_at: string;
      }[],
      { merge: false }
    >();
  if (error) throw new Error(`처리 기록 조회 실패: ${error.message}`);
  return data.map((row) => ({
    id: row.id,
    adminName: row.admin_name,
    action: row.action,
    targetId: row.target_id,
    userId: row.user_id,
    detail: row.detail,
    createdAt: row.created_at,
  }));
};
