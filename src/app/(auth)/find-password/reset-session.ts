import { cookies } from "next/headers";
import { z } from "zod";

/**
 * 비밀번호 재설정 세션: 인증번호 확인(/verify)과 새 비밀번호 저장(/password) 사이에만 쓰는 임시 쿠키.
 * 로그인 쿠키와 따로 둬서 중간에 나가도 로그인된 상태가 되지 않음. httpOnly라 브라우저 코드는 못 읽음
 */
const COOKIE_NAME = "chagok-password-reset";
/** 재설정 화면(서버 액션 포함)에만 실려 감 */
const COOKIE_PATH = "/find-password";
/** 새 비밀번호를 정할 수 있는 시간(초). 바꾸면 처리방침(privacy-policy.ts 쿠키 항목)도 같이 */
const MAX_AGE = 600;

const resetSessionSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
});

type ResetSession = z.infer<typeof resetSessionSchema>;

export const saveResetSession = async ({
  access_token,
  refresh_token,
}: ResetSession) => {
  const cookieStore = await cookies();
  cookieStore.set(
    COOKIE_NAME,
    JSON.stringify({ access_token, refresh_token }),
    {
      path: COOKIE_PATH,
      maxAge: MAX_AGE,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  );
};

/** 없거나 만료됐거나 형식이 깨졌으면 null */
export const readResetSession = async (): Promise<ResetSession | null> => {
  const cookieStore = await cookies();
  const value = cookieStore.get(COOKIE_NAME)?.value;
  if (!value) {
    return null;
  }
  try {
    return resetSessionSchema.parse(JSON.parse(value));
  } catch {
    return null;
  }
};

export const clearResetSession = async () => {
  const cookieStore = await cookies();
  cookieStore.delete({ name: COOKIE_NAME, path: COOKIE_PATH });
};
