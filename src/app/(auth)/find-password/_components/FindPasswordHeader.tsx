"use client";

import { usePathname, useRouter } from "next/navigation";
import BackButton from "@/components/back-button/BackButton";

/** 비밀번호 재설정 상단 뒤로가기 */
const FindPasswordHeader = () => {
  const pathname = usePathname();
  const router = useRouter();

  const handleBack = () => {
    // 완료 화면은 되돌아갈 단계가 없고, 링크로 바로 들어오면 이전 화면이 없음 → 로그인으로
    if (pathname === "/find-password/complete" || window.history.length <= 1) {
      router.replace("/login/email");
      return;
    }
    router.back();
  };

  return (
    <div className="flex w-full justify-start py-2">
      <BackButton onClick={handleBack} />
    </div>
  );
};

export default FindPasswordHeader;
