import { type RefObject, useEffect } from "react";

/**
 * 사용자 가치 섹션 장면을 화면에 붙이고 스크롤로 움직이는 조건: 태블릿 폭 이상 + 장면이 들어갈 높이 + 동작 줄이기 아님.
 * 각 장면 클래스의 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)] 와 같게 유지
 */
export const VALUE_PIN_QUERY =
  "(min-width: 48rem) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)";

/**
 * 붙는 구간(track) 안에서 스크롤한 비율(0~1)을 매 프레임 알려 줌. 붙지 않는 화면이면 null.
 * track의 첫 자식이 sticky 프레임. 스크롤을 막거나 옮기지 않고 위치만 읽음
 */
export const usePinProgress = (
  trackRef: RefObject<HTMLElement | null>,
  onProgress: (progress: number | null) => void,
) => {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const track = trackRef.current;
      const sticky = track?.firstElementChild;
      if (!track || !(sticky instanceof HTMLElement)) return;
      if (!window.matchMedia(VALUE_PIN_QUERY).matches) {
        onProgress(null);
        return;
      }
      const rect = track.getBoundingClientRect();
      const top = Number.parseFloat(getComputedStyle(sticky).top) || 0;
      const range = rect.height - sticky.offsetHeight;
      const progress = range > 0 ? (top - rect.top) / range : 0;
      onProgress(Math.min(1, Math.max(0, progress)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [trackRef, onProgress]);
};

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
export const lerp = (from: number, to: number, t: number) =>
  from + (to - from) * t;
export const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** progress가 [start, start + length] 안에서 어디쯤인지 (0~1) */
export const within = (progress: number, start: number, length: number) =>
  clamp01((progress - start) / length);
