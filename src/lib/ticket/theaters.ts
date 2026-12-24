import {
  CLOSED_THEATERS,
  THEATER_ALIASES,
  THEATERS,
} from "@/constants/theaters";
import type { AutoChain } from "./normalize";

/**
 * 3사 극장 지점 목록 대조 (ticket-verify.md "단계" MVP)
 * 티켓에 찍힌 지점명을 목록에서 찾아 표준 이름(constants/theaters.ts)을 돌려줌. 못 찾으면 null -> 검수
 * 비슷한 이름으로는 맞추지 않음 ("역곡"을 확신도 high로 "혁곡"이라 읽은 사례, 오독을 다른 지점에 붙이면 안 됨)
 *
 * 비교 키: 체인 이름 · 공백 · 기호 빼고, 끝의 "점" · "관"(옛 롯데 티켓 "평촌관") 빼고, 소문자
 * "CGV 용산아이파크몰점" · "용산아이파크몰 CGV" · "cgv용산아이파크몰" -> "용산아이파크몰"
 * 괄호가 있는 지점은 괄호 앞 이름으로도 찾음 ("신대방(구로디지털역)" -> "신대방")
 */

const CHAIN_NAME_PATTERN =
  /CGV|LOTTE\s*CINEMA|롯데\s*시네마|MEGABOX|메가박스/gi;

const toKey = (name: string) =>
  name
    .replace(CHAIN_NAME_PATTERN, "")
    .replace(/[\s\p{P}\p{S}]/gu, "")
    .replace(/(.{2,})[점관]$/u, "$1")
    .toLowerCase();

// "신대방(구로디지털역)" -> "신대방"
const withoutParentheses = (name: string) => name.replace(/\(.*\)/, "");

/**
 * 체인별 키 -> 표준 이름. 키 하나에 지점이 둘 이상 걸리면 어느 쪽인지 모르니 그 키는 뺌 (검수로)
 */
const buildIndex = (chain: AutoChain) => {
  const index = new Map<string, string | null>();
  const add = (key: string, name: string) => {
    if (!key) return;
    const existing = index.get(key);
    index.set(key, existing === undefined || existing === name ? name : null);
  };

  for (const name of [...THEATERS[chain], ...CLOSED_THEATERS[chain]]) {
    add(toKey(name), name);
    add(toKey(withoutParentheses(name)), name);
  }
  // 별칭은 직접 정한 것이라 자동으로 만든 키보다 우선
  for (const [alias, name] of Object.entries(THEATER_ALIASES[chain])) {
    index.set(toKey(alias), name);
  }
  return index;
};

const INDEX: Record<AutoChain, Map<string, string | null>> = {
  cgv: buildIndex("cgv"),
  lotte: buildIndex("lotte"),
  megabox: buildIndex("megabox"),
};

// 지점 칸에 같이 읽힌 상영관 · 층 ("홍대입구 2관(8층)" · "코엑스 Dolby Cinema")
const SCREEN_SUFFIX =
  /[(\s]*((?:\d+관|\d+층|IMAX|아이맥스|4DX|MX4D|SCREENX|SUPER\s*PLEX|DOLBY|돌비).*)$/i;

/** 적힌 그대로 먼저 찾고, 없으면 뒤에 붙은 상영관 · 층을 떼고 한 번 더 */
export const findTheater = (chain: AutoChain, name: string): string | null =>
  INDEX[chain].get(toKey(name)) ??
  INDEX[chain].get(toKey(name.replace(SCREEN_SUFFIX, ""))) ??
  null;

/**
 * 상영관 칸 앞에 지점이 같이 읽힌 것 ("코엑스 스크린B" -> 코엑스 + 스크린B). 없으면 null
 * 지점 칸이 비었을 때만 씀. 띄어쓰기로 나눈 앞부분이 지점 이름과 똑같을 때만 인정 (긴 이름부터)
 */
export const theaterInScreen = (
  chain: AutoChain,
  screen: string,
): { theater: string; screen: string } | null => {
  const words = screen.trim().split(/\s+/);
  for (let count = words.length - 1; count > 0; count -= 1) {
    const theater = INDEX[chain].get(toKey(words.slice(0, count).join(" ")));
    if (theater) return { theater, screen: words.slice(count).join(" ") };
  }
  return null;
};

/**
 * 지점 칸에 섞인 상영관 이름 ("코엑스 Dolby Cinema" -> "Dolby Cinema"). 없으면 null
 * 상영관 칸이 비었을 때 대신 씀 (안 쓰면 돌비 시네마 · IMAX 카드가 노테두리가 됨)
 * 티켓에 적힌 그대로가 지점 이름이면 상영관으로 보지 않음
 */
export const screenInTheater = (
  chain: AutoChain,
  name: string,
): string | null => {
  if (INDEX[chain].get(toKey(name))) return null;
  const screen = name.match(SCREEN_SUFFIX)?.[1].trim();
  if (!screen) return null;
  // "코엑스(Dolby Cinema)"는 여는 괄호가 지점 쪽에서 떨어져서 닫는 괄호만 남음
  return screen.includes("(") ? screen : screen.replace(/\)$/, "");
};
