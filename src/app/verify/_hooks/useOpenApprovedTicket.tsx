"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ResumeDialog from "../_components/ResumeDialog";
import { MOCK_TICKET_ID } from "../_mocks/recognized";
import {
  type RecognizedTicket,
  useVerifyStore,
} from "../_stores/useVerifyStore";
import { getResumePath } from "../_utils/resume-path";
import { releaseTicket } from "../actions";

/**
 * 승인된 티켓을 별점부터 이어 쓰기 (홈 "확인 중인 티켓" · 확인 완료 알림에서 같이 씀, 시간 제한 없음).
 * - 이미 쓰던 티켓이면 쓰던 단계로 (별점 · 리뷰 · 메모 그대로)
 * - 다른 티켓을 쓰던 중이면 "이어서 할까요?"를 먼저 물어봄 -> dialog를 화면에 같이 그리기
 */
export const useOpenApprovedTicket = () => {
  const router = useRouter();
  // 다른 티켓을 쓰던 중이라 물어보는 동안, 누른 티켓과 쓰던 영화 제목
  const [asking, setAsking] = useState<{
    ticket: RecognizedTicket;
    draftTitle: string;
  } | null>(null);

  const begin = (ticket: RecognizedTicket) => {
    useVerifyStore.getState().start(ticket, { expires: false });
    router.push(getResumePath(useVerifyStore.getState()));
  };

  const open = (ticket: RecognizedTicket) => {
    const state = useVerifyStore.getState();
    const expired = state.expiresAt !== null && state.expiresAt < Date.now();
    const draft = state.issued || expired ? null : state.ticket;

    if (draft?.ticketId === ticket.ticketId) {
      router.push(getResumePath(state));
      return;
    }
    // 승인된 티켓을 열어만 보고 아무것도 안 썼으면 버려도 됨 (3사 티켓은 다시 찍어야 해서 물어봄)
    const written =
      state.rating > 0 || state.review !== "" || state.memo !== "";
    if (draft && (written || state.expiresAt !== null)) {
      setAsking({ ticket, draftTitle: draft.title });
      return;
    }
    begin(ticket);
  };

  const handleRestart = () => {
    if (!asking) return;
    const draftId = useVerifyStore.getState().ticket?.ticketId;
    // 3사 티켓의 임시 상태를 풀어 줌 (승인된 티켓에는 아무 일도 안 함)
    if (draftId && draftId !== MOCK_TICKET_ID) void releaseTicket(draftId);
    setAsking(null);
    begin(asking.ticket);
  };

  const dialog = (
    <ResumeDialog
      open={asking !== null}
      title={asking?.draftTitle ?? ""}
      onRestart={handleRestart}
      onResume={() => {
        setAsking(null);
        router.push(getResumePath(useVerifyStore.getState()));
      }}
      onClose={() => setAsking(null)}
    />
  );

  return { open, dialog };
};
