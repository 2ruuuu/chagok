/**
 * LLM이 읽은 값을 지문용 표준 모양으로 바꿈 (ticket-verify.md "지문")
 * 모델 · 실행마다 표기가 달라서 LLM에 맡기지 않고 여기서 정규화함
 */

export type Chain = "cgv" | "lotte" | "megabox" | "etc";

/** 자동 인증 대상 (3사) */
export type AutoChain = Exclude<Chain, "etc">;

export const AUTO_VERIFY_CHAINS: Chain[] = ["cgv", "lotte", "megabox"];

export const isAutoChain = (chain: Chain | null): chain is AutoChain =>
  chain !== null && AUTO_VERIFY_CHAINS.includes(chain);

const CHAIN_ALIASES: Record<string, Chain> = {
  CGV: "cgv",
  LOTTE: "lotte",
  롯데시네마: "lotte",
  MEGABOX: "megabox",
  메가박스: "megabox",
  OTHER: "etc",
};

/** 체인. 못 읽었으면 null */
export const normalizeChain = (raw: string | null): Chain | null => {
  if (!raw) return null;
  return CHAIN_ALIASES[raw.replace(/\s/g, "").toUpperCase()] ?? "etc";
};

// 극장 이름 앞뒤에 붙는 체인 이름 ("메가박스 코엑스", "CGV용산아이파크몰", "롯데시네마 월드타워")
const CHAIN_NAME_PATTERN =
  /CGV|LOTTE\s*CINEMA|롯데\s*시네마|MEGABOX|메가박스/gi;

// 메가박스 종이 티켓은 지점 앞에 예매한 기기가 붙음 ("iOS-코엑스", "Android-송도")
const DEVICE_PREFIX = /^\s*(?:iOS|Android)\s*-\s*/i;

/** 극장: 체인 이름 떼고 지점명만, 공백 제거 ("메가박스 코엑스" -> "코엑스") */
export const normalizeTheater = (raw: string | null) => {
  if (!raw) return null;
  const name = raw
    .replace(DEVICE_PREFIX, "")
    .replace(CHAIN_NAME_PATTERN, "")
    .replace(/\s/g, "");
  return name || null;
};

// 열 이름: 알파벳(A · AA), 독립 · 예술 극장 등은 한글(가 · 나 · 다)
const SEAT_ROW = "[A-Z]{1,2}|[가나다라마바사아자차카타파하]";
const SEAT_PATTERN = new RegExp(
  `^(${SEAT_ROW})\\s*열?\\s*-?\\s*(\\d{1,3})\\s*번?$`,
);

/** 좌석: "E열 10" · "I-12" · "B - 4" · "D열 9번" · "B열1번" · "가열 12번" -> "E10" · "I12" · "B4" · "D9" · "B1" · "가12". 모양이 다르면 null */
export const normalizeSeat = (raw: string) => {
  // 옛 메가박스 티켓은 열 뒤에 읽는 법이 붙음 ("J(제이)열 12번")
  const text = raw.replace(/^(\s*[A-Za-z]{1,2})\s*\([가-힣]+\)/, "$1");
  const match = text.trim().toUpperCase().match(SEAT_PATTERN);
  if (!match) return null;
  return `${match[1]}${Number(match[2])}`;
};

// 연속 좌석 한 줄 표기: "F열9-10번" · "F9-10" · "F9~F10" · "F9-F10" (같은 열, 앞 번호 < 뒤 번호)
const SEAT_RANGE_PATTERN = new RegExp(
  `^(${SEAT_ROW})\\s*열?\\s*(\\d{1,3})\\s*번?\\s*[-~]\\s*(${SEAT_ROW})?\\s*열?\\s*(\\d{1,3})\\s*번?$`,
);
// 같이 예매한 좌석이 이보다 많이 이어질 일은 거의 없음 (오독으로 F1-100 같은 값이 오면 못 읽은 것으로)
const MAX_SEAT_RANGE = 10;

/** 좌석 한 덩어리: 하나 또는 연속 좌석 */
const expandSeatPart = (raw: string): string[] | null => {
  const single = normalizeSeat(raw);
  if (single) return [single];

  const match = raw.trim().toUpperCase().match(SEAT_RANGE_PATTERN);
  if (!match) return null;
  const [, row, fromText, toRow, toText] = match;
  if (toRow && toRow !== row) return null;
  const from = Number(fromText);
  const to = Number(toText);
  if (from >= to || to - from >= MAX_SEAT_RANGE) return null;
  return Array.from({ length: to - from + 1 }, (_, i) => `${row}${from + i}`);
};

/**
 * 좌석 한 칸을 좌석 목록으로. 보통은 하나, 연속 좌석 표기면 펼침 ("F열9-10번" -> F9, F10). 모양이 다르면 null
 * "I-12" · "B - 4"는 열 문자 바로 뒤 하이픈이라 한 자리 좌석 (normalizeSeat)
 * 한 칸에 여러 개("F12, F13" · "G열 5,6번")면 나눠서 읽고, 하나라도 못 읽으면 전부 null (일부만 잡지 않게)
 */
export const expandSeat = (raw: string): string[] | null => {
  const seats: string[] = [];
  for (const part of raw.split(/[,/·]/)) {
    // "G열 5,6번"의 "6번"처럼 숫자만 있으면 앞 좌석과 같은 열
    const row = seats.at(-1)?.replace(/\d+$/, "");
    const isNumberOnly = /^\s*\d{1,3}\s*번?\s*$/.test(part);
    const expanded = expandSeatPart(isNumberOnly && row ? row + part : part);
    if (!expanded) return null;
    seats.push(...expanded);
  }
  return seats;
};

/**
 * AI가 준 좌석 칸들을 칸마다 펼침 (못 읽은 칸은 null)
 * "D열 9번, 10번"이 ["D열 9번", "10번"]으로 나뉘어 오면 숫자만 있는 칸은 앞 칸과 같은 열로
 */
export const expandSeats = (raws: string[]): (string[] | null)[] => {
  let row: string | undefined;
  return raws.map((raw) => {
    const isNumberOnly = /^\s*\d{1,3}\s*번?\s*$/.test(raw);
    const expanded = expandSeat(isNumberOnly && row ? row + raw : raw);
    row = expanded?.at(-1)?.replace(/\d+$/, "");
    return expanded;
  });
};

// 사업자번호 "236-85-01702". 같은 극장 티켓마다 똑같이 찍혀서 예매번호로 쓰면 남의 티켓과 중복으로 잡힘
const BUSINESS_NUMBER = /^\s*\d{3}-\d{2}-\d{5}\s*$/;

/** 예매번호: 숫자 · 영문만 (하이픈 · 공백 제거). 사업자번호를 잘못 읽었으면 null */
export const normalizeBookingNumber = (raw: string | null) => {
  if (raw && BUSINESS_NUMBER.test(raw)) return null;
  const value = raw?.replace(/[^0-9A-Za-z]/g, "").toUpperCase();
  return value || null;
};

const DAY_MS = 24 * 60 * 60 * 1000;

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const ENGLISH_WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

/** 요일: "일요일" · "(일)" · "SUN" -> "일". 모르는 표기는 그대로 둠 (요일이 안 맞는 것으로 보고 검수로) */
const normalizeWeekday = (raw: string | null) => {
  const value = raw?.replace(/[\s\p{P}]/gu, "").toUpperCase();
  if (!value) return null;
  const english = ENGLISH_WEEKDAYS.indexOf(value.slice(0, 3));
  return WEEKDAYS[english] ?? value.replace(/요일$/, "");
};

// 연도가 없는 모바일 티켓에서 거슬러 올라가 볼 햇수 (관람일 제한은 없지만 요일이 맞는 해가 6~11년마다 돌아옴)
const YEAR_LOOKBACK = 10;
// 연도 없는 티켓의 월일 · 요일이 이 안의 앞날과 맞으면 아직 안 본 예매 티켓일 수 있음 (예매가 열리는 기간보다 넉넉하게)
const UPCOMING_DAYS = 60;

// 심야 상영을 "24:30" · "25:10"처럼 적는 시각의 끝 (29시 = 다음 날 새벽 5시). 넘으면 오독으로 봄
const MAX_LATE_HOUR = 29;

/** YYYY-MM-DD의 요일 한 글자. 없는 날짜면 null */
const weekdayOf = (date: string) => {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  // 2월 30일 같은 날짜는 Date가 3월로 넘겨버려서 되돌려 비교
  if (parsed.toISOString().slice(0, 10) !== date) return null;
  return WEEKDAYS[parsed.getUTCDay()];
};

/** YYYY-MM-DD의 다음 날 */
const nextDate = (date: string) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + DAY_MS).toISOString().slice(0, 10);

const kstYear = (now: Date) =>
  Number(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Seoul",
      year: "numeric",
    }).format(now),
  );

export type Showtime = {
  /** 상영 시작 (DB screened_at) */
  screenedAt: Date;
  /** YYYY-MM-DD (KST) */
  date: string;
  /** HH:mm */
  time: string;
  weekday: string;
  /** 티켓에 연도가 없어 요일로 정함 */
  yearInferred: boolean;
  /** 연도도 요일도 없어 가장 가까운 지난 날짜로 정함 -> 검수 */
  yearGuessed: boolean;
  /** 연도를 요일로 정했을 때 요일이 맞는 다른 해들 (최근 해부터). 영화 개봉일로 다시 고를 때 씀 (pickShowtimeByRelease) */
  alternatives: Showtime[];
  /** 연도가 없고, 곧 올 날짜(60일 안)와도 월일 · 요일이 맞음 -> 아직 상영 전인 티켓일 수 있어서 영화로 확인 (pickShowtimeByRelease) */
  hasUpcoming: boolean;
};

export type ShowtimeResult =
  | { ok: true; showtime: Showtime }
  /** missing: 월일 · 시각을 못 읽음 / mismatch: 연도와 요일이 안 맞음 / future: 아직 상영 전 */
  | { ok: false; reason: "missing" | "mismatch" | "future" };

/**
 * 상영일시. 모바일 티켓엔 연도가 없음 -> 오늘 이전에서 월일 · 요일이 맞는 가장 가까운 해 (ticket-verify.md "LLM 추출")
 * 상영 시작 시각이 아직 안 지났으면 future. 연도가 없으면 지난 해로도 맞을 수 있어서 hasUpcoming으로 표시만 함
 */
export const resolveShowtime = (
  input: {
    year: number | null;
    monthDay: string | null;
    weekday: string | null;
    time: string | null;
  },
  now = new Date(),
): ShowtimeResult => {
  const weekdayText = normalizeWeekday(input.weekday);
  const monthDay = input.monthDay?.match(/^(\d{1,2})[-./](\d{1,2})$/);
  const time = input.time?.match(/^(\d{1,2}):(\d{2})$/);
  if (!monthDay || !time) return { ok: false, reason: "missing" };

  const md = `${monthDay[1].padStart(2, "0")}-${monthDay[2].padStart(2, "0")}`;
  const hm = `${String(Number(time[1]) % 24).padStart(2, "0")}:${time[2]}`;
  const hour = Number(time[1]);
  if (hour > MAX_LATE_HOUR || Number(time[2]) > 59) {
    return { ok: false, reason: "missing" };
  }
  // "3/13(목) 24:30" = 3/14 00:30. 실제 날짜로 바꿔서 어느 쪽으로 적힌 티켓이든 지문이 같게
  const isLateNight = hour > 23;

  const build = (year: number, yearInferred: boolean, yearGuessed: boolean) => {
    const printedDate = `${year}-${md}`;
    if (!weekdayOf(printedDate)) return null;
    const date = isLateNight ? nextDate(printedDate) : printedDate;
    const weekday = weekdayOf(date);
    if (!weekday) return null;
    const showtime: Showtime = {
      screenedAt: new Date(`${date}T${hm}:00+09:00`),
      date,
      time: hm,
      weekday,
      yearInferred,
      yearGuessed,
      alternatives: [],
      hasUpcoming: false,
    };
    return showtime;
  };

  // 요일은 티켓에 적힌 날짜로 비교 (자정을 넘겨도 티켓엔 전날 요일이 적힘)
  const matchesWeekday = (year: number) =>
    !weekdayText || weekdayText === weekdayOf(`${year}-${md}`);

  if (input.year !== null) {
    const showtime = build(input.year, false, false);
    if (!showtime) return { ok: false, reason: "missing" };
    if (!matchesWeekday(input.year)) return { ok: false, reason: "mismatch" };
    if (showtime.screenedAt > now) return { ok: false, reason: "future" };
    return { ok: true, showtime };
  }

  const thisYear = kstYear(now);
  // 12월에 산 1월 티켓도 있어서 다음 해까지
  const upcomingLimit = now.getTime() + UPCOMING_DAYS * DAY_MS;
  const hasUpcoming = [thisYear, thisYear + 1].some((year) => {
    const showtime = build(year, true, false);
    return (
      showtime !== null &&
      showtime.screenedAt > now &&
      showtime.screenedAt.getTime() <= upcomingLimit &&
      matchesWeekday(year)
    );
  });

  const matches: Showtime[] = [];
  for (let year = thisYear; year >= thisYear - YEAR_LOOKBACK; year -= 1) {
    const showtime = build(year, true, weekdayText === null);
    if (!showtime || showtime.screenedAt > now) continue;
    if (!matchesWeekday(year)) continue;
    matches.push(showtime);
    // 요일이 없으면 해를 가릴 단서가 없어서 가장 가까운 해 하나만
    if (!weekdayText) break;
  }
  const [nearest, ...alternatives] = matches;
  if (!nearest) {
    return { ok: false, reason: hasUpcoming ? "future" : "mismatch" };
  }
  return { ok: true, showtime: { ...nearest, alternatives, hasUpcoming } };
};

// 개봉 전 시사회로 볼 수 있는 기간 (movie.ts PREVIEW_DAYS와 같음)
const PREVIEW_DAYS = 30;
// 개봉 후 이 안이면 첫 상영 기간으로 봄. 넘으면 재개봉일 수도 있어서 해를 확신 못 함
const FIRST_RUN_DAYS = 365;

/**
 * 연도 없는 모바일 티켓: 요일이 맞는 해 중에서 영화 개봉일과 맞는 해를 고름 (ticket-verify.md "LLM 추출")
 * - 개봉 전(시사회 30일 제외)인 해는 뺌
 * - 남은 해 중 가장 이른 해가 개봉 후 1년 안이면 그 해 (첫 상영 기간)
 * - 1년 넘게 지난 해만 남으면 가장 가까운 해로 두고 검수 (재개봉일 수도 있음)
 * - 맞는 해가 없으면 검수
 * 곧 올 날짜와도 맞는 티켓(hasUpcoming)은 첫 상영 기간인 해가 있을 때만 검수로, 없으면 future (아직 상영 전)
 * 연도가 적힌 티켓은 그대로 (여기서 안 바꿈)
 */
export const pickShowtimeByRelease = (
  showtime: Showtime,
  releasedAt: string,
): {
  showtime: Showtime;
  reason: "year_ambiguous" | "showtime_mismatch" | "future" | null;
} => {
  if (!showtime.yearInferred) return { showtime, reason: null };

  const released = Date.parse(`${releasedAt}T00:00:00+09:00`);
  const candidates = [showtime, ...showtime.alternatives].filter(
    (item) => item.screenedAt.getTime() >= released - PREVIEW_DAYS * DAY_MS,
  );

  const earliest = candidates.at(-1);
  if (
    earliest &&
    earliest.screenedAt.getTime() - released <= FIRST_RUN_DAYS * DAY_MS
  ) {
    return {
      showtime: earliest,
      reason:
        showtime.yearGuessed || showtime.hasUpcoming ? "year_ambiguous" : null,
    };
  }
  if (showtime.hasUpcoming) return { showtime, reason: "future" };
  if (!earliest) return { showtime, reason: "showtime_mismatch" };
  return { showtime: candidates[0], reason: "year_ambiguous" };
};
