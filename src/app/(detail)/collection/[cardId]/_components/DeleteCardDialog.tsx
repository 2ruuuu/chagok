"use client";

import { useState, useTransition } from "react";
import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";
import { trashCard } from "../actions";

const TITLE_ID = "delete-card-dialog-title";
const DESC_ID = "delete-card-dialog-desc";

interface DeleteCardDialogProps {
  cardId: string;
  open: boolean;
  onClose: () => void;
}

/** 카드 삭제 확인 창: [삭제하기] -> 휴지통으로 옮기고 컬렉션으로 (실패하면 창 안에 안내) */
const DeleteCardDialog = ({ cardId, open, onClose }: DeleteCardDialogProps) => {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (isPending) return;
    setError(null);
    onClose();
  };

  const handleDelete = () => {
    setError(null);
    startTransition(async () => {
      // 성공하면 서버 액션이 컬렉션으로 redirect
      const result = await trashCard(cardId);
      if (result?.error) setError(result.error);
    });
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      labelledBy={TITLE_ID}
      describedBy={DESC_ID}
    >
      <div className="pt-3 text-center text-body1 font-medium">
        <h2 id={TITLE_ID}>카드를 삭제할까요?</h2>
        <p id={DESC_ID}>삭제한 카드는 30일 동안 휴지통에 보관돼요.</p>
        {error && (
          <p role="alert" className="mt-2 text-label2 text-status-danger">
            {error}
          </p>
        )}
      </div>
      <div className="mt-6 flex gap-2.5">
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
          onClick={handleDelete}
        >
          삭제하기
        </Button>
      </div>
    </Dialog>
  );
};

export default DeleteCardDialog;
