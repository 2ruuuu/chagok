"use client";

import { type ReactNode, useState } from "react";
import { cn } from "@/lib/cn";

interface NotificationRowProps {
  unread: boolean;
  children: ReactNode;
}

/**
 * 목록 한 줄의 바탕. 안 읽은 알림은 살짝 밝게.
 * 화면을 열면 바로 읽음 처리되고 새로 그려져서(MarkNotificationsRead),
 * 처음 상태를 기억해 목록을 보는 동안은 표시를 남김
 */
const NotificationRow = ({ unread, children }: NotificationRowProps) => {
  const [wasUnread] = useState(unread);

  return (
    <li className={cn("relative", wasUnread && "rounded-sm bg-neutral-10/6")}>
      {wasUnread && <span className="sr-only">새 알림</span>}
      {children}
    </li>
  );
};

export default NotificationRow;
