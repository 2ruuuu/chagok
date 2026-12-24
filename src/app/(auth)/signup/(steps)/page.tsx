import { safeNextPath } from "@/lib/login-next";
import SignupForm from "../_components/SignupForm";

const SignUpPage = async ({ searchParams }: PageProps<"/signup">) => {
  // 인증 화면의 [이메일 다시 입력하기]에서 돌아오면 입력했던 이메일을 채워 둠
  // ?next=: 가입을 마친 뒤 돌아갈 화면 (로그인 화면의 [회원가입]에서 이어받음)
  const { email, next } = await searchParams;
  return (
    <SignupForm
      defaultEmail={typeof email === "string" ? email : ""}
      next={safeNextPath(next)}
    />
  );
};

export default SignUpPage;
