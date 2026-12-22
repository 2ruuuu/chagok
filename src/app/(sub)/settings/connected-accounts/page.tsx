import { isAuthSessionMissingError } from "@supabase/supabase-js";
import Link from "next/link";
import PageHeader from "@/components/page-header/PageHeader";
import { maskEmail } from "@/lib/mask-email";
import { createClient } from "@/lib/supabase/server";

const TITLE_ID = "connected-accounts-title";

/** 로그인 방식 이름 (Supabase identity provider) */
const PROVIDER_LABELS: Record<string, string> = {
  kakao: "카카오",
  google: "구글",
  email: "이메일",
};

type ConnectedAccount = {
  provider: string;
  label: string;
  /** 둘째 줄: 가린 이메일, 없으면 소셜 닉네임(카카오 이메일 미동의), 둘 다 없으면 null (줄 숨김) */
  detail: string | null;
};

/** TODO: 임시. 설정이 로그인 없이 열려 있는 동안 비로그인 화면 확인용 (proxy.ts 임시 공개 정리할 때 같이 삭제) */
const MOCK_ACCOUNTS: ConnectedAccount[] = [
  { provider: "kakao", label: "카카오", detail: maskEmail("2ruuuu@kakao.com") },
];

/** identity_data에서 글자 값 하나 꺼내기 (provider마다 키가 달라서 순서대로 찾음) */
const pickText = (
  data: Record<string, unknown> | undefined,
  keys: string[],
) => {
  for (const key of keys) {
    const value = data?.[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
};

/**
 * 설정 > 연결된 계정 (보기만): 가입 · 로그인에 쓰는 계정(카카오 · 구글 · 이메일)과 가린 이메일.
 * 로그인에 쓰는 계정이라 모두 "로그인 계정" 배지 + 해제 불가 안내 (다른 계정 연결 · 해제는 아직 없음)
 * 소셜 계정만 있으면 섹션 제목 "소셜 로그인"(시안), 이메일 가입이면 "로그인 방식"
 * 반응형: (sub) 가운데 한 열, md부터 설정 화면처럼 글자 · 여백 한 단계 크게
 */
const ConnectedAccountsPage = async () => {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  // 로그인했는데 조회가 실패하면 에러 화면으로 (아래 목데이터는 비로그인일 때만)
  if (error && !isAuthSessionMissingError(error)) {
    throw new Error(`계정 조회 실패: ${error.message}`);
  }

  const accounts: ConnectedAccount[] = user
    ? (user.identities ?? []).map((identity) => {
        const email =
          pickText(identity.identity_data, ["email"]) ??
          (identity.provider === "email" ? (user.email ?? null) : null);
        return {
          provider: identity.provider,
          label: PROVIDER_LABELS[identity.provider] ?? identity.provider,
          detail: email
            ? maskEmail(email)
            : pickText(identity.identity_data, [
                "nickname",
                "name",
                "full_name",
                "preferred_username",
                "user_name",
              ]),
        };
      })
    : MOCK_ACCOUNTS;

  const onlySocial = accounts.every((account) => account.provider !== "email");

  return (
    <>
      <PageHeader title="연결된 계정" back={{ fallback: "/settings" }} />

      <section aria-labelledby={TITLE_ID} className="pt-7.5">
        <h2
          id={TITLE_ID}
          className="px-2.5 text-body1 font-semibold text-neutral-15 md:text-heading3"
        >
          {onlySocial ? "소셜 로그인" : "로그인 방식"}
        </h2>
        <ul className="mt-5 flex flex-col gap-3">
          {accounts.map((account) => (
            <li
              key={account.provider}
              className="flex flex-col gap-2 rounded-lg border border-line-normal bg-common-0/10 px-3.75 py-2.75 md:px-5 md:py-4"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-body2 font-medium text-label-normal md:text-body1">
                  {account.label}
                </p>
                <span className="shrink-0 rounded-sm bg-neutral-70 px-1 py-0.75 text-caption2 text-static-white md:text-caption1">
                  로그인 계정
                </span>
              </div>
              {account.detail && (
                <p className="truncate text-body1 font-medium text-neutral-30">
                  {account.detail}
                </p>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2.5 px-0.5 text-caption1 text-neutral-40 md:text-label2">
          로그인에 쓰는 계정은 해제할 수 없어요.
        </p>
      </section>

      <Link
        href="/settings/connected-accounts/withdraw"
        className="mt-5.5 self-center rounded-xs px-3 py-2 text-body2 text-neutral-40 underline outline-none focus-visible:outline-2 focus-visible:outline-primary-40 md:text-body1"
      >
        탈퇴하기
      </Link>
    </>
  );
};

export default ConnectedAccountsPage;
