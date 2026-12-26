import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin-client";

export type AdminActionResult = { error: string | null };

export const NOT_ADMIN_ERROR = "관리자만 할 수 있어요.";
export const RETRY_ERROR = "잠시 후 다시 시도해 주세요.";

/**
 * admin_* 함수(20261226090000_admin.sql) 하나 실행. 처리와 기록이 DB에서 한 번에 됨.
 * messages: DB가 돌려준 에러 이름 · 코드 -> 화면 문구
 */
export const runAdminAction = async (
  name: string,
  params: Record<string, unknown>,
  messages: Record<string, string> = {},
): Promise<AdminActionResult> => {
  const admin = await getAdmin();
  if (!admin) return { error: NOT_ADMIN_ERROR };

  const { error } = await createAdminClient().rpc(name, {
    p_admin_id: admin.id,
    ...params,
  });
  if (error) {
    // "not_pending (지금 상태: verified)"처럼 뒤에 설명이 붙는 에러가 있어서 앞 단어만
    const key = error.message.split(/[\s:]/)[0];
    const message = messages[error.code] ?? messages[key];
    if (!message) console.error(`[admin] ${name} 실패`, error);
    return { error: message ?? RETRY_ERROR };
  }

  // 목록 · 메뉴의 개수까지 새로
  revalidatePath("/admin", "layout");
  return { error: null };
};
