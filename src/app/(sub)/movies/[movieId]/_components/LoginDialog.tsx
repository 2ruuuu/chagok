"use client";

import { useRouter } from "next/navigation";
import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";
import { loginHref } from "@/lib/login-next";

const TITLE_ID = "login-dialog-title";
const DESC_ID = "login-dialog-desc";

interface LoginDialogProps {
  onClose: () => void;
}

/** 비로그인이 공감을 눌렀을 때 로그인할지 물어보는 창. 로그인하면 보던 화면(정렬까지)으로 돌아옴. 열 때만 그림 */
const LoginDialog = ({ onClose }: LoginDialogProps) => {
  const router = useRouter();

  const goLogin = () => {
    const { pathname, search } = window.location;
    router.push(loginHref(`${pathname}${search}`));
  };

  return (
    <Dialog open onClose={onClose} labelledBy={TITLE_ID} describedBy={DESC_ID}>
      <div className="flex flex-col gap-0.5 text-center">
        <h2 id={TITLE_ID} className="text-body2">
          로그인할까요?
        </h2>
        <p id={DESC_ID} className="text-body3 text-neutral-30">
          로그인해야 공감할 수 있어요.
        </p>
      </div>
      <div className="mt-4 flex gap-2">
        <Button
          type="button"
          variant="neutral"
          className="flex-1"
          onClick={onClose}
        >
          다음에
        </Button>
        <Button type="button" className="flex-1" onClick={goLogin}>
          로그인
        </Button>
      </div>
    </Dialog>
  );
};

export default LoginDialog;
