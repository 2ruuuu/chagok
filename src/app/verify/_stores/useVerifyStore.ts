import type { StaticImageData } from "next/image";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CardTier } from "@/lib/cards/tier";
import { DRAFT_LIFETIME_MS } from "../_constants";

/** 서버가 티켓에서 읽어 온 값 + 대조한 영화 정보. 사용자는 고칠 수 없음 */
export type RecognizedTicket = {
  /** tickets 테이블 id (좌석 선택 · 확인 요청 · 카드 발급 때 보냄) */
  ticketId: string;
  title: string;
  originalTitle: string;
  poster: StaticImageData | string;
  /** 제작연도 (KOBIS prdtYear) */
  productionYear: string;
  /** 러닝타임(분) */
  runtime: number;
  director: string;
  cast: string[];
  grade: string;
  releasedAt: string;
  country: string;
  genres: string[];
  format: string;
  /** 카드 등급 (lib/cards/tier.ts). 이 필드가 생기기 전에 저장된 진행 상태에는 없음 */
  tier?: CardTier;
  theater: string;
  screen: string;
  /** 관람일 YYYY.MM.DD */
  watchedAt: string;
  /** 요일 한 글자 */
  weekday: string;
  showtime: string;
  /** 티켓에 찍힌 좌석 전부 (같이 예매하면 여러 개) */
  seats: string[];
  /** 그중 이미 인증된 좌석 (못 고름). 이 필드가 생기기 전에 저장된 진행 상태에는 없음 */
  takenSeats?: string[];
  /** 내 좌석. 좌석이 여러 개면 확인 화면에서 고르기 전까지 빈 문자열 */
  seat: string;
  /** 검수 대상 (3사 외 극장 · 애매한 티켓): 바로 발급하지 않고 확인을 요청함 */
  needsReview: boolean;
  certificateId: string;
};

/**
 * 티켓을 알아보지 못한 이유 (안내 문구가 달라짐). 없으면 흐림 · 잘림 · 해상도 부족 등 일반 안내
 * not_ticket: 티켓 화면이 아님 (예매 상세 · 결제 내역 화면 등) / multiple: 티켓 여러 장 / future: 아직 상영 전
 * too_small: 사진이 너무 작음 / unopenable: 브라우저가 못 여는 파일 (둘 다 서버로 보내기 전 화면에서 판단)
 */
export type UnreadableReason =
  | "not_ticket"
  | "multiple"
  | "future"
  | "too_small"
  | "unopenable";

/**
 * 티켓 인식 요청 결과.
 * recognized: 관람 정보 확인 화면으로
 * unreadable: 티켓을 알아보지 못함 (티켓이 아님 · 여러 장 · 흐림 · 결제 내역 화면)
 * duplicate: 이미 인증된 티켓 (mine: 내 티켓이면 확인 중 · 확인 완료 · 이미 카드를 받은 회차 · 인증이 취소된 회차)
 * limited: 오늘 인식할 수 있는 횟수를 다 씀
 * unsupported: 거의 못 읽어서 사진만 접수할 수 있음 (자동 인증이 어려운 티켓)
 * network: 연결 실패
 */
export type RecognizeResult =
  | { status: "recognized"; ticket: RecognizedTicket }
  /** 사진은 이미 접수돼 있음. [확인 요청하기]에서 이 id로 검수 요청 */
  /** autoChain: 3사 티켓인데 영화 · 상영일시를 못 정함 (3사 외 극장이면 false) */
  | { status: "unsupported"; ticketId: string; autoChain: boolean }
  | { status: "unreadable"; reason?: UnreadableReason }
  | {
      status: "duplicate";
      mine?: "pending" | "approved" | "issued" | "canceled";
    }
  | { status: "limited" }
  | { status: "network" };

/** 30분이 지나 티켓은 버렸지만 쓰던 글은 남겨 둔 것. 같은 티켓을 다시 인식하면 되살림 */
type SavedDraft = {
  key: string;
  rating: number;
  review: string;
  memo: string;
};

type VerifyState = {
  ticket: RecognizedTicket | null;
  /** 이 시각이 지나면 인식한 티켓을 버림 (ms) */
  expiresAt: number | null;
  rating: number;
  review: string;
  memo: string;
  /** 카드 발급까지 끝났는지 (발급 완료 화면에서만 true) */
  issued: boolean;
  /** 발급된 카드 id (공유 이미지에 씀). 목 발급이면 null */
  cardId: string | null;
  saved: SavedDraft | null;
  /** 시간이 지나 시작 화면으로 돌아왔다고 알려야 하는지 */
  expiredNotice: boolean;
  /**
   * 티켓 인식 성공: 이전 입력을 지우고 새로 시작 (시간이 지나 남겨 둔 글이 같은 티켓 것이면 되살림).
   * expires: false면 30분 제한 없음 (검수 승인된 티켓, 서버에서도 시간 제한 없음)
   */
  start: (ticket: RecognizedTicket, options?: { expires?: boolean }) => void;
  /** 좌석이 여러 개일 때 내 좌석 고르기 */
  setSeat: (seat: string) => void;
  setRating: (rating: number) => void;
  setReview: (review: string) => void;
  setMemo: (memo: string) => void;
  /** 발급 끝: 서버가 정한 인증번호 · 카드 id를 넣고 발급 완료 상태로 */
  issue: (certificateId: string, cardId: string | null) => void;
  /** 시간이 지남: 티켓은 버리고 쓰던 글은 남겨 둠 */
  expire: () => void;
  closeExpiredNotice: () => void;
  /** 티켓과 입력을 버림 (뒤로가기 · 다시 찍기). 시간이 지나 남겨 둔 글은 그대로 */
  discard: () => void;
  /** 남겨 둔 글까지 전부 비움 (로그아웃 · 새로 하기 · 요청 완료) */
  reset: () => void;
};

/** 다시 인식하면 ticketId가 바뀌어서 관람 정보로 같은 티켓인지 봄 */
const draftKey = (ticket: RecognizedTicket) =>
  [ticket.title, ticket.watchedAt, ticket.showtime, ticket.theater].join("|");

const EMPTY_DRAFT = {
  ticket: null,
  expiresAt: null,
  rating: 0,
  review: "",
  memo: "",
  issued: false,
  cardId: null,
};

const EMPTY = { ...EMPTY_DRAFT, saved: null, expiredNotice: false };

/**
 * 티켓 인증 진행 상태. 단계가 라우트로 나뉘어 있어서 화면 사이에 값을 들고 다님.
 * sessionStorage에 저장 -> 같은 탭에서 새로고침 · 중간 이탈 후 복귀해도 입력이 남음 (다른 탭 · 창은 안 됨).
 */
export const useVerifyStore = create<VerifyState>()(
  persist(
    (set) => ({
      ...EMPTY,
      start: (ticket, options) =>
        set((state) => {
          const saved =
            state.saved?.key === draftKey(ticket) ? state.saved : null;
          return {
            ...EMPTY_DRAFT,
            ...(saved && {
              rating: saved.rating,
              review: saved.review,
              memo: saved.memo,
            }),
            ticket,
            expiresAt:
              options?.expires === false
                ? null
                : Date.now() + DRAFT_LIFETIME_MS,
            expiredNotice: false,
          };
        }),
      setSeat: (seat) =>
        set((state) =>
          state.ticket ? { ticket: { ...state.ticket, seat } } : state,
        ),
      setRating: (rating) => set({ rating }),
      setReview: (review) => set({ review }),
      setMemo: (memo) => set({ memo }),
      issue: (certificateId, cardId) =>
        set((state) => ({
          issued: true,
          cardId,
          saved: null,
          ticket: state.ticket ? { ...state.ticket, certificateId } : null,
        })),
      expire: () =>
        set(({ ticket, rating, review, memo, saved }) => {
          if (!ticket) return {};
          const written = rating > 0 || review !== "" || memo !== "";
          return {
            ...EMPTY_DRAFT,
            saved: written
              ? { key: draftKey(ticket), rating, review, memo }
              : saved,
            expiredNotice: true,
          };
        }),
      closeExpiredNotice: () => set({ expiredNotice: false }),
      discard: () => set(EMPTY_DRAFT),
      reset: () => set(EMPTY),
    }),
    {
      name: "chagok-verify",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
