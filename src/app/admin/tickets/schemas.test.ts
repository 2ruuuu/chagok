import { describe, expect, it } from "vitest";
import {
  type ApproveInput,
  approveSchema,
  cancelSchema,
  pickMovieSchema,
  resolveTheater,
} from "./schemas";

const input = (over: Partial<ApproveInput> = {}): ApproveInput => ({
  ticketId: "3f0c2a56-9d5e-4c1f-8a57-0d8f6a1b2c3d",
  movieId: "7b1d4e90-1c2b-4f3a-9e8d-5a6b7c8d9e0f",
  chain: "cgv",
  theater: "용산아이파크몰",
  allowUnlisted: false,
  screen: "IMAX관",
  screenedAt: "2026-12-20T19:30",
  seat: "E10",
  ...over,
});

const errorOf = (over: Partial<ApproveInput>) =>
  approveSchema.safeParse(input(over)).error?.issues[0]?.path[0];

describe("검수에서 적은 극장 이름", () => {
  it("3사는 지점 목록의 표준 이름으로 저장", () => {
    expect(resolveTheater("cgv", "CGV 용산")).toEqual({
      name: "용산아이파크몰",
      unlisted: false,
    });
    expect(resolveTheater("cgv", "강남점").name).toBe("강남");
  });

  it("목록에 없는 3사 지점은 체인 이름 · 공백만 빼고, 확인해야 승인", () => {
    expect(resolveTheater("megabox", "메가박스 없는 동네")).toEqual({
      name: "없는동네",
      unlisted: true,
    });
    expect(errorOf({ theater: "없는 동네" })).toBe("theater");
    expect(errorOf({ theater: "없는 동네", allowUnlisted: true })).toBe(
      undefined,
    );
  });

  it("3사 외 극장은 목록을 안 봄", () => {
    expect(resolveTheater("etc", "씨네큐 신도림")).toEqual({
      name: "씨네큐신도림",
      unlisted: false,
    });
  });
});

describe("승인 폼", () => {
  it("좌석은 E10 형식으로, 자유석은 적은 그대로", () => {
    expect(approveSchema.parse(input({ seat: "e열 10번" })).seat).toBe("E10");
    expect(approveSchema.parse(input({ seat: " 자유석 " })).seat).toBe(
      "자유석",
    );
  });

  it("빈 칸 · 상영 전 시각이면 막음", () => {
    expect(errorOf({ movieId: "" })).toBe("movieId");
    expect(errorOf({ seat: " " })).toBe("seat");
    expect(errorOf({ screenedAt: "" })).toBe("screenedAt");
    expect(errorOf({ screenedAt: "2999-01-01T10:00" })).toBe("screenedAt");
  });
});

describe("인증 취소", () => {
  it("정해 둔 이유만 받음", () => {
    const parse = (reason: string) =>
      cancelSchema.safeParse({ ticketId: input().ticketId, reason }).success;
    expect(parse("not_owned")).toBe(true);
    expect(parse("blurry")).toBe(false);
    expect(parse("")).toBe(false);
  });
});

describe("포스터를 연결할 TMDB 주소", () => {
  const idOf = (tmdb: string) =>
    pickMovieSchema.safeParse({ kobisCode: "20260010", tmdb }).data?.tmdb;

  it("주소 · 번호에서 영화 번호를 꺼냄", () => {
    expect(idOf("https://www.themoviedb.org/movie/496243-parasite")).toBe(
      496243,
    );
    expect(idOf("https://www.themoviedb.org/movie/99?language=ko")).toBe(99);
    expect(idOf("496243")).toBe(496243);
  });

  it("비우면 제목으로 찾고, 영화 주소가 아니면 막음", () => {
    const parse = (tmdb: string) =>
      pickMovieSchema.safeParse({ kobisCode: "20260010", tmdb });
    expect(parse("").data).toEqual({ kobisCode: "20260010", tmdb: undefined });
    expect(parse("https://www.themoviedb.org/tv/1396").success).toBe(false);
    expect(parse("기생충").success).toBe(false);
  });
});
