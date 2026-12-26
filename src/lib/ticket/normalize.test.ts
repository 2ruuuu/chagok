import { describe, expect, it } from "vitest";
import {
  expandSeat,
  expandSeats,
  normalizeBookingNumber,
  normalizeChain,
  normalizeSeat,
  normalizeTheater,
  pickShowtimeByRelease,
  resolveShowtime,
  type Showtime,
} from "./normalize";

describe("normalizeChain", () => {
  it.each([
    ["CGV", "cgv"],
    ["cgv", "cgv"],
    ["LOTTE", "lotte"],
    ["롯데 시네마", "lotte"],
    ["메가박스", "megabox"],
    ["OTHER", "etc"],
    ["씨네Q", "etc"],
  ])("%s -> %s", (raw, expected) => {
    expect(normalizeChain(raw)).toBe(expected);
  });

  it("못 읽었으면 null (그 외 극장과 구분)", () => {
    expect(normalizeChain(null)).toBeNull();
    expect(normalizeChain("")).toBeNull();
  });
});

describe("normalizeTheater", () => {
  it.each([
    ["메가박스 코엑스", "코엑스"],
    ["코엑스", "코엑스"],
    ["CGV 광주터미널", "광주터미널"],
    ["롯데 시네마 월드타워", "월드타워"],
    ["LOTTE CINEMA 월드타워", "월드타워"],
    ["iOS-코엑스", "코엑스"],
    ["Android-송도", "송도"],
  ])("%s -> %s", (raw, expected) => {
    expect(normalizeTheater(raw)).toBe(expected);
  });

  it("체인 이름만 있으면 지점을 모르는 것", () => {
    expect(normalizeTheater("CGV")).toBeNull();
  });
});

describe("normalizeSeat", () => {
  it.each([
    ["E열 10", "E10"],
    ["E10", "E10"],
    ["I-12", "I12"],
    ["B - 4", "B4"],
    ["D열 9번", "D9"],
    ["B열1번", "B1"],
    ["f05", "F5"],
    ["AA3", "AA3"],
    ["가열 12번", "가12"],
    ["J(제이)열 12번", "J12"],
  ])("%s -> %s", (raw, expected) => {
    expect(normalizeSeat(raw)).toBe(expected);
  });

  it.each(["자유석", "비지정석", "12", "F", ""])("%j는 좌석이 아님", (raw) => {
    expect(normalizeSeat(raw)).toBeNull();
  });
});

describe("expandSeat", () => {
  it.each([
    ["F12", ["F12"]],
    ["F열9-10번", ["F9", "F10"]],
    ["F9~F10", ["F9", "F10"]],
    ["F9-F11", ["F9", "F10", "F11"]],
    ["F12,F13", ["F12", "F13"]],
    ["F12, F13", ["F12", "F13"]],
    ["G열 5,6번", ["G5", "G6"]],
    ["가열 1-2번", ["가1", "가2"]],
  ])("%s", (raw, expected) => {
    expect(expandSeat(raw)).toEqual(expected);
  });

  it("열 바로 뒤 하이픈은 범위가 아니라 한 자리", () => {
    expect(expandSeat("I-12")).toEqual(["I12"]);
  });

  it("최대 10자리까지만 펼침 (오독으로 좌석을 무더기로 잡지 않게)", () => {
    expect(expandSeat("F1-10")).toHaveLength(10);
    expect(expandSeat("F1-11")).toBeNull();
    expect(expandSeat("F1-100")).toBeNull();
  });

  it.each([
    ["열이 다른 범위", "F9-G10"],
    ["거꾸로 된 범위", "F10-9"],
    ["하나라도 못 읽으면 전부", "F12, 자유석"],
    ["앞 좌석이 없는 숫자", "5,6번"],
  ])("%s -> null", (_, raw) => {
    expect(expandSeat(raw)).toBeNull();
  });
});

describe("normalizeBookingNumber", () => {
  it("숫자 · 영문만 남김", () => {
    expect(normalizeBookingNumber("0000-111-22222")).toBe("000011122222");
    expect(normalizeBookingNumber("ab 12")).toBe("AB12");
  });

  it("남는 글자가 없으면 null", () => {
    expect(normalizeBookingNumber("- -")).toBeNull();
    expect(normalizeBookingNumber(null)).toBeNull();
  });
});

// 2026-12-23 (수) 12:00 KST
const NOW = new Date("2026-12-23T12:00:00+09:00");

const resolve = (
  input: Partial<Parameters<typeof resolveShowtime>[0]>,
  now = NOW,
) =>
  resolveShowtime(
    { year: null, monthDay: null, weekday: null, time: "19:30", ...input },
    now,
  );

/** 성공한 결과만 꺼냄 */
const showtimeOf = (...args: Parameters<typeof resolve>): Showtime => {
  const result = resolve(...args);
  if (!result.ok) throw new Error(`상영일시를 못 정함: ${result.reason}`);
  return result.showtime;
};

describe("resolveShowtime: 연도가 있는 티켓", () => {
  it("한국 시간으로 상영 시각을 만듦", () => {
    const showtime = showtimeOf({
      year: 2026,
      monthDay: "12-20",
      weekday: "일",
    });
    expect(showtime.date).toBe("2026-12-20");
    expect(showtime.weekday).toBe("일");
    expect(showtime.screenedAt.toISOString()).toBe("2026-12-20T10:30:00.000Z");
    expect(showtime.yearInferred).toBe(false);
  });

  it.each([
    "일",
    "일요일",
    "(일)",
    "SUN",
    "Sunday",
  ])("요일 표기 %s도 맞음", (weekday) => {
    expect(resolve({ year: 2026, monthDay: "12-20", weekday }).ok).toBe(true);
  });

  it.each(["12-5", "12.05", "12/5"])("월일 표기 %s", (monthDay) => {
    expect(showtimeOf({ year: 2026, monthDay }).date).toBe("2026-12-05");
  });

  it("연도와 요일이 안 맞으면 mismatch", () => {
    expect(resolve({ year: 2026, monthDay: "12-20", weekday: "월" })).toEqual({
      ok: false,
      reason: "mismatch",
    });
  });

  it("상영 시작 전이면 future, 시작했으면 인정", () => {
    const today = { year: 2026, monthDay: "12-23" };
    expect(resolve({ ...today, time: "12:01" })).toEqual({
      ok: false,
      reason: "future",
    });
    expect(resolve({ ...today, time: "12:00" }).ok).toBe(true);
  });

  it.each([
    ["월일 없음", { monthDay: null }],
    ["시각 없음", { time: null }],
    ["없는 날짜", { monthDay: "02-30" }],
    ["30시 이후는 오독", { time: "30:10" }],
    ["없는 분", { time: "19:60" }],
  ])("%s -> missing", (_, input) => {
    expect(resolve({ year: 2026, monthDay: "12-20", ...input })).toEqual({
      ok: false,
      reason: "missing",
    });
  });
});

describe("resolveShowtime: 자정 넘긴 표기", () => {
  it("다음 날 새벽으로 바꾸고, 요일은 적힌 날짜로 비교", () => {
    const showtime = showtimeOf({
      year: 2008,
      monthDay: "03-13",
      weekday: "목",
      time: "24:30",
    });
    expect(showtime.date).toBe("2008-03-14");
    expect(showtime.time).toBe("00:30");
    expect(showtime.weekday).toBe("금");
    expect(showtime.screenedAt.toISOString()).toBe("2008-03-13T15:30:00.000Z");
  });

  it("다음 날 00:30으로 적힌 티켓과 같은 시각 (중복 확인이 되게)", () => {
    const late = showtimeOf({ year: 2025, monthDay: "12-31", time: "24:30" });
    const next = showtimeOf({ year: 2026, monthDay: "01-01", time: "00:30" });
    expect(late.screenedAt).toEqual(next.screenedAt);
  });

  it("연도가 없어도 적힌 날짜의 요일로 해를 고름", () => {
    const showtime = showtimeOf({
      monthDay: "03-23",
      weekday: "토",
      time: "25:10",
    });
    expect(showtime.date).toBe("2024-03-24");
    expect(showtime.time).toBe("01:10");
  });

  it("아직 상영 전이면 future", () => {
    expect(resolve({ year: 2026, monthDay: "12-23", time: "24:30" })).toEqual({
      ok: false,
      reason: "future",
    });
  });
});

describe("resolveShowtime: 연도가 없는 모바일 티켓", () => {
  it("요일이 맞는 가장 가까운 지난 해를 고르고, 다른 해도 남김", () => {
    const showtime = showtimeOf({ monthDay: "03-23", weekday: "토" });
    expect(showtime.date).toBe("2024-03-23");
    expect(showtime.alternatives.map((item) => item.date)).toEqual([
      "2019-03-23",
    ]);
    expect(showtime.yearInferred).toBe(true);
    expect(showtime.yearGuessed).toBe(false);
    expect(showtime.hasUpcoming).toBe(false);
  });

  it("요일도 없으면 가장 가까운 지난 날짜로 두고 추측으로 표시", () => {
    const showtime = showtimeOf({ monthDay: "12-24" });
    expect(showtime.date).toBe("2025-12-24");
    expect(showtime.yearGuessed).toBe(true);
  });

  it("곧 올 날짜와도 맞으면 hasUpcoming", () => {
    const showtime = showtimeOf({ monthDay: "12-24", weekday: "목" });
    expect(showtime.date).toBe("2020-12-24");
    expect(showtime.hasUpcoming).toBe(true);
  });

  it("12월에 산 1월 티켓도 곧 올 날짜로 봄", () => {
    expect(showtimeOf({ monthDay: "01-02", weekday: "토" }).hasUpcoming).toBe(
      true,
    );
  });

  it("지난 해로는 안 맞고 곧 올 날짜와만 맞으면 future", () => {
    // 2028-02-29 (화), 앞선 윤년은 2024(목) · 2020(토)
    expect(
      resolve(
        { monthDay: "02-29", weekday: "화" },
        new Date("2028-02-20T12:00:00+09:00"),
      ),
    ).toEqual({ ok: false, reason: "future" });
  });

  it("모르는 요일 표기는 mismatch (추측하지 않음)", () => {
    expect(resolve({ monthDay: "03-23", weekday: "?토" }).ok).toBe(true);
    expect(resolve({ monthDay: "03-23", weekday: "모름" })).toEqual({
      ok: false,
      reason: "mismatch",
    });
  });

  it("서버가 UTC여도 올해는 한국 시간 기준", () => {
    // UTC로는 아직 2026-12-31
    const now = new Date("2027-01-01T00:30:00+09:00");
    const showtime = showtimeOf(
      { monthDay: "01-01", weekday: "금", time: "00:10" },
      now,
    );
    expect(showtime.date).toBe("2027-01-01");
  });
});

describe("pickShowtimeByRelease", () => {
  it("개봉한 해로 다시 고름 (2019년 돈 티켓이 2024년으로 잡히던 문제)", () => {
    const picked = pickShowtimeByRelease(
      showtimeOf({ monthDay: "03-23", weekday: "토" }),
      "2019-03-20",
    );
    expect(picked.showtime.date).toBe("2019-03-23");
    expect(picked.reason).toBeNull();
  });

  it("개봉 전인 해는 빼고, 시사회 기간(30일)은 인정", () => {
    const showtime = showtimeOf({ monthDay: "03-23", weekday: "토" });
    const preview = pickShowtimeByRelease(showtime, "2024-04-22");
    expect(preview.showtime.date).toBe("2024-03-23");
    expect(preview.reason).toBeNull();
    expect(pickShowtimeByRelease(showtime, "2024-04-23").reason).toBe(
      "showtime_mismatch",
    );
  });

  it("개봉 후 1년이 넘은 해만 맞으면 검수 (재개봉일 수 있음)", () => {
    const picked = pickShowtimeByRelease(
      showtimeOf({ monthDay: "03-23", weekday: "토" }),
      "2010-07-21",
    );
    expect(picked.showtime.date).toBe("2024-03-23");
    expect(picked.reason).toBe("year_ambiguous");
  });

  it("아직 상영 전인 예매 티켓은 future (2020년 티켓으로 발급하지 않게)", () => {
    const picked = pickShowtimeByRelease(
      showtimeOf({ monthDay: "12-24", weekday: "목" }),
      "2026-12-16",
    );
    expect(picked.reason).toBe("future");
  });

  it("지난 해 첫 상영과도 곧 올 날짜와도 맞으면 검수", () => {
    const picked = pickShowtimeByRelease(
      showtimeOf({ monthDay: "12-24", weekday: "목" }),
      "2020-12-10",
    );
    expect(picked.showtime.date).toBe("2020-12-24");
    expect(picked.reason).toBe("year_ambiguous");
  });

  it("요일 없이 추측한 해는 개봉일이 맞아도 검수", () => {
    const picked = pickShowtimeByRelease(
      showtimeOf({ monthDay: "12-20" }),
      "2026-12-16",
    );
    expect(picked.reason).toBe("year_ambiguous");
  });

  it("연도가 적힌 티켓은 안 바꿈", () => {
    const showtime = showtimeOf({ year: 2024, monthDay: "03-23" });
    expect(pickShowtimeByRelease(showtime, "2019-03-20")).toEqual({
      showtime,
      reason: null,
    });
  });
});

describe("expandSeats: 칸이 나뉘어 온 좌석", () => {
  it.each([
    [
      ["D열 9번", "10번"],
      [["D9"], ["D10"]],
    ],
    [
      ["B1", "C2"],
      [["B1"], ["C2"]],
    ],
    [
      ["9번", "10번"],
      [null, null],
    ],
    [
      ["8열 6번", "7번"],
      [null, null],
    ],
  ])("%j -> %j", (raws, expected) => {
    expect(expandSeats(raws)).toEqual(expected);
  });
});

describe("normalizeBookingNumber: 사업자번호", () => {
  it("사업자번호는 예매번호로 쓰지 않음", () => {
    expect(normalizeBookingNumber("236-85-01702")).toBeNull();
    expect(normalizeBookingNumber("9043-530-22874")).toBe("904353022874");
  });
});
