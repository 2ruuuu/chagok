"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { type ReactNode, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import type { AuthActionResult } from "@/app/(auth)/actions";
import { callAction } from "@/app/(auth)/call-action";
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  passwordRules,
  type SetPasswordInput,
  setPasswordSchema,
} from "@/app/(auth)/schemas";
import CheckIcon from "@/assets/icons/check.svg";
import CheckActiveIcon from "@/assets/icons/check-active.svg";
import BottomCta from "@/components/bottom-cta/BottomCta";
import Button from "@/components/button/Button";
import PasswordInput from "@/components/password-input/PasswordInput";
import { cn } from "@/lib/cn";

type SetPasswordOutput = z.output<typeof setPasswordSchema>;

/** 입력하는 동안 보여줄 규칙. 스키마와 같은 passwordRules 함수로 판단 */
const RULES = [
  {
    key: "length",
    label: `${MIN_PASSWORD_LENGTH}~${MAX_PASSWORD_LENGTH}자`,
    test: passwordRules.length,
  },
  {
    key: "numberAndSpecial",
    label: "숫자, 특수문자 포함",
    test: passwordRules.numberAndSpecial,
  },
];

interface RuleItemProps {
  passed: boolean;
  label: string;
}

/** 규칙 충족 여부 한 줄 (체크 아이콘 + 문구) */
const RuleItem = ({ passed, label }: RuleItemProps) => (
  <li
    className={cn(
      "flex items-center gap-1 text-label3 font-medium transition-colors",
      passed ? "text-blue-50" : "text-neutral-40",
    )}
  >
    {/* svg는 색이 파일에 고정돼 있어서 충족 여부에 따라 파일을 바꿔 씀 */}
    <Image
      src={passed ? CheckActiveIcon : CheckIcon}
      alt=""
      aria-hidden
      className="size-4"
    />
    {label}
    <span className="sr-only">{passed ? "충족" : "미충족"}</span>
  </li>
);

interface PasswordFormProps {
  title: ReactNode;
  submitLabel: string;
  /** 비밀번호를 저장하는 서버 액션. 성공하면 액션이 다음 화면으로 redirect */
  action: (values: SetPasswordInput) => Promise<AuthActionResult>;
}

/** 새 비밀번호 + 확인 입력 (가입 /signup/password · 재설정 /find-password/password 공통) */
const PasswordForm = ({ title, submitLabel, action }: PasswordFormProps) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, touchedFields, isValid, isSubmitting },
  } = useForm<SetPasswordInput, unknown, SetPasswordOutput>({
    resolver: zodResolver(setPasswordSchema), // 서버와 같은 스키마로 검증
    mode: "onTouched",
    defaultValues: { password: "", passwordCheck: "" },
  });

  // watch() 대신 useWatch: React Compiler와 함께 써도 값 변경이 반영됨
  const [password, passwordCheck] = useWatch({
    control,
    name: ["password", "passwordCheck"],
  });
  const [serverError, setServerError] = useState<string | null>(null);

  // 확인 칸에 입력이 있고 비밀번호와 같을 때만 일치
  const isMatched = passwordCheck.length > 0 && password === passwordCheck;

  // 불일치 에러("비밀번호가 일치하지 않아요.")는 확인 칸을 한 번 입력하고 나간 뒤부터 보여줌.
  // 비밀번호 칸을 고치면 deps로 확인 칸도 검사되는데, 확인 칸을 아직 안 건드렸을 때 미리 빨갛게 되지 않게 함
  const passwordCheckError =
    touchedFields.passwordCheck && passwordCheck.length > 0
      ? errors.passwordCheck?.message
      : undefined;

  // 성공하면 액션이 다음 화면으로 redirect → 돌아오는 값이 없을 수 있음
  const onSubmit = async (values: SetPasswordOutput) => {
    setServerError(null);
    const result = await callAction(() => action(values));
    if (result?.error) {
      setServerError(result.error);
    }
  };

  const canSubmit = isValid && !isSubmitting;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-1 flex-col justify-between pt-10"
    >
      <div className="flex flex-col gap-6">
        <h1 className="text-heading1">{title}</h1>
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-2">
            {/* maxLength를 쓰지 않음: 긴 비밀번호를 붙여넣으면 말없이 잘려 저장됨 -> 길이는 규칙 표시와 스키마로 막음 */}
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder="8자 이상의 비밀번호"
              labelText="비밀번호"
              {...register("password", {
                // 비밀번호를 고치면 확인 칸의 일치 여부도 다시 검사
                deps: "passwordCheck",
              })}
            />
            <ul className="flex gap-2 px-1">
              {RULES.map((rule) => (
                <RuleItem
                  key={rule.key}
                  passed={rule.test(password)}
                  label={rule.label}
                />
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2">
            <PasswordInput
              id="passwordCheck"
              autoComplete="new-password"
              placeholder="8자 이상의 비밀번호"
              labelText="비밀번호 확인"
              {...register("passwordCheck")}
              error={passwordCheckError}
            />
            {/* 불일치 에러가 뜨면 같은 뜻이라 규칙 줄은 숨김 */}
            {!passwordCheckError && (
              <ul className="flex px-1">
                <RuleItem passed={isMatched} label="비밀번호 일치" />
              </ul>
            )}
          </div>
        </div>
      </div>
      <BottomCta>
        {serverError && (
          <p role="alert" className="text-center text-body3 text-status-danger">
            {serverError}
          </p>
        )}
        <Button
          type="submit"
          variant={canSubmit ? "primary" : "disable"}
          disabled={!canSubmit}
        >
          {submitLabel}
        </Button>
      </BottomCta>
    </form>
  );
};

export default PasswordForm;
