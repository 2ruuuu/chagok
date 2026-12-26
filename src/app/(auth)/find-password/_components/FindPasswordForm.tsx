"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { sendPasswordResetCode } from "@/app/(auth)/actions";
import { callAction } from "@/app/(auth)/call-action";
import { isCodeJustSent, saveCodeSentAt } from "@/app/(auth)/code-sent-at";
import {
  type SendPasswordResetCodeInput,
  sendPasswordResetCodeSchema,
} from "@/app/(auth)/schemas";
import BottomCta from "@/components/bottom-cta/BottomCta";
import Button from "@/components/button/Button";
import TextInput from "@/components/text-input/TextInput";
import Toast from "@/components/toast/Toast";
import { useKeyboardInset } from "@/hooks/useKeyboardInset";

type SendPasswordResetCodeOutput = z.output<typeof sendPasswordResetCodeSchema>;

/** 토스트를 보여준 뒤 인증 화면으로 넘어가기까지 기다리는 시간 */
const TOAST_DELAY_MS = 1000;
/** 화면 위에서 입력칸 아래 안내 두 줄까지 + 간격 + 버튼 + 키보드와의 간격 (px) */
const CONTENT_TO_KEYBOARD = 388;
/** 내용을 올릴 수 있는 최대 거리 (폼 위 여백 pt-10에서 8은 남김) */
const MAX_CONTENT_LIFT = 32;

interface FindPasswordFormProps {
  /** 처음에 채워 둘 이메일 (인증 화면에서 [이메일 다시 입력하기]로 돌아온 경우) */
  defaultEmail: string;
}

const FindPasswordForm = ({ defaultEmail }: FindPasswordFormProps) => {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setFocus,
    clearErrors,
    formState: { errors, isValid, isSubmitting },
  } = useForm<SendPasswordResetCodeInput, unknown, SendPasswordResetCodeOutput>(
    {
      resolver: zodResolver(sendPasswordResetCodeSchema), // 서버와 같은 스키마로 검증
      mode: "onTouched", // 포커스가 빠질 때 처음 검사, 이후엔 입력할 때마다 재검사
      defaultValues: { email: defaultEmail },
    },
  );

  // watch() 대신 useWatch: React Compiler와 함께 써도 값 변경이 반영됨
  const email = useWatch({ control, name: "email" });
  // setError로 넣으면 isValid가 false가 되어 같은 이메일로 다시 못 누름 → 서버 에러는 따로 둠
  const [serverError, setServerError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const keyboardInset = useKeyboardInset();

  // × 지우기: 값·에러를 비우고 다시 입력할 수 있게 포커스
  const clearEmail = () => {
    setValue("email", "");
    clearErrors("email");
    setServerError(null);
    setFocus("email");
  };

  // [인증번호 전송]: 발송 → 토스트 → /find-password/verify
  const onSubmit = async (values: SendPasswordResetCodeOutput) => {
    setServerError(null);
    const verifyPath = `/find-password/verify?${new URLSearchParams(values)}`;
    // 인증 화면에서 돌아와 같은 이메일로 다시 누르면 60초 동안은 못 보냄 -> 받은 번호를 넣을 화면으로 바로
    if (isCodeJustSent("reset", values.email)) {
      router.push(verifyPath);
      return;
    }

    const result = await callAction(() => sendPasswordResetCode(values));
    if (result.error) {
      setServerError(result.error);
      return;
    }
    saveCodeSentAt("reset", values.email);

    // 이동할 때까지 sent를 유지해 다시 누르지 못하게 함
    setSent(true);
    setTimeout(() => router.push(verifyPath), TOAST_DELAY_MS);
  };

  // 지운 직후에는 isValid가 갱신되기 전일 수 있어서 빈 값도 직접 막음
  const canSubmit =
    isValid && email.trim().length > 0 && !isSubmitting && !sent;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-1 flex-col justify-between pt-10"
    >
      {/* 작은 화면은 키보드 위로 올라온 버튼이 안내 글을 반쯤 덮어서, 모자란 만큼 내용을 위로 올림 */}
      <div
        className="flex flex-col gap-6 transition-transform duration-250 ease-out"
        style={
          keyboardInset > 0
            ? {
                transform: `translateY(calc(-1 * clamp(0px, ${CONTENT_TO_KEYBOARD + keyboardInset}px - 100dvh, ${MAX_CONTENT_LIFT}px)))`,
              }
            : undefined
        }
      >
        <div className="flex flex-col gap-2.5">
          <h1 className="text-heading1">
            비밀번호를
            <br />
            재설정할게요
          </h1>
          <p className="text-body2 text-neutral-5">
            가입한 이메일로 인증번호를 보내드려요.
          </p>
        </div>
        <TextInput
          type="email"
          id="email"
          inputMode="email"
          autoComplete="email"
          placeholder="abc@email.com"
          labelText="이메일(아이디)"
          {...register("email", { onChange: () => setServerError(null) })}
          error={errors.email?.message ?? serverError ?? undefined}
          // 아이디 찾기 화면이 없어서 이메일을 잊은 사람도 여기서 확인
          helperText={
            "가입한 이메일이 기억나지 않으면 자주 쓰는 이메일을 넣어 보세요.\n가입한 계정인지 알려드려요."
          }
          onClear={email && !sent ? clearEmail : undefined}
        />
      </div>
      <BottomCta>
        <div className="relative">
          <Toast
            message={sent ? "인증번호를 보냈어요." : null}
            className="pointer-events-none absolute inset-x-0 bottom-full mb-3 flex justify-center"
          />
          <Button
            type="submit"
            variant={canSubmit ? "primary" : "disable"}
            disabled={!canSubmit}
          >
            인증번호 전송
          </Button>
        </div>
      </BottomCta>
    </form>
  );
};

export default FindPasswordForm;
