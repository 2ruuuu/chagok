import { EMAIL_CODE_RESEND_COOLDOWN } from "./schemas";

/** 인증번호를 받는 이유. 가입 번호와 재설정 번호는 서로 못 씀 */
export type CodePurpose = "signup" | "reset";

/**
 * 인증번호를 보낸 시각 (이 탭의 sessionStorage에만, 인증하면 지움).
 * 인증 화면을 새로고침해도 타이머가 이어지고, 이메일 화면으로 돌아갔다가 다시 올 수 있게 함
 */
const storageKey = (purpose: CodePurpose, email: string) =>
  `chagok-code-sent-at:${purpose}:${email.trim().toLowerCase()}`;

// 저장소를 막아 둔 브라우저에서는 접근만 해도 에러 -> 기록 없이 진행
export const saveCodeSentAt = (purpose: CodePurpose, email: string) => {
  try {
    sessionStorage.setItem(storageKey(purpose, email), String(Date.now()));
  } catch {}
};

export const clearCodeSentAt = (purpose: CodePurpose, email: string) => {
  try {
    sessionStorage.removeItem(storageKey(purpose, email));
  } catch {}
};

/** 보낸 시각(ms). 기록이 없거나 서버 렌더면 null */
export const readCodeSentAt = (purpose: CodePurpose, email: string) => {
  if (typeof window === "undefined") return null;
  try {
    const value = Number(sessionStorage.getItem(storageKey(purpose, email)));
    return value > 0 && value <= Date.now() ? value : null;
  } catch {
    return null;
  }
};

/** 방금 보내서 아직 다시 보낼 수 없는지. true면 새로 보내지 않고 인증 화면으로 (받은 번호를 그대로 씀) */
export const isCodeJustSent = (purpose: CodePurpose, email: string) => {
  const sentAt = readCodeSentAt(purpose, email);
  return (
    sentAt !== null && Date.now() - sentAt < EMAIL_CODE_RESEND_COOLDOWN * 1000
  );
};
