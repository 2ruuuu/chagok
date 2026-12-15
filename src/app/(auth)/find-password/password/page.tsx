import { redirect } from "next/navigation";
import PasswordForm from "@/app/(auth)/_components/PasswordForm";
import { resetPassword } from "@/app/(auth)/actions";
import { readResetSession } from "../reset-session";

const FindPasswordPasswordPage = async () => {
  // 인증번호를 확인하지 않았거나 시간이 지났으면 처음부터
  if (!(await readResetSession())) {
    redirect("/find-password");
  }

  return (
    <PasswordForm
      title={
        <>
          새 비밀번호를
          <br />
          입력해 주세요.
        </>
      }
      submitLabel="비밀번호 바꾸기"
      action={resetPassword}
    />
  );
};

export default FindPasswordPasswordPage;
