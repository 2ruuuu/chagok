import { getAvatarUrl } from "@/lib/avatar";
import { createClient } from "@/lib/supabase/server";
import { mockProfile } from "@/mocks/profile";
import ProfileEditForm from "./_components/ProfileEditForm";

const ProfileEditPage = async () => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;

  // /my/edit는 proxy가 로그인한 사람만 들여보냄
  // 비로그인(임시 공개 중)이면 목데이터 프로필
  const { data: profile, error } = userId
    ? await supabase
        .from("profiles")
        .select("nickname, avatar_path")
        .eq("id", userId)
        .maybeSingle()
    : { data: mockProfile, error: null };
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
