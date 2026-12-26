import { DAILY_RECOGNIZE_LIMIT } from "@/app/verify/_constants";
import { kstDate } from "@/lib/movies/date";
import { createAdminClient } from "@/lib/supabase/admin-client";
import { TICKET_SELECT, type TicketRow, toAdminTicket } from "./tickets";

const LIST_LIMIT = 50;
/** 회원 화면에 보여줄 최근 티켓 수 */
const MEMBER_TICKET_LIMIT = 30;

export type RecognizeFailure = {
  id: string;
  userId: string;
  reason: string;
  createdAt: string;
};

type FailureRow = {
  id: string;
  user_id: string;
  reason: string;
  created_at: string;
};

const FAILURE_SELECT = "id, user_id, reason, created_at";

const toFailure = (row: FailureRow): RecognizeFailure => ({
  id: row.id,
  userId: row.user_id,
  reason: row.reason,
  createdAt: row.created_at,
});

/** 회원 id -> 닉네임 (없으면 빠짐) */
export const getNicknames = async (userIds: (string | null)[]) => {
  const ids = [...new Set(userIds.filter((id) => id !== null))];
  if (ids.length === 0) return new Map<string, string>();

  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("id, nickname")
    .in("id", ids)
    .overrideTypes<
      { id: string; nickname: string | null }[],
      { merge: false }
    >();
  if (error) throw new Error(`닉네임 조회 실패: ${error.message}`);
  return new Map(
    data.flatMap((row) => (row.nickname ? [[row.id, row.nickname]] : [])),
  );
};

export type Member = { id: string; nickname: string; joinedAt: string };

/** 닉네임에 들어간 글자로 찾기 (한글 · 영문 · 숫자만 남기고 찾음, 닉네임 규칙과 같음) */
export const searchMembers = async (query: string): Promise<Member[]> => {
  const keyword = query.replace(/[^가-힣A-Za-z0-9]/g, "");
  if (!keyword) return [];

  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("id, nickname, created_at")
    .ilike("nickname", `%${keyword}%`)
    .order("nickname")
    .limit(LIST_LIMIT)
    .overrideTypes<
      { id: string; nickname: string; created_at: string }[],
      { merge: false }
    >();
  if (error) throw new Error(`회원 검색 실패: ${error.message}`);
  return data.map((row) => ({
    id: row.id,
    nickname: row.nickname,
    joinedAt: row.created_at,
  }));
};

/** 막힌 회원 화면: 오늘 횟수를 다 쓴 회원 · 인증하다 만 티켓 · 최근 안 읽힌 기록 */
export const getBlockedMembers = async () => {
  const admin = createAdminClient();
  const [usage, holding, failures] = await Promise.all([
    admin
      .from("recognize_usage")
      .select("user_id")
      .eq("used_on", kstDate())
      .gte("used_count", DAILY_RECOGNIZE_LIMIT)
      .limit(LIST_LIMIT)
      .overrideTypes<{ user_id: string }[], { merge: false }>(),
    // 30분이 지난 것도 다음 사람이 인식할 때까지 holding으로 남아 있음 -> 지금 잡고 있는 것만
    admin
      .from("tickets")
      .select(TICKET_SELECT)
      .eq("status", "holding")
      .gt("hold_expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(LIST_LIMIT)
      .overrideTypes<TicketRow[], { merge: false }>(),
    admin
      .from("recognize_failures")
      .select(FAILURE_SELECT)
      .order("created_at", { ascending: false })
      .limit(LIST_LIMIT)
      .overrideTypes<FailureRow[], { merge: false }>(),
  ]);
  const error = usage.error ?? holding.error ?? failures.error;
  if (error) throw new Error(`막힌 회원 조회 실패: ${error.message}`);

  const limitedIds = (usage.data ?? []).map((row) => row.user_id);
  const holdingTickets = (holding.data ?? []).map(toAdminTicket);
  const failureList = (failures.data ?? []).map(toFailure);
  const nicknames = await getNicknames([
    ...limitedIds,
    ...holdingTickets.map((ticket) => ticket.userId),
    ...failureList.map((failure) => failure.userId),
  ]);
  return { limitedIds, holdingTickets, failures: failureList, nicknames };
};

/** 회원 한 명: 오늘 쓴 횟수 · 티켓 · 안 읽힌 기록. 없는 회원이면 null */
export const getMember = async (userId: string) => {
  const admin = createAdminClient();
  const [profile, usage, tickets, failures] = await Promise.all([
    admin
      .from("profiles")
      .select("id, nickname, created_at")
      .eq("id", userId)
      .maybeSingle<{
        id: string;
        nickname: string | null;
        created_at: string;
      }>(),
    admin
      .from("recognize_usage")
      .select("used_count")
      .eq("user_id", userId)
      .eq("used_on", kstDate())
      .maybeSingle<{ used_count: number }>(),
    admin
      .from("tickets")
      .select(TICKET_SELECT)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(MEMBER_TICKET_LIMIT)
      .overrideTypes<TicketRow[], { merge: false }>(),
    admin
      .from("recognize_failures")
      .select(FAILURE_SELECT)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(MEMBER_TICKET_LIMIT)
      .overrideTypes<FailureRow[], { merge: false }>(),
  ]);
  const error = profile.error ?? usage.error ?? tickets.error ?? failures.error;
  if (error) throw new Error(`회원 조회 실패: ${error.message}`);
  if (!profile.data) return null;

  return {
    id: profile.data.id,
    nickname: profile.data.nickname,
    joinedAt: profile.data.created_at,
    usedCount: usage.data?.used_count ?? 0,
    tickets: (tickets.data ?? []).map(toAdminTicket),
    failures: (failures.data ?? []).map(toFailure),
  };
};
