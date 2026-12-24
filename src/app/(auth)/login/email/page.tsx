import AuthHeader from "@/app/(auth)/_components/AuthHeader";
import { loginHref, safeNextPath } from "@/lib/login-next";
import EmailLoginForm from "./_components/EmailLoginForm";

const EmailLoginPage = async ({ searchParams }: PageProps<"/login/email">) => {
  // 로그인한 뒤 돌아갈 화면 (/login에서 이어받음)
  const next = safeNextPath((await searchParams).next);

  return (
    <div>
      {/* /login에서 replace로 와서 router.back이면 로그인 전 화면으로 가 버림 -> /login으로 */}
      <AuthHeader backReplaceTo={loginHref(next)} />
      <EmailLoginForm next={next} />
    </div>
  );
};

export default EmailLoginPage;
