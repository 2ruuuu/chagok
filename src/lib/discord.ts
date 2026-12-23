import { requireEnv } from "@/lib/env";

/** 응답을 기다리는 시간. 문의 · 확인 요청은 이미 저장된 뒤라 알림 때문에 사용자를 오래 기다리게 하지 않음 */
const TIMEOUT_MS = 3_000;

/**
 * 새 검수 요청이 들어오면 디스코드 채널로 알림 (서버에서만 호출).
 * 웹훅 URL을 아는 사람은 누구나 채널에 글을 쓸 수 있어서 NEXT_PUBLIC_ 금지.
 * 알림이 실패해도 인증 요청은 성공해야 하므로 여기서 에러를 삼키고 로그만 남김.
 */
export const notifyPendingTicket = async (message: string) => {
  try {
    const url = requireEnv(
      process.env.DISCORD_WEBHOOK_URL,
      "DISCORD_WEBHOOK_URL",
    );

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: message }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error(`디스코드 알림 실패: ${response.status}`);
    }
  } catch (error) {
    console.error("디스코드 알림 실패", error);
  }
};
