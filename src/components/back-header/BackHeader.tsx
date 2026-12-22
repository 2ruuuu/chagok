"use client";

import { useRouter } from "next/navigation";
import BackButton from "@/components/back-button/BackButton";

/** 뒤로가기만 있는 상단 줄 (404 · 불러오기 실패) */
const BackHeader = () => {
  const router = useRouter();

  const goBack = () => {
    // 링크로 바로 들어와 이전 화면이 없으면 홈으로
    if (window.history.length > 1) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <header className="flex h-12 items-center">
      <BackButton onClick={goBack} className="size-6 rounded-xs" />
    </header>
  );
};

export default BackHeader;
