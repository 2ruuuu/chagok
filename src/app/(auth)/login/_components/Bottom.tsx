import Link from "next/link";

const Bottom = () => {
  return (
    <>
      <div className="mt-4 flex items-center gap-4.5">
        <div className="h-px flex-1 bg-line-normal" />
        <span className="text-label3 text-neutral-70">또는</span>
        <div className="h-px flex-1 bg-line-normal" />
      </div>
      <div className="mt-4 flex items-center justify-center gap-2 text-label3 text-neutral-70">
        <Link href="/login/email">이메일 로그인</Link>
        <div className="h-3 w-px bg-line-normal" />
        <Link href="/signup">회원가입</Link>
      </div>
    </>
  );
};

export default Bottom;
