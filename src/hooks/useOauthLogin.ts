"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LOGIN_NEXT_COOKIE,
  LOGIN_NEXT_COOKIE_MAX_AGE,
  LOGIN_NEXT_COOKIE_PATH,
} from "@/lib/login-next";
import { createClient } from "@/lib/supabase/client";

export type OauthProvider = "google" | "kakao";

/** 돌아갈 화면을 쿠키에 적어 둠 (/auth/callback에서 읽고 지움). 홈이면 전에 적은 값만 지움 */
const saveLoginNext = (next: string) => {
  const isHome = next === "/";
  const value = isHome ? "" : encodeURIComponent(next);
  const maxAge = isHome ? 0 : LOGIN_NEXT_COOKIE_MAX_AGE;
  // biome-ignore lint/suspicious/noDocumentCookie: Cookie Store API는 아직 안 되는 브라우저가 있음
  document.cookie = `${LOGIN_NEXT_COOKIE}=${value}; path=${LOGIN_NEXT_COOKIE_PATH}; max-age=${maxAge}; samesite=lax`;
};

/**
 * 소셜 로그인 시작. /login, /login/email 의 버튼이 같이 씀.
 * 흐름: 구글/카카오 → Supabase → /auth/callback(세션 교환) → next (로그인하기 전에 가려던 화면, 없으면 /)
 * 신규 가입자는 proxy가 /signup/nickname(약관 동의 → 닉네임)으로 보냄.
 */
export const useOauthLogin = (next: string) => {
  const router = useRouter();
  /** 이동 중인 provider. 있으면 버튼을 잠가 두 번 누르지 못하게 함 */
  const [pendingProvider, setPendingProvider] = useState<OauthProvider | null>(
    null,
  );

  // 구글/카카오 화면에서 뒤로가기로 돌아오면 페이지가 bfcache에서 그대로 복원돼
  // 버튼이 잠긴 채 남으므로 풀어줌
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setPendingProvider(null);
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const signInWithOauth = async (provider: OauthProvider) => {
    if (pendingProvider) {
      return;
    }
    setPendingProvider(provider);
    saveLoginNext(next);

    const { data, error } = await createClient().auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        skipBrowserRedirect: true,
      },
    });
    // replace: 로그인 뒤 뒤로가기가 로그인 화면이 아니라 그 전 화면으로 가게. 이동하는 동안 잠금 유지
    if (!error && data.url) {
      window.location.replace(data.url);
      return;
    }
    console.error("[signInWithOauth] 소셜 로그인 시작 실패:", error);
    setPendingProvider(null);
    router.replace(`/login?${new URLSearchParams({ error: "auth", next })}`);
  };

  return { signInWithOauth, pendingProvider };
};
