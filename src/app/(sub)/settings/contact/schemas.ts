import { z } from "zod";

/** 문의 유형 (시안 순서, 첫 번째가 기본 선택). value는 inquiries.category */
export const INQUIRY_CATEGORIES = [
  { value: "usage", label: "이용 문의" },
  { value: "bug", label: "오류 신고" },
  { value: "suggestion", label: "기능 제안" },
  { value: "etc", label: "기타" },
] as const;

export type InquiryCategory = (typeof INQUIRY_CATEGORIES)[number]["value"];

export const INQUIRY_MAX_LENGTH = 500;

/** 문의하기 폼 (클라이언트 · 서버 공통) */
export const inquirySchema = z.object({
  category: z.enum(["usage", "bug", "suggestion", "etc"]),
  body: z
    .string()
    .trim()
    .min(1, { error: "문의 내용을 입력해 주세요." })
    .max(INQUIRY_MAX_LENGTH, {
      error: `${INQUIRY_MAX_LENGTH}자까지 쓸 수 있어요.`,
    }),
  replyEmail: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "올바른 이메일 형식이 아니에요." })),
});

export type InquiryInput = z.input<typeof inquirySchema>;
export type InquiryOutput = z.output<typeof inquirySchema>;
