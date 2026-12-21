"use client";

import { useEffect, useState } from "react";
import Toast from "@/components/toast/Toast";
import { takeEditToast } from "@/lib/cards/edit-toast";

const TOAST_DURATION_MS = 2000;

/** 수정 화면에서 저장하고 목록으로 돌아왔을 때 안내 */
const RecordToast = () => {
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
      className="pointer-events-none fixed inset-x-0 bottom-[calc(2.75rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-5"
    />
  );
};

export default RecordToast;
