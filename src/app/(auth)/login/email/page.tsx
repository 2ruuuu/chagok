import AuthHeader from "@/app/(auth)/_components/AuthHeader";
import { safeNextPath } from "@/lib/login-next";
import EmailLoginForm from "./_components/EmailLoginForm";

const EmailLoginPage = async ({ searchParams }: PageProps<"/login/email">) => {
  // 로그인한 뒤 돌아갈 화면 (/login에서 이어받음)
  const next = safeNextPath((await searchParams).next);

  return (
    <div>
      <AuthHeader />
      <EmailLoginForm next={next} />
    </div>
  );
};

export default EmailLoginPage;
