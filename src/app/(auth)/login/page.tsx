import { safeNextPath } from "@/lib/login-next";
import Bottom from "./_components/Bottom";
import Header from "./_components/Header";
import OauthLogin from "./_components/OauthLogin";

const LoginPage = async ({ searchParams }: PageProps<"/login">) => {
  // /auth/callback에서 세션 교환에 실패하거나, 구글/카카오 화면에서 취소하면 ?error=auth
  // ?next=: 로그인한 뒤 돌아갈 화면 (로그인할지 물어보는 화면에서 옴)
  const { error, next: nextParam } = await searchParams;
  const next = safeNextPath(nextParam);

  return (
    <>
      <Header />
      {/* 시안: 화면 아래에서 104 (레이아웃 44 + 60) */}
      <div className="flex w-full flex-col pb-15">
        {error === "auth" && (
          <p
            role="alert"
            className="mb-4 text-center text-body3 text-status-danger"
          >
            소셜 로그인을 완료하지 못했어요. 다시 시도해 주세요.
          </p>
        )}
        <OauthLogin next={next} />
        <Bottom next={next} />
      </div>
    </>
  );
};

export default LoginPage;
