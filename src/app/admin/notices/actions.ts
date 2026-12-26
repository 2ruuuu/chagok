"use server";

import { RedirectType, redirect } from "next/navigation";
import { z } from "zod";
import {
  type AdminActionResult,
  RETRY_ERROR,
  runAdminAction,
} from "../_data/run-admin-action";
import { type NoticeInput, noticeSchema } from "./schemas";

const NOT_FOUND = { notice_not_found: "이미 지워진 공지예요." };

/** 공지 올리기 · 고치기. 올리면 모든 회원의 알림 화면에 바로 보임 */
export const saveNotice = async (
  input: NoticeInput,
): Promise<AdminActionResult> => {
  const parsed = noticeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요.",
    };
  }
  const { noticeId, title, body } = parsed.data;
  const result = await runAdminAction(
    "admin_save_notice",
    { p_notice_id: noticeId, p_title: title, p_body: body },
    NOT_FOUND,
  );
  if (result.error) return result;
  redirect("/admin/notices", RedirectType.replace);
};

/** 공지 지우기 (되돌릴 수 없음) */
export const deleteNotice = async (
  noticeId: string,
): Promise<AdminActionResult> => {
  if (!z.guid().safeParse(noticeId).success) return { error: RETRY_ERROR };
  const result = await runAdminAction(
    "admin_delete_notice",
    { p_notice_id: noticeId },
    NOT_FOUND,
  );
  if (result.error) return result;
  redirect("/admin/notices", RedirectType.replace);
};
