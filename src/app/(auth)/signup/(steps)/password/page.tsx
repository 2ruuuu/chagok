import PasswordForm from "@/app/(auth)/_components/PasswordForm";
import { setPassword } from "@/app/(auth)/actions";

const PasswordPage = () => {
  return (
    <PasswordForm
      title={
        <>
          로그인에 사용할
          <br />
          비밀번호를 입력해 주세요.
        </>
      }
      submitLabel="회원가입 완료"
      action={setPassword}
    />
  );
};

export default PasswordPage;
