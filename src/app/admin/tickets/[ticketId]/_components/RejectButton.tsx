"use client";

import { unstable_rethrow } from "next/navigation";
import { useId, useState, useTransition } from "react";
import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";
import { REJECT_REASONS, type RejectReason } from "@/constants/ticket-review";
import { getActionErrorMessage } from "@/lib/action-error";
import { rejectTicket } from "../../actions";

interface RejectButtonProps {
  ticketId: string;
  /** 승인을 처리하는 중 */
  disabled: boolean;
}

/** 반려: 이유를 골라야 눌림 (이유가 회원 알림에 그대로 나감) */
const RejectButton = ({ ticketId, disabled }: RejectButtonProps) => {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<RejectReason | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const reject = () => {
    if (!reason) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await rejectTicket({ ticketId, reason });
        setError(result.error);
      } catch (caught) {
        unstable_rethrow(caught);
        setError(getActionErrorMessage(caught));
      }
    });
  };

  return (
    <>
      <Button
        type="button"
        variant="neutral"
        disabled={disabled}
        className="flex-1 shrink"
        onClick={() => setOpen(true)}
      >
        반려하기
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        labelledBy={`${id}-title`}
        describedBy={`${id}-description`}
      >
        <h2 id={`${id}-title`} className="text-center text-heading3">
          왜 반려하나요?
        </h2>
        <p
          id={`${id}-description`}
          className="mt-2 text-center text-body2 break-keep text-neutral-15"
        >
          고른 이유가 회원 알림에 그대로 나가요. 회원은 같은 티켓으로 다시
          시도할 수 있어요.
        </p>
        <div
          role="radiogroup"
          aria-labelledby={`${id}-title`}
          className="mt-4 flex flex-col gap-1"
        >
          {REJECT_REASONS.map((item) => (
            <label
              key={item.value}
              className="flex h-11 cursor-pointer items-center gap-3 rounded-lg px-2 text-body1 hover:bg-neutral-75"
            >
              <input
                type="radio"
                name={`${id}-reason`}
                checked={reason === item.value}
                onChange={() => setReason(item.value)}
                className="size-4 accent-primary-50"
              />
              {item.label}
            </label>
          ))}
        </div>
        {error && (
          <p role="alert" className="mt-2 text-label3 text-red-30">
            {error}
          </p>
        )}
        <div className="mt-5 flex gap-2">
          <Button
            type="button"
            variant="neutral"
            className="shrink"
            onClick={() => setOpen(false)}
          >
            취소
          </Button>
          <Button
            type="button"
            variant={!reason || isPending ? "disable" : "primary"}
            disabled={!reason || isPending}
            className="shrink"
            onClick={reject}
          >
            {isPending ? "반려하는 중" : "반려하기"}
          </Button>
        </div>
      </Dialog>
    </>
  );
};

export default RejectButton;
