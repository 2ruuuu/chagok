import Link from "next/link";
import { cn } from "@/lib/cn";
import { FOCUS_CLASS } from "../_constants";

interface MemberLinkProps {
  /** 탈퇴한 회원이면 null */
  userId: string | null;
  nickname: string | null | undefined;
}

/** 닉네임 -> 그 회원 화면 (티켓 · 횟수 · 안 읽힌 기록) */
const MemberLink = ({ userId, nickname }: MemberLinkProps) => {
  if (!userId) return <span>탈퇴한 회원</span>;
  return (
    <Link
      href={`/admin/members/${userId}`}
      className={cn("rounded-xs underline underline-offset-2", FOCUS_CLASS)}
    >
      {nickname ?? "닉네임 없음"}
    </Link>
  );
};

export default MemberLink;
