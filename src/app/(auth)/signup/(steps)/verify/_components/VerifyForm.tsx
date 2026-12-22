"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import CodeForm from "@/app/(auth)/_components/CodeForm";
import { sendSignupCode, verifySignupCode } from "@/app/(auth)/actions";
import AuthSuccess from "../../../_components/AuthSuccess";

/** 인증 성공 애니메이션을 보여준 뒤 비밀번호 화면으로 넘어가기까지 기다리는 시간 */
const SUCCESS_DELAY_MS = 1500;

interface VerifyFormProps {
  /** 인증번호를 보낸 이메일 */
  email: string;
  /** 약관 시트에서 받은 마케팅 수신 동의 */
  marketing: boolean;
}

/** 가입 인증번호 확인 → 성공 표시 → /signup/password */
const VerifyForm = ({ email, marketing }: VerifyFormProps) => {
  const router = useRouter();
  const [verified, setVerified] = useState(false);

  const handleVerified = () => {
    setVerified(true);
    // replace: 이미 사용한 인증번호 화면으로 뒤로가기 하지 않게 함
    setTimeout(() => router.replace("/signup/password"), SUCCESS_DELAY_MS);
  };

  return (
    <>
      <CodeForm
        purpose="signup"
        email={email}
        title={
          <>
            <span className="break-all">{email}</span>
            <br />
            주소로 인증번호를 보냈어요
          </>
        }
        submitLabel="다음"
        reenterPath="/signup"
        verify={(code) => verifySignupCode({ email, code, marketing })}
        // 이 화면은 약관 시트에서 필수 항목에 모두 동의해야 들어올 수 있으므로 true로 보냄
        resend={() =>
          sendSignupCode({
            email,
            agreements: { age: true, terms: true, privacy: true, marketing },
          })
        }
        onVerified={handleVerified}
      />

      {verified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-secondary-100">
          <AuthSuccess />
        </div>
      )}
    </>
  );
};

export default VerifyForm;
