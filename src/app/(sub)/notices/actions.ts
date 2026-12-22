"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { saveNoticesReadAt } from "@/lib/notices";
import { createClient } from "@/lib/supabase/server";

const READ_ERROR = "읽음으로 표시하지 못했어요.";

/** 공지 목록을 열면 화면에 보인 것까지 읽음으로 (티켓 알림의 읽음은 그대로) */
export const markNoticesRead = async (
  until: string,
): Promise<{ error: string | null }> => {
  if (!z.iso.datetime({ offset: true }).safeParse(until).success) {
    return { error: READ_ERROR };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) redirect("/login");

  const { error } = await saveNoticesReadAt(supabase, userId, until);
  if (error) {
    console.error("[notices] 읽음 처리 실패:", error.message);
    return { error: READ_ERROR };
  }
  return { error: null };
};
