import type { SupabaseClient } from "@supabase/supabase-js";

// 공지사항 조회 · 읽음 (알림 화면, /notices, 종 빨간 점). 서버 전용
// 서비스 안내(info)만 보이는 건 RLS가 거름. 이벤트 · 혜택(promotion)은 나중에, 마케팅 수신 동의한 사람만

/** 공지 목록에 보여주는 최대 개수 */
export const NOTICE_LIST_LIMIT = 100;

export type Notice = {
  id: string;
  title: string;
  createdAt: string;
  read: boolean;
  /** 가입하기 전에 올라온 공지 (알림 화면에는 안 보여줌) */
  beforeSignup: boolean;
};

export type NoticeDetail = {
  id: string;
  title: string;
  body: string | null;
  createdAt: string;
};

/** 공지사항 (최근 것부터). 조회 실패하면 throw (에러 화면) */
export const getNotices = async (
  supabase: SupabaseClient,
  userId: string,
  limit: number,
): Promise<Notice[]> => {
  const [notices, profile] = await Promise.all([
    supabase
      .from("notices")
      .select("id, title, created_at")
      .order("created_at", { ascending: false })
      .limit(limit)
      .overrideTypes<
        { id: string; title: string; created_at: string }[],
        { merge: false }
      >(),
    // notices_read_at: 공지를 어디까지 봤는지 (공지마다 쌓지 않음)
    supabase
      .from("profiles")
      .select("created_at, notices_read_at")
      .eq("id", userId)
      .maybeSingle<{ created_at: string; notices_read_at: string }>(),
  ]);
  const error = notices.error ?? profile.error;
  if (error) throw new Error(`공지 목록 조회 실패: ${error.message}`);
  if (!notices.data || !profile.data) return [];

  const signedUpAt = Date.parse(profile.data.created_at);
  const readAt = Date.parse(profile.data.notices_read_at);

  return notices.data.map((row) => {
    const createdAt = Date.parse(row.created_at);
    const beforeSignup = createdAt < signedUpAt;
    return {
      id: row.id,
      title: row.title,
      createdAt: row.created_at,
      read: beforeSignup || createdAt <= readAt,
      beforeSignup,
    };
  });
};

/** 공지 하나. 없으면 null */
export const getNotice = async (
  supabase: SupabaseClient,
  noticeId: string,
): Promise<NoticeDetail | null> => {
  const { data, error } = await supabase
    .from("notices")
    .select("id, title, body, created_at")
    .eq("id", noticeId)
    .maybeSingle<{
      id: string;
      title: string;
      body: string | null;
      created_at: string;
    }>();
  // 잠깐 실패한 걸 "없는 공지"로 보이지 않게 에러 화면으로
  if (error) throw new Error(`공지 조회 실패: ${error.message}`);
  if (!data) return null;

  return {
    id: data.id,
    title: data.title,
    body: data.body,
    createdAt: data.created_at,
  };
};

/** 화면에 보인 것(until)까지 공지를 본 것으로. 다른 기기에서 더 최근까지 봤으면 되돌리지 않음 */
export const saveNoticesReadAt = (
  supabase: SupabaseClient,
  userId: string,
  until: string,
) =>
  supabase
    .from("profiles")
    .update({ notices_read_at: until })
    .eq("id", userId)
    .lt("notices_read_at", until);
