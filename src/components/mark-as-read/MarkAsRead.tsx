"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface MarkAsReadProps {
  /** 화면에 보인 가장 최근 알림 · 공지 시각 */
  until: string;
  /** 읽음 처리 서버 액션 (알림 화면은 알림 + 공지, 공지 목록은 공지만) */
  action: (until: string) => Promise<{ error: string | null }>;
}

/**
 * 알림 · 공지 목록을 열면 읽음 처리하고 종 빨간 점을 끔 (안 읽은 알림이 있을 때만 그림).
 * 페이지를 그리면서 바로 처리하지 않는 이유: 링크를 미리 불러오기만 해도 읽음이 될 수 있어서
 */
const MarkAsRead = ({ until, action }: MarkAsReadProps) => {
  const router = useRouter();

  useEffect(() => {
    action(until)
      .then(({ error }) => {
        // 레이아웃(TopNav)과 이미 불러 둔 홈 · 마이의 종도 다시 그림
        if (!error) router.refresh();
      })
      // 연결이 끊겨 실패하면 안 읽음으로 남고, 다음에 열 때 다시 처리
      .catch(() => {});
  }, [until, action, router]);

  return null;
};

export default MarkAsRead;
