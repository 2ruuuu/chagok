"use server";

import { redirect } from "next/navigation";
import { SITE_URL } from "@/constants/site";
import { notifyPendingTicket } from "@/lib/discord";
import { createClient } from "@/lib/supabase/server";
import {
  INQUIRY_CATEGORIES,
  type InquiryInput,
  inquirySchema,
} from "./schemas";

/**
 * 문의 보내기: inquiries에 저장 -> 디스코드(검수 요청과 같은 채널)로 "새 문의 · 유형"만 알림.
 * 성공하면 { error: null } -> 화면이 들어온 곳으로 돌아가서 토스트 (ContactForm).
 * 디스코드 알림이 실패해도 문의는 저장됐으니 성공으로 처리 (notifyPendingTicket이 에러를 삼킴)
 */
export const sendInquiry = async (
  input: InquiryInput,
): Promise<{ error: string | null }> => {
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요.",
    };
  }
  const { category, body, replyEmail } = parsed.data;

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) redirect("/login");

  const { error } = await supabase
    .from("inquiries")
    .insert({ user_id: userId, category, body, reply_email: replyEmail });
  if (error) {
    console.error("[inquiry] 저장 실패:", error.message);
    return { error: "보내지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  const label =
    INQUIRY_CATEGORIES.find((item) => item.value === category)?.label ??
    category;
  // 디스코드에는 개인정보(문의 내용 · 이메일 · id)를 보내지 않음: 위탁 계약이 없는 해외 서비스라 (privacy.md)
  // 내용은 관리자 화면에서 확인 (admin.md)
  await notifyPendingTicket(
    `📮 새 문의: ${label}\n<${SITE_URL}/admin/inquiries>`,
  );

  return { error: null };
};
