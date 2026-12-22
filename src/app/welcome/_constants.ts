/** 시작하기 · 로그인 버튼이 가는 곳. 로그인 화면에 소셜 로그인 · 이메일 로그인 · 회원가입이 다 있음 */
export const START_HREF = "/login";

/** 모바일 하단 고정 버튼(StickyCta)이 지켜보는 버튼 id: 첫 화면 버튼을 지나면 나오고, 마지막 버튼이 보이면 숨음 */
export const HERO_CTA_ID = "welcome-hero-cta";
export const FINAL_CTA_ID = "welcome-final-cta";

/** 버튼 문구 (첫 화면 · 하단 고정 · 마지막 섹션 공통) */
export const CTA_LABEL = "첫 카드 받으러 가기";

/**
 * 랜딩 콘텐츠 폭 · 좌우 여백 ((main) 레이아웃과 같은 규칙)
 * 모바일 최대 430 · 좌우 20 / 태블릿 화면 폭 · 좌우 32 / 데스크톱 최대 1200 가운데
 */
export const LANDING_CONTAINER =
  "mx-auto w-full max-w-107.5 px-5 md:max-w-none md:px-8 xl:max-w-300 xl:px-0";

/** 섹션 위아래 여백 */
export const SECTION_SPACE = "py-16 md:py-24 xl:py-28";

/** 문제 섹션: 관람 기록이 사라지는 세 가지 (product.md 문제) */
export const PROBLEMS = [
  {
    id: "paper",
    label: "종이 티켓",
    title: "글씨가 바래고, 어느새 버려져요",
    description:
      "몇 달만 지나도 티켓 글씨는 흐려지고, 지갑 정리할 때 같이 사라져요.",
  },
  {
    id: "story",
    label: "인스타 스토리",
    title: "24시간이면 사라져요",
    description: "티켓 사진을 올려도 하루가 지나면 아무도 볼 수 없어요.",
  },
  {
    id: "rating",
    label: "별점",
    title: "안 본 영화에도 남길 수 있어요",
    description: "누구나 남길 수 있는 별점은 봤다는 증거가 되지 못해요.",
  },
] as const;

export type ProblemId = (typeof PROBLEMS)[number]["id"];

/** 이용 방법 3단계 (ticket-verify.md 흐름) */
export const STEPS = [
  {
    title: "티켓 찍기",
    description:
      "티켓 전체가 나오게 한 장씩 찍거나 앨범에서 골라요. 종이 티켓도, 예매 앱의 모바일 티켓도 돼요.",
  },
  {
    title: "관람 인증",
    description:
      "영화 · 극장 · 상영 시간 · 좌석을 읽어서 확인해요. CGV · 롯데시네마 · 메가박스는 바로, 다른 극장은 직접 확인하고 24시간 안에 알려 드려요.",
  },
  {
    title: "카드 받기",
    description:
      "별점과 관람 리뷰를 남기면 나만의 카드가 발급돼요. 나만 보는 카드 메모도 남길 수 있어요.",
  },
] as const;

/** 모을수록 생기는 것 (컬렉션 · 홈 수집 현황 · 공유 이미지 · 랭킹) */
export const FEATURES = [
  {
    id: "collection",
    title: "해마다 쌓이는 컬렉션",
    description:
      "본 영화가 해마다 차곡차곡 모여요. 관람순 · 별점순 · 등급순으로 다시 꺼내 봐요.",
  },
  {
    id: "stats",
    title: "한눈에 보는 수집 현황",
    description:
      "이번 달 몇 편을 봤는지, 어떤 상영관에서 많이 봤는지 알려 줘요.",
  },
  {
    id: "share",
    title: "스토리에 올리는 카드",
    description:
      "카드와 영화 정보를 이미지 한 장으로 저장해서 바로 공유할 수 있어요.",
  },
  {
    id: "ranking",
    title: "매일 바뀌는 랭킹",
    description: "모은 카드 수로 매일 밤 12시에 순위가 바뀌어요.",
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
