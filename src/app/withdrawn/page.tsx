import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/button/Button";
import ThemedScreen from "@/components/themed-screen/ThemedScreen";
import { SITE_NAME } from "@/constants/site";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: `탈퇴 완료 - ${SITE_NAME}`,
  robots: { index: false },
};

/**
 * 탈퇴 완료. 계정이 이미 없어서 로그인 없이 열려야 함 (proxy PUBLIC_PATHS)
 * 헤더 · 뒤로가기 없음, 여기로 오고 나가는 이동은 replace
 */
const WithdrawnPage = () => {
  return (
    <ThemedScreen>
      <main className="mx-auto flex w-full max-w-107.5 flex-1 flex-col items-center justify-center px-5 text-center">
        <h1 className="text-body2 font-medium text-label-normal md:text-body1">
          탈퇴가 완료됐어요.
        </h1>
        <p className="mt-1 text-body3 text-label-alternative md:text-body2">
          그동안 차곡을 이용해 주셔서 고마워요.
        </p>
        <Link
          href="/welcome"
          replace
          className={cn(buttonVariants({ variant: "outline" }), "mt-4")}
        >
          처음 화면으로
        </Link>
      </main>
    </ThemedScreen>
  );
};

export default WithdrawnPage;
