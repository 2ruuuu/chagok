"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { markNotificationsRead } from "../actions";

interface MarkNotificationsReadProps {
  /** 화면에 보인 가장 최근 알림 시각 */
  until: string;
}

/**
 * 알림 탭을 열면 읽음 처리하고 종 빨간 점을 끔 (안 읽은 알림이 있을 때만 그림).
 * 페이지를 그리면서 바로 처리하지 않는 이유: 링크를 미리 불러오기만 해도 읽음이 될 수 있어서
 */
const MarkNotificationsRead = ({ until }: MarkNotificationsReadProps) => {
  const router = useRouter();

  useEffect(() => {
    markNotificationsRead(until)
      .then(({ error }) => {
        // 레이아웃(TopNav)과 이미 불러 둔 홈 · 마이의 종도 다시 그림
        if (!error) router.refresh();
      })
      // 연결이 끊겨 실패하면 안 읽음으로 남고, 다음에 열 때 다시 처리
      .catch(() => {});
  }, [until, router]);

  return null;
};

export default MarkNotificationsRead;
