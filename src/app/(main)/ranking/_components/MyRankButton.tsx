"use client";

import { cn } from "@/lib/cn";

interface MyRankButtonProps {
  className?: string;
}

/**
 * [내 순위로 이동]: 목록의 내 줄(#my-rank)로 스크롤.
 * 주소에 #을 안 붙이고 직접 스크롤함 -> 방문 기록에 안 쌓여서 뒤로가기 한 번에 나가고, 여러 번 눌러도 매번 이동
 */
const MyRankButton = ({ className }: MyRankButtonProps) => {
  const handleClick = () => {
    document.getElementById("my-rank")?.scrollIntoView();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn("cursor-pointer", className)}
    >
      내 순위로 이동
    </button>
  );
};

export default MyRankButton;
