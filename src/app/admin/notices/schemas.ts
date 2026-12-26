import { z } from "zod";

export const NOTICE_TITLE_MAX = 100;
export const NOTICE_BODY_MAX = 5000;

/** 공지 폼 (클라이언트 · 서버 공통) */
export const noticeSchema = z.object({
  /** 새 공지면 null */
  noticeId: z.guid().nullable(),
  title: z
    .string()
    .trim()
    .min(1, { error: "제목을 적어 주세요." })
    .max(NOTICE_TITLE_MAX, {
      error: `${NOTICE_TITLE_MAX}자까지 쓸 수 있어요.`,
    }),
  body: z
    .string()
    .trim()
    .min(1, { error: "내용을 적어 주세요." })
    .max(NOTICE_BODY_MAX, { error: `${NOTICE_BODY_MAX}자까지 쓸 수 있어요.` }),
});

export type NoticeInput = z.input<typeof noticeSchema>;
export type NoticeOutput = z.output<typeof noticeSchema>;
