"use client";

import { useEffect, useState } from "react";
import Toast from "@/components/toast/Toast";

const TOAST_DURATION_MS = 3000;

/**
 * 탈퇴하고 넘어왔을 때(?withdrawn=1) 완료 안내.
 * 랜딩은 미리 만들어 두는 정적 화면이라 서버에서 searchParams를 읽지 않고 브라우저에서 확인
 */
const WithdrawnToast = () => {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("withdrawn")) return;
    setMessage("탈퇴했어요. 그동안 함께해 주셔서 고마워요.");
    // 새로고침해도 다시 안 뜨게
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <Toast
      message={message}
      className="fixed inset-x-0 bottom-[calc(2.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-5"
    />
  );
};

export default WithdrawnToast;
