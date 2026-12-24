import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/button/Button";
import PageHeader from "@/components/page-header/PageHeader";
import { loginHref, safeNextPath } from "@/lib/login-next";

export const metadata: Metadata = {
  title: "로그인이 필요해요",
  // 막힌 화면 주소(/my 등)로도 이 화면이 떠서 검색 결과에 안 나오게
  robots: { index: false },
};

/** 막힌 화면의 제목 (주소 앞부분으로 찾음). 여기 없는 주소는 "로그인" */
const SCREEN_TITLES = [
  { path: "/collection", title: "컬렉션" },
  { path: "/verify", title: "티켓 인증" },
  { path: "/ranking", title: "랭킹" },
  { path: "/my", title: "마이" },
  { path: "/notifications", title: "알림" },
  { path: "/notices", title: "공지사항" },
  { path: "/settings", title: "설정" },
];

const getScreenTitle = (next: string) =>
  SCREEN_TITLES.find(({ path }) => next.startsWith(path))?.title ?? "로그인";

/**
 * 로그인할지 물어보는 화면 (시안 없이 만든 것): 비로그인이 로그인이 필요한 화면을 열면
 * proxy가 주소는 그대로 두고(rewrite) 이 화면을 보여줌. ?next= = 원래 가려던 화면, 로그인하면 거기로
 * 하단 바가 그대로라 다른 탭으로 바로 갈 수 있음
 */
const LoginRequiredPage = async ({
  searchParams,
}: PageProps<"/login-required">) => {
  const next = safeNextPath((await searchParams).next);

  return (
    <>
      <PageHeader
        title={getScreenTitle(next)}
        back={{ fallback: "/" }}
        hideBackOnDesktop
      />
      <div className="flex flex-1 flex-col items-center justify-center gap-8 py-20 text-center">
        <div className="flex flex-col gap-2">
          <h2 className="text-heading3 font-semibold break-keep text-label-normal md:text-heading2">
            로그인해야 이용할 수 있는 서비스예요
          </h2>
          <p className="text-body2 text-neutral-30 md:text-body1">
            로그인할까요?
          </p>
        </div>
        <div className="flex w-full max-w-80 flex-col gap-2.5">
          {/* replace: 로그인 뒤 뒤로가기가 이 화면 · 로그인 화면이 아니라 그 전 화면으로 가게 */}
          <Link href={loginHref(next)} replace className={buttonVariants()}>
            로그인
          </Link>
          <Link href="/" className={buttonVariants({ variant: "secondary" })}>
            홈으로 가기
          </Link>
        </div>
      </div>
    </>
  );
};

export default LoginRequiredPage;
