import { mockRecognizedTicket } from "@/app/verify/_mocks/recognized";
import BellRedIcon from "@/assets/icons/bell-red.svg";
import MegaphoneIcon from "@/assets/icons/megaphone.svg";
import EmptyState from "@/components/empty-state/EmptyState";
import MarkAsRead from "@/components/mark-as-read/MarkAsRead";
import PageHeader from "@/components/page-header/PageHeader";
import ReturnToast from "@/components/return-toast/ReturnToast";
import { type AppNotification, getMyNotifications } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/server";
import NotificationItem from "./_components/NotificationItem";
import { markNotificationsRead } from "./actions";

/** TODO: 임시. 알림이 로그인 없이 열려 있는 동안 비로그인 화면 확인용 (proxy.ts 임시 공개 정리할 때 같이 삭제) */
const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: "mock-approved",
    kind: "alert",
    message:
      "호프 티켓 확인이 끝났어요. 별점과 리뷰를 남기고 카드를 받아보세요.",
    createdAt: "2026-12-15T00:30:00+09:00",
    read: false,
    target: { type: "resume", ticket: mockRecognizedTicket },
  },
  {
    id: "mock-notice",
    kind: "notice",
    message: "12월 28일 새벽 2시부터 4시까지 서비스 점검이 있어요.",
    createdAt: "2026-12-14T10:00:00+09:00",
    read: false,
    target: null,
  },
  {
    id: "mock-rejected",
    kind: "alert",
    message: "호프 티켓을 확인하지 못했어요. 사진이 흐려요.",
    createdAt: "2026-12-13T18:00:00+09:00",
    read: true,
    target: { type: "link", href: "/verify" },
  },
];

/** 종류별 아이콘 · 이름 */
const KIND = {
  alert: { icon: BellRedIcon, label: "알림" },
  notice: { icon: MegaphoneIcon, label: "공지사항" },
} as const;

/** 알림 + 공지사항을 한 목록으로 (최근 것부터). 열면 모두 읽음 처리 (MarkAsRead) */
const NotificationsPage = async () => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;

  // 비로그인(임시 공개 중)이면 목데이터
  const notifications = userId
    ? await getMyNotifications(supabase, userId)
    : MOCK_NOTIFICATIONS;
  const hasUnread = notifications.some((item) => !item.read);

  return (
    <>
      <PageHeader title="알림" back={{ fallback: "/" }} />
      {userId && hasUnread && (
        <MarkAsRead
          until={notifications[0].createdAt}
          action={markNotificationsRead}
        />
      )}

      {notifications.length > 0 ? (
        <ul className="-mx-5 flex flex-col">
          {notifications.map((item) => (
            <NotificationItem
              key={item.id}
              icon={KIND[item.kind].icon}
              label={KIND[item.kind].label}
              text={item.message}
              createdAt={item.createdAt}
              unread={!item.read}
              target={item.target}
            />
          ))}
        </ul>
      ) : (
        <EmptyState message="도착한 알림이 없어요" />
      )}
      {/* 알림에서 연 카드를 지우고 돌아왔을 때 */}
      <ReturnToast />
    </>
  );
};

export default NotificationsPage;
