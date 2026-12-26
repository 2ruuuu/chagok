import { requireAdmin } from "@/lib/admin";
import NoticeForm from "../_components/NoticeForm";

const AdminNewNoticePage = async () => {
  await requireAdmin();
  return (
    <div className="flex max-w-170 flex-col gap-5">
      <h1 className="text-heading1">새 공지</h1>
      <NoticeForm />
    </div>
  );
};

export default AdminNewNoticePage;
