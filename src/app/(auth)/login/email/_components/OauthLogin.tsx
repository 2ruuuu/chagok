"use client";

import CircleButton from "@/components/circle-button/CircleButton";
import { useOauthLogin } from "@/hooks/useOauthLogin";

interface OauthLoginProps {
  /** 로그인한 뒤 돌아갈 화면 */
  next: string;
}

const OauthLogin = ({ next }: OauthLoginProps) => {
  const { signInWithOauth, pendingProvider } = useOauthLogin(next);
  const isPending = pendingProvider !== null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2.5">
        <div className="h-px flex-1 bg-line-normal" />
        <span className="text-label3 text-neutral-70">SNS 계정으로 로그인</span>
        <div className="h-px flex-1 bg-line-normal" />
      </div>
      <div className="flex justify-center gap-4">
        <CircleButton
          provider="google"
          disabled={isPending}
          onClick={() => signInWithOauth("google")}
        />
        <CircleButton
          provider="kakao"
          disabled={isPending}
          onClick={() => signInWithOauth("kakao")}
        />
      </div>
    </div>
  );
};

export default OauthLogin;
