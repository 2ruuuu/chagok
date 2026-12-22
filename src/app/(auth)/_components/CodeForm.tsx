"use client";

import {
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
  useRef,
  useState,
} from "react";
import type { AuthActionResult } from "@/app/(auth)/actions";
import { callAction } from "@/app/(auth)/call-action";
import {
  type CodePurpose,
  clearCodeSentAt,
  readCodeSentAt,
  saveCodeSentAt,
} from "@/app/(auth)/code-sent-at";
import {
  EMAIL_CODE_EXPIRES_IN,
  EMAIL_CODE_LENGTH,
  EMAIL_CODE_RESEND_COOLDOWN,
} from "@/app/(auth)/schemas";
import BottomCta from "@/components/bottom-cta/BottomCta";
import Button from "@/components/button/Button";
import TextInput from "@/components/text-input/TextInput";
import Toast from "@/components/toast/Toast";
import { formatMinutesSeconds, useCountdown } from "@/hooks/useCountdown";
import CodeHelpSheet from "./CodeHelpSheet";

const CODE_INPUT_ID = "code";

const TOAST_DURATION_MS = 2000;
const RESEND_LABEL = "인증번호 재전송";

interface CodeFormProps {
  purpose: CodePurpose;
  /** 인증번호를 보낸 이메일 */
  email: string;
  title: ReactNode;
  /** 제목 아래 안내 */
  description?: ReactNode;
  submitLabel: string;
  /** 도움말 시트의 [이메일 다시 입력하기]로 돌아갈 화면 */
  reenterPath: string;
  verify: (code: string) => Promise<AuthActionResult>;
  resend: () => Promise<AuthActionResult>;
  /** 인증 성공 후 다음 화면으로 이동 (이동할 때까지 입력은 잠겨 있음) */
  onVerified: () => void;
}

/** 이메일로 받은 인증번호 입력 (가입 /signup/verify · 재설정 /find-password/verify 공통) */
const CodeForm = ({
  purpose,
  email,
  title,
  description,
  submitLabel,
  reenterPath,
  verify,
  resend,
  onVerified,
}: CodeFormProps) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [resending, setResending] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // 번호를 보낸 시각부터 유효시간·재전송 대기시간을 셈 (기록이 없으면 화면에 들어온 순간부터)
  const getSentAt = () => readCodeSentAt(purpose, email);
  const expiry = useCountdown(EMAIL_CODE_EXPIRES_IN, getSentAt);
  const cooldown = useCountdown(EMAIL_CODE_RESEND_COOLDOWN, getSentAt);

  const isComplete = code.length === EMAIL_CODE_LENGTH;
  const canSubmit = isComplete && !expiry.isExpired && !verifying && !verified;
  const canResend = cooldown.isExpired && !resending && !verifying && !verified;

  const showToast = (message: string) => {
    // 이전 토스트의 타이머가 새 메시지를 일찍 지우지 않도록 정리
    clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = setTimeout(
      () => setToastMessage(null),
      TOAST_DURATION_MS,
    );
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCode(event.target.value.replace(/\D/g, "").slice(0, EMAIL_CODE_LENGTH));
    setError(null);
  };

  // 인증번호 확인 → 성공하면 쓰는 쪽에서 다음 화면으로
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    setVerifying(true);
    const result = await callAction(() => verify(code));
    if (result.error) {
      setError(result.error);
      setVerifying(false);
      return;
    }

    clearCodeSentAt(purpose, email);
    setVerified(true);
    onVerified();
  };

  // 재전송: 같은 이메일로 다시 발송 → 타이머·입력 초기화
  const handleResend = async () => {
    if (!canResend) {
      return;
    }

    setResending(true);
    const result = await callAction(resend);
    setResending(false);

    if (result.error) {
      showToast(result.error);
      return;
    }

    saveCodeSentAt(purpose, email);
    expiry.restart();
    cooldown.restart();
    setCode("");
    setError(null);
    showToast("인증번호를 다시 보냈어요.");
  };

  const inputError =
    error ??
    (expiry.isExpired
      ? `인증번호가 만료됐어요. [${RESEND_LABEL}]을 눌러 주세요.`
      : undefined);

  return (
    <>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-1 flex-col justify-between pt-10"
      >
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2.5">
            <h1 className="text-heading1">{title}</h1>
            {description}
          </div>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <label
                htmlFor={CODE_INPUT_ID}
                className="text-body3 text-neutral-5"
              >
                인증번호
              </label>
              <div className="flex items-start gap-2.5">
                <div className="flex-1">
                  <TextInput
                    id={CODE_INPUT_ID}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="\d*"
                    // maxLength를 쓰면 "123 456"을 붙여넣을 때 뒤가 잘림 -> 숫자만 남기고 자르는 건 handleChange에서
                    placeholder={`${EMAIL_CODE_LENGTH}자리 입력`}
                    value={code}
                    onChange={handleChange}
                    disabled={verified}
                    error={inputError}
                    autoFocus
                    suffix={
                      <span className="text-body3 tabular-nums text-common-0">
                        {formatMinutesSeconds(expiry.remaining)}
                      </span>
                    }
                  />
                </div>
                <Button
                  type="button"
                  variant={canResend ? "light" : "disable"}
                  disabled={!canResend}
                  onClick={handleResend}
                  aria-label={
                    cooldown.isExpired
                      ? RESEND_LABEL
                      : `${RESEND_LABEL}, ${cooldown.remaining}초 후 가능`
                  }
                  // 남은 초 ↔ 글자로 바뀔 때 입력칸 폭이 흔들리지 않게 폭 고정
                  className="w-24.25 rounded-md px-0 text-label3 tabular-nums"
                >
                  {cooldown.isExpired
                    ? RESEND_LABEL
                    : `${cooldown.remaining}초`}
                </Button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="cursor-pointer self-start px-0.5 text-label3 text-common-0 underline underline-offset-2"
            >
              인증번호가 오지 않나요?
            </button>
          </div>
        </div>
        <BottomCta>
          <div className="relative">
            <Toast
              message={toastMessage}
              className="pointer-events-none absolute inset-x-0 bottom-full mb-3 flex justify-center"
            />
            <Button
              type="submit"
              variant={canSubmit ? "primary" : "disable"}
              disabled={!canSubmit}
            >
              {submitLabel}
            </Button>
          </div>
        </BottomCta>
      </form>

      <CodeHelpSheet
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        email={email}
        reenterPath={reenterPath}
        resendLabel={RESEND_LABEL}
      />
    </>
  );
};

export default CodeForm;
