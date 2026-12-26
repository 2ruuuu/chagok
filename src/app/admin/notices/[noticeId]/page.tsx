import { notFound } from "next/navigation";
import { z } from "zod";
import ActionButton from "@/app/admin/_components/ActionButton";
import { formatDateTime } from "@/app/admin/_data/format";
import { getAdminNotice } from "@/app/admin/_data/notices";
import { requireAdmin } from "@/lib/admin";
import NoticeForm from "../_components/NoticeForm";
import { deleteNotice } from "../actions";

/** 올린 공지 고치기 · 지우기 */
const AdminNoticePage = async ({
  params,
}: PageProps<"/admin/notices/[noticeId]">) => {
  await requireAdmin();
  const { noticeId } = await params;
  if (!z.guid().safeParse(noticeId).success) notFound();
  const notice = await getAdminNotice(noticeId);
  if (!notice) notFound();

  return (
    <div className="flex max-w-170 flex-col gap-5">
      <div>
        <h1 className="text-heading1">공지 고치기</h1>
        <p className="mt-1 text-body2 text-label-alternative">
          {formatDateTime(notice.createdAt)}에 올렸어요. 고쳐도 회원에게 다시
          알림이 가지 않아요.
        </p>
      </div>
      <NoticeForm notice={notice} />
      <div className="mt-5 border-line-normal border-t pt-5">
        <ActionButton
          action={deleteNotice.bind(null, notice.id)}
          label="공지 지우기"
          confirm={{
            title: "공지를 지울까요?",
            description: "회원 화면에서도 바로 사라지고 되돌릴 수 없어요.",
          }}
        />
      </div>
    </div>
  );
};

export default AdminNoticePage;
