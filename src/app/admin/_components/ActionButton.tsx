"use client";

import { unstable_rethrow } from "next/navigation";
import { useId, useState, useTransition } from "react";
import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";
import { getActionErrorMessage } from "@/lib/action-error";
import type { AdminActionResult } from "../_data/run-admin-action";

interface ActionButtonProps {
  /** 서버 액션 (인자는 bind로 미리 넣어서) */
  action: () => Promise<AdminActionResult>;
  label: string;
  /** 누르면 한 번 더 물어봄 (회원에게 바로 보이는 일 · 되돌릴 수 없는 일) */
  confirm?: { title: string; description: string };
  variant?: "primary" | "neutral";
}

/** 누르면 바로 처리하는 버튼 (횟수 초기화 · 문의 처리 · 리뷰 가리기 등). 실패하면 아래에 이유 */
const ActionButton = ({
  action,
  label,
  confirm,
  variant = "neutral",
}: ActionButtonProps) => {
  const id = useId();
  const [isPending, startTransition] = useTransition();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = () => {
    setAsking(false);
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        setError(result.error);
      } catch (caught) {
        unstable_rethrow(caught);
        setError(getActionErrorMessage(caught));
      }
    });
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        type="button"
        size="sm"
        variant={isPending ? "disable" : variant}
        disabled={isPending}
        onClick={() => (confirm ? setAsking(true) : run())}
      >
        {isPending ? "처리하는 중" : label}
      </Button>
      {error && (
        <p role="alert" className="text-label3 text-red-30">
          {error}
        </p>
      )}
      {confirm && (
        <Dialog
          open={asking}
          onClose={() => setAsking(false)}
          labelledBy={`${id}-title`}
          describedBy={`${id}-description`}
        >
          <h2 id={`${id}-title`} className="text-center text-heading3">
            {confirm.title}
          </h2>
          <p
            id={`${id}-description`}
            className="mt-2 text-center text-body2 break-keep text-neutral-15"
          >
            {confirm.description}
          </p>
          <div className="mt-6 flex gap-2">
            <Button
              type="button"
              variant="neutral"
              className="shrink"
              onClick={() => setAsking(false)}
            >
              취소
            </Button>
            <Button type="button" className="shrink" onClick={run}>
              {label}
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
};

export default ActionButton;
