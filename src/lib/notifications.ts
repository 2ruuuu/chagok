import type { SupabaseClient } from "@supabase/supabase-js";
import { cache } from "react";
import type { RecognizedTicket } from "@/app/verify/_stores/useVerifyStore";
import {
  type CancelReason,
  canRetryAfterCancel,
} from "@/constants/ticket-review";
import { getNotices } from "@/lib/notices";
import { createClient } from "@/lib/supabase/server";
import {
  getTicketCard,
  RESUME_TICKET_SELECT,
  type ResumeTicketRow,
  toResumeTicket,
} from "@/lib/ticket/resume";

// 알림 · 공지 조회와 규칙 (/notifications 목록, 종 빨간 점). 서버 전용

/**
 * 알림: 검수 대상 티켓의 확인 결과 · 인증 취소만 (product.md 알림)
 * 카드 발급 알림은 안 보냄 (발급 화면을 바로 보니까)
 */
export const ALERT_TYPES = [
  "ticket_approved",
  "ticket_rejected",
  "ticket_canceled",
] as const;

/** 알림 화면에 보여주는 최대 개수 (알림 · 공지 합쳐서 최근 것부터) */
const LIST_LIMIT = 50;

/**
 * 알림을 누르면 갈 곳
 * - resume: 승인된 티켓을 별점부터 이어 씀 (홈 "확인 중인 티켓"과 같음)
 * - link: 이미 받은 카드 상세, 다시 인증하러 /verify, 취소가 사실과 다르면 문의하기, 공지사항
 */
export type NotificationTarget =
  | { type: "resume"; ticket: RecognizedTicket }
  | { type: "link"; href: string };

export type AppNotification = {
  id: string;
  /** alert: 나에게 온 알림(빨간 종), notice: 모두에게 올린 공지사항(회색 확성기) */
  kind: "alert" | "notice";
  message: string;
  createdAt: string;
  read: boolean;
  /** 갈 곳이 없으면 null (받은 카드를 지웠거나 티켓 정보가 파기됨) */
  target: NotificationTarget | null;
};

type NotificationRow = {
  id: string;
  type: (typeof ALERT_TYPES)[number];
  body: string;
  read_at: string | null;
  created_at: string;
  tickets: (ResumeTicketRow & { cancel_reason: CancelReason | null }) | null;
};

const getTarget = ({
  type,
  tickets: ticket,
}: NotificationRow): NotificationTarget | null => {
  if (type === "ticket_rejected") return { type: "link", href: "/verify" };
  if (type === "ticket_canceled") {
    const canRetry = canRetryAfterCancel(ticket?.cancel_reason ?? null);
    return { type: "link", href: canRetry ? "/verify" : "/settings/contact" };
  }
  if (!ticket) return null;

  const card = getTicketCard(ticket);
  if (card && !card.deleted_at) {
    return { type: "link", href: `/collection/${card.id}` };
  }
  const resumeTicket = toResumeTicket(ticket);
  return resumeTicket ? { type: "resume", ticket: resumeTicket } : null;
};

/** 나에게 온 알림 (최근 것부터). 조회 실패하면 throw (에러 화면) */
const getMyAlerts = async (
  supabase: SupabaseClient,
  userId: string,
): Promise<AppNotification[]> => {
  const { data, error } = await supabase
    .from("notifications")
    .select(
      `id, type, body, read_at, created_at, tickets(${RESUME_TICKET_SELECT}, cancel_reason)`,
    )
    .eq("user_id", userId)
    .in("type", ALERT_TYPES)
    .order("created_at", { ascending: false })
    .limit(LIST_LIMIT)
    .overrideTypes<NotificationRow[], { merge: false }>();

  if (error) throw new Error(`알림 조회 실패: ${error.message}`);

  return data.map((row) => ({
    id: row.id,
    kind: "alert",
    message: row.body,
    createdAt: row.created_at,
    read: row.read_at !== null,
    target: getTarget(row),
  }));
};

/** 알림 화면에 섞어 보여줄 공지: 가입한 뒤에 올라온 것만 */
const getNoticeItems = async (
  supabase: SupabaseClient,
  userId: string,
): Promise<AppNotification[]> => {
  const notices = await getNotices(supabase, userId, LIST_LIMIT);

  return notices
    .filter((notice) => !notice.beforeSignup)
    .map((notice) => ({
      id: notice.id,
      kind: "notice",
      message: notice.title,
      createdAt: notice.createdAt,
      read: notice.read,
      target: { type: "link", href: `/notices/${notice.id}` },
    }));
};

/** 알림 화면 목록: 알림 + 공지사항을 한 줄로 이어 최근 것부터 */
export const getMyNotifications = async (
  supabase: SupabaseClient,
  userId: string,
): Promise<AppNotification[]> => {
  const [alerts, notices] = await Promise.all([
    getMyAlerts(supabase, userId),
    getNoticeItems(supabase, userId),
  ]);
  return [...alerts, ...notices]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, LIST_LIMIT);
};

/**
 * 종 빨간 점: 안 읽은 알림 · 공지가 있는지 (홈 · 마이 · 데스크톱 상단 헤더). 비로그인 · 조회 실패면 false
 * - 레이아웃과 페이지가 같이 불러서 cache로 요청 한 번에 한 번만 조회
 * - 레이아웃(TopNav)은 탭 이동 때 다시 안 그려짐 -> 읽음 처리 후 router.refresh() (MarkAsRead)
 */
export const getHasUnreadNotifications = cache(async (): Promise<boolean> => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) return false;

  const [{ data, error }, latestNotices] = await Promise.all([
    supabase
      .from("notifications")
      .select("id")
      .eq("user_id", userId)
      .in("type", ALERT_TYPES)
      .is("read_at", null)
      .limit(1),
    // 레이아웃에서도 부르니까 빨간 점 때문에 화면 전체가 에러가 되지 않게
    getNotices(supabase, userId, 1).catch((noticeError) => {
      console.error("[notifications] 최근 공지 조회 실패", noticeError);
      return [];
    }),
  ]);
  if (error) console.error("[notifications] 안 읽은 알림 조회 실패", error);

  return (
    (data?.length ?? 0) > 0 || latestNotices.some((notice) => !notice.read)
  );
});
