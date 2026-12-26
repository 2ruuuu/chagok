import { redirect } from "next/navigation";
import BellRedIcon from "@/assets/icons/bell-red.svg";
import MegaphoneIcon from "@/assets/icons/megaphone.svg";
import EmptyState from "@/components/empty-state/EmptyState";
import MarkAsRead from "@/components/mark-as-read/MarkAsRead";
import PageHeader from "@/components/page-header/PageHeader";
import ReturnToast from "@/components/return-toast/ReturnToast";
import { getMyNotifications } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/server";
import NotificationItem from "./_components/NotificationItem";
import { markNotificationsRead } from "./actions";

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

  if (!userId) redirect("/login");

  const notifications = await getMyNotifications(supabase, userId);
  const hasUnread = notifications.some((item) => !item.read);

  return (
    <>
      <PageHeader title="알림" back={{ fallback: "/" }} />
      {hasUnread && (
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
