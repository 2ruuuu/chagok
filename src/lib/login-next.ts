/**
 * 로그인 뒤 돌아갈 화면 (?next=). 로그인할지 물어본 화면 -> 로그인 -> 원래 가려던 화면
 * - 이메일 로그인: 화면이 ?next=를 signIn에 넘김
 * - 소셜 로그인: 구글 · 카카오를 다녀오는 동안 쿠키에 적어 둠. 돌아오는 주소에 ?next=를 붙이면
 *   Supabase Redirect URLs(정확히 같은 주소만 허용)에 안 맞아서 다른 주소로 가 버림 (auth.md)
 */

/** 소셜 로그인하는 동안만 쓰는 쿠키 (/auth/callback에서만 읽고 바로 지움) */
export const LOGIN_NEXT_COOKIE = "chagok-login-next";
export const LOGIN_NEXT_COOKIE_PATH = "/auth/callback";
export const LOGIN_NEXT_COOKIE_MAX_AGE = 10 * 60;

/** 주소 해석용 가짜 주소 */
const BASE = "http://next.invalid";

/** 우리 사이트 안 주소만 통과, 아니면 "/" (다른 사이트로 보내는 링크로 쓰이지 않게) */
export const safeNextPath = (value: unknown): string => {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  // "//evil.com", "/\evil.com"처럼 브라우저가 다른 사이트로 읽는 주소는 origin이 달라짐
  if (!URL.canParse(value, BASE)) return "/";
  const url = new URL(value, BASE);
  if (url.origin !== BASE) return "/";
  const path = `${url.pathname}${url.search}`;
  // "/.//evil.com"은 풀면 "//evil.com"이 됨
  return path.startsWith("//") ? "/" : path;
};

/** 로그인 화면 주소. 돌아갈 곳이 홈이면 ?next= 없이 */
export const loginHref = (next: string, loginPath = "/login") => {
  const path = safeNextPath(next);
  return path === "/"
    ? loginPath
    : `${loginPath}?next=${encodeURIComponent(path)}`;
};
