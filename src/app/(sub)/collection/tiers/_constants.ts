import { CARD_TIERS, type CardTier } from "@/lib/cards/tier";

/**
 * 테두리 가이드 순서: 높은 등급부터 (시안 썸네일 순서, 끝에서 처음으로 돎).
 * 카드 포스터도 이 순서로 어제 박스오피스 1위부터 붙임 (1위 랜드마크 · 2위 다이아 … 6위 기본)
 */
export const GUIDE_TIERS: CardTier[] = CARD_TIERS.toReversed();

export type TierGuide = {
  /** 어떤 상영관인지 한 줄 */
  description: string;
  /** 해당 상영관 칩: 극장 + 사용자가 티켓 · 예매 앱에서 보는 상영관 이름 (시안 순서) */
  screens: string[];
  /** 칩 아래 덧붙임 (헷갈리기 쉬운 예외) */
  note?: string;
  /** 예시 카드 명판: 포맷 (레드는 LANDMARK로 새겨짐), 극장 (큰 카드에서만 보임, 레드만 적음) */
  plate: { format: string; theater: string };
};

/**
 * 등급별 안내 문구 (디자이너 시안 2026-12-06, 디자인 요청 문서 "등급별 칩 문구").
 * 칩은 사람이 아는 상영관 이름이라 lib/cards/tier.ts 규칙에서 뽑지 않고 여기 적음
 * -> tier.ts 규칙(FORMAT_RULES · LANDMARKS)을 바꾸면 여기도 같이 바꾸기
 */
export const TIER_GUIDES: Record<CardTier, TierGuide> = {
  red: {
    description: "국내에 딱 한 곳뿐인 상영관",
    screens: ["CGV 용산아이파크몰 IMAX", "롯데시네마 월드타워 SUPER PLEX"],
    plate: { format: "IMAX", theater: "CGV 용산아이파크몰" },
  },
  diamond: {
    description: "세계 공인 대형 포맷",
    screens: ["CGV IMAX", "메가박스 돌비 시네마"],
    note: "CGV 용산아이파크몰 IMAX는 랜드마크 카드예요.",
    plate: { format: "IMAX", theater: "" },
  },
  gold: {
    description: "극장마다 내세우는 자체 대형관",
    screens: ["CGV ULTRA 4DX", "롯데시네마 SUPER PLEX"],
    note: "롯데시네마 월드타워 SUPER PLEX는 랜드마크 카드예요.",
    plate: { format: "ULTRA 4DX", theater: "" },
  },
  silver: {
    description: "화면 기술이 다른 특별관",
    screens: [
      "메가박스 돌비 비전·애트모스",
      "CGV SCREENX",
      "롯데시네마 수퍼LED",
      "메가박스 MEGA LED",
    ],
    note: "메가박스 돌비 시네마는 다이아 카드예요.",
    plate: { format: "SCREENX", theater: "" },
  },
  bronze: {
    description: "의자가 움직이는 4D관",
    screens: [
      "CGV 4DX",
      "롯데시네마 수퍼 MX4D",
      "롯데시네마 SUPER 4D",
      "메가박스 MEGA MX4D",
    ],
    plate: { format: "4DX", theater: "" },
  },
  standard: {
    description: "일반 상영관",
    screens: [
      "3사 일반관 (2D · 3D)",
      "CGV Dolby Atmos",
      "롯데시네마 광음시네마",
      "롯데시네마 샤롯데",
      "메가박스 부티크",
      "메가박스 르 리클라이너",
    ],
    note: "음향 · 좌석 특화관은 화면이 일반관과 같아서 기본 카드예요. 그 외 극장(씨네Q · 독립 · 예술영화관 등)도 기본이에요.",
    plate: { format: "2D", theater: "" },
  },
};

/** 자주 묻는 질문 (시안 2026-12-06, 두 번째 답은 tier.ts 규칙에 맞춰 씀) */
export const TIER_FAQS = [
  {
    question: "테두리는 어떻게 정해지나요?",
    answer:
      "티켓을 인증할 때 읽은 상영관으로 정해져요. 같은 영화라도 어느 상영관에서 봤는지에 따라 테두리가 달라요.",
  },
  {
    question: "한 상영관이 두 등급에 해당하면요?",
    answer:
      "화면 기준으로 더 높은 등급 하나만 받아요. 4DX와 SCREENX가 합쳐진 ULTRA 4DX는 골드, 리클라이너 좌석인 IMAX관은 다이아예요.",
  },
] as const;
