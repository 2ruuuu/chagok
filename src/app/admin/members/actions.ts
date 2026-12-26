"use server";

import { z } from "zod";
import {
  type AdminActionResult,
  RETRY_ERROR,
  runAdminAction,
} from "../_data/run-admin-action";

/** 오늘 인식 횟수를 0으로 (하루 20번을 다 쓴 회원) */
export const resetQuota = async (
  userId: string,
): Promise<AdminActionResult> => {
  if (!z.guid().safeParse(userId).success) return { error: RETRY_ERROR };
  return runAdminAction(
    "admin_reset_quota",
    { p_user_id: userId },
    { quota_empty: "이미 초기화됐어요. 새로고침해 주세요." },
  );
};

/** 인증하다 만 티켓이 잡고 있는 자리를 바로 풀기 (30분 지나면 저절로 풀림) */
export const releaseTicket = async (
  ticketId: string,
): Promise<AdminActionResult> => {
  if (!z.guid().safeParse(ticketId).success) return { error: RETRY_ERROR };
  return runAdminAction(
    "admin_release_ticket",
    { p_ticket_id: ticketId },
    { not_holding: "이미 풀렸거나 인증이 끝난 티켓이에요." },
  );
};
