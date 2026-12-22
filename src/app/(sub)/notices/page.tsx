import Link from "next/link";
import EmptyState from "@/components/empty-state/EmptyState";
import MarkAsRead from "@/components/mark-as-read/MarkAsRead";
import PageHeader from "@/components/page-header/PageHeader";
import UnreadRow from "@/components/unread-row/UnreadRow";
import { getNotices, NOTICE_LIST_LIMIT } from "@/lib/notices";
import { formatDate } from "@/lib/relative-time";
import { createClient } from "@/lib/supabase/server";
import { markNoticesRead } from "./actions";

/** 공지사항 목록 (마이 > 공지사항). 가입하기 전 공지까지 전부, 열면 공지만 읽음 처리 */
const NoticesPage = async () => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;

  const notices = userId
    ? await getNotices(supabase, userId, NOTICE_LIST_LIMIT)
    : [];
  const hasUnread = notices.some((notice) => !notice.read);

  return (
    <>
      <PageHeader title="공지사항" back={{ fallback: "/my" }} />
      {hasUnread && (
        <MarkAsRead until={notices[0].createdAt} action={markNoticesRead} />
      )}

      {notices.length > 0 ? (
        <ul className="-mx-5 flex flex-col">
          {notices.map((notice) => (
            <UnreadRow key={notice.id} unread={!notice.read}>
              <Link
                href={`/notices/${notice.id}`}
                className="flex flex-col gap-1 px-5 py-4 outline-none transition-colors hover:bg-fill-normal focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-40"
              >
                <span className="text-label1 font-medium break-keep wrap-anywhere text-label-normal">
                  {notice.title}
                </span>
                <time
                  dateTime={notice.createdAt}
                  className="text-caption1 text-neutral-30"
                >
                  {formatDate(notice.createdAt)}
                </time>
              </Link>
            </UnreadRow>
          ))}
        </ul>
      ) : (
        <EmptyState message="등록된 공지사항이 없어요" />
      )}
    </>
  );
};

export default NoticesPage;
