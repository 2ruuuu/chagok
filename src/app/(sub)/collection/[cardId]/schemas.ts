import { z } from "zod";
import { MAX_RATING, TEXT_MAX_LENGTH } from "@/constants/review";

const LENGTH_ERROR = `${TEXT_MAX_LENGTH}자까지 쓸 수 있어요.`;

/** 관람 리뷰 수정 (클라이언트 · 서버 공통): 별점 + 관람 리뷰, 둘 다 필수 */
export const reviewEditSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, { error: "별점을 선택해 주세요." })
    .max(MAX_RATING),
  body: z
    .string()
    .trim()
    .min(1, { error: "관람 리뷰를 입력해 주세요." })
    .max(TEXT_MAX_LENGTH, { error: LENGTH_ERROR }),
});

/** 나의 감상(카드 메모) 수정: 선택이라 비우면 메모가 지워짐 */
export const memoEditSchema = z.object({
  memo: z.string().trim().max(TEXT_MAX_LENGTH, { error: LENGTH_ERROR }),
});

export type ReviewEditValues = z.infer<typeof reviewEditSchema>;
export type MemoEditValues = z.infer<typeof memoEditSchema>;
