import Link from "next/link";
import { cn } from "@/lib/cn";
import { FOCUS_CLASS } from "./_constants";

/** 관리자 화면 안의 없는 티켓 · 회원 · 공지. 관리자가 아닌 사람은 레이아웃에서 앱 공통 404로 */
const AdminNotFound = () => {
  return (
    <div className="flex flex-col items-start gap-4 py-10">
      <h1 className="text-heading2">찾는 내용이 없어요</h1>
      <p className="text-body1 text-label-alternative">
        지워졌거나 주소가 바뀌었을 수 있어요.
      </p>
      <Link
        href="/admin"
        className={cn("rounded-xs text-label1 underline", FOCUS_CLASS)}
      >
        티켓 검수로
      </Link>
    </div>
  );
};

export default AdminNotFound;
