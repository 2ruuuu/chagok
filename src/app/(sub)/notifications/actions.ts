"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { saveNoticesReadAt } from "@/lib/notices";
import { ALERT_TYPES } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/server";

const READ_ERROR = "읽음으로 표시하지 못했어요.";

/**
 * 알림 화면을 열면 화면에 보인 것까지 읽음으로 (본인 것만). 알림은 read_at, 공지는 어디까지 봤는지(profiles.notices_read_at)
 * until: 화면에 보인 가장 최근 알림 · 공지 시각. 그 뒤에 온 알림은 안 읽음으로 남김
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

  const [alerts, notices] = await Promise.all([
    supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", userId)
      .in("type", ALERT_TYPES)
      .is("read_at", null)
      .lte("created_at", until),
    saveNoticesReadAt(supabase, userId, until),
  ]);
  const error = alerts.error ?? notices.error;
  if (error) {
    console.error("[notifications] 읽음 처리 실패:", error.message);
    return { error: READ_ERROR };
  }
  return { error: null };
};
