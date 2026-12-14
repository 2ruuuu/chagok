"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Button from "@/components/button/Button";
import Toast from "@/components/toast/Toast";
import { cn } from "@/lib/cn";
import { sendInquiry } from "../actions";
import {
  INQUIRY_CATEGORIES,
  INQUIRY_MAX_LENGTH,
  type InquiryInput,
  type InquiryOutput,
  inquirySchema,
} from "../schemas";

const TOAST_DURATION_MS = 2000;
const CATEGORY_LABEL_ID = "inquiry-category-label";
const BODY_ID = "inquiry-body";
const EMAIL_ID = "inquiry-email";
const EMAIL_HELP_ID = "inquiry-email-help";

interface ContactFormProps {
  /** 로그인 이메일 (없으면 빈 칸, 사용자가 고칠 수 있음) */
  defaultEmail: string;
}

/**
 * 문의하기 폼: 유형(칩 4개, 하나만) · 내용(최대 500자) · 답변 받을 이메일 + 아래 고정 [보내기].
 * 내용 · 이메일이 다 맞아야 [보내기]가 켜짐, 보내면 설정으로 (서버 액션이 redirect)
 */
const ContactForm = ({ defaultEmail }: ContactFormProps) => {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    clearErrors,
    formState: { errors, isValid, isSubmitting },
  } = useForm<InquiryInput, unknown, InquiryOutput>({
    resolver: zodResolver(inquirySchema), // 서버와 같은 스키마로 검증
    // 한글 입력 중에는 규칙에 걸리므로 포커스가 빠질 때 검사 (입력하면 에러 지움)
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: { category: "usage", body: "", replyEmail: defaultEmail },
  });

  const category = useWatch({ control, name: "category" });
  const body = useWatch({ control, name: "body" }) ?? "";
  const replyEmail = useWatch({ control, name: "replyEmail" }) ?? "";
  // 버튼은 입력할 때마다 바로 켜고 끔 (isValid는 blur 뒤에야 바뀌어서 같이 봄)
  const canSubmit =
    (isValid ||
      inquirySchema.safeParse({ category, body, replyEmail }).success) &&
    !isSubmitting;

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const showToast = (message: string) => {
    clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = setTimeout(
      () => setToastMessage(null),
      TOAST_DURATION_MS,
    );
  };

  const onSubmit = async (values: InquiryOutput) => {
    // 성공하면 서버 액션이 설정으로 redirect
    const result = await sendInquiry(values);
    if (result?.error) showToast(result.error);
  };

  const bodyField = register("body", {
    onChange: () => clearErrors("body"),
  });
  const emailField = register("replyEmail", {
    onChange: () => clearErrors("replyEmail"),
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-1 flex-col pt-6"
    >
      <fieldset>
        <legend
          id={CATEGORY_LABEL_ID}
          className="text-body1 font-semibold md:text-heading3"
        >
          문의 유형
        </legend>
        <div
          role="radiogroup"
          aria-labelledby={CATEGORY_LABEL_ID}
          className="mt-3 flex flex-wrap gap-1.5 md:gap-2"
        >
          {INQUIRY_CATEGORIES.map((item) => {
            const selected = item.value === category;
            return (
              <label
                key={item.value}
                className={cn(
                  "relative flex h-9 cursor-pointer items-center rounded-full border px-3 text-label2 font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-40 md:h-10 md:px-5 md:text-label1",
                  selected
                    ? "border-transparent bg-common-0 text-cool-neutral-90"
                    : "border-line-neutral bg-background-elevated-normal text-label-neutral hover:bg-fill-strong",
                )}
              >
                <input
                  type="radio"
                  name="category"
                  value={item.value}
                  checked={selected}
                  onChange={() =>
                    setValue("category", item.value, { shouldValidate: true })
                  }
                  className="sr-only"
                />
                {item.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-8 flex flex-col">
        <label
          htmlFor={BODY_ID}
          className="text-body1 font-semibold md:text-heading3"
        >
          문의 내용
        </label>
        <div
          className={cn(
            "relative mt-3 h-40 rounded-lg border bg-background-elevated-normal md:h-52",
            errors.body
              ? "border-status-danger"
              : "border-line-alternative focus-within:border-line-normal",
          )}
        >
          {/* maxLength: 최대 글자 수를 넘으면 입력이 막힘 */}
          <textarea
            id={BODY_ID}
            maxLength={INQUIRY_MAX_LENGTH}
            placeholder="불편했던 점이나 궁금한 점을 자세히 적어 주세요."
            aria-invalid={errors.body ? true : undefined}
            aria-describedby={errors.body ? `${BODY_ID}-error` : undefined}
            {...bodyField}
            className="size-full resize-none rounded-lg bg-transparent px-4 pt-4 pb-9 text-body2 text-label-normal outline-none placeholder:text-label-assistive md:text-body1"
          />
          <p
            aria-hidden
            className="pointer-events-none absolute right-4 bottom-3 text-caption2 text-label-alternative"
          >
            {body.length}/{INQUIRY_MAX_LENGTH}
          </p>
        </div>
        {errors.body && (
          <p
            id={`${BODY_ID}-error`}
            role="alert"
            className="mt-1 px-1 text-label3 text-status-danger"
          >
            {errors.body.message}
          </p>
        )}
      </div>

      <div className="mt-8 flex flex-col">
        <label
          htmlFor={EMAIL_ID}
          className="text-body1 font-semibold md:text-heading3"
        >
          답변 받을 이메일
        </label>
        <input
          id={EMAIL_ID}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="example@email.com"
          aria-invalid={errors.replyEmail ? true : undefined}
          aria-describedby={
            errors.replyEmail ? `${EMAIL_ID}-error` : EMAIL_HELP_ID
          }
          {...emailField}
          // text-body1(16px): iOS는 16px보다 작은 입력창에 포커스하면 화면을 확대함
          className={cn(
            "mt-3 h-12 w-full rounded-lg border bg-background-elevated-normal px-4 text-body1 text-label-normal outline-none placeholder:text-label-assistive",
            errors.replyEmail
              ? "border-status-danger"
              : "border-line-alternative focus:border-line-normal",
          )}
        />
        {errors.replyEmail ? (
          <p
            id={`${EMAIL_ID}-error`}
            role="alert"
            className="mt-2 px-1 text-label3 text-status-danger"
          >
            {errors.replyEmail.message}
          </p>
        ) : (
          <p
            id={EMAIL_HELP_ID}
            className="mt-2 text-caption1 text-label-alternative md:text-label2"
          >
            답변은 영업일 기준 2~3일 안에 이메일로 보내드려요.
          </p>
        )}
      </div>

      {/* 아래 고정 버튼에 마지막 칸이 가리지 않게 버튼 높이만큼 비움 */}
      <div aria-hidden className="h-24 shrink-0" />
      <div className="fixed inset-x-0 bottom-0 z-40 bg-linear-to-t from-background-alternative via-background-alternative/90 to-background-alternative/0 px-5 pt-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        {/* 폭은 (sub) 가운데 한 열 내용 폭과 같게: 모바일 390 · 태블릿 560 · 데스크톱 640 */}
        <div className="mx-auto max-w-97.5 md:max-w-140 xl:max-w-160">
          <Button
            variant={canSubmit ? "primary" : "disable"}
            disabled={!canSubmit}
          >
            보내기
          </Button>
        </div>
      </div>

      <Toast
        message={toastMessage}
        className="fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-5"
      />
    </form>
  );
};

export default ContactForm;
