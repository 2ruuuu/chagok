import { z } from "zod";

/** 탈퇴하는 이유 (시안 순서). value는 withdrawal_reasons.reason */
export const WITHDRAW_REASONS = [
  { value: "rarely_used", label: "자주 쓰지 않아요" },
  { value: "verify_hassle", label: "티켓 인증이 번거로워요" },
  { value: "missing_feature", label: "원하는 기능이 없어요" },
  { value: "other_service", label: "다른 서비스를 써요" },
  { value: "etc", label: "기타" },
] as const;

export const WITHDRAW_DETAIL_MAX_LENGTH = 200;

/** 탈퇴 폼 (클라이언트 · 서버 공통). 이유는 선택, 동의는 필수 */
export const withdrawSchema = z
  .object({
    reason: z
      .enum([
        "rarely_used",
        "verify_hassle",
        "missing_feature",
        "other_service",
        "etc",
      ])
      .nullable(),
    detail: z
      .string()
      .trim()
      .max(WITHDRAW_DETAIL_MAX_LENGTH, {
        error: `${WITHDRAW_DETAIL_MAX_LENGTH}자까지 쓸 수 있어요.`,
      }),
    agreed: z.literal(true, { error: "안내를 확인하고 동의해 주세요." }),
  })
  // 글은 '기타'일 때만 (적다가 다른 이유로 바꾸면 버림), 빈 글은 null
  .transform(({ reason, detail, agreed }) => ({
    reason,
    detail: reason === "etc" && detail ? detail : null,
    agreed,
  }));

/** 체크 전에는 false라 폼 값은 boolean으로 둠 */
export type WithdrawFormValues = Omit<
  z.input<typeof withdrawSchema>,
  "agreed"
> & { agreed: boolean };
export type WithdrawOutput = z.output<typeof withdrawSchema>;
