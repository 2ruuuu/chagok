"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { ALERT_TYPES } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/server";

const READ_ERROR = "읽음으로 표시하지 못했어요.";

/**
 * 알림 탭을 열면 화면에 보인 것까지 읽음으로 (본인 것만, 수정 권한은 read_at 칸뿐).
 * until: 화면에 보인 가장 최근 알림 시각. 그 뒤에 온 알림은 안 읽음으로 남김
 */
export const markNotificationsRead = async (
  until: string,
): Promise<{ error: string | null }> => {
  if (!z.iso.datetime({ offset: true }).safeParse(until).success) {
    return { error: READ_ERROR };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) redirect("/login");

  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", userId)
    .in("type", ALERT_TYPES)
    .is("read_at", null)
    .lte("created_at", until);
  if (error) {
    console.error("[notifications] 읽음 처리 실패:", error.message);
    return { error: READ_ERROR };
  }
  return { error: null };
};
