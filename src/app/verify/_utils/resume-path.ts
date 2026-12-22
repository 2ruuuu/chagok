import type { useVerifyStore } from "../_stores/useVerifyStore";

type VerifyState = ReturnType<typeof useVerifyStore.getState>;

/** 작성 중이던 인증을 이어 갈 단계 */
export const getResumePath = ({
  expiresAt,
  rating,
  review,
}: Pick<VerifyState, "expiresAt" | "rating" | "review">) => {
  // 승인된 티켓(시간 제한 없음)은 관람 정보 확인을 건너뜀
  if (rating === 0) {
    return expiresAt === null ? "/verify/rating" : "/verify/confirm";
  }
  if (review.trim() === "") return "/verify/review";
  return "/verify/memo";
};
