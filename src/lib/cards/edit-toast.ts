/**
 * 관람 리뷰 · 메모 저장, 카드 삭제, 문의 보내기 뒤 돌아간 화면에서 보여줄 안내 (브라우저에서만 씀).
 * 주소(?edited=)로 넘기면 카드 상세가 방문 기록에 두 번 쌓여서 X를 눌러도 같은 카드가 또 나옴 -> 메모리로 넘김
 */
let pending: {
  /** 카드와 상관없는 안내(문의)면 null */
  cardId: string | null;
  message: string;
  leftAt: number;
} | null = null;

/** 이보다 늦게 꺼내면 버림: 안내를 보여주지 않는 화면으로 돌아갔을 때 나중에 엉뚱한 곳에서 뜨지 않게 */
const EXPIRES_MS = 5000;

export const leaveEditToast = (cardId: string | null, message: string) => {
  pending = { cardId, message, leftAt: Date.now() };
};

/** 남긴 안내를 꺼내고 비움, 없으면 null. cardId를 넘기면 그 카드 것만 (카드 상세), 안 넘기면 아무 카드나 (목록 화면, ReturnToast) */
export const takeEditToast = (cardId?: string): string | null => {
  const message =
    pending &&
    Date.now() - pending.leftAt < EXPIRES_MS &&
    (!cardId || pending.cardId === cardId)
      ? pending.message
      : null;
  pending = null;
  return message;
};
