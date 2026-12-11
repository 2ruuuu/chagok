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
