"use client";

import { useEffect, useState } from "react";
import Toast from "@/components/toast/Toast";
import { takeEditToast } from "@/lib/cards/edit-toast";
import { cn } from "@/lib/cn";

const TOAST_DURATION_MS = 2000;

interface ReturnToastProps {
  /** 아래 위치를 바꿀 때 (하단 바가 있는 화면) */
  className?: string;
}

/** 리뷰 · 메모 저장, 카드 삭제, 문의 보내기 뒤 돌아왔을 때 안내 (컬렉션 · 나의 기록 · 알림 · 설정 · 티켓 인증) */
const ReturnToast = ({ className }: ReturnToastProps) => {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const saved = takeEditToast();
    if (saved) setMessage(saved);
  }, []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <Toast
      message={message}
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-[calc(2.75rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-5",
        className,
      )}
    />
  );
};

export default ReturnToast;
