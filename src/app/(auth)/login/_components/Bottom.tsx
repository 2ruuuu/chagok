import Link from "next/link";
import { loginHref } from "@/lib/login-next";

interface BottomProps {
  /** 로그인한 뒤 돌아갈 화면 */
  next: string;
}

const Bottom = ({ next }: BottomProps) => {
  return (
    <>
      <div className="mt-4 flex items-center gap-4.5">
        <div className="h-px flex-1 bg-line-normal" />
        <span className="text-label3 text-neutral-70">또는</span>
        <div className="h-px flex-1 bg-line-normal" />
      </div>
      <div className="mt-4 flex items-center justify-center gap-2 text-label3 text-neutral-70">
        {/* replace: 로그인 화면이 방문 기록에 두 번 쌓이지 않게 (뒤로가기 < 는 /login으로 감) */}
        <Link href={loginHref(next, "/login/email")} replace>
          이메일 로그인
        </Link>
        <div className="h-3 w-px bg-line-normal" />
        <Link href={loginHref(next, "/signup")}>회원가입</Link>
      </div>
    </>
  );
};

export default Bottom;
