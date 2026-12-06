import type { Chain } from "@/lib/ticket/normalize";

/**
 * 카드 등급 (product.md 카드 등급): 상영관으로 정함. 관람등급(15세 이상 등, grade)과 헷갈리지 않게 tier로 부름
 * 아래로 갈수록 높음 (테두리 재질 이름 그대로)
 * - standard 노테두리: 일반관 + 음향 · 좌석 특화관 (Dolby Atmos · 광음시네마 · 샤롯데 등)
 * - bronze 브론즈: 몸으로 느끼는 4D (4DX · MX4D · SUPER 4D), 특별관 중 제일 흔함
 * - silver 실버: 화면 기술관 (SCREENX · LED · 돌비 비전)
 * - gold 골드: 각 사 자체 대형관 (ULTRA 4DX · SUPER PLEX)
 * - diamond 다이아: 세계 공인 대형 포맷 (IMAX · 돌비 시네마)
 * - red 레드: 성지, 국내 딱 한 곳 (용산 IMAX · 월드타워 SUPER PLEX)
 */
export type CardTier =
  | "standard"
  | "bronze"
  | "silver"
  | "gold"
  | "diamond"
  | "red";

/** 낮은 등급부터 (정렬 · 비교용) */
export const CARD_TIERS: CardTier[] = [
  "standard",
  "bronze",
  "silver",
  "gold",
  "diamond",
  "red",
];

export type ScreenFormat = {
  /** 화면에 보이는 포맷 이름 (컬렉션 뱃지 · 카드 명판 · 많이 본 포맷) */
  format: string;
  tier: CardTier;
};

const STANDARD: ScreenFormat = { format: "2D", tier: "standard" };

/**
 * 상영관 이름 -> 포맷. 위에서부터 먼저 맞는 것
 * 순서 주의: ULTRA 4DX가 4DX보다, 돌비 비전 · 애트모스가 돌비 시네마보다 먼저
 * 바꾸면 테두리 가이드 칩(app/(sub)/collection/tiers/_constants.ts)도 같이
 */
const FORMAT_RULES: { pattern: RegExp; result: ScreenFormat }[] = [
  {
    pattern: /ULTRA\s*4DX|4DX\s*SCREEN|통합관/i,
    result: { format: "ULTRA 4DX", tier: "gold" },
  },
  { pattern: /IMAX|아이맥스/i, result: { format: "IMAX", tier: "diamond" } },
  {
    pattern: /SUPER\s*PLEX|[수슈]퍼\s*플렉스/i,
    result: { format: "SUPER PLEX", tier: "gold" },
  },
  // 메가박스 "돌비 비전+애트모스": 돌비 시네마보다 아래 (화면 기술관이라 실버)
  {
    pattern: /DOLBY\s*VISION|돌비\s*비전/i,
    result: { format: "DOLBY VISION", tier: "silver" },
  },
  // CGV Dolby Atmos: 음향만 특화, 화면은 일반관
  {
    pattern: /ATMOS|애트모스/i,
    result: { format: "DOLBY ATMOS", tier: "standard" },
  },
  {
    pattern: /DOLBY|돌비/i,
    result: { format: "DOLBY CINEMA", tier: "diamond" },
  },
  { pattern: /MX4D/i, result: { format: "MX4D", tier: "bronze" } },
  {
    pattern: /SUPER\s*4D|[수슈]퍼\s*4D/i,
    result: { format: "SUPER 4D", tier: "bronze" },
  },
  { pattern: /4DX/i, result: { format: "4DX", tier: "bronze" } },
  {
    pattern: /SCREEN\s*X|스크린\s*X/i,
    result: { format: "SCREENX", tier: "silver" },
  },
  // 롯데 수퍼LED · 메가박스 MEGA | LED
  { pattern: /LED/i, result: { format: "LED", tier: "silver" } },
];

/**
 * 국내 딱 한 곳뿐인 상영관(성지, 레드): 체인 + 지점(표준 이름, 체인 이름 · 공백 뺌) + 포맷
 * 바꾸면 테두리 가이드 칩(app/(sub)/collection/tiers/_constants.ts)도 같이
 */
const LANDMARKS: { chain: Chain; theater: string; format: string }[] = [
  // 용아맥: 국내 유일 1.43:1 IMAX
  { chain: "cgv", theater: "용산아이파크몰", format: "IMAX" },
  // 세계 최대 스크린 (기네스)
  { chain: "lotte", theater: "월드타워", format: "SUPER PLEX" },
];

/** 상영관 이름 -> 포맷 · 등급 (없거나 일반관이면 2D · 기본) */
export const screenFormat = (
  screen: string | null,
  chain: Chain | null = null,
): ScreenFormat => {
  if (!screen) return STANDARD;
  const matched = FORMAT_RULES.find(({ pattern }) => pattern.test(screen));
  if (!matched) return STANDARD;

  // CGV에는 돌비 시네마가 없음: "Dolby"만 적힌 CGV 상영관은 Dolby Atmos(음향관)
  if (chain === "cgv" && matched.result.format === "DOLBY CINEMA") {
    return { format: "DOLBY ATMOS", tier: "standard" };
  }
  return matched.result;
};

/** 티켓의 체인 · 지점 · 상영관 -> 카드 포맷 · 등급 (성지는 지점까지 봄) */
export const cardTier = ({
  chain,
  theater,
  screen,
}: {
  chain: Chain | null;
  /** 표준 지점 이름 (tickets.theater, 예: 용산아이파크몰) */
  theater: string | null;
  screen: string | null;
}): ScreenFormat => {
  const result = screenFormat(screen, chain);
  const isLandmark = LANDMARKS.some(
    (landmark) =>
      landmark.chain === chain &&
      landmark.format === result.format &&
      theater?.replaceAll(" ", "").includes(landmark.theater),
  );
  return isLandmark ? { ...result, tier: "red" } : result;
};
