"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { useVerifyStore } from "@/app/verify/_stores/useVerifyStore";
import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";
import { withdraw } from "../actions";

const TITLE_ID = "withdraw-dialog-title";
const DESC_ID = "withdraw-dialog-desc";

/**
 * 연결된 계정 맨 아래 탈퇴하기: 누르면 확인 창 -> [탈퇴하기] -> 계정 삭제 -> 랜딩 (실패하면 창 안에 안내).
 * TODO: 확인 창 시안 없음 (로그아웃 확인 창과 같은 모양)
 */
const WithdrawButton = () => {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (isPending) return;
    setError(null);
    setOpen(false);
  };

  const handleWithdraw = () => {
    setError(null);
    // 작성 중이던 인증도 같이 비움 (로그아웃과 같음)
    useVerifyStore.getState().reset();
    startTransition(async () => {
      try {
        const result = await withdraw();
        setError(result.error);
      } catch (caught) {
        // 성공하면 액션의 redirect가 에러로 옴 -> 그대로 넘겨야 이동함. 남는 건 연결 끊김 같은 진짜 실패
        unstable_rethrow(caught);
        setError("탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.");
      }
    });
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="mt-6 cursor-pointer self-center rounded-xs px-3 py-2 text-body2 text-neutral-40 underline outline-none focus-visible:outline-2 focus-visible:outline-primary-40 md:text-body1"
      >
        탈퇴하기
      </button>

      <Dialog
        open={open}
        onClose={handleClose}
        labelledBy={TITLE_ID}
        describedBy={DESC_ID}
      >
        <div className="flex flex-col gap-1 pt-1 text-center">
          <h2 id={TITLE_ID} className="text-body2 font-medium">
            정말 탈퇴할까요?
          </h2>
          <p id={DESC_ID} className="text-body3 text-neutral-30">
            모은 카드와 관람평, 프로필이 모두 삭제되고
            <br />
            되돌릴 수 없어요. 이미 인증한 티켓은
            <br />
            다시 가입해도 인증되지 않을 수 있어요.
          </p>
          {error && (
            <p role="alert" className="mt-1 text-label2 text-status-danger">
              {error}
            </p>
          )}
        </div>
        <div className="mt-4 flex gap-2.5">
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
            {isPending ? "탈퇴하는 중" : "탈퇴하기"}
          </Button>
        </div>
      </Dialog>
    </>
  );
};

export default WithdrawButton;
