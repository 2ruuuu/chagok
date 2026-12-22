import Link from "next/link";

const Bottom = () => {
  return (
    <div className="flex items-center justify-center gap-2.5 text-label3 text-neutral-70">
      <Link href="/find-password">비밀번호 재설정</Link>
      <div className="h-3 w-px bg-line-normal" />
      <Link href="/signup">회원가입</Link>
    </div>
  );
};

export default Bottom;
