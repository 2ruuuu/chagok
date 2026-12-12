import type { StaticImageData } from "next/image";
import Age12Icon from "@/assets/icons/age-12.svg";
import Age15Icon from "@/assets/icons/age-15.svg";
import Age18Icon from "@/assets/icons/age-18.svg";
import AgeAllIcon from "@/assets/icons/age-all.svg";
import AgeRestrictedIcon from "@/assets/icons/age-restricted.svg";
import type { AgeRating } from "@/lib/movies/types";

type AgeIcon = { icon: StaticImageData; label: string };

/** 관람등급 아이콘 (영화비디오법 5단계, 청소년관람불가는 18). 곧 개봉 · 검색 결과에서 씀 */
export const AGE_ICONS: Record<AgeRating, AgeIcon> = {
  all: { icon: AgeAllIcon, label: "전체 관람가" },
  "12": { icon: Age12Icon, label: "12세 이상 관람가" },
  "15": { icon: Age15Icon, label: "15세 이상 관람가" },
  "18": { icon: Age18Icon, label: "청소년 관람불가" },
  restricted: { icon: AgeRestrictedIcon, label: "제한 상영가" },
};
