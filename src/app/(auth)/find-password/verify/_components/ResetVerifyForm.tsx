"use client";

import { useRouter } from "next/navigation";
import CodeForm from "@/app/(auth)/_components/CodeForm";
import {
  sendPasswordResetCode,
  verifyPasswordResetCode,
} from "@/app/(auth)/actions";
import { EMAIL_CODE_LENGTH } from "@/app/(auth)/schemas";

interface ResetVerifyFormProps {
  /** 인증번호를 보낸 이메일 */
  email: string;
}

/** 재설정 인증번호 확인 → /find-password/password */
const ResetVerifyForm = ({ email }: ResetVerifyFormProps) => {
  const router = useRouter();

  return (
    <CodeForm
      email={email}
      title={
        <>
          인증번호를
          <br />
          입력해 주세요
        </>
      }
      description={
        <p className="text-body2 text-neutral-5">
          <strong className="font-semibold break-all text-common-0">
            {email}
          </strong>
          (으)로 보낸
          <br />
          {EMAIL_CODE_LENGTH}자리 번호를 입력해 주세요.
        </p>
      }
      submitLabel="확인"
      resendLabel="인증번호 재전송"
      resendVariant="light"
      // 남은 초 ↔ 글자로 바뀔 때 입력칸 폭이 흔들리지 않게 폭 고정
      resendClassName="w-25 rounded-md px-0 text-label3"
      reenterPath="/find-password"
      verify={(code) => verifyPasswordResetCode({ email, code })}
      resend={() => sendPasswordResetCode({ email })}
      // replace: 이미 사용한 인증번호 화면으로 뒤로가기 하지 않게 함
      onVerified={() => router.replace("/find-password/password")}
    />
  );
};

export default ResetVerifyForm;
