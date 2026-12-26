import { showtimeParts } from "@/lib/ticket/display";

/** 한국 시각으로 "2026.12.26 (토) 19:30" */
export const formatDateTime = (iso: string) => {
  const { watchedAt, weekday, showtime } = showtimeParts(new Date(iso));
  return `${watchedAt} (${weekday}) ${showtime}`;
};

/** 날짜 · 시각 입력칸(datetime-local)에 넣을 한국 시각 "2026-12-26T19:30" */
export const toDateTimeInput = (iso: string | null) => {
  if (!iso) return "";
  const { watchedAt, showtime } = showtimeParts(new Date(iso));
  return `${watchedAt.replaceAll(".", "-")}T${showtime}`;
};

/** 입력칸 값(한국 시각) -> 저장할 시각 */
export const fromDateTimeInput = (value: string) =>
  new Date(`${value}:00+09:00`);
