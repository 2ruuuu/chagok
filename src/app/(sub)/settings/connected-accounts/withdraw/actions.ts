"use server";

import {
  isAuthSessionMissingError,
  type SupabaseClient,
} from "@supabase/supabase-js";
import { RedirectType, redirect } from "next/navigation";
import { AVATAR_BUCKET } from "@/lib/avatar";
import { TICKET_IMAGE_BUCKET } from "@/lib/retention/daily-cleanup";
import { createAdminClient } from "@/lib/supabase/admin-client";
import { createClient } from "@/lib/supabase/server";
import {
  type WithdrawFormValues,
  type WithdrawOutput,
  withdrawSchema,
} from "./schemas";

const FILE_BATCH = 100;

/** 버킷에서 회원 폴더(<user id>/) 안의 파일을 전부 지움 */
const removeUserFiles = async (
  admin: SupabaseClient,
  bucket: string,
  userId: string,
) => {
  const storage = admin.storage.from(bucket);
  while (true) {
    const { data: files, error } = await storage.list(userId, {
      limit: FILE_BATCH,
    });
    if (error) throw error;
    if (files.length === 0) return;

    const { data: removed, error: removeError } = await storage.remove(
      files.map((file) => `${userId}/${file.name}`),
    );
    if (removeError) throw removeError;
    // 하나도 안 지워졌으면 같은 목록을 끝없이 반복하게 되므로 멈춤
    if (removed.length === 0) {
      throw new Error(`${bucket} 파일이 지워지지 않았어요`);
    }
  }
};

/** 회원의 사진 · 티켓을 정리하고 계정을 삭제. 중간에 실패하면 throw (다시 누르면 처음부터 이어서 지움) */
const deleteAccount = async (userId: string) => {
  const admin = createAdminClient();

  // 1. 사진 먼저: 본인이 올린 파일이 Storage에 남아 있으면 Supabase가 계정 삭제를 막음
  await removeUserFiles(admin, AVATAR_BUCKET, userId);
  await removeUserFiles(admin, TICKET_IMAGE_BUCKET, userId);

  // 2. 티켓 행은 중복 인증을 막으려고 남김 (user_id는 계정이 지워질 때 null). 사진 경로에 user id가 들어 있어서 비움
  const { error: imageError } = await admin
    .from("tickets")
    .update({ image_path: null })
    .eq("user_id", userId)
    .not("image_path", "is", null);
  if (imageError) throw imageError;

  // 인증을 마치지 않은 티켓은 풀어 줌: 사진도 주인도 없는 티켓이 검수 목록에 남지 않게 (pending은 자동 파기에서도 빠짐)
  const { error: releaseError } = await admin
    .from("tickets")
    .update({ status: "released" })
    .eq("user_id", userId)
    .in("status", ["holding", "pending"]);
  if (releaseError) throw releaseError;

  // 3. 계정: 프로필 · 카드 · 관람 리뷰 · 공감 · 알림 · 문의 · 랭킹은 cascade로 같이 지워짐
  const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
  if (deleteError) throw deleteError;
};

/**
 * 고른 탈퇴 이유를 익명으로 저장 (누가 골랐는지 · 시각은 안 남김).
 * 계정은 이미 지워졌으니 저장에 실패해도 탈퇴는 성공으로 처리하고 로그만 남김 (적은 글은 로그에 안 남김)
 */
const saveReason = async ({ reason, detail }: WithdrawOutput) => {
  if (!reason) return;
  const { error } = await createAdminClient()
    .from("withdrawal_reasons")
    .insert({ reason, detail });
  if (error) console.error("[withdraw] 이유 저장 실패:", error.code);
};

const WITHDRAW_ERROR = "탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.";

/** 회원 탈퇴 → 완료 화면 /withdrawn (replace) */
export const withdraw = async (
  input: WithdrawFormValues,
): Promise<{ error: string }> => {
  const parsed = withdrawSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요.",
    };
  }

  const supabase = await createClient();
  // 되돌릴 수 없는 작업이라 getClaims(서명만 확인) 대신 실제 계정 확인
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (!user) {
    // 로그인이 풀렸거나(세션 없음 · 401) 이미 없는 계정(403 · 404)만 로그인으로, 나머지는 잠깐 실패한 것
    const isLoggedOut =
      !userError ||
      isAuthSessionMissingError(userError) ||
      [401, 403, 404].includes(userError.status ?? 0);
    if (isLoggedOut) redirect("/login");
    console.error("[withdraw] 계정 확인 실패:", userError);
    return { error: WITHDRAW_ERROR };
  }

  try {
    await deleteAccount(user.id);
  } catch (error) {
    console.error("[withdraw] 탈퇴 실패:", error);
    return { error: WITHDRAW_ERROR };
  }

  await saveReason(parsed.data);

  // 계정은 이미 없으니 이 기기의 세션 쿠키만 지움
  await supabase.auth.signOut({ scope: "local" });
  redirect("/withdrawn", RedirectType.replace);
};
