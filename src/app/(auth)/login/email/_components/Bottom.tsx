import Link from "next/link";
import { loginHref } from "@/lib/login-next";

interface BottomProps {
  /** 가입을 마친 뒤 돌아갈 화면 */
  next: string;
}

const Bottom = ({ next }: BottomProps) => {
  return (
    <div className="flex items-center justify-center gap-2.5 text-label3 text-neutral-70">
      <Link href="/find-password">비밀번호 재설정</Link>
      <div className="h-3 w-px bg-line-normal" />
      <Link href={loginHref(next, "/signup")}>회원가입</Link>
    </div>
  );
};

export default Bottom;
