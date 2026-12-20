/**
 * 관람평 · 메모를 저장하고 카드 상세로 돌아갔을 때 보여줄 안내 (브라우저에서만 씀).
 * 주소(?edited=)로 넘기면 카드 상세가 방문 기록에 두 번 쌓여서 X를 눌러도 같은 카드가 또 나옴 -> 메모리로 넘김
 */
let pending: { cardId: string; message: string } | null = null;

export const leaveEditToast = (cardId: string, message: string) => {
  pending = { cardId, message };
};

/** 이 카드에 남긴 안내를 꺼내고 비움, 없으면 null */
export const takeEditToast = (cardId: string): string | null => {
  const message = pending?.cardId === cardId ? pending.message : null;
  pending = null;
  return message;
};
