import { redirect } from "next/navigation";
import ResetVerifyForm from "./_components/ResetVerifyForm";

const FindPasswordVerifyPage = async ({
  searchParams,
}: PageProps<"/find-password/verify">) => {
  const { email } = await searchParams;

  // 인증번호를 보낸 이메일을 모르면 확인할 수 없으므로 이메일 입력부터 다시
  if (typeof email !== "string" || !email) {
    redirect("/find-password");
  }

  return <ResetVerifyForm email={email} />;
};

export default FindPasswordVerifyPage;
