"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isNotificationSettingKey } from "./_constants";

const SAVE_ERROR = "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";

/** 개봉 알림 · 랭킹 소식 · 리뷰 반응 켜기 · 끄기 (profiles 칸 바로 수정, 본인 행만) */
export const updateNotificationSetting = async (
  key: string,
  enabled: boolean,
): Promise<{ error: string | null }> => {
  if (!isNotificationSettingKey(key) || typeof enabled !== "boolean") {
    return { error: SAVE_ERROR };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) redirect("/login");

  const { error } = await supabase
    .from("profiles")
    .update({ [key]: enabled })
    .eq("id", userId);
  if (error) {
    console.error("[notification-setting] 저장 실패:", key, error.message);
    return { error: SAVE_ERROR };
  }
  return { error: null };
};

/**
 * 이벤트 · 혜택 알림 = 광고성 정보 수신 동의 (marketing_agreed, 가입 때 받은 값과 같음).
 * record_signup_agreements가 바뀔 때만 marketing_agreed_updated_at을 새로 적음 -> 그 날짜를 돌려줘서 화면에서 처리 결과로 알려줌
 */
export const updateMarketingAgreement = async (
  agreed: boolean,
): Promise<{ error: string | null; updatedAt: string | null }> => {
  if (typeof agreed !== "boolean")
    return { error: SAVE_ERROR, updatedAt: null };

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) redirect("/login");

  const { error } = await supabase.rpc("record_signup_agreements", {
    p_marketing: agreed,
  });
  if (error) {
    console.error("[marketing-agreement] 저장 실패:", error.message);
    return { error: SAVE_ERROR, updatedAt: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("marketing_agreed_updated_at")
    .eq("id", userId)
    .maybeSingle();
  return {
    error: null,
    updatedAt:
      typeof profile?.marketing_agreed_updated_at === "string"
        ? profile.marketing_agreed_updated_at
        : null,
  };
};
