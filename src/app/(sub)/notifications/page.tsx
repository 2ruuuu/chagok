import { mockRecognizedTicket } from "@/app/verify/_mocks/recognized";
import BellRedIcon from "@/assets/icons/bell-red.svg";
import MegaphoneIcon from "@/assets/icons/megaphone.svg";
import EmptyState from "@/components/empty-state/EmptyState";
import PageHeader from "@/components/page-header/PageHeader";
import {
  type AppNotification,
  getMyNotifications,
  getVisibleNotices,
  type Notice,
} from "@/lib/notifications";
import { createClient } from "@/lib/supabase/server";
import { mockProfile } from "@/mocks/profile";
import MarkNotificationsRead from "./_components/MarkNotificationsRead";
import NotificationItem from "./_components/NotificationItem";
import NotificationTabs, {
  type NotificationTab,
} from "./_components/NotificationTabs";

/** TODO: 임시. 알림이 로그인 없이 열려 있는 동안 비로그인 화면 확인용 (proxy.ts 임시 공개 정리할 때 같이 삭제) */
const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: "mock-approved",
    message:
      "호프 티켓 확인이 끝났어요. 별점과 리뷰를 남기고 카드를 받아보세요.",
    createdAt: "2026-12-15T00:30:00+09:00",
    read: false,
    target: { type: "resume", ticket: mockRecognizedTicket },
  },
  {
    id: "mock-rejected",
    message: "호프 티켓을 확인하지 못했어요. 사진이 흐려요.",
    createdAt: "2026-12-13T18:00:00+09:00",
    read: true,
    target: { type: "link", href: "/verify" },
  },
];

/** 알림(기본) · 공지사항(?tab=notice). 알림 탭을 열면 읽음 처리 (MarkNotificationsRead) */
const NotificationsPage = async ({
  searchParams,
}: PageProps<"/notifications">) => {
  const { tab: tabParam } = await searchParams;
  const tab: NotificationTab = tabParam === "notice" ? "notice" : "alert";

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;

  // 광고성 공지는 마케팅 수신 동의한 사람만
  // 비로그인(임시 공개 중)이면 목데이터
  const [{ data: profile }, notifications] = userId
    ? await Promise.all([
        supabase
          .from("profiles")
          .select("marketing_agreed")
          .eq("id", userId)
          .maybeSingle(),
        getMyNotifications(supabase, userId),
      ])
    : [{ data: mockProfile }, MOCK_NOTIFICATIONS];
  const hasUnread = notifications.some((item) => !item.read);

  // TODO: 공지 테이블이 생기면 불러오기 (+ 열면 읽음 처리, 누르면 이동)
  const notices = getVisibleNotices(
    [] as Notice[],
    profile?.marketing_agreed ?? false,
  );

  // 알림 · 공지 둘 다 없으면 탭 없이 빈 화면 (시안)
  if (notifications.length === 0 && notices.length === 0) {
    return (
      <>
        <PageHeader title="알림" back={{ fallback: "/" }} />
        <EmptyState message="도착한 알림이 없어요" />
      </>
    );
  }

  return (
    <>
      <PageHeader title="알림" back={{ fallback: "/" }} />
      <NotificationTabs current={tab} />
      {userId && tab === "alert" && hasUnread && (
        <MarkNotificationsRead until={notifications[0].createdAt} />
      )}

      <div
        role="tabpanel"
        id={`notifications-panel-${tab}`}
        aria-labelledby={`notifications-tab-${tab}`}
        className="flex flex-1 flex-col"
      >
        {tab === "alert" ? (
          notifications.length > 0 ? (
            <ul className="-mx-5 flex flex-col">
              {notifications.map((item) => (
                <NotificationItem
                  key={item.id}
                  icon={BellRedIcon}
                  label="알림"
                  text={item.message}
                  createdAt={item.createdAt}
                  unread={!item.read}
                  target={item.target}
                />
              ))}
            </ul>
          ) : (
            <EmptyState message="도착한 알림이 없어요" />
          )
        ) : notices.length > 0 ? (
          <ul className="-mx-5 flex flex-col">
            {notices.map((item) => (
              <NotificationItem
                key={item.id}
                icon={MegaphoneIcon}
                label="공지사항"
                text={item.title}
                createdAt={item.createdAt}
                unread={!item.read}
              />
            ))}
          </ul>
        ) : (
          <EmptyState message="등록된 공지사항이 없어요" />
        )}
      </div>
    </>
  );
};

export default NotificationsPage;
