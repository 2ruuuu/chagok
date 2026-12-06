import type { CardTier } from "@/lib/cards/tier";

/**
 * 컬렉션 정렬. 첫 번째가 기본값 (URL에 sort가 없을 때)
 * 별점 · 등급순은 값이 같으면 최근 관람순 (collection/page.tsx sortCards)
 */
export const SORT_OPTIONS = [
  { value: "recent", label: "최근 관람순" },
  { value: "oldest", label: "오래된 관람순" },
  { value: "rating", label: "별점 높은순" },
  { value: "tier-high", label: "등급 높은순" },
  { value: "tier-low", label: "등급 낮은순" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export const DEFAULT_SORT: SortValue = SORT_OPTIONS[0].value;

export const isSortValue = (value: unknown): value is SortValue =>
  SORT_OPTIONS.some((option) => option.value === value);

/** 컬렉션 URL. 기본값(전체 · 최근 관람순)은 쿼리에서 뺌 */
export const collectionHref = (year: string | null, sort: SortValue) => {
  const params = new URLSearchParams();
  if (year) params.set("year", year);
  if (sort !== DEFAULT_SORT) params.set("sort", sort);
  const query = params.toString();
  return query ? `/collection?${query}` : "/collection";
};

/** 카드 테두리 가이드 (컬렉션 헤더 · 발급 완료 화면에서 들어감) */
export const CARD_TIERS_HREF = "/collection/tiers";

/** 그 등급부터 보이는 테두리 가이드 주소. 기본 카드면 랜드마크부터 (주소에 안 붙임) */
export const cardTiersHref = (tier: CardTier) =>
  tier === "standard" ? CARD_TIERS_HREF : `${CARD_TIERS_HREF}?tier=${tier}`;

/**
 * 사용자에게 보이는 등급 이름 (코드 · 문서의 노테두리 · 레드와 다름)
 * - 노테두리 -> 기본
 * - 레드 -> 랜드마크: 카드 명판 · 뒷면 각인(LANDMARK)과 맞춤, "레드 카드"는 축구 퇴장처럼 들려서
 */
export const CARD_TIER_NAMES: Record<CardTier, string> = {
  standard: "기본",
  bronze: "브론즈",
  silver: "실버",
  gold: "골드",
  diamond: "다이아",
  red: "랜드마크",
};
