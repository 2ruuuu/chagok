"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { useVerifyStore } from "@/app/verify/_stores/useVerifyStore";
import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";
import { clearRecentSearches } from "@/hooks/useRecentSearches";
import { getActionErrorMessage } from "@/lib/action-error";
import { withdraw } from "../actions";
import type { WithdrawFormValues } from "../schemas";

const TITLE_ID = "withdraw-dialog-title";
const DESC_ID = "withdraw-dialog-desc";

interface WithdrawDialogProps {
  open: boolean;
  onClose: () => void;
  cardCount: number;
  /** [탈퇴]를 누른 순간의 폼 값 */
  getValues: () => WithdrawFormValues;
}

/** 탈퇴 확인 창: [탈퇴] -> 계정 삭제 -> 완료 화면 (실패하면 창 안에 안내) */
const WithdrawDialog = ({
  open,
  onClose,
  cardCount,
  getValues,
}: WithdrawDialogProps) => {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (isPending) return;
    setError(null);
    onClose();
  };

  const handleWithdraw = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await withdraw(getValues());
        setError(result.error);
      } catch (caught) {
        try {
          // 성공하면 액션의 redirect가 에러로 옴 -> 그대로 넘겨야 이동함
          unstable_rethrow(caught);
        } catch (redirectError) {
          // 작성 중이던 인증 · 최근 검색어도 같이 비움 (로그아웃과 같음)
          useVerifyStore.getState().reset();
          clearRecentSearches();
          throw redirectError;
        }
        // 남는 건 연결 끊김 같은 진짜 실패 (쓰던 인증은 그대로 둠)
        setError(
          getActionErrorMessage(
            caught,
            "탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.",
          ),
        );
      }
    });
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      labelledBy={TITLE_ID}
      describedBy={DESC_ID}
    >
      <div className="flex flex-col gap-0.5 text-center">
        <h2 id={TITLE_ID} className="text-body2">
          정말 탈퇴할까요?
        </h2>
        <p id={DESC_ID} className="text-body3 text-neutral-30">
          {cardCount > 0
            ? `모은 카드 ${cardCount}장과 모든 기록이 삭제되고,`
            : "모든 기록이 삭제되고,"}
          <br />
          다시 되돌릴 수 없어요.
        </p>
        {error && (
          <p role="alert" className="mt-1 text-label2 text-status-danger">
            {error}
          </p>
        )}
      </div>
      <div className="mt-4 flex gap-2">
        <Button
          type="button"
          variant="neutral"
          className="flex-1"
          disabled={isPending}
          onClick={handleClose}
        >
          취소
        </Button>
        <Button
          type="button"
          className="flex-1"
          disabled={isPending}
          onClick={handleWithdraw}
        >
          {isPending ? "탈퇴하는 중" : "탈퇴"}
        </Button>
      </div>
    </Dialog>
  );
};

export default WithdrawDialog;
