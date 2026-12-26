"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/(auth)/actions";
import BottomSheet from "@/components/bottom-sheet/BottomSheet";
import Button from "@/components/button/Button";
import { isLoginExpired } from "@/lib/action-error";

interface QuitSignupSheetProps {
  open: boolean;
  onClose: () => void;
}

/**
 * 가입 중단 확인 시트. 계정이 생긴 뒤의 첫 단계에서 뒤로가기를 누르면 띄움.
 * [그만두기] → 로그아웃 → /login (닉네임이 없는 계정은 다음에 같은 이메일로 다시 가입 가능)
 */
const QuitSignupSheet = ({ open, onClose }: QuitSignupSheetProps) => {
  const router = useRouter();
  const [quitting, setQuitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleQuit = async () => {
    setQuitting(true);
    setError(null);
    try {
      await signOut();
    } catch (caught) {
      // 성공하면 액션의 redirect가 에러로 옴 -> 그대로 넘겨야 이동함. 남는 건 연결 끊김 같은 진짜 실패
      unstable_rethrow(caught);
      // 다른 탭에서 먼저 로그아웃한 것 -> 이미 끝났으니 로그인 화면으로
      if (isLoginExpired(caught)) {
        router.replace("/login");
        return;
      }
      setQuitting(false);
      setError("그만두지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      labelledBy="quit-signup-sheet-title"
      dismissible={!quitting}
      className="px-5"
    >
      <h2
        id="quit-signup-sheet-title"
        className="px-2 pt-7.5 pb-2 text-heading2 text-neutral-80"
      >
        회원가입을 그만두시겠어요?
      </h2>
      <p className="px-2 text-body2 text-label-neutral">
        지금 그만두면 다음에 처음부터 다시 가입해야 해요.
      </p>
      {error && (
        <p role="alert" className="mt-2 px-2 text-body3 text-status-danger">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-2">
        <Button type="button" onClick={onClose} disabled={quitting}>
          계속 가입하기
        </Button>
        <button
          type="button"
          onClick={handleQuit}
          disabled={quitting}
          className="h-12 cursor-pointer rounded-lg text-body1 font-medium text-label-alternative outline-none focus-visible:outline-2 focus-visible:outline-primary-40 disabled:cursor-default"
        >
          그만두기
        </button>
      </div>
    </BottomSheet>
  );
};

export default QuitSignupSheet;
