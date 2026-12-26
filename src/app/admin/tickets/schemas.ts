import { z } from "zod";
import { CANCEL_REASONS } from "@/constants/ticket-review";
import {
  isAutoChain,
  normalizeSeat,
  normalizeTheater,
} from "@/lib/ticket/normalize";
import { findTheater } from "@/lib/ticket/theaters";
import { fromDateTimeInput } from "../_data/format";

/**
 * 3사는 지점 목록의 표준 이름으로, 목록에 없거나 3사가 아니면 체인 이름 · 공백만 뺀 이름으로 (인식 때와 같은 모양).
 * 같은 극장이 다른 글자로 저장되면 같은 티켓을 두 번 인증할 수 있어서
 */
export const resolveTheater = (
  chain: z.infer<typeof chainSchema>,
  value: string,
) => {
  const listed = isAutoChain(chain) ? findTheater(chain, value) : null;
  return {
    name: listed ?? normalizeTheater(value) ?? value,
    /** 3사인데 지점 목록에 없음 */
    unlisted: isAutoChain(chain) && !listed,
  };
};

const chainSchema = z.enum(["cgv", "lotte", "megabox", "etc"], {
  error: "극장 체인을 골라 주세요.",
});

/** 티켓 승인 폼 (클라이언트 · 서버 공통) */
export const approveSchema = z
  .object({
    ticketId: z.uuid(),
    movieId: z.uuid({ error: "영화를 찾아서 골라 주세요." }),
    chain: chainSchema,
    theater: z
      .string()
      .trim()
      .min(1, { error: "극장 이름을 적어 주세요." })
      .max(50, { error: "50자까지 쓸 수 있어요." }),
    /** 목록에 없는 3사 지점인 걸 알고 승인 */
    allowUnlisted: z.boolean(),
    screen: z.string().trim().max(50, { error: "50자까지 쓸 수 있어요." }),
    /** 한국 시각 YYYY-MM-DDTHH:mm */
    screenedAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, {
        error: "상영 날짜와 시각을 모두 넣어 주세요.",
      })
      .refine((value) => fromDateTimeInput(value).getTime() <= Date.now(), {
        error: "아직 상영 전인 시각이에요.",
      }),
    // 자유석처럼 열 · 번호가 없는 좌석도 적을 수 있게, 모양이 맞으면 E10 형식으로만 맞춤
    seat: z
      .string()
      .trim()
      .min(1, { error: "좌석을 적어 주세요." })
      .max(10, { error: "좌석 하나만 적어 주세요." })
      .transform((value) => normalizeSeat(value) ?? value),
  })
  .refine(
    ({ chain, theater, allowUnlisted }) =>
      allowUnlisted || !resolveTheater(chain, theater).unlisted,
    {
      path: ["theater"],
      error: "목록에 없는 지점이에요. 이름이 맞으면 아래에 표시해 주세요.",
    },
  );

export type ApproveInput = z.input<typeof approveSchema>;
export type ApproveOutput = z.output<typeof approveSchema>;

export const rejectSchema = z.object({
  ticketId: z.uuid(),
  reason: z.enum(["blurry", "not_ticket", "duplicate"]),
});

export const cancelSchema = z.object({
  ticketId: z.uuid(),
  reason: z.enum(CANCEL_REASONS.map(({ value }) => value)),
});

export const movieSearchSchema = z.object({
  query: z
    .string()
    .trim()
    .min(1, { error: "영화 제목을 적어 주세요." })
    .max(100, { error: "제목이 너무 길어요." }),
});

export const pickMovieSchema = z.object({
  kobisCode: z.string().regex(/^[0-9A-Za-z]{1,20}$/),
  /** 포스터를 못 찾았을 때 붙여 넣은 TMDB 주소 · 번호. 비우면 제목으로 찾음 */
  tmdb: z
    .string()
    .trim()
    .transform((value, context) => {
      if (!value) return undefined;
      const id = value.match(/(?:^|\/movie\/)(\d{1,9})(?:[-/?#].*)?$/)?.[1];
      if (!id) {
        context.addIssue({
          code: "custom",
          message: "themoviedb.org의 영화 주소를 붙여 넣어 주세요.",
        });
        return z.NEVER;
      }
      return Number(id);
    }),
});
