"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { unstable_rethrow } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { INPUT_CLASS, INPUT_ERROR_CLASS } from "@/app/admin/_constants";
import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";
import { getActionErrorMessage } from "@/lib/action-error";
import { cn } from "@/lib/cn";
import { saveNotice } from "../actions";
import {
  NOTICE_BODY_MAX,
  NOTICE_TITLE_MAX,
  type NoticeInput,
  type NoticeOutput,
  noticeSchema,
} from "../schemas";

interface NoticeFormProps {
  /** 고치는 공지. 새로 쓰면 없음 */
  notice?: { id: string; title: string; body: string };
}

/** 공지 쓰기 · 고치기. 새 공지는 회원 모두에게 바로 보여서 올리기 전에 한 번 더 물어봄 */
const NoticeForm = ({ notice }: NoticeFormProps) => {
  const id = useId();
  const [asking, setAsking] = useState<NoticeOutput | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    clearErrors,
    formState: { errors },
  } = useForm<NoticeInput, unknown, NoticeOutput>({
    resolver: zodResolver(noticeSchema),
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: {
      noticeId: notice?.id ?? null,
      title: notice?.title ?? "",
      body: notice?.body ?? "",
    },
  });

  const save = (values: NoticeOutput) => {
    setAsking(null);
    setSubmitError(null);
    startTransition(async () => {
      try {
        const { error } = await saveNotice(values);
        setSubmitError(error);
      } catch (caught) {
        unstable_rethrow(caught);
        setSubmitError(getActionErrorMessage(caught));
      }
    });
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) =>
        notice ? save(values) : setAsking(values),
      )}
      className="flex flex-col gap-5"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-title`} className="text-label2">
          제목
        </label>
        <input
          id={`${id}-title`}
          maxLength={NOTICE_TITLE_MAX}
          placeholder="알림 화면 한 줄에 보이는 글"
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title ? `${id}-title-error` : undefined}
          {...register("title", { onChange: () => clearErrors("title") })}
          className={cn(INPUT_CLASS, errors.title && INPUT_ERROR_CLASS)}
        />
        {errors.title && (
          <p
            id={`${id}-title-error`}
            role="alert"
            className="text-label3 text-red-30"
          >
            {errors.title.message}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-body`} className="text-label2">
          내용
        </label>
        <textarea
          id={`${id}-body`}
          maxLength={NOTICE_BODY_MAX}
          placeholder="줄바꿈은 그대로 보여요"
          aria-invalid={errors.body ? true : undefined}
          aria-describedby={errors.body ? `${id}-body-error` : undefined}
          {...register("body", { onChange: () => clearErrors("body") })}
          className={cn(
            INPUT_CLASS,
            "h-80 resize-y py-2.5",
            errors.body && INPUT_ERROR_CLASS,
          )}
        />
        {errors.body && (
          <p
            id={`${id}-body-error`}
            role="alert"
            className="text-label3 text-red-30"
          >
            {errors.body.message}
          </p>
        )}
      </div>
      {submitError && (
        <p role="alert" className="text-label2 text-red-30">
          {submitError}
        </p>
      )}
      <Button
        size="sm"
        variant={isPending ? "disable" : "primary"}
        disabled={isPending}
        className="self-start"
      >
        {isPending ? "저장하는 중" : notice ? "고친 내용 저장" : "공지 올리기"}
      </Button>

      <Dialog
        open={asking !== null}
        onClose={() => setAsking(null)}
        labelledBy={`${id}-ask-title`}
        describedBy={`${id}-ask-description`}
      >
        <h2 id={`${id}-ask-title`} className="text-center text-heading3">
          공지를 올릴까요?
        </h2>
        <p
          id={`${id}-ask-description`}
          className="mt-2 text-center text-body2 break-keep text-neutral-15"
        >
          모든 회원의 알림 화면에 바로 보이고 종에 빨간 점이 떠요.
        </p>
        <div className="mt-6 flex gap-2">
          <Button
            type="button"
            variant="neutral"
            className="shrink"
            onClick={() => setAsking(null)}
          >
            취소
          </Button>
          <Button
            type="button"
            className="shrink"
            onClick={() => asking && save(asking)}
          >
            올리기
          </Button>
        </div>
      </Dialog>
    </form>
  );
};

export default NoticeForm;
