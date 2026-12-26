import { notFound } from "next/navigation";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin-client";
import { createClient } from "@/lib/supabase/server";

/**
 * 관리자 확인 (admin.md). 서버 전용
 * 화면 숨기기가 아니라 이 확인이 막는 것 -> /admin의 모든 페이지(requireAdmin) · 서버 액션(getAdmin)에서 부르기.
 * 레이아웃에서만 확인하면 화면을 옮겨 다닐 때 다시 확인하지 않음
 */

export type Admin = {
  id: string;
  /** 처리 기록에 남는 이름 (admins.name) */
  name: string;
};

/** 지금 로그인한 사람이 관리자면 그 정보, 아니면 null. 요청 하나 안에서는 한 번만 조회 */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await createAdminClient()
    .from("admins")
    .select("name")
    .eq("user_id", user.id)
    .maybeSingle<{ name: string }>();
  // 잠깐 실패한 걸 "없는 페이지"로 보이지 않게 에러 화면으로
  if (error) throw new Error(`관리자 확인 실패: ${error.message}`);
  return data && { id: user.id, name: data.name };
});

/** 관리자가 아니면 404 (관리자 화면이 있다는 것도 알리지 않음) */
export const requireAdmin = async (): Promise<Admin> => {
  const admin = await getAdmin();
  if (!admin) notFound();
  return admin;
};
