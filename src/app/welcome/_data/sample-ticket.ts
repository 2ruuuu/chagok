import type { StaticImageData } from "next/image";
import type { Ticket } from "@/components/ticket-card/TicketCard";

interface SampleTicketInput {
  title: string;
  originalTitle: string;
  poster: StaticImageData | string;
  /** 관람일 YYYY-MM-DD (박스오피스 집계 날짜 = 보통 어제) */
  watchedDate: string;
}

/**
 * 첫 화면 예시 카드. 영화 제목 · 포스터만 실제(어제 박스오피스 1위)이고 극장 · 좌석 · 메모는 예시 값.
 * 제일 귀한 랜드마크 카드(CGV 용산아이파크몰 IMAX)로 보여 줌. 화면에 "예시 카드"라고 적혀 있음
 */
export const buildSampleTicket = ({
  title,
  originalTitle,
  poster,
  watchedDate,
}: SampleTicketInput): Ticket => {
  const [year = "", month = "", day = ""] = watchedDate.split("-");

  return {
    title,
    originalTitle,
    poster,
    format: "IMAX",
    tier: "red",
    theater: "CGV 용산아이파크몰",
    screen: "IMAX관",
    watchedAt: `${year}.${month}.${day}`,
    showtime: "19:30",
    seat: "H열 14번",
    review: "",
    comment: "아이맥스로 보길 잘했다. 다음엔 맨 뒷줄 가운데로",
    releasedAt: "",
    country: "",
    genres: [],
    certificateId: `CHG-${year.slice(2)}${month}${day}-0001`,
  };
};
