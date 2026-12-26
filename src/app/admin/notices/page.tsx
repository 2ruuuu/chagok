import Link from "next/link";
import { buttonVariants } from "@/components/button/Button";
import { requireAdmin } from "@/lib/admin";
import { cn } from "@/lib/cn";
import { FOCUS_CLASS, PANEL_CLASS } from "../_constants";
import { formatDateTime } from "../_data/format";
import { getAdminNotices } from "../_data/notices";

/** 공지 목록. 누르면 고치거나 지움 */
const AdminNoticesPage = async () => {
  await requireAdmin();
  const notices = await getAdminNotices();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-heading1">공지</h1>
          <p className="mt-1 text-body2 break-keep text-label-alternative">
            모든 회원의 알림 화면과 공지사항에 보여요. 이벤트 · 할인 같은 광고는
            동의한 사람에게만 보내야 해서 여기에 올리면 안 돼요.
          </p>
        </div>
        <Link
          href="/admin/notices/new"
          className={buttonVariants({ size: "sm" })}
        >
          새 공지
        </Link>
      </div>
      {notices.length === 0 ? (
        <p className="py-10 text-center text-body1 text-label-alternative">
          올린 공지가 없어요.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {notices.map((notice) => (
            <li key={notice.id}>
              <Link
                href={`/admin/notices/${notice.id}`}
                className={cn(
                  PANEL_CLASS,
                  FOCUS_CLASS,
                  "flex flex-col gap-1 transition-colors hover:bg-background-elevated-normal",
                )}
              >
                <span className="text-label1 break-keep wrap-anywhere">
                  {notice.title}
                </span>
                <span className="text-body2 text-label-alternative">
                  {formatDateTime(notice.createdAt)}
                </span>
                <span className="line-clamp-2 text-body2 wrap-anywhere text-label-neutral">
                  {notice.body}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AdminNoticesPage;
