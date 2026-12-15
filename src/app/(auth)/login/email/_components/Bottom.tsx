import Link from "next/link";

const Bottom = () => {
  return (
    <div className="flex items-center justify-center gap-3 text-label2 font-medium text-neutral-70">
      <Link href="/find-password">비밀번호 재설정</Link>
      <div className="h-3 w-px bg-neutral-75" />
      <Link href="/signup">회원가입</Link>
    </div>
  );
};

export default Bottom;
