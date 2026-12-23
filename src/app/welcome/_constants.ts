import type { MovieReview } from "@/lib/movies/types";

/** 시작하기 · 로그인 버튼이 가는 곳. 로그인 화면에 소셜 로그인 · 이메일 로그인 · 회원가입이 다 있음 */
export const START_HREF = "/login";

/** 모바일 하단 고정 버튼(StickyCta)이 지켜보는 버튼 id: 첫 화면 버튼을 지나면 나오고, 마지막 버튼이 보이면 숨음 */
export const HERO_CTA_ID = "welcome-hero-cta";
export const FINAL_CTA_ID = "welcome-final-cta";

/** 버튼 문구 (첫 화면 · 하단 고정 · 마지막 섹션 공통) */
export const CTA_LABEL = "첫 카드 받으러 가기";

/*
 * 랜딩 레이아웃 규칙 (모든 섹션이 이것만 씀, 섹션마다 따로 숫자를 정하지 않기)
 * - 폭: LANDING_CONTAINER 하나. 콘텐츠 최대 1200, 좌우 여백 모바일 20 · 태블릿부터 32 → 모든 섹션 글 시작점이 같음
 * - 2열: TWO_COLUMN (같은 폭 두 칸 + 같은 사이 간격). 2열 섹션은 제목을 왼쪽 정렬, 1열 섹션은 가운데 정렬
 * - 세로: 보통 섹션 SECTION_SPACE, 메시지 한 문장 섹션(가치 문장) MESSAGE_SPACE. 화면에 붙는 장면(관람 기록 · 3장면 · 테두리)은 높이를 스크롤 길이로 정해서 여백 없음
 * - 제목 묶음 → 내용: HEADING_TO_CONTENT. 제목 → 설명 간격은 SectionHeading 안 (모바일 12 · 태블릿부터 16)
 * - 한 화면 높이(100svh)는 화면에 붙는 장면만. 나머지는 내용 높이
 */

/** 콘텐츠 폭 · 좌우 여백: 모바일 최대 430 · 좌우 20 / 태블릿부터 최대 1200(+ 좌우 32) 가운데 */
export const LANDING_CONTAINER =
  "mx-auto w-full max-w-107.5 px-5 md:max-w-316 md:px-8";

/** 2열 그리드: 같은 폭 두 칸, 사이 40 → 데스크톱 64 (관람 기록 · 카드 뒷면 장면 · 질문 · 마지막 섹션) */
export const TWO_COLUMN = "md:grid-cols-2 md:gap-x-10 xl:gap-x-16";

/** 보통 섹션 위아래 여백 80 / 96 / 112 */
export const SECTION_SPACE = "py-20 md:py-24 xl:py-28";

/** 메시지 한 문장 섹션 위아래 여백 112 / 144 / 160 */
export const MESSAGE_SPACE = "py-28 md:py-36 xl:py-40";

/** 제목 묶음 → 내용 간격 40 / 56 */
export const HEADING_TO_CONTENT = "mt-10 md:mt-14";

/** 모을수록 생기는 것 (컬렉션 · 홈 수집 현황 · 공유 이미지 · 랭킹) */
export const FEATURES = [
  {
    id: "collection",
    title: "차곡차곡 수집",
    description: "해마다 쌓이는 영화 카드",
  },
  {
    id: "stats",
    title: "나의 영화 취향",
    description: "한눈에 보는 관람 통계",
  },
  {
    id: "share",
    title: "친구에게 공유",
    description: "카드로 나누는 영화 취향",
  },
  {
    id: "ranking",
    title: "함께하는 수집",
    description: "매일 달라지는 수집 순위",
  },
] as const;

export type FeatureId = (typeof FEATURES)[number]["id"];

/** 자주 묻는 질문: 가입 전에 망설이게 하는 것 (ticket-verify.md 자동 인증 vs 검수 · 좌석 · 관람일 제한 없음) */
export const LANDING_FAQS = [
  {
    question: "어떤 티켓을 인증할 수 있어요?",
    answer:
      "CGV · 롯데시네마 · 메가박스 티켓은 바로 인증돼요. 씨네Q나 독립 · 예술영화관처럼 다른 극장 티켓은 직접 확인해서 24시간 안에 알려 드려요. 종이 티켓과 예매 앱의 모바일 티켓 모두 돼요.",
  },
  {
    question: "예매 내역 캡처로도 인증할 수 있어요?",
    answer:
      "예매 상세나 결제 내역 화면은 인증할 수 없어요. 예매 앱의 모바일 티켓 화면이나 종이 티켓을 올려 주세요.",
  },
  {
    question: "예전에 본 영화도 인증할 수 있어요?",
    answer:
      "네, 관람일 제한이 없어요. 서랍 속에 남아 있는 오래된 티켓도 카드로 받을 수 있어요.",
  },
  {
    question: "친구와 같이 예매한 티켓은요?",
    answer:
      "티켓 한 장에 좌석이 여러 개면 내 좌석을 골라서 인증해요. 같이 본 친구는 같은 티켓으로 나머지 좌석을 인증할 수 있어요.",
  },
  {
    question: "앱을 설치해야 하나요?",
    answer:
      "설치 없이 웹에서 바로 쓸 수 있어요. 홈 화면에 추가하면 앱처럼 열 수 있어요.",
  },
] as const;

/**
 * 사용자 가치 섹션 실관람평 예시 (듄: 파트2). 영화 상세의 ReviewCard에 그대로 넣는 모양(MovieReview).
 * 실제 사용자 리뷰가 아니라 랜딩용 예시 문구라 닉네임 · 별점 · 공감 수도 예시. 서로 다른 시선(사운드 · 이야기 · 처음 보는 사람 · 다시 본 사람)
 */
export const VALUE_REVIEWS = [
  {
    id: "landing-review-1",
    nickname: "용아맥러",
    avatarUrl: null,
    rating: 5,
    body: "모래벌레 타는 장면에서 소름이 돋았어요. 사운드가 몸으로 느껴져서 아이맥스로 보길 잘했어요.",
    createdAt: "2024-03-16T13:00:00.000Z",
    likeCount: 1284,
    liked: false,
    fetchedAt: 0,
  },
  {
    id: "landing-review-2",
    nickname: "주말극장",
    avatarUrl: null,
    rating: 4.5,
    body: "1편보다 이야기가 훨씬 깊어졌어요. 폴이 변해 가는 모습이 오래 남아요.",
    createdAt: "2024-03-10T13:00:00.000Z",
    likeCount: 862,
    liked: false,
    fetchedAt: 0,
  },
  {
    id: "landing-review-3",
    nickname: "팝콘",
    avatarUrl: null,
    rating: 4,
    body: "원작을 몰라도 충분히 따라갈 수 있었어요. 긴 상영 시간이 금방 지나가요.",
    createdAt: "2024-03-03T13:00:00.000Z",
    likeCount: 415,
    liked: false,
    fetchedAt: 0,
  },
  {
    id: "landing-review-4",
    nickname: "필름덕후",
    avatarUrl: null,
    rating: 5,
    body: "두 번째 관람이에요. 처음엔 놓쳤던 장면들이 이번엔 다 보였어요.",
    createdAt: "2024-03-01T13:00:00.000Z",
    likeCount: 297,
    liked: false,
    fetchedAt: 0,
  },
] as const satisfies readonly MovieReview[];
