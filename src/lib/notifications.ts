import type { SupabaseClient } from "@supabase/supabase-js";
import { cache } from "react";
import type { RecognizedTicket } from "@/app/verify/_stores/useVerifyStore";
import { createClient } from "@/lib/supabase/server";
import {
  getTicketCard,
  RESUME_TICKET_SELECT,
  type ResumeTicketRow,
  toResumeTicket,
} from "@/lib/ticket/resume";

// 알림 · 공지 조회와 규칙 (/notifications 목록, 종 빨간 점). 서버 전용

/**
 * 알림 탭: 검수 대상 티켓의 확인 결과만 (product.md 알림)
 * 카드 발급 알림은 안 보냄 (발급 화면을 바로 보니까)
 */
export const ALERT_TYPES = ["ticket_approved", "ticket_rejected"] as const;

/** 알림 탭에 보여주는 최대 개수 (최근 것부터) */
const ALERT_LIMIT = 50;

/**
 * 알림을 누르면 갈 곳
 * - resume: 승인된 티켓을 별점부터 이어 씀 (홈 "확인 중인 티켓"과 같음)
 * - link: 이미 받은 카드 상세, 또는 다시 인증하러 /verify
 */
export type NotificationTarget =
  | { type: "resume"; ticket: RecognizedTicket }
  | { type: "link"; href: string };

export type AppNotification = {
  id: string;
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
  tickets: ResumeTicketRow | null;
};

const getTarget = ({
  type,
  tickets: ticket,
}: NotificationRow): NotificationTarget | null => {
  if (type === "ticket_rejected") return { type: "link", href: "/verify" };
  if (!ticket) return null;

  const card = getTicketCard(ticket);
  if (card && !card.deleted_at) {
    return { type: "link", href: `/collection/${card.id}` };
  }
  const resumeTicket = toResumeTicket(ticket);
  return resumeTicket ? { type: "resume", ticket: resumeTicket } : null;
};

/** 알림 탭 목록 (최근 것부터). 조회 실패하면 빈 배열 */
export const getMyNotifications = async (
  supabase: SupabaseClient,
  userId: string,
): Promise<AppNotification[]> => {
  const { data, error } = await supabase
    .from("notifications")
    .select(
      `id, type, body, read_at, created_at, tickets(${RESUME_TICKET_SELECT})`,
    )
    .eq("user_id", userId)
    .in("type", ALERT_TYPES)
    .order("created_at", { ascending: false })
    .limit(ALERT_LIMIT)
    .overrideTypes<NotificationRow[], { merge: false }>();

  if (error) {
    console.error("[notifications] 알림 조회 실패", error);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    message: row.body,
    createdAt: row.created_at,
    read: row.read_at !== null,
    target: getTarget(row),
  }));
};

/**
 * 공지 탭 (TODO: 저장할 테이블을 정하면 연결, 지금은 항상 빈 목록)
 * - info: 점검 · 업데이트 · 장애 안내 (서비스 정보, 모두에게)
 * - promotion: 이벤트 · 프로모션 · 신규 카드 홍보 (광고성, 마케팅 수신 동의한 사람만)
 */
export type NoticeCategory = "info" | "promotion";

export type Notice = {
  id: string;
  category: NoticeCategory;
  title: string;
  createdAt: string;
  read: boolean;
};

/** 마케팅 수신 동의를 안 했으면 광고성(promotion) 공지는 빼고 보여줌 */
export const getVisibleNotices = (
  notices: Notice[],
  marketingAgreed: boolean,
) =>
  marketingAgreed
    ? notices
    : notices.filter((notice) => notice.category !== "promotion");

/**
 * 종 빨간 점: 안 읽은 알림이 있는지 (홈 · 마이 · 데스크톱 상단 헤더). 비로그인 · 조회 실패면 false
 * - 레이아웃과 페이지가 같이 불러서 cache로 요청 한 번에 한 번만 조회
 * - 레이아웃(TopNav)은 탭 이동 때 다시 안 그려짐 -> 읽음 처리 후 router.refresh() (MarkNotificationsRead)
 * TODO: 공지가 생기면 안 읽은 공지도 (광고성 공지는 마케팅 동의한 사람만 셈)
 */
export const getHasUnreadNotifications = cache(async (): Promise<boolean> => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) return false;

  const { data, error } = await supabase
    .from("notifications")
    .select("id")
    .eq("user_id", userId)
    .in("type", ALERT_TYPES)
    .is("read_at", null)
    .limit(1);
  if (error) {
    console.error("[notifications] 안 읽은 알림 조회 실패", error);
    return false;
  }
  return data.length > 0;
});
