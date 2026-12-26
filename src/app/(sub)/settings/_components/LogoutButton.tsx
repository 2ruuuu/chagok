"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { signOut } from "@/app/(auth)/actions";
import { useVerifyStore } from "@/app/verify/_stores/useVerifyStore";
import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";
import { clearRecentSearches } from "@/hooks/useRecentSearches";
import { isLoginExpired } from "@/lib/action-error";

const TITLE_ID = "logout-dialog-title";
const DESC_ID = "logout-dialog-desc";

/** 설정 맨 아래 로그아웃: 누르면 확인 창 -> [로그아웃] -> /login (실패하면 창 안에 안내) */
const LogoutButton = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (isPending) return;
    setError(null);
    setOpen(false);
  };

  const handleLogout = () => {
    setError(null);
    startTransition(async () => {
      try {
        await signOut();
      } catch (caught) {
        try {
          // 성공하면 액션의 redirect가 에러로 옴 -> 그대로 넘겨야 이동함
          unstable_rethrow(caught);
        } catch (redirectError) {
          // 작성 중이던 인증(리뷰 · 나만 보는 메모) · 최근 검색어가 같은 탭에서 로그인한 다른 사람에게 보이지 않게
          useVerifyStore.getState().reset();
          clearRecentSearches();
          throw redirectError;
        }
        // 다른 탭에서 먼저 로그아웃한 것 -> 이미 끝났으니 로그인 화면으로
        if (isLoginExpired(caught)) {
          useVerifyStore.getState().reset();
          clearRecentSearches();
          router.replace("/login");
          return;
        }
        // 남는 건 연결 끊김 같은 진짜 실패 (쓰던 인증은 그대로 둠)
        setError("로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요.");
      }
    });
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="mt-3 cursor-pointer self-center rounded-xs px-3 py-2 text-body2 text-neutral-40 underline outline-none focus-visible:outline-2 focus-visible:outline-primary-40 md:text-body1"
      >
        로그아웃
      </button>

      <Dialog
        open={open}
        onClose={handleClose}
        labelledBy={TITLE_ID}
        describedBy={DESC_ID}
      >
        <div className="flex flex-col gap-0.5 text-center">
          <h2 id={TITLE_ID} className="text-body2">
            로그아웃할까요?
          </h2>
          <p id={DESC_ID} className="text-body3 text-neutral-30">
            다시 로그인하면 모은 카드와 기록을
            <br />
            그대로 볼 수 있어요.
          </p>
          {error && (
            <p role="alert" className="mt-1 text-label2 text-status-danger">
              {error}
            </p>
          )}
        </div>
        <div className="mt-4 flex gap-2">
          <Button
            type="button"
            variant="neutral"
            className="flex-1"
            disabled={isPending}
            onClick={handleClose}
          >
            취소
          </Button>
          <Button
            type="button"
            className="flex-1"
            disabled={isPending}
            onClick={handleLogout}
          >
            로그아웃
          </Button>
        </div>
      </Dialog>
    </>
  );
};

export default LogoutButton;
