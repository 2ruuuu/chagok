import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { getSupabaseEnv } from "@/lib/env";

/** 로그인 없이 접근 가능한 경로 */
const PUBLIC_PATHS = [
  "/login",
  "/find-password",
  "/auth", // 소셜 로그인 콜백
  "/api/cron", // 랭킹 집계 cron
  "/welcome", // 랜딩 (탈퇴 완료 화면에서 여기로 보냄)
  "/withdrawn", // 탈퇴 완료 (계정이 이미 없음)
  // 임시: 개발 서버에서만 모든 화면을 로그인 없이 봄 (배포에는 안 들어감)
  ...(process.env.NODE_ENV === "development" ? [""] : []),
];

/**
 * 로그인 · 가입 상태와 상관없이 누구나 보는 공개 문서 (개인정보 처리방침).
 * 가입 중(약관 시트의 링크)에도 열려야 해서 가입 단계 검사도 건너뜀
 */
const OPEN_DOCUMENT_PATHS = ["/privacy"];

/** 회원가입 중 세션이 생기기 전 단계 */
const PUBLIC_EXACT_PATHS = ["/signup", "/signup/verify"];

/**
 * 가입 단계. 가입 완료 사용자는 들어올 수 없음. (/signup/complete는 완료 후 화면이라 제외)
 */
const SIGNUP_STEP_PATHS = [
  "/signup",
  "/signup/verify",
  "/signup/password",
  "/signup/nickname",
];

/**
 * 세션이 생긴 뒤(인증 완료 또는 OAuth 로그인)의 가입 단계.
 * 가입 미완료(닉네임 또는 약관 동의 없음) 사용자는 여기에만 머물 수 있음.
 * /signup, /signup/verify로 돌아가 다른 이메일로 인증하면 계정이 하나 더 생기고
 * 기존 계정이 미완료 상태로 남으므로 막음.
 */
const SESSION_SIGNUP_STEP_PATHS = ["/signup/password", "/signup/nickname"];

const matchesPrefix = (pathname: string, path: string) =>
  pathname === path || pathname.startsWith(`${path}/`);

const isOpenDocumentPath = (pathname: string) =>
  OPEN_DOCUMENT_PATHS.some((path) => matchesPrefix(pathname, path));

const isPublicPath = (pathname: string) =>
  isOpenDocumentPath(pathname) ||
  PUBLIC_EXACT_PATHS.includes(pathname) ||
  PUBLIC_PATHS.some((path) => matchesPrefix(pathname, path));

/**
 * proxy.ts에서 매 요청마다 호출.
 * 1. Supabase 세션 쿠키 갱신
 * 2. 비로그인 사용자 → /login (/는 주소 그대로 랜딩)
 * 3. 로그인했지만 가입 미완료(닉네임 또는 약관 동의 없음) 사용자 → 남은 가입 단계로
 * 4. 가입 완료 사용자가 /login, /signup 단계에 오면 → /
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, publishableKey } = getSupabaseEnv();

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // createServerClient와 getClaims() 사이에 다른 코드를 넣지 말 것 (세션 갱신이 꼬임)
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const { pathname } = request.nextUrl;

  // 갱신된 세션 쿠키를 다른 응답에도 실어 보냄
  const withSessionCookies = (nextResponse: NextResponse) => {
    for (const cookie of response.cookies.getAll()) {
      nextResponse.cookies.set(cookie);
    }
    return nextResponse;
  };

  const redirectTo = (path: string) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = "";
    return withSessionCookies(NextResponse.redirect(url));
  };

  if (!claims) {
    if (isPublicPath(pathname)) return response;
    // 검색에 랜딩이 / 주소로 잡히게 리다이렉트 말고 rewrite (seo.md). 서버 액션(POST)은 로그인으로
    const isRead = request.method === "GET" || request.method === "HEAD";
    if (pathname === "/" && isRead) {
      return withSessionCookies(
        NextResponse.rewrite(new URL("/welcome", request.url), { request }),
      );
    }
    return redirectTo("/login");
  }

  // OAuth 콜백·API·공개 문서는 가입 단계 검사 대상이 아님
  if (
    matchesPrefix(pathname, "/auth") ||
    matchesPrefix(pathname, "/api") ||
    isOpenDocumentPath(pathname)
  ) {
    return response;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("nickname, terms_agreed_at")
    .eq("id", claims.sub)
    .maybeSingle();
  // 조회 실패(일시적 오류)로 가입 완료 사용자를 가입 단계로 보내지 않도록 통과시킴
  if (profileError) {
    return response;
  }
  const hasNickname = Boolean(profile?.nickname);
  // 소셜 가입자는 이메일 가입의 약관 시트를 거치지 않으므로 닉네임만으로는 가입 완료가 아님
  const hasAgreed = Boolean(profile?.terms_agreed_at);
  const isSignupComplete = hasNickname && hasAgreed;

  if (!isSignupComplete) {
    if (SESSION_SIGNUP_STEP_PATHS.includes(pathname)) {
      return response;
    }
    // 이메일 가입자는 비밀번호부터, OAuth 가입자는 비밀번호가 필요 없으므로 닉네임부터.
    // 닉네임은 있는데 약관 기록만 없으면(이메일 가입 때 기록 실패 등) 닉네임 화면에서 약관을 받음
    const provider = claims.app_metadata?.provider;
    return redirectTo(
      provider === "email" && !hasNickname
        ? "/signup/password"
        : "/signup/nickname",
    );
  }

  if (
    matchesPrefix(pathname, "/login") ||
    SIGNUP_STEP_PATHS.includes(pathname)
  ) {
    return redirectTo("/");
  }

  return response;
}
