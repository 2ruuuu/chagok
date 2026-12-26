import { redirect } from "next/navigation";
import { getAvatarUrl } from "@/lib/avatar";
import { createClient } from "@/lib/supabase/server";
import ProfileEditForm from "./_components/ProfileEditForm";

const ProfileEditPage = async () => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("nickname, avatar_path")
    .eq("id", userId)
    .maybeSingle();
  // 잠깐 실패한 걸 빈 닉네임 · 기본 사진으로 보이지 않게 에러 화면으로
  if (error) throw new Error(`프로필 조회 실패: ${error.message}`);

  return (
    <ProfileEditForm
      nickname={profile?.nickname ?? ""}
      avatarUrl={getAvatarUrl(profile?.avatar_path)}
    />
  );
};

export default ProfileEditPage;
