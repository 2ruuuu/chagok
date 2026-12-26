"use server";

import { z } from "zod";
import {
  type AdminActionResult,
  RETRY_ERROR,
  runAdminAction,
} from "../_data/run-admin-action";

/** 문의를 처리한 것으로 표시하거나 다시 엶 (회원에게는 안 보임) */
export const setInquiryHandled = async (
  inquiryId: string,
  handled: boolean,
): Promise<AdminActionResult> => {
  const parsed = z
    .object({ inquiryId: z.guid(), handled: z.boolean() })
    .safeParse({ inquiryId, handled });
  if (!parsed.success) return { error: RETRY_ERROR };
  return runAdminAction(
    "admin_set_inquiry_handled",
    { p_inquiry_id: inquiryId, p_handled: handled },
    { already_done: "이미 처리됐어요. 새로고침해 주세요." },
  );
};
