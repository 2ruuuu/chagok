import type { InquiryCategory } from "@/app/(sub)/settings/contact/schemas";
import { createAdminClient } from "@/lib/supabase/admin-client";
import { getNicknames } from "./members";

const LIST_LIMIT = 100;

/** 문의 목록. 답할 것은 오래된 것부터, 처리한 것은 최근 것부터 */
export const getInquiries = async (handled: boolean) => {
  const query = createAdminClient()
    .from("inquiries")
    .select("id, user_id, category, body, reply_email, created_at, handled_at")
    .limit(LIST_LIMIT);
  const { data, error } = await (handled
    ? query
        .not("handled_at", "is", null)
        .order("handled_at", { ascending: false })
    : query.is("handled_at", null).order("created_at")
  ).overrideTypes<
    {
      id: string;
      user_id: string;
      category: InquiryCategory;
      body: string;
      reply_email: string;
      created_at: string;
      handled_at: string | null;
    }[],
    { merge: false }
  >();
  if (error) throw new Error(`문의 조회 실패: ${error.message}`);

  const nicknames = await getNicknames(data.map((row) => row.user_id));
  return data.map((row) => ({
    id: row.id,
    userId: row.user_id,
    nickname: nicknames.get(row.user_id) ?? null,
    category: row.category,
    body: row.body,
    replyEmail: row.reply_email,
    createdAt: row.created_at,
    handledAt: row.handled_at,
  }));
};
