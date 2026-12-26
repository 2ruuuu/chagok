"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Button from "@/components/button/Button";
import { chipVariants } from "@/components/chip/chipVariants";
import FixedCta from "@/components/fixed-cta/FixedCta";
import Toast from "@/components/toast/Toast";
import { getActionErrorMessage } from "@/lib/action-error";
import { leaveEditToast } from "@/lib/cards/edit-toast";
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
 * 내용 · 이메일이 다 맞아야 [보내기]가 켜짐, 보내면 들어온 화면(설정 · 티켓 인증)으로 돌아가고 안내는 거기서 (ReturnToast)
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

  const router = useRouter();
  // 보낸 뒤 화면이 바뀌기 전에 한 번 더 보내지 않게
  const [sent, setSent] = useState(false);
  // 보내는 중에 뒤로가기로 나갔는지 (나갔으면 한 번 더 뒤로 가지 않게)
  const isMounted = useRef(false);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const category = useWatch({ control, name: "category" });
  const body = useWatch({ control, name: "body" }) ?? "";
  const replyEmail = useWatch({ control, name: "replyEmail" }) ?? "";
  // 버튼은 입력할 때마다 바로 켜고 끔 (isValid는 blur 뒤에야 바뀌어서 같이 봄)
  const canSubmit =
    (isValid ||
      inquirySchema.safeParse({ category, body, replyEmail }).success) &&
    !isSubmitting &&
    !sent;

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
    try {
      const { error } = await sendInquiry(values);
      if (error) {
        showToast(error);
        return;
      }
      if (!isMounted.current) return;
      setSent(true);
      leaveEditToast(null, "문의를 보냈어요");
      // 설정으로 replace하면 방문 기록에 설정이 두 번 남아서 뒤로가기를 두 번 눌러야 함
      if (window.history.length > 1) router.back();
      else router.replace("/settings");
    } catch (caught) {
      unstable_rethrow(caught); // 로그인이 풀렸으면 redirect가 에러로 옴
      showToast(getActionErrorMessage(caught));
    }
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
      className="flex flex-1 flex-col pt-7.5"
    >
      <fieldset>
        <legend
          id={CATEGORY_LABEL_ID}
          className="px-2.5 text-body1 font-semibold text-neutral-15 md:text-heading3"
        >
          문의 유형
        </legend>
        <div
          role="radiogroup"
          aria-labelledby={CATEGORY_LABEL_ID}
          className="mt-5 flex flex-wrap gap-2"
        >
          {INQUIRY_CATEGORIES.map((item) => {
            const selected = item.value === category;
            return (
              <label
                key={item.value}
                className={cn(
                  chipVariants({ selected }),
                  "relative has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-40",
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

      <div className="mt-5 flex flex-col md:mt-8">
        <label
          htmlFor={BODY_ID}
          className="px-2.5 text-body1 font-semibold text-neutral-15 md:text-heading3"
        >
          문의 내용
        </label>
        <div
          className={cn(
            "relative mt-5 h-50 rounded-lg border bg-common-0/10 md:h-60",
            errors.body
              ? "border-status-danger"
              : "border-line-normal focus-within:border-neutral-30",
          )}
        >
          {/* maxLength: 최대 글자 수를 넘으면 입력이 막힘 */}
          {/* 아래 투명 테두리: 글이 길어져도 글자 수 자리까지 내려오지 않게 (padding은 글과 같이 스크롤됨) */}
          <textarea
            id={BODY_ID}
            maxLength={INQUIRY_MAX_LENGTH}
            placeholder="불편했던 점이나 궁금한 점을 자세히 적어 주세요."
            aria-invalid={errors.body ? true : undefined}
            aria-describedby={errors.body ? `${BODY_ID}-error` : undefined}
            {...bodyField}
            className="size-full resize-none rounded-lg bg-transparent px-3.75 border-b-36 border-transparent pt-3.75 text-label2 font-medium text-label-normal outline-none placeholder:text-neutral-50 md:text-body1 md:font-medium"
          />
          <p
            aria-hidden
            className="pointer-events-none absolute right-3.75 bottom-3.75 text-caption2 text-neutral-20"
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

      <div className="mt-5 flex flex-col md:mt-8">
        <label
          htmlFor={EMAIL_ID}
          className="px-2.5 text-body1 font-semibold text-neutral-15 md:text-heading3"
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
          className={cn(
            "mt-5 h-12 w-full rounded-lg border bg-common-0/10 px-3.75 text-label2 font-medium text-label-normal outline-none md:text-body1 md:font-medium placeholder:text-neutral-50",
            errors.replyEmail
              ? "border-status-danger"
              : "border-line-normal focus:border-neutral-30",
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
            className="mt-2.5 px-0.5 text-caption1 text-neutral-40 md:text-label2"
          >
            답변은 영업일 기준 2~3일 안에 이메일로 보내드려요.
          </p>
        )}
      </div>

      {/* 아래 고정 버튼에 마지막 칸이 가리지 않게 버튼 높이만큼 비움 */}
      <div aria-hidden className="h-24 shrink-0" />
      <FixedCta>
        <Button
          variant={canSubmit ? "primary" : "disable"}
          disabled={!canSubmit}
        >
          보내기
        </Button>
      </FixedCta>

      <Toast
        message={toastMessage}
        className="fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-5"
      />
    </form>
  );
};

export default ContactForm;
