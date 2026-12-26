"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";
import { getActionErrorMessage } from "@/lib/action-error";
import { leaveEditToast } from "@/lib/cards/edit-toast";
import { trashCard } from "../actions";

const TITLE_ID = "delete-card-dialog-title";
const DESC_ID = "delete-card-dialog-desc";

/**
 * 보던 목록(컬렉션 연도 · 정렬, 알림)으로. 링크로 바로 들어와 이전 화면이 없으면 컬렉션으로 replace
 * 뒤로 가면 Next가 저장해 둔 화면(지운 카드가 있는 목록)을 보여줘서, 도착한 뒤 새로 불러옴
 */
const leaveDeletedCard = (router: ReturnType<typeof useRouter>) => {
  if (window.history.length > 1) {
    window.addEventListener("popstate", () => router.refresh(), { once: true });
    router.back();
  } else {
    router.replace("/collection");
    router.refresh();
  }
};

interface DeleteCardDialogProps {
  cardId: string;
  open: boolean;
  onClose: () => void;
}

/** 카드 삭제 확인 창: [삭제하기] -> 휴지통으로 옮기고 보던 목록으로 (안내는 거기서, 실패하면 창 안에 안내) */
const DeleteCardDialog = ({ cardId, open, onClose }: DeleteCardDialogProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // 지운 뒤 화면을 떠날 때까지 버튼 잠금
  const [deleted, setDeleted] = useState(false);
  const locked = isPending || deleted;

  const handleClose = () => {
    if (locked) return;
    setError(null);
    onClose();
  };

  const handleDelete = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await trashCard(cardId);
        if (result.error) {
          setError(result.error);
          return;
        }
        setDeleted(true);
        leaveEditToast(cardId, "카드를 휴지통으로 옮겼어요.");
        leaveDeletedCard(router);
      } catch (error) {
        unstable_rethrow(error); // 로그인이 풀렸으면 redirect가 에러로 옴
        setError(getActionErrorMessage(error));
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
      <div className="text-center text-body2">
        <h2 id={TITLE_ID}>카드를 삭제할까요?</h2>
        <p id={DESC_ID}>삭제한 카드는 30일 동안 휴지통에 보관돼요.</p>
        {error && (
          <p role="alert" className="mt-2 text-label2 text-status-danger">
            {error}
          </p>
        )}
      </div>
      <div className="mt-4 flex gap-2">
        <Button
          type="button"
          variant="neutral"
          className="flex-1"
          disabled={locked}
          onClick={handleClose}
        >
          취소
        </Button>
        <Button
          type="button"
          className="flex-1"
          disabled={locked}
          onClick={handleDelete}
        >
          삭제하기
        </Button>
      </div>
    </Dialog>
  );
};

export default DeleteCardDialog;
