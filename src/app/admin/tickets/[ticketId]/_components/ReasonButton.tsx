"use client";

import { unstable_rethrow } from "next/navigation";
import { useId, useState, useTransition } from "react";
import type { AdminActionResult } from "@/app/admin/_data/run-admin-action";
import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";
import { getActionErrorMessage } from "@/lib/action-error";

interface ReasonButtonProps {
  label: string;
  pendingLabel: string;
  title: string;
  /** 누르면 회원에게 어떤 일이 생기는지 */
  description: string;
  reasons: readonly { value: string; label: string }[];
  /** 서버 액션 (티켓 id · 이유) */
  action: (input: {
    ticketId: string;
    reason: string;
  }) => Promise<AdminActionResult>;
  ticketId: string;
  disabled?: boolean;
  className?: string;
}

/** 이유를 골라야 처리되는 버튼 (반려 · 인증 취소). 이유가 회원 알림에 그대로 나감 */
const ReasonButton = ({
  label,
  pendingLabel,
  title,
  description,
  reasons,
  action,
  ticketId,
  disabled = false,
  className,
}: ReasonButtonProps) => {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const submit = () => {
    if (!reason) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await action({ ticketId, reason });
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
        className={className}
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        labelledBy={`${id}-title`}
        describedBy={`${id}-description`}
      >
        <h2 id={`${id}-title`} className="text-center text-heading3">
          {title}
        </h2>
        <p
          id={`${id}-description`}
          className="mt-2 text-center text-body2 break-keep text-neutral-15"
        >
          {description}
        </p>
        <div
          role="radiogroup"
          aria-labelledby={`${id}-title`}
          className="mt-4 flex flex-col gap-1"
        >
          {reasons.map((item) => (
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
            닫기
          </Button>
          <Button
            type="button"
            variant={!reason || isPending ? "disable" : "primary"}
            disabled={!reason || isPending}
            className="shrink"
            onClick={submit}
          >
            {isPending ? pendingLabel : label}
          </Button>
        </div>
      </Dialog>
    </>
  );
};

export default ReasonButton;
