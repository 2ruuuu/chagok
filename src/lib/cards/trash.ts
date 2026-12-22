import type { SupabaseClient } from "@supabase/supabase-js";

/** 휴지통 보관 기간 (이 날이 지나면 매일 cron이 완전 삭제, 20261212120000_card_trash.sql과 같은 값) */
export const TRASH_KEEP_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

export type TrashedCard = {
  id: string;
  title: string;
  /** TMDB 포스터 URL, 없으면 null (포스터 없음 아이콘) */
  poster: string | null;
  /** 삭제한 날 YYYY.MM.DD (KST) */
  deletedOn: string;
  /** 완전 삭제까지 남은 날 (0이면 오늘) */
  daysLeft: number;
};

type TrashRow = {
  id: string;
  deleted_at: string;
  movies: { title: string; poster_url: string | null } | null;
};

/** ISO 시각 -> "2026.10.05" (KST) */
const formatKstDate = (iso: string) =>
  new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(new Date(iso))
    .replaceAll(". ", ".")
    .replace(/\.$/, "");

/**
 * 내 휴지통 카드 (삭제한 지 30일 안, 먼저 지운 것부터 = 완전 삭제가 가까운 순).
 * 남은 날은 시각 기준 올림 (방금 지웠으면 30일, 삭제 29일 23시간째면 1일)
 */
export const getTrashedCards = async (
  supabase: SupabaseClient,
  userId: string,
): Promise<TrashedCard[]> => {
  const since = new Date(Date.now() - TRASH_KEEP_DAYS * DAY_MS).toISOString();
  const { data, error } = await supabase
    .from("cards")
    .select("id, deleted_at, movies(title, poster_url)")
    .eq("user_id", userId)
    .not("deleted_at", "is", null)
    .gt("deleted_at", since)
    .order("deleted_at", { ascending: true })
    .overrideTypes<TrashRow[], { merge: false }>();

  // 잠깐 실패한 걸 "휴지통이 비어있어요"로 보이지 않게 에러 화면으로
  if (error) throw new Error(`휴지통 조회 실패: ${error.message}`);

  const now = Date.now();
  return data.map((row) => {
    const purgeAt =
      new Date(row.deleted_at).getTime() + TRASH_KEEP_DAYS * DAY_MS;
    return {
      id: row.id,
      title: row.movies?.title ?? "제목 없음",
      poster: row.movies?.poster_url ?? null,
      deletedOn: formatKstDate(row.deleted_at),
      daysLeft: Math.max(0, Math.ceil((purgeAt - now) / DAY_MS)),
    };
  });
};
