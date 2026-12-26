/**
 * 서버 액션이 결과를 못 돌려주고 실패했을 때(throw) 화면에 보여줄 문구.
 * 로그인이 풀린 채로 부르면 proxy가 401 + 이 글자로 답하고(lib/supabase/proxy.ts), Next가 그 글자를 에러 메시지로 넘겨줌.
 * 로그인 화면으로 바로 보내지 않는 이유: 쓰던 리뷰 · 메모가 사라져서
 */
export const LOGIN_EXPIRED = "login_expired";

const LOGIN_EXPIRED_MESSAGE = "로그인이 풀렸어요. 다시 로그인해 주세요.";
const NETWORK_MESSAGE = "연결이 불안정해요. 잠시 후 다시 시도해 주세요.";

export const isLoginExpired = (error: unknown) =>
  error instanceof Error && error.message === LOGIN_EXPIRED;

/** catch에서 unstable_rethrow 다음에 부르기. 로그인이 풀린 게 아니면 fallback (기본은 연결 끊김 안내) */
export const getActionErrorMessage = (
  error: unknown,
  fallback = NETWORK_MESSAGE,
) => (isLoginExpired(error) ? LOGIN_EXPIRED_MESSAGE : fallback);
