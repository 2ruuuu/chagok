import PageTabs from "@/components/page-tabs/PageTabs";

export type NotificationTab = "alert" | "notice";

const TABS: { id: NotificationTab; label: string; href: string }[] = [
  { id: "alert", label: "알림", href: "/notifications" },
  { id: "notice", label: "공지사항", href: "/notifications?tab=notice" },
];

interface NotificationTabsProps {
  current: NotificationTab;
}

/** 알림 · 공지사항 탭 (?tab=notice) */
const NotificationTabs = ({ current }: NotificationTabsProps) => (
  <PageTabs
    idPrefix="notifications"
    label="알림 종류"
    tabs={TABS}
    current={current}
  />
);

export default NotificationTabs;
