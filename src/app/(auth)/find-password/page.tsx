import FindPasswordForm from "./_components/FindPasswordForm";

const FindPasswordPage = async ({
  searchParams,
}: PageProps<"/find-password">) => {
  // 인증 화면의 [이메일 다시 입력하기]에서 돌아오면 입력했던 이메일을 채워 둠
  const { email } = await searchParams;
  return (
    <FindPasswordForm defaultEmail={typeof email === "string" ? email : ""} />
  );
};

export default FindPasswordPage;
