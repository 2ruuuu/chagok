import { createAdminClient } from "@/lib/supabase/admin-client";

const LIST_LIMIT = 100;

type NoticeRow = {
  id: string;
  title: string;
  body: string;
  created_at: string;
};

const NOTICE_SELECT = "id, title, body, created_at";

const toNotice = (row: NoticeRow) => ({
  id: row.id,
  title: row.title,
  body: row.body,
  createdAt: row.created_at,
});

/** 공지 전체, 최근 것부터 */
export const getAdminNotices = async () => {
  const { data, error } = await createAdminClient()
    .from("notices")
    .select(NOTICE_SELECT)
    .order("created_at", { ascending: false })
    .limit(LIST_LIMIT)
    .overrideTypes<NoticeRow[], { merge: false }>();
  if (error) throw new Error(`공지 목록 조회 실패: ${error.message}`);
  return data.map(toNotice);
};

/** 고칠 공지 하나. 없으면 null */
export const getAdminNotice = async (noticeId: string) => {
  const { data, error } = await createAdminClient()
    .from("notices")
    .select(NOTICE_SELECT)
    .eq("id", noticeId)
    .maybeSingle<NoticeRow>();
  if (error) throw new Error(`공지 조회 실패: ${error.message}`);
  return data && toNotice(data);
};
