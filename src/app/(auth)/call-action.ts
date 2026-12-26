import { unstable_rethrow } from "next/navigation";
import { getActionErrorMessage } from "@/lib/action-error";
import type { AuthActionResult } from "./actions";

/**
 * 인증 화면에서 서버 액션 부르기. 연결이 끊기면 액션이 에러를 던지는데,
 * 그대로 두면 버튼 · 시트가 잠긴 채 멈추므로 다른 실패처럼 { error }로 바꿔 돌려줌.
 * redirect 하는 액션은 성공해도 돌아오는 값이 없을 수 있어서 `result?.error`로 확인
 */
export const callAction = async (
  action: () => Promise<AuthActionResult>,
): Promise<AuthActionResult> => {
  try {
    return await action();
  } catch (caught) {
    // 성공하면 액션의 redirect가 에러로 옴 -> 그대로 넘겨야 이동함
    unstable_rethrow(caught);
    console.error("[auth] 요청 실패:", caught);
    return { error: getActionErrorMessage(caught) };
  }
};
