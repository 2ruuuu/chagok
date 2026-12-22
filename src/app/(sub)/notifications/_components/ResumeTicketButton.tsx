"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import {
  type RecognizedTicket,
  useVerifyStore,
} from "@/app/verify/_stores/useVerifyStore";

interface ResumeTicketButtonProps {
  ticket: RecognizedTicket;
  className?: string;
  children: ReactNode;
}

/** 확인 완료 알림: 누르면 승인된 티켓을 별점부터 이어 씀 (홈 "확인 중인 티켓"과 같음, 시간 제한 없음) */
const ResumeTicketButton = ({
  ticket,
  className,
  children,
}: ResumeTicketButtonProps) => {
  const router = useRouter();
  const start = useVerifyStore((state) => state.start);

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        start(ticket, { expires: false });
        router.push("/verify/rating");
      }}
    >
      {children}
    </button>
  );
};

export default ResumeTicketButton;
