"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Toast from "@/components/toast/Toast";

const TOAST_DURATION_MS = 2000;

interface SettingsToastProps {
  /** 하위 화면에서 돌아올 때 보여줄 안내 (주소의 ?sent=로 정함), 없으면 null */
  message: string | null;
}

/**
 * 설정 화면 토스트: 문의를 보내고 돌아오면 "문의를 보냈어요".
 * 보여준 뒤 주소에서 ?sent=를 지움 (새로고침해도 다시 안 뜨게)
 */
const SettingsToast = ({ message }: SettingsToastProps) => {
  const router = useRouter();
  // 처음 받은 안내만 씀: ?sent=를 지우면 message가 null로 다시 오지만 토스트는 시간이 다 될 때까지 둠
  const [visible, setVisible] = useState(message);

  useEffect(() => {
    if (!visible) return;
    router.replace("/settings", { scroll: false });
    const timer = setTimeout(() => setVisible(null), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
    // 처음 한 번만 (visible이 null로 바뀔 때는 할 일 없음)
  }, [visible, router]);

  return (
    <Toast
      message={visible}
      className="fixed inset-x-0 bottom-[calc(2.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-5"
    />
  );
};

export default SettingsToast;
