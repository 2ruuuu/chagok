import { cookies } from "next/headers";
import { safeNextPath } from "@/lib/login-next";

/**
 * 가입을 마친 뒤 돌아갈 화면. 로그인할지 물어본 화면 -> 로그인 -> [회원가입](또는 소셜 첫 가입) -> 가입 완료 -> 원래 화면
 * 가입은 여러 화면을 거쳐서 주소(?next=)로 이어 가지 않고 쿠키에 적어 둠 (서버에서만 읽고 씀)
 * - 이메일 가입: 인증번호를 보낼 때(sendSignupCode) 적음
 * - 소셜 첫 가입: /auth/callback이 가입을 마치지 않은 계정이면 적음
 * - 닉네임 저장(가입 완료, updateNickname)이 꺼내고 지운 뒤 /signup/complete?next=로 넘김 -> [시작하기]
 */
const COOKIE_NAME = "chagok-signup-next";
/** 가입 화면(서버 액션 포함)에만 실려 감 */
const COOKIE_PATH = "/signup";
/** 가입을 마칠 때까지 기다리는 시간(초). 바꾸면 처리방침(privacy-policy.ts 쿠키 항목)도 같이 */
const MAX_AGE = 60 * 60;

/** 홈이면 적지 않고 전에 적은 값만 지움 */
export const saveSignupNext = async (next: unknown) => {
  const path = safeNextPath(next);
  const cookieStore = await cookies();
  if (path === "/") {
    cookieStore.delete({ name: COOKIE_NAME, path: COOKIE_PATH });
    return;
  }
  cookieStore.set(COOKIE_NAME, path, {
    path: COOKIE_PATH,
    maxAge: MAX_AGE,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
};

/** 꺼내고 바로 지움. 없으면 "/" */
export const takeSignupNext = async () => {
  const cookieStore = await cookies();
  const next = safeNextPath(cookieStore.get(COOKIE_NAME)?.value);
  cookieStore.delete({ name: COOKIE_NAME, path: COOKIE_PATH });
  return next;
};
