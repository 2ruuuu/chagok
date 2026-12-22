import PageHeader from "@/components/page-header/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { mockProfile } from "@/mocks/profile";
import NotificationSettings, {
  type NotificationSettingValues,
} from "./_components/NotificationSettings";

/** profiles 한 행에서 꺼낼 값. 칸이 없거나(db push 전) 값이 없으면 기본 켜짐 */
const readBoolean = (value: unknown, fallback: boolean) =>
  typeof value === "boolean" ? value : fallback;

/**
 * 설정 > 서비스 알림: 개봉 알림 · 랭킹 소식 · 리뷰 반응(profiles notify_* 칸) + 이벤트 · 혜택(marketing_agreed).
 * 세 알림은 아직 보내는 기능이 없어서 설정값만 저장 (보낼 때 이 값을 봄)
 * 반응형: (sub) 가운데 한 열, md부터 설정 화면처럼 글자 · 여백 한 단계 크게
 */
const ServiceNotificationsPage = async () => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;

  // select("*"): db push 전이라 notify_* 칸이 없어도 에러 없이 기본값으로
  // TODO: 임시. 비로그인(proxy 임시 공개 중)이면 목데이터 프로필
  const { data: profile, error } = userId
    ? await supabase.from("profiles").select("*").eq("id", userId).maybeSingle()
    : { data: mockProfile, error: null };
  // 잠깐 실패한 걸 기본값(이벤트 · 혜택은 꺼짐)으로 보이지 않게 에러 화면으로
  if (error) throw new Error(`알림 설정 조회 실패: ${error.message}`);
  const row = (profile ?? {}) as Record<string, unknown>;

  const initialValues: NotificationSettingValues = {
    notify_release: readBoolean(row.notify_release, true),
    notify_ranking: readBoolean(row.notify_ranking, true),
    notify_review_like: readBoolean(row.notify_review_like, true),
    marketing: readBoolean(row.marketing_agreed, false),
  };

  return (
    <>
      <PageHeader title="서비스 알림" back={{ fallback: "/settings" }} />
      <NotificationSettings initialValues={initialValues} />
    </>
  );
};

export default ServiceNotificationsPage;
