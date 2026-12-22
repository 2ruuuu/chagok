"use client";

import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";

const TITLE_ID = "verify-expired-title";
const DESC_ID = "verify-expired-desc";

interface ExpiredDialogProps {
  open: boolean;
  /** 쓰던 별점 · 리뷰 · 메모가 남아 있는지 */
  hasSaved: boolean;
  onClose: () => void;
}

/** 30분이 지나 시작 화면으로 돌아왔을 때 알려 주는 창 (ticket-verify.md "중간에 나갔을 때") */
const ExpiredDialog = ({ open, hasSaved, onClose }: ExpiredDialogProps) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      labelledBy={TITLE_ID}
      describedBy={DESC_ID}
    >
      <div className="text-center text-body2">
        <h2 id={TITLE_ID}>인증 시간이 지났어요</h2>
        <p id={DESC_ID}>
          {hasSaved ? (
            <>
              같은 티켓을 다시 인증하면
              <br />
              쓰던 내용을 이어서 쓸 수 있어요.
            </>
          ) : (
            "티켓을 다시 인증해 주세요."
          )}
        </p>
      </div>
      <Button type="button" className="mt-4" onClick={onClose}>
        확인
      </Button>
    </Dialog>
  );
};

export default ExpiredDialog;
